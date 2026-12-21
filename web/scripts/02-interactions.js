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
const UI_ACTIONS={addBulkSheetRow,closeBulkSheet,openBulkSheet,removeBulkSheetRow,submitBulkSheet,
  applySearchFilters,clearSearchFilters,closeBulkTransferMenu,createBox,deleteBox,
  exportBackup,exportCSV,importBulkText,loadHistory,moveBox,moveSelectedChips,
  openBulkTransferMenu,openComp,openModal,openModalForComp,renameComp,selectPosition,uxApplyMoveFilters,uxSelectBox,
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
