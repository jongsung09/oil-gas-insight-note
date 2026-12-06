import fs from "node:fs";
const mod = fs.readFileSync("src/feedback.js", "utf8").replace(/^export /gm, "");
const html = fs.readFileSync("demo/template.html", "utf8").replace("/*__MODULE__*/", () => mod);
fs.writeFileSync("demo/feedback_demo.html", html);
console.log("demo built", html.length);
