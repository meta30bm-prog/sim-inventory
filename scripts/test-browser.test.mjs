import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM, VirtualConsole } from "jsdom";

const html=await readFile(new URL("../web/index.html",import.meta.url),"utf8");
const script=await readFile(new URL("../web/script.js",import.meta.url),"utf8");
const emptyState={chips:[],moves:[],boxes:[{id:1,name:"Caixa 01"}],compartmentLabels:{},rawStock:{purchased:45,activatedUnused:32,movements:[]},postits:[]};

async function boot(){
  const virtualConsole=new VirtualConsole();
  const errors=[];
  virtualConsole.on("jsdomError",error=>errors.push(error.message));
  virtualConsole.on("error",(...args)=>errors.push(args.join(" ")));
  const dom=new JSDOM(html,{url:"https://sim-inventory.test/",runScripts:"dangerously",pretendToBeVisual:true,virtualConsole,beforeParse(window){
    window.fetch=async(url,options={})=>{
      if(String(url).includes("/api/state"))return{ok:true,status:200,json:async()=>({state:structuredClone(emptyState),version:1,authRequired:false})};
      if(String(url).includes("/api/session"))return{ok:true,status:200,json:async()=>({ok:true})};
      if(String(url).includes("/api/history"))return{ok:true,status:200,json:async()=>({snapshots:[]})};
      throw new Error("Unexpected fetch: "+url);
    };
    window.confirm=()=>false;
    window.prompt=()=>null;
    window.scrollTo=()=>{};
    window.requestAnimationFrame=callback=>window.setTimeout(callback,0);
  }});
  dom.window.eval(script);
  await new Promise(resolve=>dom.window.setTimeout(resolve,30));
  return{dom,errors};
}

test("as sete telas renderizam sem erro de execução",async()=>{
  const {dom,errors}=await boot();
  const {document}=dom.window;
  const pages=["dashboard","inventory","chips","boxes","search","moves","reports"];
  for(const page of pages){
    const button=document.querySelector('[data-page="'+page+'"]');
    assert.ok(button,"navegação "+page+" existe");
    button.click();
    await new Promise(resolve=>dom.window.setTimeout(resolve,0));
    assert.ok(document.querySelector("#content").textContent.trim().length>0,"conteúdo de "+page+" foi renderizado");
    assert.equal(document.querySelectorAll("#content [onclick],#content [onchange],#content [oninput]").length,0,"ações da tela "+page+" usam delegação, não handlers inline");
  }
  assert.deepEqual(errors,[]);
  dom.window.close();
});

test("tema, navegação e abertura de cadastro continuam operacionais",async()=>{
  const {dom,errors}=await boot();
  const {document}=dom.window;
  document.querySelector("#themeToggle").click();
  assert.ok(document.body.classList.contains("dark-theme"));
  document.querySelector('[data-page="chips"]').click();
  const create=document.querySelector("#content button[data-action='openModal']");
  assert.ok(create,"ação de novo chip está disponível");
  create.click();
  assert.equal(document.querySelector("#modalBackdrop").hidden,false);
  assert.deepEqual(errors,[]);
  dom.window.close();
});

test("o contrato de elementos obrigatórios é aplicado antes da inicialização",async()=>{
  const altered=html.replace('id="content"','id="content-renamed"');
  const dom=new JSDOM(altered,{url:"https://sim-inventory.test/",runScripts:"dangerously",pretendToBeVisual:true});
  let thrown=null;
  try{dom.window.eval(script)}catch(error){thrown=error}
  assert.ok(thrown);
  assert.match(thrown.message,/Estrutura HTML incompleta/);
  dom.window.close();
});
