/**
 * Cloudflare Worker API Backend for BAGDROP. (¥0 Commercial Packaging Store CMS)
 *
 * Required Bindings & Secrets in Cloudflare Dashboard:
 *   - KV Namespace binding: `SITE_KV`
 *   - Encrypted Secret:     `ADMIN_PASSWORD`   (strong password for /admin)
 *
 * Optional Secrets (for anti-spam & dual-channel notifications):
 *   - `TURNSTILE_SECRET_KEY`  (Cloudflare Turnstile secret for bot protection)
 *   - `NOTIFY_WEBHOOK_URL`    (Feishu / WeCom / DingTalk group robot webhook)
 *   - `RESEND_API_KEY`        (Resend free API key: 3,000 emails/month)
 *   - `NOTIFY_EMAIL`          (Destination email for Resend notifications)
 *   - `RESEND_FROM`           (Optional sender, defaults to onboarding@resend.dev)
 */
const COOKIE_NAME = "bd_admin_session";
const SESSION_TTL_SEC = 86400; // 24h
const MAX_IMAGE_BYTES = 1024 * 1024; // 1 MB (compressed WebP/JPEG should be <=150KB)
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB attachment cap

const STATIC_SITEMAP_PATHS = [
  { path: "/", freq: "weekly", priority: "1.0" },
  { path: "/tyvek-tote.html", freq: "monthly", priority: "0.9" },
  { path: "/pvc-bag.html", freq: "monthly", priority: "0.8" },
  { path: "/canvas-pouch.html", freq: "monthly", priority: "0.8" },
  { path: "/factory.html", freq: "monthly", priority: "0.7" },
  { path: "/news.html", freq: "weekly", priority: "0.8" },
  { path: "/policies.html", freq: "yearly", priority: "0.4" }
];

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

function getCookie(req, name) {
  const raw = req.headers.get("Cookie") || "";
  const hit = raw
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : "";
}

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSign(message, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return bytesToHex(sig);
}

function getSigningSecret(env) {
  // Derive signing key from explicit SESSION_SECRET if provided, else ADMIN_PASSWORD
  return env.SESSION_SECRET || (env.ADMIN_PASSWORD ? `bd-hmac-v2:${env.ADMIN_PASSWORD}` : "");
}

async function createSessionToken(env) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const nonce = bytesToHex(crypto.getRandomValues(new Uint8Array(12)));
  const payload = `${exp}.${nonce}`;
  const sig = await hmacSign(payload, getSigningSecret(env));
  return `${payload}.${sig}`;
}

async function verifySessionToken(req, env) {
  const secret = getSigningSecret(env);
  if (!secret) return false;
  const token = getCookie(req, COOKIE_NAME);
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacSign(`${expStr}.${nonce}`, secret);
  return timingSafeEqual(sig, expected);
}

function sanitizeFilename(name) {
  return String(name || "attachment")
    .replace(/[^a-zA-Z0-9._-\u4e00-\u9fa5]/g, "_")
    .slice(0, 80);
}

async function verifyTurnstile(token, secret, ip) {
  if (!secret) return true; // Optional when not configured yet
  if (!token) return false;
  try {
    const fd = new FormData();
    fd.append("secret", secret);
    fd.append("response", token);
    if (ip) fd.append("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: fd
    });
    const data = await res.json();
    return Boolean(data && data.success);
  } catch {
    return false;
  }
}

