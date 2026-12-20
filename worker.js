/**
 * Cloudflare Worker API Backend for BAGDROP. (Real Cloud CMS + Inquiries Inbox)
 * To activate real cloud persistence in Cloudflare Dashboard:
 *   1. Create a KV Namespace named e.g. `BAGDROP_KV` and bind it to this Worker as `SITE_KV`.
 *   2. Add an encrypted Secret `ADMIN_PASSWORD` (e.g. your strong client password).
 *   3. Point Worker entrypoint to `worker.js` with static assets directory `.`.
 */
const COOKIE_NAME = "bd_admin_session";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

function getCookie(req, name) {
  const raw = req.headers.get("Cookie") || "";
  const hit = raw.split(";").map((s) => s.trim()).find((s) => s.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : "";
}

function isAuthed(req, env) {
  if (!env.ADMIN_PASSWORD) return false;
  return getCookie(req, COOKIE_NAME) === env.ADMIN_PASSWORD;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/api/health") {
      return json({ cloud: Boolean(env.SITE_KV && env.ADMIN_PASSWORD) });
    }

    if (pathname === "/api/login" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (!env.ADMIN_PASSWORD || body.password !== env.ADMIN_PASSWORD) {
        return json({ ok: false, error: "Invalid password" }, 401);
      }
      return json(
        { ok: true },
        200,
        { "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(env.ADMIN_PASSWORD)}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=86400` }
      );
    }

    if (pathname === "/api/logout" && request.method === "POST") {
      return json({ ok: true }, 200, { "Set-Cookie": `${COOKIE_NAME}=; Path=/; HttpOnly; Max-Age=0` });
    }

    // Public read endpoints for storefront
    if (pathname === "/api/site" && request.method === "GET") {
      const data = env.SITE_KV ? await env.SITE_KV.get("site") : null;
      return data ? new Response(data, { headers: { "Content-Type": "application/json" } }) : json(null, 404);
    }
    if (pathname === "/api/news" && request.method === "GET") {
      const data = env.SITE_KV ? await env.SITE_KV.get("news") : null;
      return data ? new Response(data, { headers: { "Content-Type": "application/json" } }) : json([], 200);
    }

    // Public inquiry submission endpoint (stores into KV inbox)
    if (pathname === "/api/inquiries" && request.method === "POST") {
      if (!env.SITE_KV) return json({ ok: false }, 503);
      const entry = await request.json().catch(() => null);
      if (!entry) return json({ ok: false }, 400);
      const list = JSON.parse((await env.SITE_KV.get("inquiries")) || "[]");
      list.unshift({ ...entry, status: "待跟进", time: new Date().toISOString().slice(0, 16).replace("T", " ") });
      await env.SITE_KV.put("inquiries", JSON.stringify(list.slice(0, 500)));
      return json({ ok: true });
    }

    // Protected admin endpoints
    if (["/api/site", "/api/news", "/api/inquiries"].includes(pathname)) {
      if (!isAuthed(request, env)) return json({ ok: false, error: "Unauthorized" }, 401);
      if (pathname === "/api/inquiries" && request.method === "GET") {
        const data = (await env.SITE_KV.get("inquiries")) || "[]";
        return new Response(data, { headers: { "Content-Type": "application/json" } });
      }
      if (request.method === "PUT") {
        const key = pathname.replace("/api/", "");
        const body = await request.text();
        await env.SITE_KV.put(key, body);
        return json({ ok: true });
      }
    }

    // Serve static site assets
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not Found", { status: 404 });
  }
};
