// Mit einem eigenen, leeren mockserver.js auf Port 8783 ausführen.
const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const base="http://localhost:8783";
async function rpc(fn,...args){
  const {result,error}=await (await fetch(base+"/rpc",{method:"POST",body:JSON.stringify({fn,args})})).json();
  if(error) throw Error(error);
  return result;
}
const admin=(fn,...args)=>rpc(fn,"test123","parabel",...args);
async function solve(p){
  await p.evaluate(()=>{
    const t=__lab.task;
    const field=k=>document.querySelector('#trAnswer [data-k="'+k+'"]');
    const check=()=>document.getElementById("trCheck").click();
    if(t.want) for(const [k,v] of Object.entries(t.want)) field(k).value=v;
    else if(!t.roots.length) field("none").click();
    else{
      field("x1").value=t.roots[0];
      field("x2").value=t.roots.at(-1);
      const prev=__lab.prog().c[1];
      check();
      if(__lab.prog().c[1]!==prev) throw Error("Teilaufgabe gezählt");
      field("nf").value=t.sol();
    }
    check(); check();
    if(t.state!=="done") throw Error("Richtige Lösung abgelehnt: "+t.sol());
  });
}
(async()=>{
  const b=await chromium.launch();
  try {
    await admin("adminFreigabe",["train","pro"]);
    const settings={viewport:{width:1512,height:982},colorScheme:"dark"};
    const teacher=await b.newPage(settings);
    teacher.setDefaultTimeout(6000);
    for(const n of [1,2,3,4,5]){
      await admin("adminNeed",n);
      const p=await b.newPage(settings), name="Test"+n;
      p.setDefaultTimeout(6000);
      await p.addInitScript(()=>{const timer=window.setInterval;window.setInterval=(f,t)=>timer(f,Math.min(t,450))});
      await p.goto(base+(n%2?"/site/parabel/":"/exec?lab=parabel"));
      await p.fill("#gWer",name);await p.click("#gGo");
      const level=i=>p.locator("#levels button:nth-child("+i+")");
      await level(1).waitFor();
      for(let j=0;j<n;j++){
        assert(await level(2).isDisabled());
        await solve(p);if(j<n-1)await p.click("#trNext");
      }
      await level(2).click();
      await p.click("#trShow");await p.click("#trNext");
      await p.locator("#trAnswer input.in").first().fill("999");
      await p.click("#trCheck");await p.click("#trNext");
      assert.equal(await p.evaluate(()=>__lab.prog().c[1]),0);
      const counts={};
      for(let j=1;j<=12;j++){
        assert(await level(3).isDisabled());
        const k=await p.evaluate(()=>__lab.task.direction);
        counts[k]=(counts[k]||0)+1;
        assert(counts[k]<=2);
        await solve(p);
        assert.equal(await p.evaluate(()=>__lab.prog().c[1]),j);
        const dots=await p.locator("#formProgress .dots").allTextContents();
        assert.equal(dots.length,6);
        assert.equal(dots.join("").split("●").length-1,j);
        if(n===5 && j===8){
          await p.screenshot({path:"paare.png"});
          await admin("adminNeed",1);
          await p.waitForFunction(()=>document.querySelector(".needN").textContent==="1");
          assert(await level(3).isDisabled());
          await teacher.goto(base+"/site/admin/?admin=test123&lab=parabel");
          await teacher.waitForFunction(()=>[...document.querySelectorAll(".total")].some(el=>el.textContent==="8/12"));
          await teacher.screenshot({path:"paare-admin.png"});
          await p.reload();await level(2).waitFor();
          assert.equal(await p.evaluate(()=>__lab.prog().c[1]),8);
          continue;
        }
        if(j!==12)await p.click("#trNext");
      }
      assert.equal(Object.keys(counts).length,6);
      assert(await level(3).isEnabled());
      assert(await level(2).isDisabled());
      await p.click("#trNext");
      assert.equal(await p.evaluate(()=>__lab.task.l),2);
      await p.waitForTimeout(100);
      const stored=await rpc("anmelden","parabel",name);
      assert.equal(stored.prog.c[1],12);
      assert.deepEqual(stored.prog.byType,counts);
      console.log("Admin-Ziel",n,"– Stufe 3 nach genau 6 × 2 freigeschaltet, zwölf Treffer gespeichert");
      await p.close();
    }
  }finally{await b.close()}
})();
