// Nach python3 build.py im Repo-Ordner starten.
const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({viewport:{width:1512,height:982},colorScheme:"dark"});
    const errors=[];
    page.on("pageerror",err=>{errors.push(err.message);console.error(err)});
    page.setDefaultTimeout(5000);
    const url=pathToFileURL("labore/Parabel-Labor.html").href;
    await page.goto(url+"#rechentrainer/alle");
    await page.waitForSelector("#levels .lvl:nth-child(4)");
    for(const l of [2,3]) {
      await page.click("#levels .lvl:nth-child("+(l+1)+")");
      await page.screenshot({path:"stufe"+(l+1)+".png"});
      await page.click("#trEx");
      await page.waitForTimeout(300);
      await page.screenshot({path:"muster"+(l+1)+".png"});
      await page.click("#exOk");
      await page.evaluate(l=>{
        const el=s=>document.querySelector(s), click=s=>el(s).click();
        const check=(ok,msg)=>{if(!ok) throw Error(msg)};
        const guided=l===2;
        check(!!el("#cTrain").offsetWidth===guided,"Skizze");
        const fill=(...vals)=>{
          const inputs=[...document.querySelectorAll("#trAnswer input.in")];
          check(inputs.length===vals.length,"Felder");
          inputs.forEach((v,i)=>v.value=vals[i]);
          click("#trCheck");
        };
        function advance(){
          check(el("#trCheck").textContent==="Weiter" && el("#trFb").textContent==="Richtig!","Bestätigung");
          check(el("#trAnswer input").readOnly,"Bestätigte Antwort");
          click("#trCheck");
          check(el("#trCheck").textContent==="Prüfen","Weiter");
        }
        const types=new Set(),counts=new Set();
        for(let n=0;n<160;n++) {
          const t=window.__lab.task;
          const y=([a,b,c],x)=>a*x*x+b*x+c;
          check(t.left[0]!==0 && t.left[0]!==t.right[0],"Grad");
          types.add(t.right[0]?2:t.right[1]?1:0);
          if(n===2)check(types.size===3,"Aufgabenmix");
          const roots=[];
          for(let x=-30;x<=30;x++) if(y(t.left,x)===y(t.right,x)) roots.push(x);
          check(String(roots)===String(t.roots),"Lösungen");
          counts.add(roots.length);
          const bad=window.__lab.prog().f[l];fill("99");fill("99");
          check(t.state==="open" && window.__lab.prog().f[l]===bad+1,"Fehlversuche");
          if(guided){
            const term=["x²","x^2","x2"][n%3]+(t.p>0?"+":"")+t.p+"x"+(t.q===0?"":(t.q>0?"+":"")+t.q);
            for(const wrong of [term,"0="+term,term+"=1"]) {
              fill(wrong);
              check(el("#trAnswer input").classList.contains("bad"),"= 0 muss rechts stehen");
            }
            fill(term+" = 0");advance();
            if(t.p<0)check(el(".weg .cd").textContent.startsWith("−"),"Minus bei p");
            if(t.q<0)check(el(".weg .ce:last-child").textContent.startsWith("−"),"Minus bei q");
            fill(t.p,t.q+1);check(el("[data-k=q]").classList.contains("bad"),"q");
            fill(t.p,t.q);advance();
            check(!!el(".pqRule"),"pq-Formel");
          }
          check(window.__lab.prog().c[l]===n,"Zwischenstand");
          if(guided && roots.length) {
            roots.reverse();
            fill(roots[0],roots[1]??(n%2?"":roots[0]));advance();
            check(t.state==="open" && window.__lab.prog().c[l]===n,"y fehlt");
            fill(...roots.map(()=>99));
            check(t.state==="open","falsche y-Werte");
            fill(...roots.map(x=>y(t.right,x)));
          } else if(!roots.length){click(guided ? "[data-k=none]" : "#emptySet");click("#trCheck");}
          else fill(roots.reverse().join(";"));
          check(t.state==="done" && window.__lab.prog().c[l]===n+1,"Fortschritt");
          click("#trNext");
        }
        check(counts.size===3,"Lösungsanzahlen");
        click("#trShow");
        check(window.__lab.task.state==="shown" && !el("#trSol").hidden,"Lösungsweg");
      },l);
      console.log("Stufe",l+1,"– 160 Aufgaben geprüft");
    }
    await page.click("#levels .lvl:nth-child(1)");
    assert(await page.isVisible("#cTrain"));
    await page.evaluate(()=>localStorage.setItem("parabel-labor-v1",JSON.stringify({c:[3,3,3,3],f:[1,0,1,0],unl:3,lvl:3,won:true})));
    await page.goto(url+"#rechentrainer");
    await page.reload();
    await page.waitForSelector("#levels .lvl");
    assert.deepEqual(await page.evaluate(()=>__lab.prog().c),[3,6,0,0]);
    assert.equal(await page.locator("#levels button:enabled").count(),2);
    assert.equal(await page.evaluate(()=>__lab.prog().prior),3);
    await page.evaluate(()=>localStorage.setItem("parabel-labor-v1",JSON.stringify({schema:2,c:[3,17,3,2],f:[],unl:3,lvl:3,won:true})));
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>__lab.prog().c),[3,0,3,2]);
    assert.equal(await page.evaluate(()=>__lab.prog().prior),17);
    assert.equal(await page.evaluate(()=>__lab.prog().won),false);
    // Neue Lernstände erst nach Stufe 4 abschließen.
    await page.evaluate(()=>localStorage.setItem("parabel-labor-v1",JSON.stringify({schema:3,c:[3,12,3,2],byType:{"0-1":2,"0-2":2,"1-0":2,"1-2":2,"2-0":2,"2-1":2},f:[],unl:3,lvl:3,won:false})));
    await page.reload();
    await page.click("#levels .lvl:nth-child(4)");
    assert.equal(await page.evaluate(()=>__lab.prog().won),false);
    const set=await page.evaluate(()=>__lab.task.roots.length ? "{"+__lab.task.roots.join(";")+"}" : "∅");
    await page.fill("#trAnswer input",set);
    await page.keyboard.press("Enter");
    await page.waitForSelector("#win");
    assert.equal(await page.evaluate(()=>__lab.prog().won),true);
    await page.click("#winPro");
    assert(await page.isVisible("#tab-pro"));
    assert.deepEqual(errors,[]);
  } finally {await browser.close();}
})();