async function notifyWebhook(env, record, origin) {
  const url = env.NOTIFY_WEBHOOK_URL;
  if (!url || !/^https:\/\//i.test(url)) return;

  const lines = [
    `🔔 新外贸询盘 #${record.reference}`,
    `客户：${record.name}`,
    `联系：${record.contact}`,
    `产品：${record.product} × ${record.quantity}`,
    record.artworkName ? `附件：${record.artworkName}` : "",
    record.notes ? `备注：${record.notes.slice(0, 260)}` : "",
    `后台处理：${origin}/admin`
  ].filter(Boolean).join("\n");

  let payload;
  if (/open\.feishu\.cn|larksuite\.com/i.test(url)) {
    payload = { msg_type: "text", content: { text: lines } };
  } else {
    // WeCom / DingTalk compatible text message
    payload = { msgtype: "text", text: { content: lines } };
  }

  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

async function notifyResend(env, record, origin) {
  if (!env.RESEND_API_KEY) return;
  let toEmail = env.NOTIFY_EMAIL || "";
  if (!toEmail && env.SITE_KV) {
    try {
      const site = JSON.parse((await env.SITE_KV.get("site")) || "{}");
      if (site.email) toEmail = site.email;
    } catch {}
  }
  if (!toEmail) return;

  const fromEmail = env.RESEND_FROM || "BAGDROP Inquiry <onboarding@resend.dev>";
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;border:2px solid #111;padding:20px;">
      <h2 style="margin:0 0 12px;">New Inquiry #${escapeXml(record.reference)}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:6px;border-bottom:1px solid #ddd;"><b>Customer</b></td><td style="padding:6px;border-bottom:1px solid #ddd;">${escapeXml(record.name)}</td></tr>
        <tr><td style="padding:6px;border-bottom:1px solid #ddd;"><b>Contact</b></td><td style="padding:6px;border-bottom:1px solid #ddd;">${escapeXml(record.contact)}</td></tr>
        <tr><td style="padding:6px;border-bottom:1px solid #ddd;"><b>Product</b></td><td style="padding:6px;border-bottom:1px solid #ddd;">${escapeXml(record.product)} × ${escapeXml(record.quantity)}</td></tr>
        ${record.artworkName ? `<tr><td style="padding:6px;border-bottom:1px solid #ddd;"><b>Artwork</b></td><td style="padding:6px;border-bottom:1px solid #ddd;">${escapeXml(record.artworkName)}</td></tr>` : ""}
        <tr><td style="padding:6px;vertical-align:top;"><b>Notes</b></td><td style="padding:6px;white-space:pre-line;">${escapeXml(record.notes || "-")}</td></tr>
      </table>
      <p style="margin-top:16px;"><a href="${escapeXml(origin)}/admin" style="display:inline-block;padding:10px 16px;background:#111;color:#FFE600;text-decoration:none;font-weight:bold;">Open Admin Inbox →</a></p>
    </div>
  `;

  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: `New Inquiry #${record.reference} — ${record.product} (${record.quantity} pcs)`,
      html
    })
  }).catch(() => {});
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function readStaticJson(env, reqUrl, path) {
  if (!env.ASSETS) return null;
  try {
    const res = await env.ASSETS.fetch(new Request(new URL(path, reqUrl).toString()));
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname, origin } = url;

    // ─── Dynamic sitemap.xml (Static Pages + Live KV News Articles) ───
    if (pathname === "/sitemap.xml" && request.method === "GET") {
      let baseOrigin = origin;
      let newsList = [];

      if (env.SITE_KV) {
        try {
          const siteRaw = await env.SITE_KV.get("site");
          if (siteRaw) {
            const s = JSON.parse(siteRaw);
            if (s.domain && /^https?:\/\//i.test(s.domain) && !s.domain.includes("example-packaging.com")) {
              baseOrigin = s.domain.replace(/\/+$/, "");
            }
          }
        } catch {}
        try {
          const newsRaw = await env.SITE_KV.get("news");
          if (newsRaw) newsList = JSON.parse(newsRaw);
        } catch {}
      }

      if (!Array.isArray(newsList) || !newsList.length) {
        const fallbackNews = await readStaticJson(env, request.url, "/data/news.json");
        if (fallbackNews) {
          try {
            newsList = JSON.parse(fallbackNews);
          } catch {}
        }
      }

      const today = new Date().toISOString().slice(0, 10);
      const urls = STATIC_SITEMAP_PATHS.map(
        (u) => `  <url>\n    <loc>${escapeXml(baseOrigin + u.path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
      );

      if (Array.isArray(newsList)) {
        for (const a of newsList) {
          if (!a || !a.slug) continue;
          const loc = `${baseOrigin}/post.html?slug=${encodeURIComponent(a.slug)}`;
          const mod = /^\d{4}-\d{2}-\d{2}$/.test(a.date || "") ? a.date : today;
          urls.push(
            `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${mod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
          );
        }
      }

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
      return new Response(xml, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=300"
        }
      });
    }

    // ─── Health & Capability Flags ───
    if (pathname === "/api/health") {
      return json({
        cloud: Boolean(env.SITE_KV && env.ADMIN_PASSWORD),
        turnstile: Boolean(env.TURNSTILE_SECRET_KEY),
        webhook: Boolean(env.NOTIFY_WEBHOOK_URL),
        resend: Boolean(env.RESEND_API_KEY)
      });
    }

    // ─── Session Auth (HMAC-SHA256 Signed HttpOnly Cookie) ───
    if (pathname === "/api/session" && request.method === "GET") {
      const authed = await verifySessionToken(request, env);
      return json({ authenticated: authed });
    }

    if (pathname === "/api/login" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!env.ADMIN_PASSWORD || !timingSafeEqual(String(body.password || ""), String(env.ADMIN_PASSWORD))) {
        return json({ ok: false, error: "Invalid password" }, 401);
      }
      const token = await createSessionToken(env);
      return json(
        { ok: true },
        200,
        {
          "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${SESSION_TTL_SEC}`
        }
      );
    }

    if (pathname === "/api/logout" && request.method === "POST") {
      return json(
        { ok: true },
        200,
        { "Set-Cookie": `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=0` }
      );
    }

    // ─── Public Image Serving (from KV with 1-year immutable cache) ───
    if (pathname.startsWith("/api/img/") && request.method === "GET") {
      if (!env.SITE_KV) return new Response("Not Found", { status: 404 });
      const id = pathname.slice("/api/img/".length).replace(/[^a-zA-Z0-9-]/g, "");
      if (!id) return new Response("Bad Request", { status: 400 });
      const { value, metadata } = await env.SITE_KV.getWithMetadata(`img:${id}`, { type: "arrayBuffer" });
      if (!value) return new Response("Image Not Found", { status: 404 });
      return new Response(value, {
        status: 200,
        headers: {
          "Content-Type": (metadata && metadata.contentType) || "image/jpeg",
          "Cache-Control": "public, max-age=31536000, immutable"
        }
      });
    }

    // ─── Protected Customer Attachment Download ───
    if (pathname.startsWith("/api/file/") && request.method === "GET") {
      if (!(await verifySessionToken(request, env))) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }
      if (!env.SITE_KV) return new Response("Not Found", { status: 404 });
      const id = pathname.slice("/api/file/".length).replace(/[^a-zA-Z0-9-]/g, "");
      if (!id) return new Response("Bad Request", { status: 400 });
      const { value, metadata } = await env.SITE_KV.getWithMetadata(`file:${id}`, { type: "arrayBuffer" });
      if (!value) return new Response("File Not Found", { status: 404 });
      const filename = sanitizeFilename((metadata && metadata.filename) || `artwork-${id}`);
      return new Response(value, {
        status: 200,
        headers: {
          "Content-Type": (metadata && metadata.contentType) || "application/octet-stream",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "private, max-age=3600"
        }
      });
    }

    // ─── Protected Admin Image Upload (stores separately in KV img:<uuid>) ───
    if (pathname === "/api/upload" && request.method === "POST") {
      if (!(await verifySessionToken(request, env))) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }
      if (!env.SITE_KV) return json({ ok: false, error: "KV not configured" }, 503);

      const ct = request.headers.get("Content-Type") || "";
      if (!ct.includes("multipart/form-data")) {
        return json({ ok: false, error: "Expected multipart/form-data" }, 400);
      }
      const fd = await request.formData();
      const file = fd.get("file");
      if (!file || typeof file === "string") {
        return json({ ok: false, error: "No file provided" }, 400);
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return json({ ok: false, error: "Image too large (max 1 MB after compression)" }, 413);
      }
      const contentType = file.type || "image/jpeg";
      if (!contentType.startsWith("image/")) {
        return json({ ok: false, error: "Only image files are allowed" }, 400);
      }

      const id = crypto.randomUUID();
      const buf = await file.arrayBuffer();
      await env.SITE_KV.put(`img:${id}`, buf, {
        metadata: { contentType, filename: sanitizeFilename(file.name), size: buf.byteLength }
      });
      return json({ ok: true, id, url: `/api/img/${id}`, size: buf.byteLength });
    }

    // ─── Public Storefront Read Endpoints ───
    if (pathname === "/api/site" && request.method === "GET") {
      const kvData = env.SITE_KV ? await env.SITE_KV.get("site") : null;
      if (kvData) {
        return new Response(kvData, {
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" }
        });
      }
      const fallback = await readStaticJson(env, request.url, "/data/site.json");
      if (fallback) {
        return new Response(fallback, {
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" }
        });
      }
      return json(null, 404);
    }

    if (pathname === "/api/news" && request.method === "GET") {
      const kvData = env.SITE_KV ? await env.SITE_KV.get("news") : null;
      if (kvData) {
        return new Response(kvData, {
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" }
        });
      }
      const fallback = await readStaticJson(env, request.url, "/data/news.json");
      return new Response(fallback || "[]", {
        headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" }
      });
    }

    // ─── Public Inquiry Submission (Honeypot + Turnstile + Attachment + Webhook/Resend) ───
    if (pathname === "/api/inquiries" && request.method === "POST") {
      if (!env.SITE_KV) return json({ ok: false, error: "KV not configured" }, 503);

      const ct = request.headers.get("Content-Type") || "";
      let entry = {};
      let artworkFile = null;
      let turnstileToken = "";
      let honeypot = "";

      if (ct.includes("multipart/form-data")) {
        const fd = await request.formData();
        honeypot = String(fd.get("website") || "").trim();
        turnstileToken = String(fd.get("cf-turnstile-response") || fd.get("turnstileToken") || "").trim();
        entry = {
          reference: String(fd.get("reference") || `BD-${Math.floor(100000 + Math.random() * 900000)}`).slice(0, 32),
          name: String(fd.get("name") || "").trim().slice(0, 100),
          contact: String(fd.get("contact") || "").trim().slice(0, 140),
          product: String(fd.get("product") || "").trim().slice(0, 120),
          quantity: String(fd.get("quantity") || "").trim().slice(0, 32),
          notes: String(fd.get("notes") || "").trim().slice(0, 2000)
        };
        const f = fd.get("artwork");
        if (f && typeof f !== "string" && f.size > 0) artworkFile = f;
      } else {
        const body = await request.json().catch(() => null);
        if (!body) return json({ ok: false, error: "Invalid request" }, 400);
        honeypot = String(body.website || "").trim();
        turnstileToken = String(body.turnstileToken || "").trim();
        entry = {
          reference: String(body.reference || `BD-${Math.floor(100000 + Math.random() * 900000)}`).slice(0, 32),
          name: String(body.name || "").trim().slice(0, 100),
          contact: String(body.contact || "").trim().slice(0, 140),
          product: String(body.product || "").trim().slice(0, 120),
          quantity: String(body.quantity || "").trim().slice(0, 32),
          notes: String(body.notes || "").trim().slice(0, 2000),
          artworkName: String(body.artworkName || "").trim().slice(0, 120)
        };
      }

      // Honeypot hit → pretend success silently so bots don't retry
      if (honeypot) {
        return json({ ok: true, reference: entry.reference });
      }

      if (!entry.name || !entry.contact) {
        return json({ ok: false, error: "Name and contact are required" }, 400);
      }

      // Turnstile verification (when TURNSTILE_SECRET_KEY is configured)
      const ip = request.headers.get("CF-Connecting-IP") || "";
      const humanOk = await verifyTurnstile(turnstileToken, env.TURNSTILE_SECRET_KEY, ip);
      if (!humanOk) {
        return json({ ok: false, error: "Human verification failed. Please retry." }, 403);
      }

      // Store uploaded customer artwork file in KV separately
      let artworkId = "";
      let artworkName = entry.artworkName || "";
      if (artworkFile) {
        if (artworkFile.size > MAX_FILE_BYTES) {
          return json({ ok: false, error: "Attachment exceeds 5 MB limit" }, 413);
        }
        artworkId = crypto.randomUUID();
        artworkName = sanitizeFilename(artworkFile.name);
        const buf = await artworkFile.arrayBuffer();
        await env.SITE_KV.put(`file:${artworkId}`, buf, {
          metadata: {
            contentType: artworkFile.type || "application/octet-stream",
            filename: artworkName,
            size: buf.byteLength
          }
        });
      }

      const record = {
        ...entry,
        artworkId,
        artworkName,
        status: "待跟进",
        followUpNote: "",
        time: new Date().toISOString().slice(0, 16).replace("T", " ")
      };

      const list = JSON.parse((await env.SITE_KV.get("inquiries")) || "[]");
      list.unshift(record);
      await env.SITE_KV.put("inquiries", JSON.stringify(list.slice(0, 500)));

      // Dual-channel async notification (non-blocking)
      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(Promise.allSettled([
          notifyWebhook(env, record, origin),
          notifyResend(env, record, origin)
        ]));
      }

      return json({ ok: true, reference: record.reference, artworkId });
    }

    // ─── Protected Admin CRUD Endpoints ───
    if (["/api/site", "/api/news", "/api/inquiries"].includes(pathname)) {
      if (!(await verifySessionToken(request, env))) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }
      if (!env.SITE_KV) return json({ ok: false, error: "KV not configured" }, 503);

      if (pathname === "/api/inquiries" && request.method === "GET") {
        const data = (await env.SITE_KV.get("inquiries")) || "[]";
        return new Response(data, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
      }

      if (request.method === "PUT") {
        const key = pathname.replace("/api/", "");
        const raw = await request.text();
        try {
          JSON.parse(raw);
        } catch {
          return json({ ok: false, error: "Invalid JSON payload" }, 400);
        }
        // Guard against stuffing huge base64 images directly into site.json / news.json
        if (raw.includes("data:image/") && raw.length > 350000) {
          return json({ ok: false, error: "Please upload images via /api/upload instead of embedding large Base64" }, 413);
        }
        await env.SITE_KV.put(key, raw);
        return json({ ok: true });
      }
    }

    // ─── Protected One-Click Backup & Restore ───
    if (pathname === "/api/backup" && request.method === "GET") {
      if (!(await verifySessionToken(request, env))) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }
      if (!env.SITE_KV) return json({ ok: false, error: "KV not configured" }, 503);
      const site = JSON.parse((await env.SITE_KV.get("site")) || (await readStaticJson(env, request.url, "/data/site.json")) || "null");
      const news = JSON.parse((await env.SITE_KV.get("news")) || (await readStaticJson(env, request.url, "/data/news.json")) || "[]");
      const inquiries = JSON.parse((await env.SITE_KV.get("inquiries")) || "[]");
      return new Response(
        JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), site, news, inquiries }, null, 2),
        {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition": `attachment; filename="bagdrop-backup-${new Date().toISOString().slice(0, 10)}.json"`,
            "Cache-Control": "no-store"
          }
        }
      );
    }

    if (pathname === "/api/restore" && request.method === "POST") {
      if (!(await verifySessionToken(request, env))) {
        return json({ ok: false, error: "Unauthorized" }, 401);
      }
      if (!env.SITE_KV) return json({ ok: false, error: "KV not configured" }, 503);
      const body = await request.json().catch(() => null);
      if (!body || typeof body !== "object") {
        return json({ ok: false, error: "Invalid backup file" }, 400);
      }
      if (body.site && typeof body.site === "object") {
        await env.SITE_KV.put("site", JSON.stringify(body.site));
      }
      if (Array.isArray(body.news)) {
        await env.SITE_KV.put("news", JSON.stringify(body.news));
      }
      if (Array.isArray(body.inquiries)) {
        await env.SITE_KV.put("inquiries", JSON.stringify(body.inquiries));
      }
      return json({ ok: true });
    }

    // ─── Serve Static Site Assets ───
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not Found", { status: 404 });
  }
};
