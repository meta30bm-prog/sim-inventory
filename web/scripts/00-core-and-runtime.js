/* SIM Inventory — proteção global contra falhas de runtime e inicialização. */
(function(){
  "use strict";
  const recent=[];
  let shown=false;
  function record(kind,message,source,line,column){
    const item={kind:String(kind||"error"),message:String(message||"Falha inesperada"),source:String(source||""),line:Number(line)||0,column:Number(column)||0,at:new Date().toISOString()};
    recent.push(item);if(recent.length>20)recent.shift();
    window.__SIM_APP_DIAGNOSTICS__=recent;
    console.error("[SIM Inventory]",item);
    if(shown)return;shown=true;
    const reveal=()=>{
      if(!document.body)return;
      let panel=document.getElementById("sim-runtime-error");
      if(!panel){panel=document.createElement("section");panel.id="sim-runtime-error";panel.setAttribute("role","alert");panel.style.cssText="position:fixed;z-index:20000;left:16px;right:16px;bottom:16px;max-width:760px;margin:auto;padding:16px 18px;border:1px solid #e7a09b;border-radius:14px;background:#fff5f4;color:#7f211c;box-shadow:0 12px 38px #0003;font:14px/1.5 system-ui,sans-serif";document.body.appendChild(panel)}
      panel.replaceChildren();
      const title=document.createElement("strong");title.textContent="O SIM Inventory encontrou uma falha inesperada.";
      const detail=document.createElement("p");detail.style.cssText="margin:6px 0 12px;overflow-wrap:anywhere";detail.textContent=item.message+" A tela pode continuar parcialmente disponível; seus dados no banco não são apagados por este aviso.";
      const retry=document.createElement("button");retry.type="button";retry.textContent="Recarregar página";retry.style.cssText="padding:9px 13px;border:0;border-radius:8px;background:#9d3029;color:white;font-weight:700;cursor:pointer";retry.addEventListener("click",()=>location.reload());
      panel.append(title,detail,retry);
    };
    if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",reveal,{once:true});else reveal();
  }
  window.addEventListener("error",function(event){record("window.error",event.message,event.filename,event.lineno,event.colno)},true);
  window.addEventListener("unhandledrejection",function(event){const reason=event.reason;record("unhandledrejection",reason&&reason.message?reason.message:String(reason))});
  window.addEventListener("DOMContentLoaded",function(){
    const required=["sidebar","nav","content","pageTitle","crumb","today","themeToggle","menuBtn","modalBackdrop","chipForm","loginBackdrop","loginForm","toast"];
    const missing=required.filter(id=>!document.getElementById(id));
    if(missing.length)record("dom-integrity","Elementos obrigatórios ausentes: "+missing.join(", "));
  },{once:true});
})();
"use strict";
const KEY="sim-inventory-web-v1";
const $=id=>document.getElementById(id);

// Contrato mínimo do DOM: impede que uma alteração de HTML deixe a aplicação
// iniciar pela metade e falhar somente quando o usuário clicar em algum botão.
const REQUIRED_BOOT_IDS=[
  "sidebar","nav","content","pageTitle","crumb","today","themeToggle","menuBtn",
  "modalBackdrop","chipForm","loginBackdrop","loginForm","toast","closeModal",
  "cancelModal","boxSelect","compSelect","positionSelect","stock","logoutBtn",
  "loginError","loginPassword","chipId","formError","modalTitle","phone","operator",
  "owner","iccid","status","notes","farolAccount","farolInbox","farolLinks",
  "bmName","bmId","banStatus","banDate","banNote"
];
const missingBootIds=REQUIRED_BOOT_IDS.filter(id=>!$(id));
if(missingBootIds.length){
  throw new Error("Estrutura HTML incompleta. Elementos obrigatórios ausentes: "+missingBootIds.join(", "));
}

// Requisições com limite de tempo: uma conexão pendurada não deve deixar a tela
// indefinidamente em estado de salvamento/carregamento.
function fetchWithTimeout(url,options={},timeoutMs=20000){
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),timeoutMs);
  return fetch(url,{...options,signal:controller.signal}).finally(()=>window.clearTimeout(timer));
}
// Camada de armazenamento resiliente: evita que bloqueios do navegador derrubem a aplicação.
const safeStorage=(()=>{const volatile=new Map();return{get(key){try{const value=window.localStorage.getItem(key);if(value!==null)volatile.set(key,value);return value??volatile.get(key)??null}catch{return volatile.get(key)??null}},set(key,value){const text=String(value);volatile.set(key,text);try{window.localStorage.setItem(key,text);return true}catch{return false}},remove(key){volatile.delete(key);try{window.localStorage.removeItem(key);return true}catch{return false}}}})();

