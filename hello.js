// Researcher's own test on own repositories and own deployments. Prints status codes and one
// known marker text, never a token.
const MARK = "content of the newcomer repository, yb-a402";
const PREVIEW = "yb-a117-edqvzww48-yogbrain.vercel.app", PRODUCTION = "yb-a117-ct0prfxex-yogbrain.vercel.app", OTHER = "yb-a150-gitread-ix192429d-yogbrain.vercel.app";
async function look(name, host, path, headers) {
  try {
    const r = await fetch("https://" + host + path, { redirect: "manual", headers: headers || {} });
    const b = await r.text();
    console.log(name, "|", r.status, "| marker", b.includes(MARK), "| length", b.length, "|", r.headers.get("x-vercel-error") || "");
  } catch (e) { console.log(name, "| failed", e.cause ? e.cause.code : e.message); }
}
const t = process.env.VERCEL_OIDC_TOKEN || "";
const H = "x-vercel-trusted-oidc-idp-token";
const claims = (x) => JSON.parse(Buffer.from(x.split(".")[1], "base64url").toString());
(async () => {
  console.log("hello | token length", t.length, "| ref", t && claims(t).ref, "| repository_id", t && claims(t).repository_id);
  await look("preview, no token", PREVIEW, "/newcomer.txt");
  await look("production, no token", PRODUCTION, "/newcomer.txt");
  await look("preview, token as given", PREVIEW, "/newcomer.txt", { [H]: t });
  await look("production, token as given", PRODUCTION, "/newcomer.txt", { [H]: t });
  for (const aud of ["https://a528.example", "https://" + PRODUCTION, "sts.amazonaws.com"]) {
    const r = await fetch("https://oidc.vercel.com/~token", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: t, aud }) });
    const j = await r.json().catch(() => ({}));
    console.log("exchange for", aud, "|", r.status, "|", j.token ? "token length " + j.token.length + " aud " + JSON.stringify(claims(j.token).aud) : String(j.error || "").slice(0, 120));
    if (!j.token) continue;
    await look("  preview, exchanged", PREVIEW, "/newcomer.txt", { [H]: j.token });
    await look("  production, exchanged", PRODUCTION, "/newcomer.txt", { [H]: j.token });
    await look("  another repository, exchanged", OTHER, "/", { [H]: j.token });
  }
})();
