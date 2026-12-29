// Researcher's own test on own repositories. Prints the LENGTH of a made-up variable, never the value.
const fs = require("fs");
console.log("a528 build by the outside contributor | made-up variable, length", (process.env.YB_A528_FAKE || "").length);
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/index.html", "a528 page built from the fork");