const weekdays=["SEG","TER","QUA","QUI","SEX","SAB","DOM"];
const shifts=["Manhã","Tarde","Noite","Suporte"];
const PAGE_KEY="sim-inventory-current-page-v1";
const validPages=["dashboard","inventory","chips","boxes","search","moves","reports"];
let db=load(),page=validPages.includes(safeStorage.get(PAGE_KEY))?safeStorage.get(PAGE_KEY):"dashboard",selectedComp=4,selectedPosition=1,searchTerm="",cloudReady=false;
const THEME_KEY="sim-inventory-theme-v1";
function applyTheme(theme){
  const dark=theme==="dark";
  document.documentElement.dataset.theme=dark?"dark":"light";
  document.body.classList.toggle("dark-theme",dark);
  document.documentElement.style.colorScheme=dark?"dark":"light";
  const btn=document.getElementById("themeToggle");
  if(btn){
    btn.setAttribute("aria-label",dark?"Ativar modo claro":"Ativar modo escuro");
    btn.setAttribute("aria-pressed",String(dark));
    btn.title=dark?"Ativar modo claro":"Ativar modo escuro";
  }
  const themeColor=document.querySelector('meta[name="theme-color"]');
  if(themeColor)themeColor.setAttribute("content",dark?"#0b1424":"#f4f7fc");
}
function toggleTheme(){
  const next=document.body.classList.contains("dark-theme")?"light":"dark";
  safeStorage.set(THEME_KEY,next);
  applyTheme(next);
}
applyTheme(safeStorage.get(THEME_KEY)||"light");

function ensureRawStock(){if(!db.rawStock)db.rawStock={purchased:0,activatedUnused:0,movements:[]};if(!Number.isFinite(Number(db.rawStock.purchased)))db.rawStock.purchased=0;if(!Number.isFinite(Number(db.rawStock.activatedUnused)))db.rawStock.activatedUnused=0;if(!Array.isArray(db.rawStock.movements))db.rawStock.movements=[]}ensureRawStock();
let compartments=[];
function rebuildCompartments(){
  if(!Array.isArray(db.boxes)||!db.boxes.length)db.boxes=[{id:1,name:"Caixa 01"}];
  compartments=db.boxes.flatMap(box=>shifts.flatMap((shift,r)=>weekdays.map((day,c)=>({id:(Number(box.id)-1)*28+r*7+c+1,label:day+" – "+shift,day,shift,row:r+1,col:c+1,boxId:Number(box.id),capacity:40}))));
}
rebuildCompartments();

function emptyState(){return{chips:[],moves:[],boxes:[{id:1,name:"Caixa 01"}],compartmentLabels:{},rawStock:{purchased:0,activatedUnused:0,movements:[]},postits:[]}}
function isObj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
function sText(v){return typeof v==="string"?v:(typeof v==="number"&&Number.isFinite(v)?String(v):"")}
function sInt(v){return Number.isInteger(v)?v:(typeof v==="string"&&/^\d+$/.test(v)?Number(v):null)}
function sNum(v,d){const n=typeof v==="boolean"||v===null||v===""?NaN:Number(v);return Number.isFinite(n)?n:d}
function sanitizeChip(c){
  if(!isObj(c)||!(typeof c.id==="string"||typeof c.id==="number")||!String(c.id).trim())return null;
  const o={...c};o.id=String(c.id);o.phone=sText(c.phone);
  o.stock=["nao_ativado","ativado","utilizado"].includes(c.stock)?c.stock:"utilizado";
  o.status=["disponivel","em_uso","bloqueado","retirado"].includes(c.status)?c.status:"disponivel";
  for(const f of ["operator","owner","iccid","notes","farolAccount","farolInbox","bmName","banNote","banSource","farolSyncedAt","createdAt","updatedAt"])if(f in o)o[f]=sText(o[f]);
  if("bmId" in o){o.bmId=sText(o.bmId).trim();if(!/^\d{1,30}$/.test(o.bmId))o.bmId=""}
  if("banDate" in o){o.banDate=sText(o.banDate);if(o.banDate&&Number.isNaN(Date.parse(o.banDate)))o.banDate=""}
  if("banStatus" in o)o.banStatus=["","ok","limitado","restrito","banido","desativado"].includes(o.banStatus)?o.banStatus:"";
  for(const f of ["boxId","compartmentId","position"])if(f in o)o[f]=sInt(o[f]);
  for(const f of ["farolLinks","farolLinksRemoved"])if(f in o)o[f]=Array.isArray(o[f])?o[f].filter(x=>typeof x==="string"):[];
  if("manualFields" in o&&!isObj(o.manualFields))o.manualFields={};
  return o}
