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
