// 완성본 HTML 에 평가 브리지를 붙인다:  node patch/build_patch.mjs <원본.html> <결과.html>
import fs from "node:fs";
const [src, out] = process.argv.slice(2);
const orig = fs.readFileSync(src, "utf8");
if (orig.includes("__fb")) throw new Error("이미 브리지가 붙어 있습니다");
const mod = fs.readFileSync(new URL("../src/feedback.js", import.meta.url), "utf8").replace(/^export /gm, "");
const bridge = fs.readFileSync(new URL("./bridge.js", import.meta.url), "utf8");
const tag = "<script>\n/* feedback-kit v1 */\n" + mod + "\n" + bridge + "\n</script>\n";
const i = orig.lastIndexOf("</body>");
if (i < 0) throw new Error("</body> 를 찾지 못했습니다");
fs.writeFileSync(out, orig.slice(0, i) + tag + orig.slice(i));
console.log("patched:", out, (fs.statSync(out).size / 1024).toFixed(0) + "KB (+" + ((fs.statSync(out).size - fs.statSync(src).size) / 1024).toFixed(1) + "KB)");