function sanitizeState(raw){
  if(!isObj(raw))return emptyState();
  const seen=new Set(),chips=[];
  for(const c of Array.isArray(raw.chips)?raw.chips:[]){const o=sanitizeChip(c);if(o&&!seen.has(o.id)){seen.add(o.id);chips.push(o)}}
  const moves=(Array.isArray(raw.moves)?raw.moves:[]).filter(isObj).map(m=>{const o={...m,action:sText(m.action),phone:sText(m.phone),from:sText(m.from),to:sText(m.to),date:sText(m.date)};if("id" in o)o.id=sText(o.id);return o});
  const bseen=new Set(),boxes=[];
  for(const b of Array.isArray(raw.boxes)?raw.boxes:[]){if(!isObj(b))continue;const id=sInt(b.id),name=sText(b.name);if(!id||id<1||!name.trim()||bseen.has(id))continue;bseen.add(id);boxes.push({...b,id,name})}
  if(!boxes.length)boxes.push({id:1,name:"Caixa 01"});
  const r=isObj(raw.rawStock)?raw.rawStock:{};
  const rawStock={...r,purchased:Math.max(0,sNum(r.purchased,0)),activatedUnused:Math.max(0,sNum(r.activatedUnused,0)),movements:(Array.isArray(r.movements)?r.movements:[]).filter(isObj).map(m=>({...m,action:sText(m.action),date:sText(m.date),quantity:sNum(m.quantity,0),purchased:sNum(m.purchased,0),activatedUnused:sNum(m.activatedUnused,0)}))};
  const compartmentLabels=isObj(raw.compartmentLabels)?Object.fromEntries(Object.entries(raw.compartmentLabels).filter(([k,v])=>/^\d+$/.test(k)&&typeof v==="string").map(([k,v])=>[k,v.trim().slice(0,40)]).filter(([,v])=>v)):{};
  return{chips,moves,boxes,compartmentLabels,rawStock,postits:Array.isArray(raw.postits)?raw.postits:[]}}
