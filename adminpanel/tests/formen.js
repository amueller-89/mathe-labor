// Vom Repo-Ordner aus nach python3 build.py starten.
const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const assert=require("node:assert/strict");
(async()=>{
  const browser=await chromium.launch();
  try {
    const p=await browser.newPage({viewport:{width:1512,height:982},colorScheme:"dark"});
    const errors=[];
    p.on("pageerror",err=>{errors.push(err.message);console.error(err)});
    p.setDefaultTimeout(5000);
    await p.goto(pathToFileURL("labore/Parabel-Labor.html").href+"#rechentrainer/alle");
    await p.waitForSelector("#levels .lvl");
    assert.deepEqual(await p.locator("#levels .s").allTextContents(),["Gleichung aus der Skizze","Darstellungsformen","Schnittpunkte bestimmen","Lösungsmenge bestimmen"]);
    await p.screenshot({path:"skizze.png"});
    await p.evaluate(()=>{
      const t=__lab.task;
      for(const k of ["a","d","e"]) document.querySelector("#trAnswer [data-k="+k+"]").value=t[k];
      document.querySelector("#trCheck").click();
      if(t.state!=="done") throw Error("Skizze");
    });
    await p.click("#levels button:nth-child(2)");
    const seen=new Set();
    for(let i=0;i<6;i++) {
      const dir=await p.evaluate(()=>__lab.task.direction);
      seen.add(dir);
      await p.screenshot({path:"aufgabe"+dir+".png"});
      await p.click("#trEx");
      await p.waitForTimeout(300);
      await p.screenshot({path:"weg"+dir+".png"});
      console.log(dir,await p.textContent("#exSub"));
      await p.click("#exOk");
      await p.click("#trNext");
    }
    assert.equal(seen.size,6);
    await p.evaluate(()=>{
      const el=id=>document.getElementById(id);
      const put=(k,v)=>el("trAnswer").querySelector('[data-k="'+k+'"]').value=String(v);
      const check=(v,msg)=>{if(!v)throw Error(msg+" "+__lab.task.direction)};
      const factor=x=>x===0?"x":"(x"+(x>0?"-":"+")+Math.abs(x)+")";
      const directions=new Set();
      for(let i=0;i<180;i++){
        if(i && i%12===0){
          el("trReset").click();el("trReset").click();
          document.querySelector("#levels button:nth-child(2)").click();
        }
        const t=__lab.task;
        check((__lab.prog().byType[t.direction]||0)<2,"Richtung schon fertig");
        const given=el("trTask").textContent;
        const v=[__um.parseSp,__um.parseNf,__um.parsePoly][t.from](given);
        check(v && t.from!==t.to,"Ausgangsform "+given);
        const f=[x=>v.a*(x-v.d)**2+v.e,x=>v.a*(x-v.xs[0])*(x-v.xs[1]),x=>v.A*x*x+v.B*x+v.C][t.from];
        const C=f(0),B=(f(1)-f(-1))/2,A=f(1)-B-C,d=-B/(2*A),e=f(d);
        check([-4,-1,2,5].every(x=>f(x)===t.f(x)),"Parabel");
        directions.add(t.direction);
        if(i%6===5){check(directions.size===6,"Mischung");directions.clear();}
        if(t.to===1){
          const xs=[];
          for(let x=-10;x<=10;x++) if(f(x)===0) xs.push(x);
          if (!xs.length) {
            el("trAnswer").querySelector("[data-k=none]").click();el("trCheck").click();
            check(t.state==="done" && __lab.prog().c[1]===i%12+1,"keine Nullstellen");
            el("trNext").click();continue;
          }
          if (xs.length===1) xs.push(xs[0]);
          put("x1",xs[1]);put("x2",xs[0]);el("trCheck").click();
          check(t.phase===2 && !el("nf2").hidden,"Teil 2");
          put("nf",A+"*"+factor(xs[0])+"*"+factor(xs[1]));
        }else{
          const values=t.to===0 ? {a:A,d,e} : {A,B,C};
          for(const [k,v] of Object.entries(values))put(k,v);
        }
        el("trCheck").click();
        check(t.state==="done" && __lab.prog().c[1]===i%12+1,"Antwort "+given);
        el("trNext").click();
      }
    });
    assert.deepEqual(Object.values(await p.evaluate(()=>__lab.prog().byType)),[2,2,2,2,2,2]);
    assert.equal(await p.evaluate(()=>__lab.task.l),2);
    assert(await p.locator("#levels button:nth-child(2)").isDisabled());
    await p.click("#levels button:nth-child(3)");
    await p.evaluate(()=>{
      const t=__lab.task;
      const fill=(...values)=>{document.querySelectorAll("#trAnswer input.in").forEach((el,i)=>el.value=values[i]);document.getElementById("trCheck").click();document.getElementById("trCheck").click()};
      fill("x²"+(t.p>0?"+":"")+t.p+"x"+(t.q>=0?"+":"")+t.q+"=0");fill(t.p,t.q);
    });
    await p.locator(".pqRule").screenshot({path:"wurzel.png"});
    await p.click("#mainTabs [data-tab=pq]");
    await p.screenshot({path:"pqTab.png"});
    assert.deepEqual(errors,[]);
    console.log("Skizze, 180 Umrechnungen, 6 Beispiele, pq-Formel geprüft");
  } finally {await browser.close();}
})();
