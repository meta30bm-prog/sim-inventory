import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(fileURLToPath(new URL("../web/", import.meta.url)));
const mime = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml" };
const fixture = {
  chips:[{id:"e2e-1",phone:"11987654321",operator:"Vivo",owner:'<img src=x onerror="window.__xss=1">',stock:"utilizado",status:"disponivel",boxId:1,compartmentId:1,position:1}],
  moves:[{id:"move-1",phone:"11987654321",action:"Cadastro",from:"—",to:"Caixa 01",date:new Date().toISOString()}],boxes:[{id:1,name:"Caixa 01"}],compartmentLabels:{},
  rawStock:{purchased:45,activatedUnused:32,movements:[]},postits:[]
};

test("navegação, persistência, tema e saída segura no Chromium",async()=>{
  const server=createServer(async(req,res)=>{
    try{
      const pathname=decodeURIComponent(new URL(req.url,"http://localhost").pathname);
      const relative=pathname==="/"?"index.html":pathname.slice(1);
      const path=resolve(root,relative);
      if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return}
      const info=await stat(path);
      if(!info.isFile()){res.writeHead(404).end();return}
      res.writeHead(200,{"content-type":mime[extname(path)]||"application/octet-stream"});
      res.end(await readFile(path));
    }catch{res.writeHead(404).end("Not found")}
  });
  await new Promise(done=>server.listen(0,"127.0.0.1",done));
  const address=server.address();
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage();
    const pageErrors=[];
    page.on("pageerror",error=>pageErrors.push(error.message));
    await page.route("**/api/state",route=>route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({state:fixture,version:1,authRequired:false})}));
    await page.goto("http://127.0.0.1:"+address.port+"/",{waitUntil:"domcontentloaded"});
    await page.getByRole("heading",{name:"Visão geral do estoque"}).waitFor();
    assert.equal(await page.locator(".ux-dashboard-kpis .stat").count(),4);
    assert.equal(await page.locator("#loginBackdrop").isVisible(),false);
    await page.locator('[data-page="chips"]').click();
    await page.locator("#content").getByRole("heading",{name:"Todos os chips"}).waitFor();
    assert.equal(await page.locator("#chipsTable tbody tr").count(),1);
    assert.equal(await page.locator("#bulkResult").count(),1);
    assert.equal(await page.locator("#chipCount").innerText(),"1 chip");
    await page.locator("#chipSearch").fill("nao-existe");
    assert.equal(await page.locator("#chipsTable tbody tr").count(),0);
    await page.locator("#chipSearch").fill("11987654321");
    assert.equal(await page.locator("#chipsTable tbody tr").count(),1);
    await page.locator("#chipSearch").fill("");
    const hostileSearch = String.fromCharCode(34) + "><img src=x onerror=" + String.fromCharCode(34) + "window.__searchXss=1" + String.fromCharCode(34) + ">";
    await page.locator("#chipSearch").fill(hostileSearch);
    await page.locator('[data-page="inventory"]').click();
    await page.locator('[data-page="chips"]').click();
    assert.equal(await page.locator("#content img[onerror]").count(),0);
    assert.equal(await page.evaluate(()=>window.__searchXss),undefined);
    await page.locator("#chipSearch").fill("");
    await page.getByRole("button",{name:/Abrir planilha de cadastro/}).click();
    await page.getByRole("heading",{name:"Planilha de chips"}).waitFor();
    for (const column of ["Número","Operadora","Responsável","ICCID","Estoque","Situação","Caixa","Compartimento","Posição","Observações"]) {
      await page.locator("#bulkSheetBackdrop").getByRole("columnheader",{name:column}).waitFor();
    }
    await page.getByRole("button",{name:"＋ Adicionar linha"}).click();
    assert.equal(await page.locator("#bulkSheetRows tr").count(),6);
    await page.getByRole("button",{name:"Cancelar"}).click();

    await page.locator('[data-page="boxes"]').click();
    await page.locator('.ux-box-layout').waitFor();
    await page.locator('.ux-compartment-grid .comp').first().waitFor();
    await page.locator('.ux-box-detail .position-grid').waitFor();
    await page.locator('[data-page="moves"]').click();
    assert.equal(await page.locator('.ux-move-row').count(),1);
    await page.locator('#uxMoveSearch').fill('nao-encontrado');
    assert.equal(await page.locator('.ux-move-row:visible').count(),0);
    await page.locator('#uxMoveSearch').fill('');
    await page.locator('#uxMoveType').selectOption('cadastro');
    assert.equal(await page.locator('.ux-move-row:visible').count(),1);
    await page.locator('#uxMoveType').selectOption('all');
    await page.locator('[data-page="inventory"]').click();
    await page.locator('#purchaseForm').waitFor();
    await page.locator('#stockDecreaseForm').waitFor();
    await page.locator('[data-page="reports"]').click();
    assert.equal(await page.locator('.ux-report-grid .ux-report-card').count(),3);
    await page.locator('[data-page="chips"]').click();

    assert.equal(await page.locator("#content").locator("img[onerror]").count(),0);
    assert.equal(await page.evaluate(()=>window.__xss),undefined);
    await page.locator("#themeToggle").click();
    assert.equal(await page.locator("body").evaluate(el=>el.classList.contains("dark-theme")),true);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#content").getByRole("heading",{name:"Todos os chips"}).waitFor();
    assert.equal(await page.locator("body").evaluate(el=>el.classList.contains("dark-theme")),true);
    await page.setViewportSize({width:390,height:844});
    await page.locator('#menuBtn').click();
    await page.locator('[data-page="chips"]').click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),"mobile layout has no page-level horizontal overflow");
    assert.deepEqual(pageErrors,[]);
  }finally{
    await browser.close();
    await new Promise(done=>server.close(done));
  }
});
