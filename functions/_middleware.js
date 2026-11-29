export async function onRequest({ request, env, next }) {
  const username = env.SITE_USERNAME;
  const password = env.SITE_PASSWORD;

  // Fail closed if the password secrets have not been configured.
  if (!username || !password) {
    return new Response("Site password is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const expected = "Basic " + btoa(username + ":" + password);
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

  return next();
}