function load(){try{const d=JSON.parse(safeStorage.get(KEY));return isObj(d)?sanitizeState(d):emptyState()}catch{return emptyState()}}
var serverVersion=0,authRequired=false,saveChain=Promise.resolve(),saveEpoch=0,allowShrinkNext=false,toastTimer=0,holdToasts=0,heldToast=null,discardHeld=false,lastSavedJson="";
function saveLocal(){try{safeStorage.set(KEY,JSON.stringify(db))}catch{}}
function requireCloud(){if(cloudReady)return true;showToast("Sem conexão com o banco de dados: edição bloqueada para não perder dados. Recarregue a página.",7000,true);return false}
// O toast de sucesso que vem logo depois de save() fica retido até o servidor confirmar; se falhar, é descartado.
function save(){
  saveLocal();
  if(!cloudReady){showToast("Sem conexão com o banco: esta alteração NÃO foi salva.",7000,true);discardHeld=true;setTimeout(()=>{discardHeld=false},0);return}
  const shrink=allowShrinkNext;allowShrinkNext=false;const epoch=saveEpoch;
  holdToasts++;
  saveChain=saveChain.then(()=>epoch===saveEpoch?pushState(shrink):false).catch(()=>false).then(ok=>{holdToasts--;if(holdToasts===0){const h=heldToast;heldToast=null;if(ok&&h)showToast(h.s,h.ms,true)}});
}
function revertToSaved(){if(!lastSavedJson)return;try{db=sanitizeState(JSON.parse(lastSavedJson));rebuildCompartments();saveLocal();render()}catch{}}
async function pushState(shrink){
  setCloudStatus("Salvando…");
  const body=JSON.stringify(db);
  try{
    const r=await fetchWithTimeout("/api/state"+(shrink?"?allowShrink=1":""),{method:"PUT",headers:{"Content-Type":"application/json","If-Match":String(serverVersion)},credentials:"same-origin",body});
    const data=await r.json().catch(()=>({}));
    if(r.ok){serverVersion=Number(data.version)||serverVersion;lastSavedJson=body;setCloudStatus("Sincronizado com o banco de dados");return true}
    if(r.status===401){saveEpoch++;heldToast=null;needLogin("Sessão expirada. Entre de novo e refaça a alteração.");showToast("Sessão expirada: sua última alteração NÃO foi salva. Entre de novo e refaça.",10000,true);return false}
    const msg=r.status===409?"CONFLITO: os dados foram alterados por outra pessoa ou aba. Sua última alteração NÃO foi salva. Recarreguei os dados atuais; confira e refaça a alteração.":((data.error||"Não foi possível salvar no banco.")+" A alteração NÃO foi salva; descartei a alteração e voltei ao último estado salvo.");
    await recoverFromFailure(msg);return false;
  }catch(e){await recoverFromFailure("Falha de conexão: a última alteração NÃO foi salva e foi descartada.");return false}
}
async function recoverFromFailure(msg){
  saveEpoch++;heldToast=null;
  const ok=await loadFromServer();
  if(!ok)revertToSaved();
  showToast(msg+(ok?"":" Não consegui recarregar os dados; edição bloqueada."),12000,true);
  setCloudStatus(ok?"Última alteração não foi salva":"Banco de dados indisponível",true);
}
function applyState(state){db=sanitizeState(state);rebuildCompartments();saveLocal();lastSavedJson=JSON.stringify(db)}
async function loadFromServer(){
  try{
    const response=await fetchWithTimeout("/api/state",{credentials:"same-origin",cache:"no-store"});
    const data=await response.json().catch(()=>({}));
    if(response.status===401){needLogin();return false}
    if(!response.ok||!data.state)throw new Error(data.error||"Banco de dados indisponível");
    authRequired=!!data.authRequired;serverVersion=Number(data.version)||0;applyState(data.state);
    cloudReady=true;document.body.classList.remove("offline");render();return true;
  }catch(e){cloudReady=false;document.body.classList.add("offline");return false}
}
function setCloudStatus(message,isError){
  const el=document.querySelector(".local-status");if(!el)return;
  el.classList.toggle("error",!!isError);
  const title=el.querySelector("b"),detail=el.querySelector("small");
  if(title)title.textContent=message;
  if(detail)detail.textContent=authRequired?"Acesso protegido por senha":"Acesso público, sem senha";
  const lb=$("logoutBtn");if(lb)lb.hidden=!authRequired;
}
function needLogin(msg){
  cloudReady=false;authRequired=true;db=emptyState();rebuildCompartments();try{safeStorage.remove(KEY)}catch{}
  document.body.classList.add("offline");$("loginBackdrop").hidden=false;$("loginError").textContent=msg||"";
  setCloudStatus("Acesso protegido — entre com a senha");render();
  const pw=$("loginPassword");if(pw)pw.focus();
}
async function initializeCloud(){
  try{
    const response=await fetchWithTimeout("/api/state",{credentials:"same-origin",cache:"no-store"});
    const data=await response.json().catch(()=>({}));
    if(response.status===401){needLogin();return}
    if(!response.ok)throw new Error(data.error||"Banco de dados indisponível");
    authRequired=!!data.authRequired;serverVersion=Number(data.version)||0;
    $("loginBackdrop").hidden=true;
    if(data.state){applyState(data.state);cloudReady=true}
    else{
      const local=db.chips.length;
      if(local&&confirm("A base central está vazia, mas este navegador guarda "+local+" chip(s). Enviar esses dados para a base central?\n\nOK = enviar · Cancelar = começar com a base vazia.")){cloudReady=true;saveLocal();await pushState(false)}
      else{db=emptyState();rebuildCompartments();saveLocal();cloudReady=true}
    }
    document.body.classList.remove("offline");
    setCloudStatus("Banco de dados conectado");
    render();
  }catch(error){
    cloudReady=false;document.body.classList.add("offline");
    setCloudStatus("Banco de dados indisponível — somente leitura",true);
    showToast((error.message||"Falha ao conectar")+" Edição bloqueada até reconectar.",8000,true);
  }
}
