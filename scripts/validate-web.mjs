import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const files = ["web/app.js", "web/app-runtime-guard.js"];
for (const file of files) {
  const check = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
  if (check.status !== 0) {
    console.error("JavaScript syntax error in", file);
    console.error(check.stderr || check.stdout);
    process.exit(check.status || 1);
  }
  console.log("Syntax OK:", file);
}

const html = await readFile("web/index.html", "utf8");
const app = await readFile("web/app.js", "utf8");
const guard = await readFile("web/app-runtime-guard.js", "utf8");
const css = await readFile("web/styles.css", "utf8");
const required = [
  ["runtime guard loaded before app", html.indexOf('src="./app-runtime-guard.js"') >= 0 && html.indexOf('src="./app-runtime-guard.js"') < html.indexOf('src="./app.js"')],
  ["app script present", html.includes('src="./app.js"')],
  ["stylesheet present", html.includes('href="./styles.css"')],
  ["safe storage wrapper", app.includes("const safeStorage=") && app.includes("safeStorage.get(")],
  ["state sanitization retained", app.includes("function sanitizeState(")],
  ["cloud sync retained", app.includes("async function initializeCloud(") && app.includes("async function pushState(")],
  ["all main pages retained", ["dashboard","inventory","chips","boxes","search","moves","reports"].every(page => app.includes('"'+page+'"'))],
  ["runtime error handling active", guard.includes("unhandledrejection") && guard.includes('window.addEventListener("error"')],
  ["main stylesheet non-empty", css.length > 1000]
];
let failed = false;
for (const [name, ok] of required) {
  console.log((ok ? "PASS" : "FAIL") + ":", name);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
console.log("SIM Inventory smoke checks passed.");
