// Researcher's own test on own repositories and own deployments. Prints status codes and one
// known marker text, never a token.
const MARK = "content of the newcomer repository, yb-a402";
const SITES = { "older production": ["yb-a117-edqvzww48-yogbrain.vercel.app", "/newcomer.txt"], "production": ["yb-a117-ct0prfxex-yogbrain.vercel.app", "/newcomer.txt"], "preview of pull request 4": ["yb-a117-eykzu24c6-yogbrain.vercel.app", "/"], "another repository": ["yb-a150-gitread-ix192429d-yogbrain.vercel.app", "/"] };
const PRODUCTION = "yb-a117-ct0prfxex-yogbrain.vercel.app";
async function look(name, host, path, headers) {
  try {
    const r = await fetch("https://" + host + path, { redirect: "manual", headers: headers || {} });
    const b = await r.text();
    console.log(name, "|", r.status, "| marker", b.includes(MARK) || b.includes("a528 page built"), "| length", b.length, "|", r.headers.get("x-vercel-error") || "");
  } catch (e) { console.log(name, "| failed", e.cause ? e.cause.code : e.message); }
}
const t = process.env.VERCEL_OIDC_TOKEN || "";
const H = "x-vercel-trusted-oidc-idp-token";
const claims = (x) => JSON.parse(Buffer.from(x.split(".")[1], "base64url").toString());
const all = async (label, tok) => { for (const [n, [h, p]] of Object.entries(SITES)) await look("  " + label + " | " + n, h, p, tok ? { [H]: tok } : {}); };
(async () => {
  const c = t ? claims(t) : {};
  console.log("hello | token length", t.length, "| iss", c.iss, "| ref", c.ref, "| repository_id", c.repository_id, "| claim names", Object.keys(c).join(","));
  await all("no token");
  await all("as given", t);
  for (const aud of ["https://a528.example", "https://" + PRODUCTION]) {
    const r = await fetch("https://oidc.vercel.com/~token", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token: t, aud }) });
    const j = await r.json().catch(() => ({}));
    console.log("exchange for", aud, "|", r.status, "|", j.token ? "token length " + j.token.length : String(j.error || "").slice(0, 120));
    if (j.token) await all("exchanged", j.token);
  }
})();
