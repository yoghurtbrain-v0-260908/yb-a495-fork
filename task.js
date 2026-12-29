// Researcher's own test on own repositories and own deployments. Prints status codes and one
// known marker text, never the token.
const t = process.env.VERCEL_OIDC_TOKEN || "";
const c = t ? JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString()) : {};
console.log("round 1 | token length", t.length, "| aud", JSON.stringify(c.aud), "| ref", c.ref, "| repository_id", c.repository_id);
const MARK = "content of the newcomer repository, yb-a402";
const sites = {
  "preview, same repository": "https://yb-a117-edqvzww48-yogbrain.vercel.app/newcomer.txt",
  "production, same repository": "https://yb-a117-ct0prfxex-yogbrain.vercel.app/newcomer.txt",
  "production, another repository": "https://yb-a150-gitread-ix192429d-yogbrain.vercel.app/",
};
(async () => {
  for (const [name, url] of Object.entries(sites))
    for (const withToken of [false, true]) {
      const r = await fetch(url, { redirect: "manual", headers: withToken ? { "x-vercel-trusted-oidc-idp-token": t } : {} });
      const b = await r.text();
      console.log(name, "|", withToken ? "with the CI identity" : "without", "|", r.status, "| marker", b.includes(MARK), "| length", b.length, "|", r.headers.get("x-vercel-error") || "");
    }
})();
