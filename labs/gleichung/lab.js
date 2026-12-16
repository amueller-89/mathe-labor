// Beide Trainer verwenden dieselben Aufgaben. Die Skizze aktiviert die Zwischenschritte.
const EXPLORE = {draw:{}, canvases:[], init(){}};
const LEVELS = ["Parabel und Konstante", "Parabel und Gerade", "Zwei Parabeln", "Gemischte Aufgaben"]
  .map((s,i) => ({t:"Stufe " + (i+1), s}));
const value = ([a,b,c], x) => (a*x+b)*x+c;
function term(coeff, color=false) {
  let out = "";
  coeff.forEach((v,i) => {
    if (!v) return;
    out += v<0 ? (out ? " − " : "−") : (out ? " + " : "");
    const n = Math.abs(v)===1 && i<2 ? "" : num(Math.abs(v));
    out += sp(color ? ["","orange","gruen"][i] : "",n) + ["x²","x",""][i];
  });
  return out || "0";
}
function sameTerm(input, target) {
  const s = input.toLowerCase().replace(/\s/g,"").replace(/[−–]/g,"-")
    .replace(/^0=/,"").replace(/=0$/,"").replace(/x\^?2/g,"x²").replace(/(\d)[·*]x/g,"$1x");
  const parts = s.match(/[+-]?[^+-]+/g);
  if (!parts || parts.join("")!==s) return false;
  const got=[0,0,0], used=new Set();
  for (const part of parts) {
    const i=part.endsWith("x²") ? 0 : part.endsWith("x") ? 1 : 2;
    const k=part.slice(0,part.length-(2-i));
    if (used.has(i) || (i===2 && !/\d/.test(k))) return false;
    used.add(i);
    got[i]=k==="" ? 1 : parse(k);
  }
  return target.every((n,i)=>near(n,got[i]));
}
function sameRoots(input, roots) {
  const s=input.trim().toLowerCase().replace(/^l\s*=\s*/,"").replace(/^\{(.*)\}$/,"$1").trim();
  if (!roots.length) return /^(∅|ø|keine( reelle)?( lösung)?|\{\s*\})$/.test(s) || (!s && input.includes("{"));
  const parts=s.split(s.includes(";") ? ";" : roots.length===2 ? /,|\s+und\s+/ : ";");
  const xs=parts.map(t=>t.replace(/^\s*x[₁₂12]?\s*=/,"")).map(t=>/\d/.test(t) ? parse(t) : NaN).sort((a,b)=>a-b);
  return xs.length===roots.length && roots.every((x,i)=>near(x,xs[i]));
}
// Differenz der Seiten = a((x − h)² − D). Damit bleiben p gerade und die Lösungen ganzzahlig.
function equation(a,h,D,right) {
  const normal=[1,-2*h,h*h-D], diff=normal.map(v=>v*a);
  const left=diff.map((v,i)=>v+right[i]);
  const roots=D<0 ? [] : D===0 ? [h] : [h-Math.sqrt(D),h+Math.sqrt(D)];
  return {a,h,D,right,left,normal,diff,roots};
}
function generate(l) {
  const type=l===3 ? rnd(3) : l;
  const a=l===0 ? 1 : l===1 ? pick([2,3]) : pick([-2,-1,2]);
  const h=nz(-2,2), D=l===3 ? pick([-1,0,0,1,4,9]) : pick([1,4,9]);
  const b=type===2 ? pick([-1,1].filter(v=>v!==-a)) : 0;
  const m=type===0 ? 0 : nz(-2,2);
  return equation(a,h,D,[b,m,nz(-3,3)]);
}
const instruction=LAB.skizze ? "Bestimme alle Schnittpunkte." : "Bestimme die Lösungsmenge.";
const pointName=(i,count)=>count===1 ? "S" : ["S₁","S₂"][i];
const rootText = roots => roots.length ? "{ " + roots.map(num).join(" ; ") + " }" : "∅";
const radical = t => "√" + sp("rad",t);
function solutionRows({left,right,a,normal,diff,h,D,roots}) {
  const p=normal[1], q=normal[2];
  const rows=[[term(left),"= "+term(right),"","− ("+term(right)+")"]];
  if(a!==1) rows.push(["0","= "+term(diff),"",": "+paren(a)]);
  const half=frac(sp("orange",paren(p)),2);
  const radicand="("+half+")² − "+sp("gruen",paren(q));
  rows.push(["0","= "+term(normal,true),"pq-Formel"]);
  if(D>=0) rows.push(["x","= −"+half+" ± "+radical(radicand)],
    ["x","= "+sp("orange",num(h))+" ± "+radical(sp("gruen",num(D)))]);
  else rows.push(["D","= "+radicand+" = "+sp("gruen",num(D))+" < 0","keine reelle Lösung"]);
  if(!LAB.skizze) rows.push(["L","= "+sp("tuerkis",rootText(roots))]);
  else if(!roots.length) rows.push(["","Kein Schnittpunkt."]);
  else {
    rows.push(["",roots.map((x,i)=>(roots.length===1?"x":["x₁","x₂"][i])+" = "+sp("tuerkis",num(x))).join("　"),"rechts einsetzen"]);
    roots.forEach((x,i)=>{
      const y=value(right,x);
      const rhs=term(right).replace(/(\d)?x/g,(_,digit)=>(digit ? digit+" · " : "")+sp("tuerkis",paren(x)));
      rows.push([roots.length===1?"y":["y₁","y₂"][i],"= "+rhs+(right[0]||right[1]?" = "+num(y):"")]);
    });
    rows.push(["",roots.map((x,i)=>pointName(i,roots.length)+"("+sp("tuerkis",num(x))+" | "+num(value(right,x))+")").join("　")]);
  }
  return rows;
}
const samples = [
  equation(1,2,1,[0,0,2]), equation(2,-1,4,[0,1,2]),
  equation(-2,1,4,[1,-1,1]), equation(2,-1,-1,[-1,2,-1])
];
const EXAMPLES=samples.map(e=>({sub:instruction,rows:solutionRows(e)}));
const textInput=(key,cls,placeholder="")=>`<input class="in ${cls}" data-k="${key}" aria-label="${key}" autocomplete="off" spellcheck="false" placeholder="${placeholder}">`;
function pointStep(xs,right) {
  return {title:"Setze rechts ein und ergänze "+(xs.length===1 ? "den Schnittpunkt." : "die Schnittpunkte."),
    html:xs.map((x,i)=>'<span class="punkt">'+pointName(i,xs.length)+"("+sp("tuerkis",num(x))+" | "+inp("y"+(i+1))+")</span>").join(" "),
    test:f=>xs.map((x,i)=>{
      const field=f["y"+(i+1)];
      const ok=/\d/.test(field.value) && near(parse(field.value),value(right,x));
      mark(field,ok);
      return ok;
    }).every(Boolean)};
}
function stepsFor(e) {
  const steps=[];
  function polynomial(title,coeff) {
    steps.push({title,html:"0 = "+textInput("Term","term"),
      test:f=>sameTerm(f.Term.value,coeff),line:"0 = "+term(coeff,coeff===e.normal)});
  }
  if(LAB.skizze) {
    polynomial("Ziehe die rechte Seite ab und fasse zusammen.",e.a===1 ? e.normal : e.diff);
    if(e.a!==1) polynomial("Bringe die Gleichung in die Normalform.",e.normal);
    steps.push({title:"Berechne −p/2 und D = (p/2)² − q.",
      html:sp("orange","−p/2")+" = "+inp("Halbwert")+" "+sp("gruen","D")+" = "+inp("D"),
      test:f=>{
        const good=[["Halbwert",e.h],["D",e.D]].map(([k,v])=>{
          const ok=/\d/.test(f[k].value) && near(parse(f[k].value),v);
          mark(f[k],ok); return ok;
        });
        return good.every(Boolean);
      },line:e.D<0 ? "D = "+sp("gruen",num(e.D))+" < 0" : "x = "+sp("orange",num(e.h))+" ± "+radical(sp("gruen",num(e.D)))});
  }
  const count=e.roots.length;
  if(LAB.skizze && count) {
    const keys=count===1 ? ["x"] : ["x₁","x₂"];
    steps.push({title:count===1 ? "Bestimme den x-Wert." : "Bestimme die x-Werte.",
      html:keys.map(k=>k+" = "+inp(k)).join(" "),
      test:f=>{
        const xs=keys.map(k=>/\d/.test(f[k].value) ? parse(f[k].value) : NaN);
        const ok=xs.map((x,i)=>e.roots.includes(x) && xs.indexOf(x)===i);
        keys.forEach((k,i)=>mark(f[k],ok[i]));
        if(ok.every(Boolean)) {
          steps[steps.length-1]=pointStep(xs,e.right);
          steps[steps.length-2].line=keys.map((k,i)=>k+" = "+sp("tuerkis",num(xs[i]))).join("　");
          return true;
        }
        return false;
      }});
    steps.push(pointStep(e.roots,e.right));
  } else {
    steps.push({title:LAB.skizze ? "Wie viele Schnittpunkte gibt es?" : "",
      html:LAB.skizze ? inp("Anzahl") : "L = "+textInput("Lösungsmenge","menge","{ … ; … }")+'<button type="button" class="btn small" id="emptySet" aria-label="Leere Menge">∅</button>',
      test:f=>LAB.skizze ? parse(f.Anzahl.value)===0 : sameRoots(f.Lösungsmenge.value,e.roots)});
  }
  return steps;
}
$("trAnswer").addEventListener("click",ev=>{
  if(ev.target.id==="emptySet" && task.state==="open"){
    const input=fields().Lösungsmenge;
    input.value="∅"; input.focus(); input.dispatchEvent(new Event("input",{bubbles:true}));
  }
});
function makeTask(l) {
  let e;
  const sameAs=other=>other && String(other.left)===String(e.left) && String(other.right)===String(e.right);
  do { e=generate(l); } while(sameAs(task) || samples.some(sameAs) || e.roots.some(x=>Math.abs(value(e.right,x))>12));
  const steps=stepsFor(e);
  let index=0;
  const historyHtml=()=>steps.slice(0,index).map(s=>'<div class="weg">'+s.line+'</div>').join("");
  function render() {
    const current=steps[index];
    return historyHtml()+(current.title ? `<div class="schritt">${index+1}. ${current.title}</div>` : "")+current.html;
  }
  return {...e,l,title:instruction,task:sp("lhs",term(e.left))+" = "+sp("rhs",term(e.right)),
    answer:render(),sol:()=>solutionRows(e).map(([a,b])=>a+" "+b).join("<br>"),
    check(f,fb) {
      const inputs=Object.values(f);
      if(inputs.some(el=>!el.value.trim())){fb.textContent="Ergänze deine Antwort.";return null;}
      const ok=steps[index].test(f);
      if(inputs.length===1) mark(inputs[0],ok);
      if(!ok || index===steps.length-1) {
        if(ok && LAB.skizze && !e.roots.length) $("trAnswer").innerHTML=historyHtml()+"Kein Schnittpunkt.";
        return ok;
      }
      index++; this.lastBad=null;
      $("trAnswer").innerHTML=render(); fb.textContent="";
      $("trAnswer").querySelector("input").focus();
      return null;
    }};
}
function drawTrain() {
  if(!task) return;
  if(task.state!=="open") $("trAnswer").querySelectorAll("input,button").forEach(el=>el.disabled=true);
  if(!LAB.skizze) return;
  const {left,right,roots,h}=task, b=bTrain;
  const ys=[0,...[...roots,h].flatMap(x=>[value(left,x),value(right,x)])];
  for(const c of [left,right]) if(c[0]) ys.push(value(c,-c[1]/(2*c[0])));
  b.cy=Math.round((Math.min(...ys)+Math.max(...ys))/2);
  b.R=Math.max(6,...ys.map(y=>Math.ceil(Math.abs(y-b.cy))+2));
  b.lab=b.R>9 ? 2 : 1;
  b.begin();
  b.curve(x=>value(left,x),tok("--curve"),3);
  b.curve(x=>value(right,x),tok("--d"),3);
  if(task.state!=="open") for(const x of roots) b.dot(x,value(right,x),tok("--z"));
  $("legTrain").innerHTML=[left,right].map((c,i)=>`<span><i style="background:var(--${i?"d":"curve"})"></i>y = ${term(c)}</span>`).join("");
}
