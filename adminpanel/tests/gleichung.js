const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
(async()=>{
  const browser=await chromium.launch();
  try {
    for(const variant of ["I","II"]) {
      const page=await browser.newPage({viewport:{width:1512,height:982},colorScheme:"dark"});
      page.on("pageerror",err=>console.error(err));
      await page.goto(pathToFileURL("labore/Quadratische Gleichungen "+variant+".html").href+"#alle");
      await page.waitForSelector("#trAnswer input",{timeout:4000});
      await page.screenshot({path:"gleichung"+variant+".png"});
      await page.click("#trEx");
      await page.waitForTimeout(350);
      await page.screenshot({path:"beispiel"+variant+".png"});
      await page.click("#exOk");
      await page.evaluate(guided=>{
        const el=s=>document.querySelector(s), click=s=>el(s).click();
        const check=(ok,msg)=>{if(!ok) throw Error(msg)};
        check(!!el("#cTrain").offsetWidth===guided,"Skizze");
        const fill=(...vals)=>{
          const inputs=[...document.querySelectorAll("#trAnswer input")];
          check(inputs.length===vals.length,"Felder");
          inputs.forEach((v,i)=>v.value=vals[i]);
          click("#trCheck");
        };
        const poly=([a,b,c])=>a+"x^2"+(b>=0?"+":"")+b+"x"+(c>=0?"+":"")+c;
        for(let l=0;l<4;l++){
          document.querySelectorAll(".lvl")[l].click();
          for(let n=0;n<40;n++) {
            const t=window.__lab.task;
            const y=([a,b,c],x)=>a*x*x+b*x+c;
            check(t.left[0]!==0 && t.left[0]!==t.right[0],"Grad");
            const roots=[];
            for(let x=-30;x<=30;x++) if(y(t.left,x)===y(t.right,x)) roots.push(x);
            check(String(roots)===String(t.roots),"Lösungen");
            const bad=window.__lab.prog().f[l];fill("99");fill("99");
            check(t.state==="open" && window.__lab.prog().f[l]===bad+1,"Fehlversuche");
            if(guided){
              fill(poly(t.diff));
              if(t.a!==1) fill(poly(t.normal));
              fill(t.h,t.D);
            }
            check(window.__lab.prog().c[l]===n,"Zwischenstand");
            if(guided && roots.length) {
              fill(...roots.reverse());
              check(t.state==="open" && window.__lab.prog().c[l]===n,"y fehlt");
              fill(...roots.map(()=>99));
              check(t.state==="open","falsche y-Werte");
              fill(...roots.map(x=>y(t.right,x)));
            } else if(guided) fill(0);
            else if(!roots.length){click("#emptySet");click("#trCheck");}
            else fill(roots.reverse().join(";"));
            check(t.state==="done" && window.__lab.prog().c[l]===n+1,"Fortschritt");
            click("#trNext");
          }
          click("#trShow");
          check(window.__lab.task.state==="shown" && !el("#trSol").hidden,"Lösungsweg");
        }
      },variant==="I");
      console.log(variant,"160 Aufgaben geprüft");
    }
  } finally {await browser.close();}
})();
