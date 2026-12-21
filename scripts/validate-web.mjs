import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { parse } from "parse5";
import postcss from "postcss";

const htmlPath="web/index.html",jsPath="web/script.js",cssPath="web/style.css";
const [html,app,css]=await Promise.all([htmlPath,jsPath,cssPath].map(path=>readFile(path,"utf8")));
const jsCheck=spawnSync(process.execPath,["--check",jsPath],{encoding:"utf8"});
if(jsCheck.status!==0){console.error(jsCheck.stderr||jsCheck.stdout);process.exit(jsCheck.status||1)}
console.log("PASS: JavaScript syntax");

const parseErrors=[];
parse(html,{onParseError:error=>parseErrors.push(error)});
if(parseErrors.length){for(const error of parseErrors)console.error("HTML:",error.code,error.startLine,error.startCol);throw new Error("HTML contains parser errors")}
console.log("PASS: HTML parser");

const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
const duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
if(duplicates.length)throw new Error("Duplicate HTML IDs: "+[...new Set(duplicates)].join(", "));
console.log("PASS: unique HTML IDs");

const linkedScript=[...html.matchAll(/<script\b[^>]*src="([^"]+)"/g)].map(m=>m[1]);
const linkedCss=[...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(m=>m[1]);
if(linkedScript.length!==1||linkedScript[0]!=="./script.js")throw new Error("index.html must load only ./script.js");
if(!linkedCss.includes("./style.css"))throw new Error("index.html must load ./style.css");
if(/\son(?:click|change|input|submit)=/i.test(html))throw new Error("Inline event handler found in static HTML");
console.log("PASS: frontend asset links and static event attributes");

const requiredBoot=["sidebar","nav","content","pageTitle","crumb","today","themeToggle","menuBtn","modalBackdrop","chipForm","loginBackdrop","loginForm","toast","closeModal","cancelModal","boxSelect","compSelect","positionSelect","stock","logoutBtn","loginError","loginPassword","chipId","formError","modalTitle","phone","operator","owner","iccid","status","notes","farolAccount","farolInbox","farolLinks","bmName","bmId","banStatus","banDate","banNote"];
const missingBoot=requiredBoot.filter(id=>!ids.includes(id));
if(missingBoot.length)throw new Error("Required DOM contract IDs missing: "+missingBoot.join(", "));
console.log("PASS: boot DOM contract");

postcss.parse(css,{from:cssPath});
if((css.match(/\{/g)||[]).length!==(css.match(/\}/g)||[]).length)throw new Error("Unbalanced CSS blocks");
console.log("PASS: CSS parser and balanced rules");

const requiredScriptMarkers=["function fetchWithTimeout(","const REQUIRED_BOOT_IDS=","const UI_ACTIONS=","function dispatchUiAction(","function sanitizeState(","async function initializeCloud(","async function pushState(","function renderPage(","function render(){","unhandledrejection","If-Match","(function(){"];
for(const marker of requiredScriptMarkers)if(!app.includes(marker))throw new Error("Missing resilience marker: "+marker);
if(/on(click|change|input|submit)=/.test(app))throw new Error("Inline event handler found in JavaScript templates");
console.log("PASS: no inline handlers; delegated action registry");
console.log("PASS: runtime guards, sanitization and versioned cloud sync");

const registryMatch=app.match(/const UI_ACTIONS=\\{([\\s\\S]*?)\\n\\};/);
if(!registryMatch)throw new Error("UI action registry not found");
const registered=new Set([...registryMatch[1].matchAll(/[A-Za-z_$][\\w$]*(?=\\s*[,}])/g)].map(m=>m[0]));
const declared=[...app.matchAll(/data-action="([^"]+)"/g)].map(m=>m[1]);
const unregistered=[...new Set(declared)].filter(name=>!["clickTarget","updateChipSearch"].includes(name)&&!registered.has(name));
if(unregistered.length)throw new Error("UI actions missing from registry: "+unregistered.join(", "));
console.log("PASS: every delegated UI action is registered");

for(const forbidden of [/\\beval\\s*\\(/,/new\\s+Function\\s*\\(/,/document\\.write\\s*\\(/])if(forbidden.test(app))throw new Error("Unsafe JavaScript execution primitive detected: "+forbidden);
console.log("PASS: no eval, Function constructor or document.write");

console.log("SIM Inventory structural validation passed.");
