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


/* Aplicação principal — escopo privado; ações expostas por delegação explícita. */
(function(){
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
  document.body.classList.toggle("dark-theme",dark);
  const btn=document.getElementById("themeToggle");
  if(btn){btn.setAttribute("aria-label",dark?"Ativar modo claro":"Ativar modo escuro");btn.title=dark?"Ativar modo claro":"Ativar modo escuro";}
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
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fmtPhone(v=""){let n=v.replace(/\D/g,"");if(n.length===11)return n.replace(/^(\d{2})(\d{5})(\d{4})$/,"($1) $2-$3");if(n.length===10)return n.replace(/^(\d{2})(\d{4})(\d{4})$/,"($1) $2-$3");return v}
function compDisplayName(comp){return String(db.compartmentLabels?.[String(comp.id)]||comp.label)}
function compName(id){const c=compartments.find(x=>x.id===Number(id));return c?compDisplayName(c):"—"}
function renameComp(id){if(!requireCloud())return;const comp=compartments.find(x=>x.id===Number(id));if(!comp)return;const current=compDisplayName(comp),name=prompt("Nome visual deste compartimento (não altera chips, códigos ou organização):",current);if(name===null)return;const clean=name.trim().slice(0,40);if(clean===comp.label)delete db.compartmentLabels[String(id)];else if(clean)db.compartmentLabels[String(id)]=clean;else delete db.compartmentLabels[String(id)];save();render();showToast("Nome visual do compartimento atualizado.")}
function boxName(id){return db.boxes.find(x=>Number(x.id)===Number(id))?.name||("Caixa "+String(id||1).padStart(2,"0"))}
function createBox(){if(!requireCloud())return;
  const name=prompt("Nome da nova caixa (ex.: Caixa 02):");
  if(!name||!name.trim())return;
  const clean=name.trim();
  if(db.boxes.some(b=>String(b.name).toLowerCase()===clean.toLowerCase())){showToast("Já existe uma caixa com esse nome.");return}
  const id=Math.max(0,...db.boxes.map(b=>Number(b.id)||0))+1;
  db.boxes.push({id,name:clean});rebuildCompartments();save();render();showToast(clean+" criada com 28 compartimentos.");
}
function chipComp(c){return c.compartmentId?compName(c.compartmentId):"—"}
function stats(){return{total:db.chips.length,na:db.chips.filter(c=>c.stock==="nao_ativado").length,act:db.chips.filter(c=>c.stock==="ativado").length,used:db.chips.filter(c=>c.stock==="utilizado").length,uncat:db.chips.filter(c=>c.stock==="utilizado"&&!c.compartmentId).length}}
function setPage(p){if(!validPages.includes(p))p="dashboard";page=p;safeStorage.set(PAGE_KEY,p);

document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===p));$("sidebar").classList.remove("open");render()}
function header(title){$("pageTitle").textContent=title;$("crumb").textContent=title.toLocaleUpperCase("pt-BR")}
function statCard(label,value,icon,note){return `<div class="stat"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong>${esc(value)}</strong><small>${note}</small></div>`}
function dashboard(){const s=stats(),r=db.rawStock,withOwner=db.chips.filter(c=>String(c.owner||"").trim()).length,alerts=[];if(r.purchased<30)alerts.push("Comprados sem uso: "+r.purchased+" unidade(s)");if(r.activatedUnused<30)alerts.push("Ativados sem dono: "+r.activatedUnused+" unidade(s)");return `
<div class="welcome dashboard-welcome"><div><div class="eyebrow">PAINEL DE CONTROLE</div><h2>Visão geral do estoque</h2><p>Acompanhe os saldos e a distribuição dos seus chips.</p></div><button class="btn primary" data-action="openModal" data-action-event="click">＋ Novo chip</button></div>
${alerts.length?'<section class="stock-alert" role="alert"><div class="stock-alert-icon">!</div><div><strong>ATENÇÃO — ESTOQUE ABAIXO DE 30</strong><ul>'+alerts.map(a=>'<li>'+esc(a)+'</li>').join("")+'</ul><small>O alerta desaparece automaticamente quando os dois saldos atingirem 30 ou mais.</small></div></section>':'<section class="stock-ok"><span>✓</span><div><strong>Estoque dentro do limite</strong><small>Os dois saldos de segurança estão em 30 unidades ou mais.</small></div></section>'}
<div class="dashboard-section-head"><div><h3>Indicadores principais</h3><p>Resumo atualizado do estoque</p></div></div>
<div class="dashboard-kpis">${statCard("Comprados sem uso",r.purchased,"□","Aguardando ativação")}${statCard("Ativados sem dono",r.activatedUnused,"◉","Disponíveis para atribuição")}${statCard("Chips com dono",withOwner,"▣","Cadastrados com responsável")}</div>
<div class="dashboard-section-head dashboard-section-spaced"><div><h3>Operação</h3><p>Distribuição atual e atalhos</p></div></div>
<div class="dashboard-grid"><section class="panel"><h3>Distribuição dos chips cadastrados</h3><div class="panel-sub">Somente chips registrados com responsável</div><div class="stock-bars">${[["Não ativados",s.na],["Ativados",s.act],["Utilizados",s.used]].map(([n,v])=>`<div class="bar-row"><span>${n}</span><div class="bar"><i style="width:${s.total?Math.max(1,v/s.total*100):0}%"></i></div><b>${v}</b></div>`).join("")}</div><div class="dashboard-footnote">Chips utilizados sem localização: <b>${s.uncat}</b> <span>·</span> Total cadastrado: <b>${s.total}</b></div></section>
<section class="panel"><h3>Acesso rápido</h3><div class="panel-sub">Atalhos para as tarefas mais comuns</div><div class="quick-actions"><button class="quick" data-action="openModal" data-action-event="click">＋<b>Cadastrar chip</b><small>Adicionar ao estoque</small></button><button class="quick" data-action="setPage" data-action-event="click" data-action-args='["search"]'>⌕<b>Localizar número</b><small>Buscar um chip</small></button><button class="quick" data-action="setPage" data-action-event="click" data-action-args='["boxes"]'>▦<b>Abrir caixas</b><small>Ver compartimentos</small></button><button class="quick" data-action="setPage" data-action-event="click" data-action-args='["reports"]'>▥<b>Relatórios</b><small>Exportar inventário</small></button></div></section></div>
<section class="table-panel dashboard-recent"><div class="table-head"><div><h3 class="table-title">Últimos chips cadastrados</h3><div class="panel-sub">Os cinco registros mais recentes</div></div><button class="btn secondary" data-action="setPage" data-action-event="click" data-action-args='["chips"]'>Ver todos →</button></div>${chipTable(db.chips.slice(-5).reverse())}</section>`}
function chipTable(rows){if(!rows.length)return '<div class="empty">Nenhum chip cadastrado. Use “Novo chip” para começar.</div>';return `<div class="table-wrap"><table class="chip-actions"><thead><tr><th>Número</th><th>Operadora</th><th>Responsável</th><th>Estoque</th><th>Localização</th><th>Situação</th><th>Conta FarolChat / caixa</th><th>Link(s) ativo(s)</th><th>BM</th><th>Status Meta</th><th></th></tr></thead><tbody>${rows.map(c=>`<tr><td><div class="chip-table-number"><strong>${esc(fmtPhone(c.phone))}</strong><small class="chip-table-iccid">ICCID: ${esc(c.iccid||"Não informado")}</small></div></td><td>${esc(c.operator||"—")}</td><td>${esc(c.owner||"—")}</td><td>${stockLabel(c.stock)}</td><td>${c.compartmentId?`${esc(boxName(c.boxId||1))} · ${esc(chipComp(c))}${c.position?" · "+String(c.position).padStart(2,"0"):""}`:"—"}</td><td>${statusLabel(c.status)}</td>${farolCells(c)}<td><button class="btn secondary" data-edit="${esc(c.id)}">Editar</button>${c.banStatus==="banido"?' <button class="btn secondary" data-unban="'+esc(c.id)+'">Desfazer</button>':' <button class="btn danger" data-ban="'+esc(c.id)+'">Banido</button>'}</td></tr>`).join("")}</tbody></table></div>`}
const BAN_LABELS={ok:"Ok",limitado:"Limitado",restrito:"Restrito",banido:"Banido",desativado:"Desativado"};
var FAROL_BMS=["884958050079214","1319899773402042"],FAROL_NOTE="restrição normal (Farol)";
function fmtDay(v){const t=new Date(v);return Number.isNaN(t.getTime())?String(v):t.toLocaleDateString("pt-BR",{timeZone:"UTC"})}
function banPill(c){const st=c.banStatus||"";if(!st)return '<span class="pill">Não verificado</span>';const out=st==="banido"||st==="desativado";const cls=st==="ok"?"green":out?"red":"amber";const d=out&&c.banDate?" · detectado em "+fmtDay(c.banDate):"";const note=(st==="ok"&&FAROL_BMS.includes(String(c.bmId||""))&&/restri[çc][ãa]o/i.test(c.banNote||""))?'<small class="chip-table-iccid">'+FAROL_NOTE+'</small>':"";return '<span class="pill '+cls+'" title="'+esc(neutralNote(c.banNote))+'">'+esc(BAN_LABELS[st]||st)+esc(d)+'</span>'+note}
function farolChecked(c){return !!(c.farolSyncedAt||c.farolAccount||(c.farolLinks&&c.farolLinks.length))}
function farolAccountText(c){return c.farolAccount?c.farolAccount+(c.farolInbox?" — caixa "+c.farolInbox:""):(farolChecked(c)?"Não encontrado no FarolChat":"—")}
function farolLinksText(c){const l=Array.isArray(c.farolLinks)?c.farolLinks:[];return l.length?l.join(", "):(farolChecked(c)?"não está em nenhum link":"—")}
function farolBmText(c){return c.bmName?c.bmName+(c.bmId?" ("+c.bmId+")":""):(c.bmId||"—")}
function farolCells(c){const removed=Array.isArray(c.farolLinksRemoved)&&c.farolLinksRemoved.length?'<small class="chip-table-iccid">removido de: '+esc(c.farolLinksRemoved.join(", "))+'</small>':"";return '<td>'+esc(farolAccountText(c))+'</td><td>'+esc(farolLinksText(c))+removed+'</td><td>'+esc(farolBmText(c))+'</td><td>'+banPill(c)+'</td>'}
function markBanned(id){if(!requireCloud())return;const c=db.chips.find(x=>x.id===id);if(!c)return;if(c.banStatus==="banido"){showToast("Este número já está marcado como banido.");return}const note=prompt("Marcar "+fmtPhone(c.phone)+" como BANIDO.\nObservação (opcional: BM, motivo, link de onde saiu):",c.banNote||"");if(note===null)return;const from=BAN_LABELS[c.banStatus]||"Não verificado";c.banStatus="banido";c.banDate=new Date().toISOString().slice(0,10);c.banNote=note.trim();c.banSource="manual";c.updatedAt=new Date().toISOString();recordMove(c,"Status Meta",from,"Banido");save();render();showToast("Número marcado como banido.")}
function prevStatusOf(c){for(let i=db.moves.length-1;i>=0;i--){const m=db.moves[i];if(m.phone===c.phone&&m.action==="Status Meta"&&m.to==="Banido"){const k=Object.keys(BAN_LABELS).find(k=>BAN_LABELS[k]===m.from);return k&&k!=="banido"?k:""}}return""}
function unmarkBanned(id){if(!requireCloud())return;const c=db.chips.find(x=>x.id===id);if(!c||c.banStatus!=="banido")return;const prev=prevStatusOf(c),prevLabel=BAN_LABELS[prev]||"Não verificado";if(!confirm("Desfazer o status BANIDO de "+fmtPhone(c.phone)+"?\nO status volta para '"+prevLabel+"' (o que era antes)."))return;c.banStatus=prev;c.banDate="";c.banNote="";c.banSource="manual";c.updatedAt=new Date().toISOString();recordMove(c,"Status Meta","Banido",prevLabel);save();render();showToast("Status banido desfeito: voltou para "+prevLabel+".")}
function neutralNote(n){return String(n||"").replace(/restri[çc][ãa]o esperada\s*\(regra do Jeronimo\)/gi,"restrição normal (Farol)").replace(/\s*\(?regra do Jeronimo\)?/gi,"")}
function phoneKey(p){let d=String(p||"").replace(/\D/g,"");if(d.startsWith("55")&&(d.length===12||d.length===13))d=d.slice(2);return d.length>=10?d.slice(0,2)+d.slice(-8):d}
function isBlank(v){return v===undefined||v===null||String(v).trim()===""}
function normalizeImportItem(it,i){
  const at="item "+(i+1)+": ";
  if(!isObj(it))return{error:at+"não é um objeto."};
  if(typeof it.phone!=="string"&&typeof it.phone!=="number")return{error:at+"sem telefone."};
  const key=phoneKey(it.phone);if(key.length<10)return{error:at+"telefone inválido."};
  const o={key};
  for(const f of ["farolAccount","farolInbox","bmName","bmId","banNote"]){const v=it[f];if(v===undefined||v===null)continue;if(typeof v!=="string"&&typeof v!=="number")return{error:at+"'"+f+"' deve ser texto."};o[f]=String(v).trim()}
  if(o.bmId&&!/^\d{1,30}$/.test(o.bmId))return{error:at+"'bmId' deve ter só dígitos."};
  if(it.banStatus!==undefined&&it.banStatus!==null){if(typeof it.banStatus!=="string"||!["","ok","limitado","restrito","banido","desativado"].includes(it.banStatus))return{error:at+"'banStatus' inválido."};o.banStatus=it.banStatus}
  if(it.banDate!==undefined&&it.banDate!==null){if(typeof it.banDate!=="string"||(it.banDate!==""&&!/^\d{4}-\d{2}-\d{2}/.test(it.banDate)))return{error:at+"'banDate' inválido."};o.banDate=it.banDate.slice(0,10)}
  for(const f of ["farolLinks","farolLinksRemoved"]){const v=it[f];if(v===undefined||v===null)continue;if(!Array.isArray(v)||!v.every(x=>typeof x==="string"))return{error:at+"'"+f+"' deve ser lista de textos."};o[f]=[...new Set(v.map(x=>x.trim()).filter(Boolean))]}
  return{item:o}}
