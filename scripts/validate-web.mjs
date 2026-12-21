import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const jsPath = "web/script.js";
const check = spawnSync(process.execPath, ["--check", jsPath], { encoding: "utf8" });
if (check.status !== 0) {
  console.error("JavaScript syntax error in", jsPath);
  console.error(check.stderr || check.stdout);
  process.exit(check.status || 1);
}
console.log("Syntax OK:", jsPath);

const html = await readFile("web/index.html", "utf8");
const app = await readFile(jsPath, "utf8");
const css = await readFile("web/style.css", "utf8");
const required = [
  ["single application script", html.includes('src="./script.js"') && !html.includes("app.js") && !html.includes("app-runtime-guard.js")],
  ["single stylesheet", html.includes('href="./style.css"') && !html.includes("styles.css")],
  ["runtime guard integrated before app", app.indexOf("window.addEventListener(\"error\"") >= 0 && app.indexOf("Aplicação principal") > app.indexOf("window.addEventListener(\"error\"")],
  ["safe storage wrapper", app.includes("const safeStorage=") && app.includes("safeStorage.get(")],
  ["state sanitization retained", app.includes("function sanitizeState(")],
  ["cloud sync retained", app.includes("async function initializeCloud(") && app.includes("async function pushState(")],
  ["all main pages retained", ["dashboard","inventory","chips","boxes","search","moves","reports"].every(page => app.includes('"'+page+'"'))],
  ["runtime rejection handling active", app.includes("unhandledrejection")],
  ["main stylesheet non-empty", css.length > 1000],
  ["single local frontend assets referenced", (html.match(/<script/g)||[]).length === 1 && html.includes('href="./style.css"')]
];
let failed = false;
for (const [name, ok] of required) {
  console.log((ok ? "PASS" : "FAIL") + ":", name);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
console.log("SIM Inventory three-file frontend smoke checks passed.");

// Frontend assets are intentionally limited to index.html, style.css and script.js.
