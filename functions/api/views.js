/**
 * GET /api/views?path=/foo/&read=1
 * - Increments PAGE_VIEWS KV for path (unless read=1)
 * - Returns { path, count }
 *
 * Binding: PAGE_VIEWS (Cloudflare KV)
 */
export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;

  if (!env.PAGE_VIEWS) {
    return json({ error: "PAGE_VIEWS binding missing" }, 503);
  }

  const url = new URL(request.url);
  let path = url.searchParams.get("path") || "/";
  const readOnly = url.searchParams.get("read") === "1";

  path = normalizePath(path);
  if (!path) {
    return json({ error: "invalid path" }, 400);
  }

  const key = "views:" + path;
  const raw = await env.PAGE_VIEWS.get(key);
  let count = parseInt(raw || "0", 10);
  if (!Number.isFinite(count) || count < 0) count = 0;

  if (!readOnly) {
    count += 1;
    waitUntil(env.PAGE_VIEWS.put(key, String(count)));
  }

  return json(
    { path, count },
    200,
    { "Cache-Control": "no-store" }
  );
}

function normalizePath(path) {
  try {
    path = decodeURIComponent(path);
  } catch {
    return null;
  }
  if (!path.startsWith("/") || path.includes("..") || path.length > 200) {
    return null;
  }
  // strip query/hash leftovers
  path = path.split("?")[0].split("#")[0];
  return path;
}

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}