function importFarol(e){
  const f=e.target.files[0];e.target.value="";if(!f)return;if(!requireCloud())return;
  const reader=new FileReader();
  reader.onload=()=>{
    let data;try{data=JSON.parse(reader.result)}catch{showToast("Arquivo de mapeamento inválido (JSON ilegível).",6000);return}
    const items=Array.isArray(data)?data:(isObj(data)?data.items:null);
    if(!Array.isArray(items)||!items.length){showToast("Arquivo de mapeamento inválido: precisa ter uma lista 'items'.",6000);return}
    const norm=[];
    for(let i=0;i<items.length;i++){const r=normalizeImportItem(items[i],i);if(r.error){showToast("Arquivo de mapeamento inválido — "+r.error+" Nada foi alterado.",9000);return}norm.push(r.item)}
    const work=JSON.parse(JSON.stringify(db.chips)),newMoves=[],idx=new Map(work.map(c=>[phoneKey(c.phone),c]));
    const touched=new Set(),changedChips=new Set();let fields=0,keptManual=0,banProtected=0,miss=0;
    const synced=isObj(data)&&typeof data.generatedAt==="string"?data.generatedAt:new Date().toISOString();
    const mv=(c,from,to)=>newMoves.push(makeMove(c,"Status Meta",from,to));
    for(const it of norm){
      const c=idx.get(it.key);if(!c){miss++;continue}
      touched.add(c.id);const mf=isObj(c.manualFields)?c.manualFields:{};
      const set=(fld,val)=>{if((c[fld]===undefined?"":c[fld])!==val){c[fld]=val;fields++;changedChips.add(c.id)}};
      for(const fld of ["farolAccount","farolInbox"]){if(it[fld]===undefined)continue;if(isBlank(it[fld])&&mf[fld]&&!isBlank(c[fld])){keptManual++;continue}set(fld,it[fld])}
      for(const fld of ["bmName","bmId"]){if(it[fld]===undefined)continue;if(isBlank(it[fld])){if(!isBlank(c[fld]))keptManual++;continue}set(fld,it[fld])}
      for(const fld of ["farolLinks","farolLinksRemoved"]){const v=it[fld];if(v===undefined)continue;if(!v.length&&mf[fld]&&(c[fld]||[]).length){keptManual++;continue}if(JSON.stringify(c[fld]||[])!==JSON.stringify(v)){c[fld]=v;fields++;changedChips.add(c.id)}}
      if(it.banStatus){
        let st=it.banStatus,note=neutralNote(it.banNote||"");
        const bm=String(it.bmId||c.bmId||"");
        if(FAROL_BMS.includes(bm)&&(st==="restrito"||st==="limitado")){st="ok";if(!/restri[çc][ãa]o/i.test(note))note=(note?note+" · ":"")+FAROL_NOTE}
        const manualBan=c.banSource==="manual"&&(c.banStatus==="banido"||c.banStatus==="desativado");
        if(manualBan){if(st!==c.banStatus)banProtected++}
        else{
          const was=c.banStatus||"";
          if(st!==was){c.banStatus=st;fields++;changedChips.add(c.id);mv(c,BAN_LABELS[was]||"Não verificado",BAN_LABELS[st]||"Não verificado")}
          if((c.banNote||"")!==note){c.banNote=note;fields++;changedChips.add(c.id)}
          if(st==="banido"||st==="desativado"){if(!c.banDate&&it.banDate){c.banDate=it.banDate;fields++;changedChips.add(c.id)}}else if(c.banDate){c.banDate="";fields++;changedChips.add(c.id)}
          if(c.banSource!=="farol"){c.banSource="farol";fields++;changedChips.add(c.id)}
        }
      }
      if(!c.farolSyncedAt){c.farolSyncedAt=synced;changedChips.add(c.id)}
    }
    if(!touched.size){showToast("Nenhum número do arquivo foi encontrado no inventário.",6000);return}
    const tail=(keptManual?" "+keptManual+" campo(s) vazio(s) no arquivo mantido(s) por preenchimento manual.":"")+(banProtected?" "+banProtected+" banimento(s) manual(is) preservado(s).":"")+(miss?" "+miss+" item(ns) fora do inventário.":"");
    if(!changedChips.size){showToast("Importação concluída: "+touched.size+" número(s) conferido(s), nenhuma alteração."+tail,8000);return}
    for(const c of changedChips){const ch=work.find(x=>x.id===c);if(ch){ch.farolSyncedAt=synced;ch.updatedAt=new Date().toISOString()}}
    db.chips=work;db.moves.push(...newMoves);save();render();
    showToast("Importação aplicada: "+changedChips.size+" chip(s) alterado(s) de "+touched.size+" encontrado(s) ("+fields+" campo(s))."+tail,10000);
  };
  reader.onerror=()=>showToast("Não foi possível ler o arquivo.");
  reader.readAsText(f);
}
function readFarolForm(){const st=$("banStatus").value,links=[...new Set($("farolLinks").value.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean))];return{farolAccount:$("farolAccount").value.trim(),farolInbox:$("farolInbox").value.trim(),farolLinks:links,bmName:$("bmName").value.trim(),bmId:$("bmId").value.trim(),banStatus:st,banDate:(st==="banido"||st==="desativado")?($("banDate").value||new Date().toISOString().slice(0,10)):"",banNote:$("banNote").value.trim()}}
function fillFarolForm(c){$("farolAccount").value=c.farolAccount||"";$("farolInbox").value=c.farolInbox||"";$("farolLinks").value=(c.farolLinks||[]).join(", ");$("bmName").value=c.bmName||"";$("bmId").value=c.bmId||"";$("banStatus").value=c.banStatus||"";$("banDate").value=c.banDate||"";$("banNote").value=c.banNote||""}
function stockLabel(s){return esc(({nao_ativado:"Não ativado",ativado:"Ativado",utilizado:"Utilizado"})[s]||s)}
function statusLabel(s){let cls=s==="em_uso"?"green":s==="bloqueado"?"red":s==="retirado"?"amber":"";
return '<span class="pill '+cls+'">'+esc(({disponivel:"Disponível",em_uso:"Em uso",bloqueado:"Bloqueado",retirado:"Retirado"})[s]||s)+'</span>'}
function chipsPage(){return `<div class="welcome"><div><h2>Cadastro de chips</h2><p>Consulte e gerencie todos os números registrados.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn secondary" data-action="clickTarget" data-action-event="click" data-action-target="bulkCsvFile">↑ Importar CSV</button><button class="btn primary" data-action="openModal" data-action-event="click">＋ Novo chip</button></div></div><section class="panel" style="margin-bottom:16px"><h3>Cadastro em massa</h3><p class="panel-sub">Cole uma lista de números (um por linha) ou dados CSV. Também pode selecionar um arquivo .csv.</p><textarea id="bulkText" rows="5" placeholder="11987654321&#10;21987654321&#10;31987654321" style="width:100%;margin-top:12px;border:1px solid #e0e6ee;border-radius:8px;padding:11px;font:12px DM Sans"></textarea><div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" data-action="importBulkText" data-action-event="click">＋ Cadastrar lista</button><button class="btn secondary" data-action="clickTarget" data-action-event="click" data-action-target="bulkCsvFile">Selecionar arquivo CSV</button><input id="bulkCsvFile" type="file" accept=".csv,text/csv" hidden data-action="importBulkFile" data-action-event="change" data-action-pass-event="true"></div><p class="panel-sub" style="margin-top:10px">Colunas CSV reconhecidas: Número/Telefone, Operadora, Responsável, ICCID, Estoque, Situação, Observações. Use a primeira linha como cabeçalho. Números já cadastrados serão ignorados.</p><div id="bulkResult" class="panel-sub" aria-live="polite"></div></section><div class="toolbar"><div class="searchbox"><input id="chipSearch" placeholder="Pesquisar número, responsável, ICCID, conta, BM ou link..." value="${esc(searchTerm)}" data-action="updateChipSearch" data-action-event="input" data-action-pass-value="true"></div>${filterSelects()}</div><section class="table-panel"><div class="table-head"><h3 class="table-title">Todos os registros</h3><span class="muted" id="chipCount">${filteredChips().length} chips</span></div><div id="chipsTable">${chipTable(filteredChips())}</div></section>`}
function parseCSV(text){
  const first=(text.split(/\r?\n/,1)[0]||"");
  const delimiter=(first.match(/;/g)||[]).length >= (first.match(/,/g)||[]).length ? ";" : ",";
  const rows=[];let row=[],cell="",quoted=false;
  for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'&&quoted&&text[i+1]==='"'){cell+='"';i++}else if(ch==='"'){quoted=!quoted}else if(ch===delimiter&&!quoted){row.push(cell.trim());cell=""}else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(cell.trim());if(row.some(x=>x!==""))rows.push(row);row=[];cell=""}else cell+=ch}
  row.push(cell.trim());if(row.some(x=>x!==""))rows.push(row);return rows;
}
function normalizeHeader(v){return String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"")}
function importBulkText(){const value=$("bulkText").value.trim();if(!value){showToast("Cole uma lista de números ou CSV.");return}processBulk(value)}
function importBulkFile(e){const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>processBulk(String(reader.result||""));reader.onerror=()=>showToast("Não foi possível ler o CSV.");reader.readAsText(f,"UTF-8");e.target.value=""}
function processBulk(raw){if(!requireCloud())return;
  const rows=parseCSV(raw);if(!rows.length){showToast("Arquivo vazio.");return}
  const aliases={phone:["numero","numerotelefonico","telefone","celular","phone","msisdn"],operator:["operadora","operator"],owner:["responsavel","owner"],iccid:["iccid","simserial"],stock:["estoque","stock"],status:["situacao","status"],box:["caixa","box"],compartment:["compartimento","compartment","localizacao","local"],position:["posicao","position"],notes:["observacoes","observacao","notes"]};
  const first=rows[0].map(normalizeHeader),hasHeader=Object.values(aliases).flat().some(a=>first.includes(a));
  const map={};if(hasHeader)for(const [key,names] of Object.entries(aliases)){const idx=first.findIndex(h=>names.includes(h));if(idx>=0)map[key]=idx}
  const data=hasHeader?rows.slice(1):rows,existing=new Set(db.chips.map(c=>String(c.phone||"").replace(/\D/g,""))),seen=new Set(),added=[],errors=[];
  for(let i=0;i<data.length;i++){
    const row=data[i],rawPhone=hasHeader?(row[map.phone??0]||""):row[0]||"",phone=String(rawPhone).replace(/\D/g,"");
    if(phone.length<10||phone.length>13){errors.push("Linha "+(i+(hasHeader?2:1))+": número inválido");continue}
    if(existing.has(phone)||seen.has(phone)){errors.push("Linha "+(i+(hasHeader?2:1))+": número duplicado ("+phone+")");continue}
    const get=k=>hasHeader&&map[k]!==undefined?(row[map[k]]||""):"";
    const stockRaw=normalizeHeader(get("stock")),statusRaw=normalizeHeader(get("status"));
    const stock="utilizado";
    const status=({"disponivel":"disponivel","emuso":"em_uso","bloqueado":"bloqueado","retirado":"retirado"})[statusRaw]||"disponivel";
    if(!get("owner").trim()){errors.push("Linha "+(i+(hasHeader?2:1))+": informe o responsável do chip.");continue}
    const boxRaw=normalizeHeader(get("box")),compRaw=normalizeHeader(get("compartment")),posRaw=String(get("position")||"").trim();
    let boxId=null,compartmentId=null,position=null;
    if(boxRaw||compRaw||posRaw){
      if(stock!=="utilizado"){errors.push("Linha "+(i+(hasHeader?2:1))+": informe estoque utilizado para atribuir localização.");continue}
      if(boxRaw){const wanted=normalizeHeader(get("box"));const foundBox=db.boxes.find(b=>normalizeHeader(b.name)===wanted||String(b.id)===wanted||normalizeHeader("caixa"+String(b.id).padStart(2,"0"))===wanted);if(!foundBox){errors.push("Linha "+(i+(hasHeader?2:1))+": caixa não reconhecida ("+get("box")+").");continue}boxId=Number(foundBox.id)}
      if(compRaw){const found=compartments.find(x=>normalizeHeader(x.label)===compRaw&&(!boxId||x.boxId===boxId));if(!found){errors.push("Linha "+(i+(hasHeader?2:1))+": compartimento inválido para a caixa informada ("+get("compartment")+").");continue}compartmentId=found.id;boxId=found.boxId;}
      if(posRaw){position=Number(posRaw);if(!Number.isInteger(position)||position<1||position>40){errors.push("Linha "+(i+(hasHeader?2:1))+": posição deve ser de 01 a 40.");continue}if(!compartmentId){errors.push("Linha "+(i+(hasHeader?2:1))+": informe o compartimento junto com a posição.");continue}}
      if(compartmentId){
        const occupied=n=>db.chips.some(x=>Number(x.compartmentId)===compartmentId&&Number(x.position)===n&&x.stock==="utilizado")||added.some(x=>Number(x.compartmentId)===compartmentId&&Number(x.position)===n);
        if(position&&occupied(position)){errors.push("Linha "+(i+(hasHeader?2:1))+": posição já ocupada.");continue}
        if(!position){position=Array.from({length:40},(_,n)=>n+1).find(n=>!occupied(n))||null;if(!position){errors.push("Linha "+(i+(hasHeader?2:1))+": compartimento sem posições livres.");continue}}
      }
    }
    const chip={id:crypto.randomUUID(),phone,operator:get("operator").trim(),owner:get("owner").trim(),iccid:get("iccid").trim(),stock,status,boxId,compartmentId,position,notes:get("notes").trim(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
    added.push(chip);seen.add(phone);
  }
  if(added.length>db.rawStock.activatedUnused){$("bulkResult").textContent="Estoque insuficiente: "+db.rawStock.activatedUnused+" ativado(s) sem uso para "+added.length+" chip(s) no lote. Nenhum cadastrado.";return}
  if(!added.length){$("bulkResult").textContent="Nenhum chip novo foi importado. "+errors.slice(0,5).join(" · ");return}
  db.rawStock.activatedUnused-=added.length;stockMovement("Cadastro em massa com responsável",-added.length);
  db.chips.push(...added);for(const chip of added)recordMove(chip,"Cadastro em massa","—",stockLabel(chip.stock));save();render();showToast(added.length+" chip(s) cadastrado(s).");
  const result=$("bulkResult");if(result)result.textContent=added.length+" cadastrado(s). "+errors.length+" ignorado(s). "+errors.slice(0,8).join(" · ");
}
function inventoryPage(){
const r=db.rawStock;
return [
'<div class="welcome"><div><h2>Estoque de matéria-prima</h2><p>Controle quantidades sem cadastrar chips sem responsável.</p></div></div>',
'<div class="stats">'+statCard("Comprados / não ativados",r.purchased,"□","Saldo aguardando ativação")+statCard("Ativados sem uso",r.activatedUnused,"◉","Prontos para cadastro")+statCard("Total em estoque",r.purchased+r.activatedUnused,"▤","Unidades disponíveis")+'</div>',
'<div class="dashboard-grid"><section class="panel"><h3>Registrar compra</h3><p class="panel-sub">Adiciona unidades ao saldo comprado e ainda não ativado.</p><form id="purchaseForm" style="display:flex;gap:9px;margin-top:14px"><input id="purchaseQty" type="number" min="1" step="1" required placeholder="Quantidade" style="flex:1;min-width:100px"><button class="btn primary">＋ Registrar compra</button></form></section><section class="panel"><h3>Ativar chips</h3><p class="panel-sub">Move unidades de comprados para ativados sem uso.</p><form id="activateForm" style="display:flex;gap:9px;margin-top:14px"><input id="activateQty" type="number" min="1" step="1" required placeholder="Quantidade" style="flex:1;min-width:100px"><button class="btn primary">Ativar unidades →</button></form><p class="panel-sub">Disponível para ativação: <b>'+r.purchased+'</b></p></section></div>',
'<section class="panel" style="margin-top:16px"><h3>Diminuir estoque / registrar baixa</h3><p class="panel-sub">Registre perdas, descarte ou correções de saldo. A baixa é feita no tipo de estoque selecionado e não permite saldo negativo.</p><form id="stockDecreaseForm" style="display:flex;gap:9px;flex-wrap:wrap;margin-top:14px"><select id="decreaseType" required style="flex:1;min-width:190px;padding:10px;border:1px solid #e0e6ee;border-radius:8px"><option value="purchased">Comprados / não ativados</option><option value="activatedUnused">Ativados sem uso</option></select><input id="decreaseQty" type="number" min="1" step="1" required placeholder="Quantidade" style="width:130px;min-width:110px"><input id="decreaseReason" required maxlength="100" placeholder="Motivo da baixa" style="flex:2;min-width:180px;padding:10px;border:1px solid #e0e6ee;border-radius:8px"><button class="btn secondary">− Diminuir estoque</button></form></section>',
'<section class="panel" style="margin-top:16px"><h3>Como funciona</h3><p class="panel-sub">Compra aumenta Comprados. Ativação reduz Comprados e aumenta Ativados sem uso. Cada novo chip cadastrado com responsável reduz Ativados sem uso em uma unidade.</p></section>',
'<section class="table-panel" style="margin-top:16px"><div class="table-head"><h3 class="table-title">Histórico do estoque</h3><span class="muted">'+r.movements.length+' movimentações</span></div>'+(r.movements.length?'<div class="table-wrap"><table><thead><tr><th>Data</th><th>Operação</th><th>Quantidade</th><th>Comprados</th><th>Ativados sem uso</th></tr></thead><tbody>'+r.movements.slice().reverse().map(m=>'<tr><td>'+new Date(m.date).toLocaleString("pt-BR")+'</td><td>'+esc(m.action)+'</td><td>'+esc(m.quantity)+'</td><td>'+esc(m.purchased)+'</td><td>'+esc(m.activatedUnused)+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">Nenhuma movimentação registrada.</div>')+'</section>'
].join("");
}
function stockMovement(action,quantity){db.rawStock.movements.push({date:new Date().toISOString(),action,quantity,purchased:db.rawStock.purchased,activatedUnused:db.rawStock.activatedUnused})}
function bindInventoryForms(){
const p=$("purchaseForm"),a=$("activateForm"),d=$("stockDecreaseForm");
if(p)p.addEventListener("submit",e=>{e.preventDefault();if(!requireCloud())return;const q=Number($("purchaseQty").value);if(!Number.isInteger(q)||q<1)return;db.rawStock.purchased+=q;stockMovement("Compra registrada",q);save();render();showToast(q+" chip(s) adicionados ao estoque comprado.")});
if(a)a.addEventListener("submit",e=>{e.preventDefault();if(!requireCloud())return;const q=Number($("activateQty").value);if(!Number.isInteger(q)||q<1)return;if(q>db.rawStock.purchased){showToast("Quantidade maior que o saldo comprado.");return}db.rawStock.purchased-=q;db.rawStock.activatedUnused+=q;stockMovement("Ativação",q);save();render();showToast(q+" chip(s) movidos para ativados sem uso.")});
if(d)d.addEventListener("submit",e=>{e.preventDefault();if(!requireCloud())return;const type=$("decreaseType").value,q=Number($("decreaseQty").value),reason=$("decreaseReason").value.trim();if(!Number.isInteger(q)||q<1||!reason)return;const label=type==="purchased"?"comprados / não ativados":"ativados sem uso";if(q>db.rawStock[type]){showToast("Saldo insuficiente: existem apenas "+db.rawStock[type]+" unidade(s) em "+label+".");return}if(!confirm("Confirmar baixa de "+q+" unidade(s) do estoque "+label+"?\nMotivo: "+reason))return;db.rawStock[type]-=q;stockMovement("Baixa — "+label+" — "+reason,-q);save();render();showToast(q+" unidade(s) baixadas do estoque.");});
}
function toggleBoxActions(id){document.querySelectorAll(".box-actions-menu").forEach(menu=>{if(menu.id!=="boxActions-"+id)menu.hidden=true});const menu=$("boxActions-"+id);if(menu)menu.hidden=!menu.hidden}
function moveBox(sourceId){if(!requireCloud())return;const source=db.boxes.find(b=>Number(b.id)===Number(sourceId));if(!source)return;const destinations=db.boxes.filter(b=>Number(b.id)!==Number(sourceId));if(!destinations.length){showToast("Crie outra caixa antes de movimentar.");return}const choices=destinations.map(b=>Number(b.id)+" — "+b.name).join("\\n");const raw=prompt("Mover "+source.name+" para qual caixa? Digite o ID da caixa de destino:\\n"+choices);if(raw===null)return;const targetId=Number(raw.trim().split(/[ —-]/)[0]),target=db.boxes.find(b=>Number(b.id)===targetId&&Number(b.id)!==Number(sourceId));if(!target){showToast("Caixa de destino inválida.");return}const chips=db.chips.filter(c=>Number(c.boxId)===Number(sourceId)&&c.stock==="utilizado"&&c.compartmentId);const planned=[];for(const chip of chips){const oldComp=compartments.find(c=>c.id===Number(chip.compartmentId)),targetComp=compartments.find(c=>Number(c.boxId)===targetId&&c.row===oldComp?.row&&c.col===oldComp?.col);if(!targetComp){showToast("Não foi possível localizar o bloco equivalente no destino.");return}const occupied=new Set(db.chips.filter(c=>c.stock==="utilizado"&&Number(c.compartmentId)===targetComp.id&&!chips.includes(c)).map(c=>Number(c.position)));for(const p of planned.filter(x=>x.compartmentId===targetComp.id))occupied.add(p.position);const pos=Array.from({length:40},(_,i)=>i+1).find(n=>!occupied.has(n));if(!pos){showToast("A caixa de destino não tem espaço suficiente. Nenhum chip foi movido.");return}planned.push({chip,targetComp,position:pos})}if(!confirm("Mover a caixa "+source.name+" para "+target.name+"? "+chips.length+" chip(s) serão transferidos para os blocos equivalentes."))return;planned.forEach(({chip,targetComp,position})=>{const from=boxName(chip.boxId)+" · "+chipComp(chip)+" · "+String(chip.position||"").padStart(2,"0");chip.boxId=targetId;chip.compartmentId=targetComp.id;chip.position=position;chip.updatedAt=new Date().toISOString();recordMove(chip,"Movimentação de caixa",from,boxName(targetId)+" · "+targetComp.label+" · "+String(position).padStart(2,"0"))});db.boxes=db.boxes.filter(b=>Number(b.id)!==Number(sourceId));rebuildCompartments();save();render();showToast(source.name+" movimentada e removida da lista.")}
function deleteBox(id){if(!requireCloud())return;const box=db.boxes.find(b=>Number(b.id)===Number(id));if(!box)return;if(db.boxes.length<=1){showToast("Não é possível excluir a única caixa. Crie outra primeiro.");return}const chips=db.chips.filter(c=>Number(c.boxId)===Number(id)&&c.stock==="utilizado"&&c.compartmentId);if(chips.length){const destinations=db.boxes.filter(b=>Number(b.id)!==Number(id));const choices=destinations.map(b=>Number(b.id)+" — "+b.name).join("\\n");const raw=prompt("Esta caixa contém "+chips.length+" chip(s). Para excluir, informe o ID da caixa de destino e transferir os chips:\\n"+choices);if(raw===null)return;const targetId=Number(raw.trim().split(/[ —-]/)[0]),target=db.boxes.find(b=>Number(b.id)===targetId&&Number(b.id)!==Number(id));if(!target){showToast("Caixa de destino inválida. A caixa não foi excluída.");return}const planned=[];for(const chip of chips){const oldComp=compartments.find(c=>c.id===Number(chip.compartmentId)),targetComp=compartments.find(c=>Number(c.boxId)===targetId&&c.row===oldComp?.row&&c.col===oldComp?.col);if(!targetComp){showToast("Bloco equivalente não encontrado. Nenhum chip foi movido.");return}const occupied=new Set(db.chips.filter(c=>c.stock==="utilizado"&&Number(c.compartmentId)===targetComp.id&&!chips.includes(c)).map(c=>Number(c.position)));planned.filter(x=>x.compartmentId===targetComp.id).forEach(x=>occupied.add(x.position));const pos=Array.from({length:40},(_,i)=>i+1).find(n=>!occupied.has(n));if(!pos){showToast("A caixa de destino não tem espaço suficiente. A exclusão foi cancelada.");return}planned.push({chip,targetComp,position:pos})}planned.forEach(({chip,targetComp,position})=>{const from=boxName(chip.boxId)+" · "+chipComp(chip)+" · "+String(chip.position||"").padStart(2,"0");chip.boxId=targetId;chip.compartmentId=targetComp.id;chip.position=position;chip.updatedAt=new Date().toISOString();recordMove(chip,"Transferência antes de excluir caixa",from,boxName(targetId)+" · "+targetComp.label+" · "+String(position).padStart(2,"0"))})}if(!confirm("Excluir a caixa "+box.name+"?"+(chips.length?" Os "+chips.length+" chips serão transferidos para a caixa escolhida.":"")))return;db.boxes=db.boxes.filter(b=>Number(b.id)!==Number(id));rebuildCompartments();save();render();showToast(box.name+" excluída.");}
function boxesPage(){return `<div class="welcome"><div><h2>Caixas e compartimentos</h2><p>Crie caixas e organize seus chips por dia e período.</p></div><div style="display:flex;gap:9px;flex-wrap:wrap"><button class="btn secondary" data-action="openBulkTransferMenu" data-action-event="click">⇄ Movimentação em massa</button><button class="btn primary" data-action="createBox" data-action-event="click">＋ Nova caixa</button></div></div>
<div class="box-grid">${db.boxes.map(box=>`<section class="box-card"><div class="box-card-head"><h3>${esc(box.name)}</h3><div style="display:flex;align-items:center;gap:8px"><span class="pill green">Ativa</span><div class="box-actions"><button class="btn secondary box-actions-trigger" type="button" data-action="toggleBoxActions" data-action-event="click" data-action-args='[${Number(box.id)}]' aria-label="Ações da caixa ${esc(box.name)}" title="Ações da caixa">⋮</button><div class="box-actions-menu" id="boxActions-${Number(box.id)}" hidden><button type="button" data-action="moveBox" data-action-event="click" data-action-args='[${Number(box.id)}]'>⇄ Mover caixa</button><button type="button" class="danger" data-action="deleteBox" data-action-event="click" data-action-args='[${Number(box.id)}]'>▤ Excluir caixa</button></div></div></div></div>${shifts.map((shift,r)=>`<div style="margin-top:12px"><p><b>${["Organização semanal · Manhã","Organização semanal · Tarde","Organização mensal · Noite","Organização mensal · Suporte"][r]}</b></p><div class="comp-grid shift-${r}">${weekdays.map((day,col)=>{let comp=compartments.find(x=>x.boxId===Number(box.id)&&x.row===r+1&&x.col===col+1),count=comp?db.chips.filter(x=>Number(x.compartmentId)===comp.id&&x.stock==="utilizado").length:0;return comp?`<button class="comp" data-action="openComp" data-action-event="click" data-action-args='[${comp.id}]'>${esc(comp.day)}<br>${count}/40</button>`:""}).join("")}</div></div>`).join("")}</section>`).join("")}</div><div id="compDetail"></div>
<div id="bulkTransferModal" class="bulk-transfer-modal" aria-hidden="true" data-action="closeBulkTransferMenu" data-action-event="click" data-action-backdrop="true"><section class="panel bulk-transfer-panel" role="dialog" aria-modal="true" aria-labelledby="bulkTransferTitle"><div class="bulk-transfer-heading"><div class="bulk-transfer-icon">⇄</div><div><h3 id="bulkTransferTitle">Movimentação em massa</h3><p class="panel-sub">Transfira chips entre caixas e compartimentos.</p></div><button class="bulk-transfer-close" data-action="closeBulkTransferMenu" data-action-event="click" aria-label="Fechar">×</button></div>
<div class="bulk-transfer-fields" style="margin-top:18px">
<label>Caixa de origem<select id="bulkMoveSource" class="select-filter" data-action="refreshBulkMoveList" data-action-event="change"><option value="">Selecione a origem</option>${db.boxes.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join("")}</select></label>
<label>Caixa de destino<select id="bulkMoveDestination" class="select-filter" data-action="refreshBulkMoveDestinationBlocks" data-action-event="change"><option value="">Selecione o destino</option>${db.boxes.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join("")}</select></label>
<label>Bloco de destino<select id="bulkMoveDestinationBlock" class="select-filter" disabled><option value="">Selecione primeiro a caixa</option></select><small class="panel-sub">Os chips serão colocados nas primeiras posições livres deste bloco.</small></label>
</div>
<div class="bulk-selection-area" id="bulkMoveList" style="margin-top:18px"><div class="empty">Selecione uma caixa de origem para listar os chips.</div></div>
<div class="bulk-transfer-footer"><div><strong id="bulkMoveCount">0 chips selecionados</strong><small>Selecione os chips e confirme a transferência.</small></div><button class="btn primary" data-action="moveSelectedChips" data-action-event="click">⇄ Mover chips selecionados</button></div>
</section></div>`}
function openBulkTransferMenu(){const modal=$("bulkTransferModal");if(!modal)return;modal.classList.add("is-open");modal.setAttribute("aria-hidden","false");document.body.classList.add("bulk-transfer-open")}
function closeBulkTransferMenu(){const modal=$("bulkTransferModal");if(!modal)return;modal.classList.remove("is-open");modal.setAttribute("aria-hidden","true");document.body.classList.remove("bulk-transfer-open")}
function refreshBulkMoveDestinationBlocks(){const boxId=Number($("bulkMoveDestination")?.value),select=$("bulkMoveDestinationBlock");if(!select)return;if(!boxId){select.innerHTML='<option value="">Selecione primeiro a caixa</option>';select.disabled=true;return}const options=compartments.filter(c=>Number(c.boxId)===boxId).sort((a,b)=>a.row-b.row||a.col-b.col);select.innerHTML='<option value="">Selecione o bloco de destino</option>'+options.map(comp=>{const used=db.chips.filter(ch=>ch.stock==="utilizado"&&Number(ch.compartmentId)===comp.id).length;return '<option value="'+comp.id+'">'+esc(comp.label)+' · '+(40-used)+' vagas livres</option>'}).join("");select.disabled=false}
function refreshBulkMoveList(){const source=Number($("bulkMoveSource").value),list=$("bulkMoveList");if(!source){list.innerHTML='<div class="empty">Selecione uma caixa de origem para listar os chips.</div>';$("bulkMoveCount").textContent="0 chips selecionados";return}const rows=db.chips.filter(c=>Number(c.boxId)===source&&c.stock==="utilizado"&&c.compartmentId);if(!rows.length){list.innerHTML='<div class="empty">Não há chips localizados nesta caixa.</div>';$("bulkMoveCount").textContent="0 chips selecionados";return}const groups=new Map();rows.forEach(chip=>{const key=Number(chip.compartmentId);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(chip)});const ordered=[...groups.entries()].sort((a,b)=>{const ca=compartments.find(x=>x.id===a[0]),cb=compartments.find(x=>x.id===b[0]);return (ca?.row||0)-(cb?.row||0)||(ca?.col||0)-(cb?.col||0)});list.innerHTML=`<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#e5e7eb);flex-wrap:wrap"><label style="display:flex;align-items:center;gap:8px;font-weight:700"><input id="bulkMoveAll" type="checkbox" data-action="toggleAllBulkMove" data-action-event="change" data-action-pass-checked="true"> Selecionar todos os blocos</label><span class="panel-sub">${rows.length} chips · ${ordered.length} blocos</span></div><div style="display:grid;gap:14px;margin-top:12px">${ordered.map(([compId,chips])=>{const comp=compartments.find(x=>x.id===compId);return `<section class="bulk-move-block" data-compartment="${compId}"><div class="bulk-move-block-heading"><label style="display:flex;align-items:center;gap:9px;font-weight:800"><input class="bulk-move-block-all" type="checkbox" data-action="toggleBulkMoveBlock" data-action-event="change" data-action-args='[${compId}]' data-action-pass-checked="true"> ${esc(comp?.label||chipComp(chips[0]))}</label><span class="panel-sub">${chips.length} chips neste bloco</span></div><div class="bulk-move-chip-grid">${chips.sort((a,b)=>Number(a.position)-Number(b.position)).map(chip=>`<label class="bulk-move-chip-item"><input class="bulk-move-chip" data-compartment="${compId}" type="checkbox" value="${esc(chip.id)}" data-action="updateBulkMoveCount" data-action-event="change"><span><b>${esc(fmtPhone(chip.phone))}</b><small style="display:block;color:var(--muted,#64748b)">Posição ${String(chip.position||"").padStart(2,"0")}</small></span></label>`).join("")}</div></section>`}).join("")}</div>`;updateBulkMoveCount()}
function toggleBulkMoveBlock(compId,checked){document.querySelectorAll('.bulk-move-chip[data-compartment="'+compId+'"]').forEach(input=>input.checked=checked);updateBulkMoveCount()}

function toggleAllBulkMove(checked){document.querySelectorAll(".bulk-move-chip").forEach(input=>input.checked=checked);updateBulkMoveCount()}
function updateBulkMoveCount(){const inputs=[...document.querySelectorAll(".bulk-move-chip")],selected=inputs.filter(x=>x.checked).length;const all=$("bulkMoveAll");if(all){all.checked=inputs.length>0&&selected===inputs.length;all.indeterminate=selected>0&&selected<inputs.length}document.querySelectorAll(".bulk-move-block").forEach(block=>{const items=[...block.querySelectorAll(".bulk-move-chip")],marked=items.filter(x=>x.checked).length,check=block.querySelector(".bulk-move-block-all");if(check){check.checked=items.length>0&&marked===items.length;check.indeterminate=marked>0&&marked<items.length}});$("bulkMoveCount").textContent=selected+" chips selecionados"}
function moveSelectedChips(){if(!requireCloud())return;const source=Number($("bulkMoveSource")?.value),destination=Number($("bulkMoveDestination")?.value),destinationCompId=Number($("bulkMoveDestinationBlock")?.value),ids=[...document.querySelectorAll(".bulk-move-chip:checked")].map(x=>x.value);if(!source||!destination||!destinationCompId){showToast("Selecione a caixa e o bloco de destino.");return}if(source===destination){showToast("A caixa de destino deve ser diferente da origem.");return}if(!ids.length){showToast("Selecione pelo menos um chip.");return}const targetComp=compartments.find(c=>c.id===destinationCompId&&Number(c.boxId)===destination);if(!targetComp){showToast("Bloco de destino inválido. Selecione novamente.");return}const selected=db.chips.filter(c=>ids.includes(String(c.id))&&Number(c.boxId)===source&&c.stock==="utilizado");if(selected.length!==ids.length){showToast("A seleção mudou. Atualize a lista e tente novamente.");return}const used=new Set(db.chips.filter(ch=>ch.stock==="utilizado"&&Number(ch.compartmentId)===targetComp.id&&!ids.includes(String(ch.id))).map(ch=>Number(ch.position)));const placements=[];for(const chip of selected){const pos=Array.from({length:40},(_,i)=>i+1).find(n=>!used.has(n));if(!pos){showToast("O bloco "+targetComp.label+" não tem espaço suficiente. Nenhum chip foi movido.");return}used.add(pos);placements.push({comp:targetComp,position:pos})}if(!confirm("Mover "+selected.length+" chip(s) de "+boxName(source)+" para "+boxName(destination)+" · "+targetComp.label+"?"))return;selected.forEach((chip,i)=>{const oldLocation=boxName(source)+" · "+chipComp(chip)+" · "+String(chip.position||"").padStart(2,"0");const target=placements[i];chip.boxId=destination;chip.compartmentId=target.comp.id;chip.position=target.position;chip.updatedAt=new Date().toISOString();recordMove(chip,"Movimentação em massa",oldLocation,boxName(destination)+" · "+target.comp.label+" · "+String(target.position).padStart(2,"0"))});save();render();showToast(selected.length+" chip(s) movidos para "+targetComp.label+".")}
function openComp(id){selectedComp=id;const c=compartments.find(x=>x.id===id),rows=db.chips.filter(x=>Number(x.compartmentId)===id&&x.stock==="utilizado"),html=`<section class="panel comp-detail"><div class="detail-head"><div><div class="eyebrow">${esc(boxName(c.boxId)).toUpperCase()} / COMPARTIMENTO</div><h3 style="font:800 18px Manrope;margin:5px 0">${esc(compDisplayName(c))}</h3><button class="btn secondary" style="margin-top:7px" data-action="renameComp" data-action-event="click" data-action-args='[${id}]'>✎ Renomear visualmente</button><div class="panel-sub">${rows.length} de 40 chips · ${40-rows.length} posições livres</div></div><button class="btn primary" data-action="openModalForComp" data-action-event="click" data-action-args='[${id}]'>＋ Adicionar chip</button></div><div class="position-grid">${Array.from({length:40},(_,i)=>i+1).map(n=>{let chip=rows.find(x=>Number(x.position)===n);return `<button class="position ${chip?"occupied":""} ${selectedPosition===n?"selected":""}" data-action="selectPosition" data-action-event="click" data-action-args='[${n}]' title="${chip?esc(fmtPhone(chip.phone)):"Livre"}">${String(n).padStart(2,"0")}</button>`}).join("")}</div><div id="positionInfo" class="panel-sub">Selecione uma posição para ver os detalhes. Posições são referências lógicas; como os chips ficam soltos, a posição física exige divisória ou suporte numerado.</div><div style="margin-top:15px">${chipTable(rows)}</div></section>`;$("compDetail").innerHTML=html}
function selectPosition(n){selectedPosition=n;openComp(selectedComp);let c=db.chips.find(x=>Number(x.compartmentId)===selectedComp&&Number(x.position)===n&&x.stock==="utilizado");$("positionInfo").innerHTML=c?`<b>${String(n).padStart(2,"0")} · ${esc(fmtPhone(c.phone))}</b> · ${esc(c.owner||"Sem responsável")} · ${statusLabel(c.status)} <button class="btn secondary" data-edit="${esc(c.id)}">Editar</button>`:`Posição ${String(n).padStart(2,"0")} livre. <button class="btn secondary" data-action="openModalForComp" data-action-event="click" data-action-args='[${selectedComp},${n}]'>Cadastrar chip aqui</button>`}
let searchMode="phone",locTerm="";
let searchFilters={phone:"",iccid:"",operator:"",status:"",box:"",sector:""};
let searchFiltersOpen=false;
function searchPage(){
  const operators=[...new Set(db.chips.map(c=>String(c.operator||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  return `<div class="welcome"><div><h2>Localizar chip</h2><p>Pesquise por número ou código e refine os resultados com filtros.</p></div></div>
  <section class="panel search-panel">
    <div class="searchbox"><input id="globalSearch" placeholder="${searchMode==="phone"?"Buscar pelo número do telefone...":"Buscar pelo código do chip (ICCID)..."}" value="${esc(locTerm)}" data-action="runSearch" data-action-event="input"></div>
    <div class="search-mode-row">
      <div class="search-mode-group">
        <button type="button" class="search-mode ${searchMode==="phone"?"active":""}" data-action="setSearchMode" data-action-event="click" data-action-args='["phone"]'>Número</button>
        <button type="button" class="search-mode ${searchMode==="iccid"?"active":""}" data-action="setSearchMode" data-action-event="click" data-action-args='["iccid"]'>Código</button>
      </div>
      <button type="button" class="filter-trigger ${searchFiltersOpen?"active":""}" data-action="toggleSearchFilters" data-action-event="click" aria-expanded="${searchFiltersOpen}">⚑ &nbsp;Filtros de Pesquisa <span>⌄</span></button>
    </div>
    <div id="searchFilterPanel" class="search-filter-panel" ${searchFiltersOpen?"":"hidden"}>
      <div class="filter-panel-head"><div><span class="filter-symbol">⚑</span><strong>Filtros de Pesquisa</strong></div><button type="button" class="filter-close" data-action="toggleSearchFilters" data-action-event="click" data-action-args='[false]' aria-label="Fechar filtros">×</button></div>
      <div class="search-filter-grid">
        <label>Número do telefone<input id="filterPhone" inputmode="tel" placeholder="Ex.: 1197787-6323" value="${esc(searchFilters.phone)}"></label>
        <label>Código do chip (ICCID)<input id="filterIccid" placeholder="Ex.: 894310..." value="${esc(searchFilters.iccid)}"></label>
        <label>Operadora<select id="filterOperator"><option value="">Todas</option>${operators.map(v=>`<option value="${esc(v)}" ${searchFilters.operator===v?"selected":""}>${esc(v)}</option>`).join("")}</select></label>
        <label>Situação<select id="filterStatus"><option value="">Todas</option><option value="disponivel" ${searchFilters.status==="disponivel"?"selected":""}>Disponível</option><option value="em_uso" ${searchFilters.status==="em_uso"?"selected":""}>Em uso</option><option value="bloqueado" ${searchFilters.status==="bloqueado"?"selected":""}>Bloqueado</option><option value="retirado" ${searchFilters.status==="retirado"?"selected":""}>Retirado</option></select></label>
        <label>Localização (Caixa)<select id="filterBox"><option value="">Todas</option>${db.boxes.map(b=>`<option value="${Number(b.id)}" ${String(searchFilters.box)===String(b.id)?"selected":""}>${esc(b.name)}</option>`).join("")}</select></label>
        <label>Setor<select id="filterSector"><option value="">Todos</option>${shifts.map(v=>`<option value="${esc(v)}" ${searchFilters.sector===v?"selected":""}>${esc(v)}</option>`).join("")}</select></label>
      </div>
      <div class="filter-panel-actions"><button type="button" class="btn secondary" data-action="clearSearchFilters" data-action-event="click">↻ &nbsp;Limpar filtros</button><button type="button" class="btn primary" data-action="applySearchFilters" data-action-event="click">⌕ &nbsp;Aplicar filtros</button></div>
    </div>
    <div id="searchResults" class="search-results" style="margin-top:15px">Digite para pesquisar no cadastro.</div>
  </section>`
}
function setSearchMode(mode){searchMode=mode;locTerm="";render()}
function toggleSearchFilters(force){searchFiltersOpen=typeof force==="boolean"?force:!searchFiltersOpen;const panel=$("searchFilterPanel"),trigger=document.querySelector(".filter-trigger");if(panel)panel.hidden=!searchFiltersOpen;if(trigger){trigger.classList.toggle("active",searchFiltersOpen);trigger.setAttribute("aria-expanded",String(searchFiltersOpen))}}
function readSearchFilters(){searchFilters={phone:$("filterPhone")?.value.trim()||"",iccid:$("filterIccid")?.value.trim()||"",operator:$("filterOperator")?.value||"",status:$("filterStatus")?.value||"",box:$("filterBox")?.value||"",sector:$("filterSector")?.value||""}}
function applySearchFilters(){readSearchFilters();searchFiltersOpen=false;toggleSearchFilters(false);runSearch()}
function clearSearchFilters(){searchFilters={phone:"",iccid:"",operator:"",status:"",box:"",sector:""};locTerm="";searchFiltersOpen=true;render()}
function runSearch(){
  const input=$("globalSearch");if(input)locTerm=input.value;
  const q=String(locTerm||"").toLowerCase().replace(/\s/g,"");
  const digits=v=>String(v||"").replace(/\D/g,"");
  const hasCriteria=!!q||Object.values(searchFilters).some(Boolean);
  const rows=hasCriteria?db.chips.filter(c=>{
    const mainMatch=!q||(searchMode==="phone"?(/[a-zà-ú]/i.test(q)?matchChipText(c,q):phoneDigitsMatch(c,q)):String(c.iccid||"").toLowerCase().replace(/\s/g,"").includes(q));
    const phoneMatch=!searchFilters.phone||phoneDigitsMatch(c,searchFilters.phone);
    const iccidMatch=!searchFilters.iccid||String(c.iccid||"").toLowerCase().includes(searchFilters.iccid.toLowerCase().trim());
    const operatorMatch=!searchFilters.operator||String(c.operator||"")===searchFilters.operator;
    const statusMatch=!searchFilters.status||c.status===searchFilters.status;
    const boxMatch=!searchFilters.box||Number(c.boxId)===Number(searchFilters.box);
    const compartment=compartments.find(x=>Number(x.id)===Number(c.compartmentId));
    const sectorMatch=!searchFilters.sector||(compartment&&compartment.shift===searchFilters.sector);
    return mainMatch&&phoneMatch&&iccidMatch&&operatorMatch&&statusMatch&&boxMatch&&sectorMatch;
  }):[];
  $("searchResults").innerHTML=rows.length?rows.map(c=>`<div class="result-card"><span class="pill green">Registro encontrado</span><div class="result-number">${esc(fmtPhone(c.phone))}</div><div class="panel-sub">${esc(c.operator||"Operadora não informada")} · ${esc(c.owner||"Sem responsável")}</div><div class="panel-sub" style="margin-top:6px"><b>Código do chip (ICCID):</b> ${esc(c.iccid||"Não informado")}</div><div class="panel-sub" style="margin-top:6px"><b>FarolChat:</b> ${esc(farolAccountText(c))}</div><div class="panel-sub" style="margin-top:6px"><b>Link(s):</b> ${esc(farolLinksText(c))}</div><div class="panel-sub" style="margin-top:6px"><b>BM:</b> ${esc(farolBmText(c))} · ${banPill(c)}</div><div class="result-location"><b>Localização</b><p>${c.compartmentId?esc(boxName(c.boxId||1))+" → "+esc(chipComp(c))+(c.position?" → Posição "+String(c.position).padStart(2,"0"):""):"Sem localização física cadastrada"}</p><p>${stockLabel(c.stock)} · ${statusLabel(c.status)}</p></div><button class="btn secondary" style="margin-top:12px" data-edit="${esc(c.id)}">Editar cadastro</button></div>`).join(""):q||Object.values(searchFilters).some(Boolean)?'<div class="empty">Nenhum chip encontrado com os critérios informados.</div>':'Digite para pesquisar no cadastro.';
}
function movesPage(){return `<div class="welcome"><div><h2>Movimentações</h2><p>Histórico de alterações de estoque e localização.</p></div></div><section class="table-panel"><div class="table-head"><h3 class="table-title">Histórico de movimentações</h3><span class="muted">${db.moves.length} registros</span></div>${db.moves.length?`<div class="table-wrap"><table><thead><tr><th>Data</th><th>Número</th><th>Operação</th><th>Origem</th><th>Destino</th></tr></thead><tbody>${db.moves.slice().reverse().map(m=>`<tr><td>${new Date(m.date).toLocaleString("pt-BR")}</td><td><b>${esc(fmtPhone(m.phone))}</b></td><td>${esc(m.action)}</td><td>${esc(m.from||"—")}</td><td>${esc(m.to||"—")}</td></tr>`).join("")}</tbody></table></div>`:'<div class="empty">As movimentações aparecerão aqui quando os chips forem cadastrados ou transferidos.</div>'}</section>`}
async function loadHistory(){const box=$("historyBox");if(!box)return;
  if(!authRequired){box.textContent="Restaurar versões exige o login ligado (REQUIRE_AUTH=1). Hoje o acesso é público: o histórico é guardado, mas a restauração fica desativada.";return}
  try{const r=await fetchWithTimeout("/api/history",{credentials:"same-origin"});const d=await r.json().catch(()=>({}));if(r.status===401){needLogin();return}if(!r.ok)throw new Error(d.error||"Falha ao ler o histórico");
    box.innerHTML=d.snapshots.length?'<div class="table-wrap"><table><thead><tr><th>#</th><th>Salvo em</th><th>Chips</th><th>Movimentações</th><th></th></tr></thead><tbody>'+d.snapshots.map(x=>'<tr><td>'+esc(x.id)+'</td><td>'+esc(new Date(x.savedAt).toLocaleString("pt-BR"))+'</td><td>'+esc(x.chips)+'</td><td>'+esc(x.moves)+'</td><td><button class="btn secondary" data-restore="'+esc(x.id)+'">Restaurar</button></td></tr>').join("")+'</tbody></table></div>':"Nenhuma versão guardada ainda."}
  catch(e){box.textContent=e.message||"Falha ao ler o histórico"}}
async function restoreSnapshot(id){if(!requireCloud())return;if(!confirm("Restaurar a versão #"+id+"? O estado atual fica guardado no histórico."))return;
  try{const r=await fetchWithTimeout("/api/history",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({id:Number(id)})});const d=await r.json().catch(()=>({}));if(r.status===401){needLogin();return}if(!r.ok){showToast((d.error||"Não foi possível restaurar.")+" Nada foi alterado.",9000,true);return}
    await loadFromServer();showToast("Versão #"+id+" restaurada.",6000,true)}catch{showToast("Falha de conexão ao restaurar. Nada foi alterado.",8000,true)}}
function reportsPage(){let s=stats();return `<div class="welcome"><div><h2>Relatórios e exportação</h2><p>Exporte os registros para conferência e cópia de segurança.</p></div></div><div class="report-cards"><div class="report-card">Chips cadastrados<b>${s.total}</b></div><div class="report-card">Chips utilizados<b>${s.used}</b></div><div class="report-card">Sem localização<b>${s.uncat}</b></div><div class="report-card">Banidos / desativados<b>${db.chips.filter(c=>c.banStatus==="banido"||c.banStatus==="desativado").length}</b><small>${db.chips.filter(c=>c.banStatus==="banido").length} banido(s) + ${db.chips.filter(c=>c.banStatus==="desativado").length} desativado(s)</small></div></div><section class="panel" style="margin-top:16px"><h3>Exportar dados</h3><p class="panel-sub">Baixe os dados cadastrados na base central em formato CSV, compatível com Excel.</p><div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:17px"><button class="btn primary" data-action="exportCSV" data-action-event="click">↓ Exportar chips CSV</button><button class="btn secondary" data-action="exportBackup" data-action-event="click">↓ Backup JSON</button><label class="btn secondary" for="importFile">↑ Importar backup JSON</label><input id="importFile" type="file" accept=".json,application/json" hidden data-action="importBackup" data-action-event="change" data-action-pass-event="true"><label class="btn secondary" for="importFarolFile">↑ Importar mapeamento FarolChat/BM/links (JSON)</label><input id="importFarolFile" type="file" accept=".json,application/json" hidden data-action="importFarol" data-action-event="change" data-action-pass-event="true"></div></section><section class="panel" style="margin-top:16px"><h3>Histórico de versões</h3><p class="panel-sub">A cada gravação o servidor guarda a versão anterior (últimos 50 + o maior estado de cada dia, por 30 dias). Restaurar exige o login ligado.</p><div id="historyBox" style="margin-top:12px"><button class="btn secondary" data-action="loadHistory" data-action-event="click">Ver versões salvas</button></div></section>`}
function render(){
  try{renderPage()}
  catch(err){
    console.error("[SIM Inventory] Falha isolada ao renderizar a tela:",err);
    const c=$("content");
    if(c){
      const panel=document.createElement("div");panel.className="empty";panel.setAttribute("role","alert");
      panel.textContent="Não foi possível exibir esta tela ("+String(err&&err.message||err)+"). As outras funções permanecem protegidas. Tente abrir novamente ou recarregue a página.";
      c.replaceChildren(panel);
    }
  }
}
function renderPage(){
  const content=$("content");
  if(!content)throw new Error("Área principal (#content) não encontrada.");
  const scrollX=window.scrollX,scrollY=window.scrollY;
  const titles={dashboard:"Visão geral",inventory:"Estoque de matéria-prima",chips:"Todos os chips",boxes:"Caixas e posições",search:"Localizar chip",moves:"Movimentações",reports:"Relatórios"};
  const renderers={dashboard,inventory:inventoryPage,chips:chipsPage,boxes:boxesPage,search:searchPage,moves:movesPage,reports:reportsPage};
  const renderer=renderers[page]||renderers.dashboard;
  header(titles[page]||titles.dashboard);
  const markup=renderer();
  if(typeof markup!=="string")throw new Error("A tela solicitada não retornou conteúdo válido.");
  content.innerHTML=markup;
  if(page==="inventory")bindInventoryForms();
  if(page==="search"&&locTerm){const input=$("globalSearch");if(input){input.value=locTerm;runSearch()}}
  requestAnimationFrame(()=>window.scrollTo(scrollX,scrollY));
}
function farolMatch(c,f){if(!f)return true;const st=c.banStatus||"",out=st==="banido"||st==="desativado";if(f==="banido")return out;if(f==="restrito")return st==="restrito"||st==="limitado";if(f==="ok")return st==="ok";if(f==="semlink")return!!c.farolAccount&&!out&&!(c.farolLinks&&c.farolLinks.length);if(f==="semfarol")return!c.farolAccount;return true}
var stockFilterVal="",farolFilterVal="";
function filterSelects(){const opt=(v,l,cur)=>'<option value="'+v+'"'+(v===cur?" selected":"")+'>'+l+'</option>';return '<select class="select-filter" id="stockFilter" data-action="refreshTable" data-action-event="change">'+opt("","Todos os estoques",stockFilterVal)+opt("nao_ativado","Não ativados",stockFilterVal)+opt("ativado","Ativados",stockFilterVal)+opt("utilizado","Utilizados",stockFilterVal)+'</select><select class="select-filter" id="farolFilter" data-action="refreshTable" data-action-event="change">'+opt("","Todos os status Meta",farolFilterVal)+opt("banido","Banidos / desativados",farolFilterVal)+opt("restrito","Restritos / limitados",farolFilterVal)+opt("ok","Ok",farolFilterVal)+opt("semlink","Sem link (no FarolChat, não banidos)",farolFilterVal)+opt("semfarol","Fora do FarolChat",farolFilterVal)+'</select>'}
function normTxt(v){return String(v===undefined||v===null?"":v).toLowerCase().replace(/\s/g,"")}
function phoneDigitsMatch(c,term){const qd=String(term||"").replace(/\D/g,"");if(!qd)return false;const pd=String(c.phone||"").replace(/\D/g,"");return pd.includes(qd)||(qd.startsWith("55")&&qd.length>4&&pd.includes(qd.slice(2)))}
function matchChipText(c,q){return [c.phone,c.owner,c.iccid,c.operator,c.farolAccount,c.farolInbox,c.bmName,c.bmId,(c.farolLinks||[]).join(" "),BAN_LABELS[c.banStatus]].some(v=>normTxt(v).includes(q))||(q.replace(/\D/g,"").length>=3&&phoneDigitsMatch(c,q))}
function filteredChips(){const q=normTxt(searchTerm);return db.chips.filter(c=>(!stockFilterVal||c.stock===stockFilterVal)&&farolMatch(c,farolFilterVal)&&(!q||matchChipText(c,q))).reverse()}
function refreshTable(){
  const sf=$("stockFilter"),ff=$("farolFilter"),table=$("chipsTable"),count=$("chipCount");
  if(!table||!count)return;
  stockFilterVal=sf?sf.value:"";farolFilterVal=ff?ff.value:"";
  const rows=filteredChips();table.innerHTML=chipTable(rows);count.textContent=rows.length+" chips";
}

function populateLocations(){let b=$("boxSelect"),c=$("compSelect"),p=$("positionSelect");b.innerHTML='<option value="">Sem caixa</option>'+db.boxes.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("");c.innerHTML='<option value="">Sem compartimento</option>'+compartments.map(x=>`<option value="${x.id}" data-box="${x.boxId}">${esc(boxName(x.boxId))} · ${esc(x.label)}</option>`).join("");p.innerHTML='<option value="">Não definida</option>'+Array.from({length:40},(_,i)=>`<option value="${i+1}">${String(i+1).padStart(2,"0")}</option>`).join("")}
function openModal(id=null,compId=null,pos=null){$("chipForm").reset();$("chipId").value="";$("formError").textContent="";populateLocations();$("modalTitle").textContent=id?"Editar chip":"Adicionar chip";if(id){let c=db.chips.find(x=>x.id===id);if(!c)return;$("chipId").value=c.id;$("phone").value=c.phone;$("operator").value=c.operator||"";$("owner").value=c.owner||"";$("iccid").value=c.iccid||"";$("stock").value="utilizado";$("status").value=c.status;$("boxSelect").value=c.boxId||"";$("compSelect").value=c.compartmentId||"";$("positionSelect").value=c.position||"";$("notes").value=c.notes||"";fillFarolForm(c)}else if(compId){$("stock").value="utilizado";const selected=compartments.find(c=>c.id===Number(compId));$("boxSelect").value=selected?String(selected.boxId):"1";$("compSelect").value=compId;$("positionSelect").value=pos||""}$("modalBackdrop").hidden=false;$("phone").focus()}
function openModalForComp(id,pos){openModal(null,id,pos)}
function editChip(id){openModal(id)}
function closeModal(){$("modalBackdrop").hidden=true}
function showToast(s,ms,force){
  if(!force){if(discardHeld)return;if(holdToasts>0){heldToast={s,ms};return}}
  const t=$("toast");if(!t){console.warn("[SIM Inventory] Toast indisponível:",s);return}
  t.textContent=String(s??"");t.classList.add("show");clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove("show"),ms||2600);
}
function makeMove(chip,action,from,to){return{id:crypto.randomUUID(),phone:chip.phone,action,from,to,date:new Date().toISOString()}}
function recordMove(chip,action,from,to){db.moves.push(makeMove(chip,action,from,to))}
$("chipForm").addEventListener("submit",e=>{
e.preventDefault();if(!requireCloud())return;
const id=$("chipId").value,phone=$("phone").value.replace(/\D/g,""),prev=id?db.chips.find(c=>c.id===id):null,err=m=>{$("formError").textContent=m};
if(id&&!prev){err("Este chip não existe mais. Feche e recarregue a página.");return}
if(phone.length<10||phone.length>13){err("Informe um número válido, incluindo DDD.");return}
if(!$("owner").value.trim()){err("Informe o responsável pelo chip.");return}
if(db.chips.find(c=>String(c.phone).replace(/\D/g,"")===phone&&c.id!==id&&c.stock!=="retirado")){err("Esse número já está cadastrado em outro chip ativo.");return}
const bmv=$("bmId").value.trim();if(bmv&&!/^\d{1,30}$/.test(bmv)){err("O ID da BM deve ter só números.");return}
let compartmentId=$("compSelect").value?Number($("compSelect").value):null,position=$("positionSelect").value?Number($("positionSelect").value):null,stock=$("stock").value,boxId=$("boxSelect").value?Number($("boxSelect").value):null;
if(stock!=="utilizado"){err("Cadastre somente chips ativados com responsável. Use Estoque para chips sem dono.");return}
if(!id&&db.rawStock.activatedUnused<1){err("Não há chips ativados sem uso. Registre a compra e a ativação primeiro.");return}
if(!compartmentId&&(!id||(prev&&prev.compartmentId))){err("Selecione um compartimento para chips utilizados.");return}
if(compartmentId){
  const occupied=n=>db.chips.some(c=>c.id!==id&&Number(c.compartmentId)===compartmentId&&Number(c.position)===n&&c.stock==="utilizado");
  if(position&&occupied(position)){err("Essa posição já está ocupada.");return}
  const count=db.chips.filter(c=>c.id!==id&&Number(c.compartmentId)===compartmentId&&c.stock==="utilizado").length;
  if(!position){position=Array.from({length:40},(_,n)=>n+1).find(n=>!occupied(n))||null;if(!position){err("Compartimento atingiu a capacidade de 40 chips.");return}}
  if(count>=40&&!id){err("Compartimento atingiu a capacidade de 40 chips.");return}
}
const now=new Date().toISOString(),farol=readFarolForm();
const chip={...(prev||{}),...farol,id:id||crypto.randomUUID(),phone,operator:$("operator").value,owner:$("owner").value.trim(),iccid:$("iccid").value.trim(),stock,status:$("status").value,boxId,compartmentId,position,notes:$("notes").value.trim(),createdAt:prev?prev.createdAt:now,updatedAt:now};
if(prev){
  const LABELS={phone:"número",operator:"operadora",owner:"responsável",iccid:"ICCID",status:"situação",notes:"observações",farolAccount:"conta FarolChat",farolInbox:"caixa FarolChat",farolLinks:"links",bmName:"BM",bmId:"ID da BM",banNote:"obs. Meta",banDate:"data da detecção"};
  const nv=v=>Array.isArray(v)?v.join(","):(v===undefined||v===null?"":String(v));
  const diff=k=>nv(prev[k])!==nv(chip[k]);
  const KEYS=["phone","operator","owner","iccid","status","boxId","compartmentId","position","stock","notes","farolAccount","farolInbox","farolLinks","bmName","bmId","banStatus","banDate","banNote"];
  const changed=KEYS.filter(diff);
  if(!changed.length){closeModal();showToast("Nenhuma alteração para salvar.");return}
  const mf={...(isObj(prev.manualFields)?prev.manualFields:{})};
  for(const k of ["farolAccount","farolInbox","bmName","bmId","farolLinks"])if(changed.includes(k))mf[k]=true;
  if(Object.keys(mf).length)chip.manualFields=mf;
  const statusChanged=changed.includes("banStatus");
  if(statusChanged){chip.banSource="manual";recordMove(chip,"Status Meta",BAN_LABELS[prev.banStatus]||"Não verificado",BAN_LABELS[chip.banStatus]||"Não verificado")}
  if(["boxId","compartmentId","position","stock"].some(k=>changed.includes(k)))recordMove(chip,"Atualização",prev.compartmentId?compName(prev.compartmentId):stockLabelPlain(prev.stock),compartmentId?compName(compartmentId):stockLabelPlain(stock));
  const other=changed.filter(k=>LABELS[k]&&!(statusChanged&&(k==="banDate"||k==="banNote")));
  if(other.length)recordMove(chip,"Atualização de cadastro","—",other.map(k=>LABELS[k]).join(", "));
  db.chips=db.chips.map(c=>c.id===id?chip:c);
}else{
  db.chips.push(chip);db.rawStock.activatedUnused-=1;stockMovement("Cadastro de chip com responsável",-1);recordMove(chip,"Cadastro","—",compartmentId?compName(compartmentId):stockLabelPlain(stock));
}
save();closeModal();render();showToast(id?"Cadastro atualizado.":"Chip cadastrado com sucesso.")});
function stockLabelPlain(s){return ({nao_ativado:"Não ativado",ativado:"Ativado",utilizado:"Utilizado"})[s]||String(s||"")}
function csvCell(v){let s=String(v===undefined||v===null?"":v);if(/^\d{12,}$/.test(s))return '="'+s+'"';if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function exportCSV(){let head=["ID","Numero","Operadora","Responsavel","ICCID","Estoque","Situacao","Caixa","Compartimento","Posicao","Observacoes","ContaFarolChat","CaixaFarolChat","LinksAtivos","BM","BM_ID","StatusMeta","DataDeteccaoBanimento","ObsStatusMeta","RemovidoDeLinks","OrigemStatusMeta"];let rows=db.chips.map(c=>[c.id,c.phone,c.operator,c.owner,c.iccid,c.stock,c.status,c.boxId?boxName(c.boxId):"",chipComp(c),c.position,c.notes,c.farolAccount,c.farolInbox,farolLinksText(c),c.bmName,c.bmId,BAN_LABELS[c.banStatus]||"",c.banDate,neutralNote(c.banNote),(c.farolLinksRemoved||[]).join(", "),c.banSource||""]);let csv=[head,...rows].map(r=>r.map(csvCell).join(";")).join("\r\n");download("\ufeff"+csv,"sim-inventory-chips.csv","text/csv;charset=utf-8");showToast("CSV exportado.")}
function exportBackup(){download(JSON.stringify(db,null,2),"sim-inventory-backup.json","application/json");showToast("Backup exportado.")}
function download(data,name,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function importBackup(e){const f=e.target.files[0];e.target.value="";if(!f)return;if(!requireCloud())return;const r=new FileReader();r.onload=()=>{let d;try{d=JSON.parse(r.result)}catch{showToast("Arquivo de backup inválido.");return}
if(!isObj(d)||!Array.isArray(d.chips)||!Array.isArray(d.moves)||!Array.isArray(d.boxes)||!d.boxes.length){showToast("Backup inválido: precisa ter chips, moves e boxes. Nada foi alterado.",7000);return}
const clean=sanitizeState(d);if(clean.chips.length!==d.chips.length||clean.moves.length!==d.moves.length||clean.boxes.length!==d.boxes.length){showToast("Backup com itens inválidos ou repetidos. Nada foi alterado.",8000);return}
if(!authRequired&&db.chips.length>=5&&clean.chips.length<db.chips.length*0.8){showToast("Este backup tem "+clean.chips.length+" chips, mais de 20% a menos que a base atual ("+db.chips.length+"). Importar backup que reduz a base exige o login ligado (REQUIRE_AUTH=1). Nada foi alterado.",12000,true);return}
if(!confirm("Importar este backup vai SUBSTITUIR todos os dados atuais, inclusive na base central ("+db.chips.length+" chips agora → "+clean.chips.length+" no backup). O servidor guarda um snapshot automático da versão atual. Continuar?"))return;
db=clean;rebuildCompartments();allowShrinkNext=true;save();render();showToast("Backup importado.")};r.readAsText(f)}
const UI_ACTIONS={
  applySearchFilters,clearSearchFilters,closeBulkTransferMenu,createBox,deleteBox,
  exportBackup,exportCSV,importBulkText,loadHistory,moveBox,moveSelectedChips,
  openBulkTransferMenu,openComp,openModal,openModalForComp,renameComp,selectPosition,
  setPage,setSearchMode,toggleBoxActions,toggleSearchFilters,refreshBulkMoveDestinationBlocks,
  refreshBulkMoveList,toggleAllBulkMove,toggleBulkMoveBlock,updateBulkMoveCount,refreshTable,
  runSearch,importBackup,importBulkFile,importFarol
};
function dispatchUiAction(event){
  const selector='[data-action][data-action-event="'+event.type+'"]';
  const target=event.target&&event.target.closest?event.target.closest(selector):null;
  if(!target)return;
  if(target.dataset.actionBackdrop==="true"&&event.target!==target)return;
  const name=target.dataset.action;
  if(name==="clickTarget"){const node=$(target.dataset.actionTarget);if(node)node.click();return}
  if(name==="updateChipSearch"){searchTerm=target.value||"";refreshTable();return}
  const action=UI_ACTIONS[name];
  if(typeof action!=="function"){console.error("[SIM Inventory] Ação de interface desconhecida:",name);return}
  let args=[];
  try{args=target.dataset.actionArgs?JSON.parse(target.dataset.actionArgs):[]}catch(error){console.error("[SIM Inventory] Argumentos inválidos para ação:",name,error);return}
  if(target.dataset.actionPassChecked==="true")args.push(target.checked);
  if(target.dataset.actionPassValue==="true")args.push(target.value);
  if(target.dataset.actionPassEvent==="true")args.push(event);
  try{
    const result=action(...args);
    if(result&&typeof result.then==="function")result.catch(error=>{console.error("[SIM Inventory] Falha em ação:",name,error);showToast("Não foi possível concluir esta ação. Tente novamente.",7000,true)});
  }catch(error){console.error("[SIM Inventory] Falha em ação:",name,error);showToast("Não foi possível concluir esta ação. Tente novamente.",7000,true)}
}
document.addEventListener("click",dispatchUiAction);
document.addEventListener("change",dispatchUiAction);
document.addEventListener("input",dispatchUiAction);
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));$("themeToggle").addEventListener("click",toggleTheme);$("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});
$("boxSelect").addEventListener("change",()=>{const boxId=Number($("boxSelect").value);Array.from($("compSelect").options).forEach(o=>{if(o.value)o.hidden=boxId?Number(o.dataset.box)!==boxId:false});if($("compSelect").selectedOptions[0]?.hidden)$("compSelect").value="";});
$("compSelect").addEventListener("change",()=>{if($("compSelect").value){$("stock").value="utilizado";const comp=compartments.find(c=>c.id===Number($("compSelect").value));if(comp)$("boxSelect").value=String(comp.boxId)}});
$("today").textContent=new Date().toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"short",year:"numeric"});
document.addEventListener("click",e=>{const t=e.target&&e.target.closest?e.target.closest("[data-edit],[data-ban],[data-unban],[data-restore]"):null;if(!t)return;if(t.dataset.restore!==undefined){restoreSnapshot(t.dataset.restore);return}if(t.dataset.edit!==undefined)editChip(t.dataset.edit);else if(t.dataset.ban!==undefined)markBanned(t.dataset.ban);else if(t.dataset.unban!==undefined)unmarkBanned(t.dataset.unban)});
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const pw=$("loginPassword").value;$("loginError").textContent="";try{const r=await fetchWithTimeout("/api/session",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({password:pw})});const d=await r.json().catch(()=>({}));if(!r.ok){$("loginError").textContent=d.error||"Não foi possível entrar.";return}$("loginPassword").value="";await initializeCloud()}catch{$("loginError").textContent="Falha de conexão."}});
$("logoutBtn").addEventListener("click",async()=>{try{await fetchWithTimeout("/api/session",{method:"DELETE",credentials:"same-origin"})}catch{}needLogin()});
render();
initializeCloud();


})();
