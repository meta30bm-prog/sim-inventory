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
