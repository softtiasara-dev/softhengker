function toBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function onRequest(context) {
  const { request, env } = context;
  const username = env.SITE_USERNAME;
  const password = env.SITE_PASSWORD;

  // Fail closed until both secrets are configured in Cloudflare Pages.
  if (!username || !password) {
    return new Response("Site password is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const expected = "Basic " + toBase64Utf8(username + ":" + password);
  const supplied = request.headers.get("Authorization") || "";

  if (supplied !== expected) {
    return new Response("Password required.", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Birthday Website", charset="UTF-8"',
        "Cache-Control": "no-store",
      },
    });
  }

  return context.next();
}
