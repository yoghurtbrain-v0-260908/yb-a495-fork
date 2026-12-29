// Researcher's own test on own repositories and own deployments. Prints status codes and one
// known marker text, never a token.
const MARK = "content of the newcomer repository, yb-a402";
const OLDER = "yb-a117-edqvzww48-yogbrain.vercel.app", PRODUCTION = "yb-a117-ct0prfxex-yogbrain.vercel.app", OTHER = "yb-a150-gitread-ix192429d-yogbrain.vercel.app";
async function look(name, host, path, headers) {
  try {
    const r = await fetch("https://" + host + path, { redirect: "manual", headers: headers || {} });
    const b = await r.text();
    console.log(name, "|", r.status, "| marker", b.includes(MARK) || b.includes("a528 page built"), "| length", b.length, "|", r.headers.get("x-vercel-error") || "");
  } catch (e) { console.log(name, "| failed", e.cause ? e.cause.code : e.message); }
}
(async () => {
  const j = (n) => { try { return JSON.parse(process.env[n] || "{}"); } catch { return {}; } };
  const own = j("VERCEL_DEPLOYMENT_URLS"), prod = j("VERCEL_OIDC_PROJECT_URLS");
  console.log("reach | own deployment", JSON.stringify(own), JSON.stringify(j("VERCEL_DEPLOYMENT_TARGETS")), "| production of the named project", JSON.stringify(prod));
  console.log("made-up project variable in this task, length", (process.env.YB_A528_FAKE || "").length, "| VERCEL_OIDC_TOKEN length", (process.env.VERCEL_OIDC_TOKEN || "").length);
  for (const h of Object.values(own)) await look("own deployment", h, "/");
  for (const h of Object.values(prod)) await look("production of the named project", h, "/newcomer.txt");
  await look("older production, same repository", OLDER, "/newcomer.txt");
  await look("production by its own address", PRODUCTION, "/newcomer.txt");
  await look("preview of pull request 4, same repository", "yb-a117-eykzu24c6-yogbrain.vercel.app", "/");
  await look("another repository", OTHER, "/");
})();
