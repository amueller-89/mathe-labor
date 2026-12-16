// ---------- Formeln als HTML ----------
function aPre(a, cls) { return a === 1 ? "" : a === -1 ? sp(cls, "−") : sp(cls, num(a)); }
function shiftHTML(v, cls) { return v === 0 ? "x" : v > 0 ? `x − ${sp(cls, num(v))}` : `x + ${sp(cls, num(-v))}`; }
function scheitelHTML(a, d, e, col = true) {
  const ca = col ? "ca" : "", cd = col ? "cd" : "", ce = col ? "ce" : "";
  const sq = d === 0 ? `${aPre(a, ca)}x²` : `${aPre(a, ca)}(${shiftHTML(d, cd)})²`;
  const eP = e === 0 ? "" : e > 0 ? ` + ${sp(ce, num(e))}` : ` − ${sp(ce, num(-e))}`;
  return `y = ${sq}${eP}`;
}
function polyBody(A, B, C) {
  const t = [];
  const co = (k, s) => k === 1 ? s : k === -1 ? "−" + s : num(k) + s;
  if (A) t.push(co(A, "x²"));
  if (B) t.push(t.length ? (B > 0 ? " + " : " − ") + co(Math.abs(B), "x") : co(B, "x"));
  if (C) t.push(t.length ? (C > 0 ? " + " : " − ") + num(Math.abs(C)) : num(C));
  return t.join("") || "0";
}
const polyHTML = (A, B, C) => "y = " + polyBody(A, B, C);
function zfmt(v) { const z = Math.round(v * 100) / 100; return (Math.abs(z - v) > 1e-9 ? "≈ " : "") + num(z); }
function factor(x0, cls, approx) {
  if (near(x0, 0)) return "x";
  const s = approx ? zfmt(Math.abs(x0)) : num(Math.abs(x0));
  return `(x ${x0 > 0 ? "−" : "+"} ${sp(cls, s)})`;
}
function nullHTML(a, x1, x2, col = true, approx = false) {
  const ca = col ? "ca" : "", cz = col ? "cz" : "";
  if (near(x1, x2)) {
    const f = near(x1, 0) ? "x²" : factor(x1, cz, approx) + "²";
    return `y = ${aPre(a, ca)}${f}`;
  }
  let f1 = factor(x1, cz, approx), f2 = factor(x2, cz, approx);
  if (f2 === "x") [f1, f2] = [f2, f1];
  return `y = ${aPre(a, ca)}${f1}${f2}`;
}

/* =============================================================
   2 PQ-FORMEL
   ============================================================= */
// Nativer Formelsatz: Wurzel, Klammern und Exponent skalieren mit dem Bruch.
const math = body => '<math displaystyle="true" class="pqMath">'+body+'</math>';
const mNum = (v,cls) => typeof v==="string" ? `<mi class="${cls}">${v}</mi>` : `<mn class="${cls}">${num(v)}</mn>`;
const mParen = t => "<mrow><mo>(</mo>"+t+"<mo>)</mo></mrow>";
const mPower = t => "<msup>"+mParen(t)+"<mn>2</mn></msup>";
const mRoot = t => "<msqrt>"+t+"</msqrt>";
const mFrac = (a,b) => "<mfrac><mrow>"+a+"</mrow><mn>"+b+"</mn></mfrac>";
function pqFormula(p="p", q="q", qClass="ce") {
  const P=mNum(p,"cd"), Q=mNum(q,qClass);
  const half=mFrac(p<0 ? mParen(P) : P,2);
  return math("<mo>−</mo>"+half+"<mo>±</mo>"+mRoot(mPower(half)+"<mo>−</mo>"+(q<0 ? mParen(Q) : Q)));
}
const rootNumber = v => math(mRoot(mNum(v,"ce")));

$("pqGeneral").innerHTML="x₁,₂ = "+pqFormula("p","q","ca");
const bPq = new Board($("cPq"));
const pqP = $("pqP"), pqQ = $("pqQ");
function updPq() {
  const p = +pqP.value, q = +pqQ.value, h = p / 2, A = -h, D = r6(h * h - q);
  $("pqPo").textContent = num(p); $("pqQo").textContent = num(q);
  const sg = v => v < 0 ? "−" : "+";
  $("pqEq").innerHTML =
    `<span>x²</span><span>+</span><span class="v cd">p</span><span>x</span><span>+</span><span class="v ca">q</span><span>= 0</span>` +
    `<span>x²</span><span class="${p<0?"cd":""}">${sg(p)}</span><span class="v cd">${num(Math.abs(p))}</span><span>x</span><span class="${q<0?"ca":""}">${sg(q)}</span><span class="v ca">${num(Math.abs(q))}</span><span>= 0</span>`;
  const lines = [
    "x₁,₂ = "+pqFormula(p,q,"ca"),
    "x₁,₂ = "+sp("cd",num(A))+" ± "+rootNumber(D),
  ];
  let res = "", cls = "ok";
  if (D > 1e-9) {
    const s = Math.sqrt(D), exact = near(s, Math.round(s * 100) / 100, 1e-9);
    lines.push(`x₁,₂ = ${sp("cd", num(A))} ± ${sp("ce", (exact ? "" : "≈ ") + num(Math.round(s * 100) / 100))}`);
    res = `${sp("cz", `x₁ ${exact ? "=" : "≈"} ${num(Math.round((A - s) * 100) / 100)}`)}, &nbsp; ${sp("cz", `x₂ ${exact ? "=" : "≈"} ${num(Math.round((A + s) * 100) / 100)}`)} &nbsp; (2 Lösungen)`;
  } else if (Math.abs(D) <= 1e-9) { res = `${sp("cz", "x = " + num(A))} &nbsp; (nur 1 Lösung, Scheitel auf der Achse)`; }
  else { cls = "no"; res = "D < 0: Wurzel geht nicht, keine Lösung. Der Scheitel liegt über der x-Achse."; }
  $("pqSteps").innerHTML = lines.map(l => `<div>${l}</div>`).join("");
  $("pqRes").className = "feedback " + cls; $("pqRes").innerHTML = res;
  drawPq();
}
function drawPq() {
  const B = bPq; B.begin();
  const p = +pqP.value, q = +pqQ.value, A = -p / 2, D = r6(A * A - q);
  const cd = tok("--d"), ce = tok("--e"), ink = tok("--ink");
  B.curve(x => x * x + p * x + q, tok("--curve"), 3.5);
  // Tiefe D: senkrechte Strecke Scheitel - Achse
  B.seg(A, 0, A, -D, ce, 3, []);
  // Mitte -p/2 auf der Achse
  B.seg(A, -0.35, A, 0.35, cd, 3, []);
  B.tag([["−p/2 = ", cd], [num(A), cd]], B.X(A), B.Y(0) + (D > 0 ? -28 : 8), { align: "center", base: "top" });
  if (Math.abs(D) > 0.05 && Math.abs(D) < 8) B.tag([[(D > 0 ? "Tiefe D = " : "D = ") + num(D), ce]], B.X(A) + 10, B.Y(-D / 2), { align: "left", base: "middle" });
  if (D > 1e-9) {
    const s = Math.sqrt(D);
    B.seg(A - s, 0, A + s, 0, ce, 4, []);
    B.dot(A - s, 0, tok("--z"), 7); B.dot(A + s, 0, tok("--z"), 7);
    const sv = Math.round(s * 100) / 100, ex = near(s, sv, 1e-9);
    if (s > 0.6) {
      B.tag([["√D " + (ex ? "= " : "≈ ") + num(sv), ce]], B.X(A - s / 2), B.Y(0) + 10, { align: "center", base: "top", size: 13 });
      B.tag([["√D", ce]], B.X(A + s / 2), B.Y(0) + 10, { align: "center", base: "top", size: 13 });
    }
  }
  B.dot(A, -D, ink, 5);
}
[pqP, pqQ].forEach(s => s.addEventListener("input", updPq));

/* =============================================================
   3 DREI FORMEN
   ============================================================= */
const bF = new Board($("cForms"));
let fm = { a: 1, d: 1, e: -4, flip: false };
const fmA = $("fmA"), fmX1 = $("fmX1"), fmX2 = $("fmX2");
function fmZeros() { const t = -fm.e / fm.a; if (t < -1e-9) return []; if (t <= 1e-9) return [fm.d]; const s = Math.sqrt(t); return [fm.d - s, fm.d + s]; }
// Nullstellen in Beschriftungs-Reihenfolge [x1, x2] (x1 kann größer sein, wenn der Regler so steht)
function fmLabeled() { const z = fmZeros(); if (!z.length) return null; if (z.length === 1) return [z[0], z[0]]; return fm.flip ? [z[1], z[0]] : [z[0], z[1]]; }
function fmSetZeros(x1, x2) { fm.d = (x1 + x2) / 2; fm.e = -fm.a * ((x2 - x1) / 2) ** 2; fm.flip = x1 > x2; }
function updForms(fromSlider) {
  const { a, d, e } = fm, Z = fmLabeled();
  $("fmAo").textContent = num(a);
  $("fmSp").innerHTML = scheitelHTML(a, r6(d), r6(e));
  $("fmNf").innerHTML = polyHTML(a, r6(-2 * a * d), r6(a * d * d + e));
  const nul = $("fmNull");
  [fmX1, fmX2].forEach(s => s.disabled = !Z);
  $("fmZoff").hidden = !!Z;
  if (!Z) {
    nul.className = "formula off"; nul.innerHTML = "Gibt es nicht: Die Parabel schneidet die x-Achse nicht, also gibt es keine Nullstellen.";
    $("fmMid").textContent = ""; $("fmX1o").textContent = "–"; $("fmX2o").textContent = "–";
  } else {
    if (!fromSlider) { fmX1.value = r6(Z[0]); fmX2.value = r6(Z[1]); }
    $("fmX1o").textContent = zfmt(Z[0]); $("fmX2o").textContent = zfmt(Z[1]);
    nul.className = "formula mid";
    const approx = Z.some(v => Math.abs(Math.round(v * 100) / 100 - v) > 1e-9);
    nul.innerHTML = nullHTML(a, Z[0], Z[1], true, approx);
    $("fmMid").innerHTML = near(Z[0], Z[1])
      ? `Doppelte Nullstelle bei ${sp("cz", zfmt(Z[0]))}: Der Scheitel liegt auf der x-Achse.`
      : `Mitte der Nullstellen: (${fx("cz", zfmt(Z[0]))} + ${fx("cz", zfmt(Z[1]))}) : 2 = ${fx("cd", num(r6(d)))} = x-Wert des Scheitels`;
  }
  drawForms();
}
function drawForms() {
  const B = bF; B.begin();
  const { a, d, e } = fm, Z = fmLabeled(), cz = tok("--z");
  B.curve(x => a * (x - d) ** 2 + e, tok("--curve"), 3.5);
  if (Z && !near(Z[0], Z[1])) {
    B.seg(Z[0], 0, Z[1], 0, cz, 3, []);
    B.seg(d, e, d, 0, tok("--d"), 1.8);
    B.seg(d, -0.3, d, 0.3, tok("--d"), 3, []);
  }
  if (Z) [...new Set(Z.map(r6))].forEach(x => B.dot(x, 0, cz, 9));
  B.dot(d, e, tok("--curve"), 8);
  const below = a > 0;
  B.tag([["S(", tok("--ink")], [num(r6(d)), tok("--d")], ["|", tok("--ink")], [num(r6(e)), tok("--e")], [")", tok("--ink")]], B.X(d) + 12, B.Y(e) + (below ? 6 : -6), { base: below ? "top" : "bottom" });
  if (Z) {
    if (near(Z[0], Z[1])) B.tag([["x₁ = x₂ = " + zfmt(Z[0]), cz]], B.X(Z[0]), B.Y(0) + (below ? -30 : 10), { align: "center", base: "top", size: 14 });
    else Z.forEach((x, i) => B.tag([[(i ? "x₂ = " : "x₁ = ") + zfmt(x), cz]], B.X(x), B.Y(0) + (below ? -30 : 10), { align: "center", base: "top", size: 14 }));
  }
}
draggable(bF,
  (x, y, px, py) => {
    const Z = fmLabeled();
    if (Z) for (let i = 0; i < 2; i++) if (nearPx(bF, Z[i], 0, px, py, 18)) return { kind: "z", i, other: Z[1 - i] };
    if (nearPx(bF, fm.d, fm.e, px, py, 18)) return { kind: "v" };
    return null;
  },
  (g, x, y) => {
    const s = STEP.look, R = bF.R - 0.5;
    if (g.kind === "v") { fm.d = Math.max(-R, Math.min(R, snapTo(x, s))); fm.e = Math.max(-R, Math.min(R, snapTo(y, s))); fm.flip = false; }
    else {
      const xi = Math.max(-R, Math.min(R, snapTo(x, s))), xo = g.other;
      if (Math.abs(fm.a * ((xi - xo) / 2) ** 2) > R) return; // Scheitel bleibt im Bild
      g.i === 0 ? fmSetZeros(xi, xo) : fmSetZeros(xo, xi);
    }
    updForms();
  }, () => {});
function fmFromSliders() {
  const x1 = +fmX1.value, x2 = +fmX2.value;
  fmSetZeros(x1, x2);
  if (Math.abs(fm.e) > bF.R - 0.5) $("fmMid").innerHTML += ""; // Scheitel evtl. außerhalb, Parabel trotzdem korrekt
  updForms(true);
}
[fmX1, fmX2].forEach(sl => sl.addEventListener("input", fmFromSliders));
fmA.addEventListener("input", () => {
  if (+fmA.value === 0) fmA.value = fm.a > 0 ? -fmA.step : fmA.step;
  const Z = fmLabeled(); fm.a = +fmA.value;
  if (Z) fmSetZeros(Z[0], Z[1]); // Nullstellen bleiben, wenn es welche gibt
  updForms();
});
$("fmReset").addEventListener("click", () => { fm = { a: 1, d: 1, e: -4, flip: false }; fmA.value = 1; updForms(); });

/* =============================================================
   4 SCHEITELPUNKTFORM (Erkunden + Quiz)
   ============================================================= */
const bS = new Board($("cSp"));
const sa = $("spA"), sd = $("spD"), se = $("spE");
let spMode = "explore", target = null, solved = false, hits = 0, tries = 0;
const vText = (a, d, e) => `Scheitelpunkt S(${sp("cd", num(d))} | ${sp("ce", num(e))})<span class="gap"></span>Streckfaktor ${sp("ca", num(a))}`;
function fitVertex() {
  const el = $("spVertex"), pr = $("spProbe");
  pr.style.fontSize = "19px"; pr.innerHTML = vText(-2.95, -5.95, -5.95);
  const avail = el.clientWidth, need = pr.getBoundingClientRect().width;
  el.style.fontSize = need > avail && avail > 0 ? (19 * avail / need * 0.98).toFixed(2) + "px" : "19px";
}
new ResizeObserver(fitVertex).observe($("spVertex"));
function stepsHTML(a, d, e) {
  if (d === 0) return "";
  const s2 = -2 * d, mid = `x² ${s2 > 0 ? "+" : "−"} ${num(Math.abs(s2))}x + ${num(d * d)}`;
  const eP = e === 0 ? "" : e > 0 ? ` + ${sp("ce", num(e))}` : ` − ${sp("ce", num(-e))}`;
  return `y = ${aPre(a, "ca")}(${mid})${eP}`;
}
function updSp() {
  if (+sa.value === 0) sa.value = sa.dataset.last > 0 ? -sa.step : sa.step;
  sa.dataset.last = sa.value;
  const a = +sa.value, d = +sd.value, e = +se.value;
  $("spAo").textContent = num(a); $("spDo").textContent = num(d); $("spEo").textContent = num(e);
  $("spForm").innerHTML = scheitelHTML(a, d, e);
  $("spVertex").innerHTML = vText(a, d, e);
  // immer zwei Zeilen, „=“ in fester Spalte, damit beim Ziehen nichts springt
  const st = stepsHTML(a, d, e) || scheitelHTML(a, d, e);
  $("spNf").innerHTML = `<span>y</span><span>${st.replace(/^y /, "")}</span><span></span><span>= ${polyBody(a, r6(-2 * a * d), r6(a * d * d + e))}</span>`;
  drawSp();
}
function drawSp() {
  const B = bS; B.begin();
  const a = +sa.value, d = +sd.value, e = +se.value, muted = tok("--muted"), ink = tok("--ink");
  if ($("spNorm").checked) B.curve(x => x * x, muted, 1.6, [6, 5]);
  if (spMode === "quiz" && target) { B.curve(x => target.a * (x - target.d) ** 2 + target.e, tok("--pencil"), 6); if (solved) B.dot(target.d, target.e, tok("--pencil"), 6); }
  B.curve(x => a * (x - d) ** 2 + e, tok("--curve"), 3.5);
  if (spMode === "explore") {
    B.seg(d, e, d, 0, tok("--d"), 1.5, [4, 4]); B.seg(d, e, 0, e, tok("--e"), 1.5, [4, 4]);
    B.dot(d, e, tok("--curve"), 7);
    B.tag([["S(", ink], [num(d), tok("--d")], ["|", ink], [num(e), tok("--e")], [")", ink]], B.X(d) + 12, B.Y(e) + (a > 0 ? 6 : -6), { base: a > 0 ? "top" : "bottom" });
  } else B.dot(d, e, tok("--curve"), 7);
}
[sa, sd, se].forEach(s => s.addEventListener("input", () => { $("spFb").textContent = ""; updSp(); }));
$("spNorm").addEventListener("change", () => { $("spLegNorm").hidden = !$("spNorm").checked; drawSp(); });
$("spReset").addEventListener("click", () => { sa.value = 1; sd.value = 0; se.value = 0; updSp(); });
draggable(bS,
  (x, y, px, py) => nearPx(bS, +sd.value, +se.value, px, py, 18) ? { v: 1 } : null,
  (g, x, y) => { sd.value = r6(snapTo(x, +sd.step)); se.value = r6(snapTo(y, +se.step)); $("spFb").textContent = ""; updSp(); }, () => {});

const A_CHOICES = [-2, -1, -0.5, 0.5, 1, 2];
function newTarget() {
  let t;
  do t = { a: pick(A_CHOICES), d: rnd(9) - 4, e: rnd(11) - 5 }; while (target && t.a === target.a && t.d === target.d && t.e === target.e);
  target = t; solved = false; $("spFb").textContent = ""; $("spFb").className = "feedback";
  sa.value = 1; sd.value = 0; se.value = 0; updSp();
}
$("spCheck").addEventListener("click", () => {
  if (solved) return;
  const a = +sa.value, d = +sd.value, e = +se.value; tries++;
  const fb = $("spFb");
  const okS = Math.abs(d - target.d) <= 0.15 && Math.abs(e - target.e) <= 0.15, okA = Math.abs(a - target.a) <= 0.1;
  if (okS && okA) { hits++; solved = true; fb.className = "feedback ok"; fb.innerHTML = "Treffer! Exakt: " + scheitelHTML(target.a, target.d, target.e); }
  else {
    fb.className = "feedback no"; const wrong = [];
    if (!okS) wrong.push("Scheitel");
    if (!okA) wrong.push(Math.sign(a) !== Math.sign(target.a) ? "Öffnung" : "Streckfaktor");
    fb.textContent = "Noch nicht: " + wrong.join(" und ") + " prüfen.";
  }
  $("spScore").textContent = `Treffer: ${hits} von ${tries}`; drawSp();
});
$("spSolve").addEventListener("click", () => {
  solved = true; sa.value = target.a; sd.value = target.d; se.value = target.e; updSp();
  const fb = $("spFb"); fb.className = "feedback ok"; fb.innerHTML = scheitelHTML(target.a, target.d, target.e);
});
$("spNext").addEventListener("click", newTarget);
function setSpMode(m) {
  spMode = m; if (hashOn) setHash();
  [sa, sd, se].forEach(s => setStep(s, m === "quiz" ? "match" : "look"));
  $("spTabs").querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", b.dataset.m === m));
  $("spQuizCard").hidden = m !== "quiz"; $("spLegTarget").hidden = m !== "quiz";
  $("spLegMine").textContent = m === "quiz" ? "Eure Parabel" : "Parabel";
  if (m === "quiz") newTarget(); else updSp();
}
$("spTabs").querySelectorAll("button").forEach(b => b.addEventListener("click", () => setSpMode(b.dataset.m)));

/* =============================================================
   4 RECHENTRAINER: Stufen, Aufgaben, Skizze
   ============================================================= */

const formQuota = { types:["0-1","0-2","1-0","1-2","2-0","2-1"], each:2 };
const LEVELS = [
  { t: "Stufe 1", s: "Gleichung aus der Skizze" },
  { t: "Stufe 2", s: "Darstellungsformen", quota:formQuota },
  { t: "Stufe 3", s: "Schnittpunkte bestimmen" },
  { t: "Stufe 4", s: "Lösungsmenge bestimmen" },
];

// Nullstellenform frei eingetippt: a·(x − x₁)·(x − x₂), auch x·(…), (x − n)², x − (−1) → { a, xs } oder null
function parseNf(str) {
  let s = String(str).toLowerCase().replace(/^\s*y\s*=/, "").replace(/[−–—]/g, "-").replace(/[·*×\s]/g, "").replace(/,/g, ".").replace(/\^2/g, "²");
  const m = s.match(/^([+-]?\d*\.?\d*)(.*)$/); if (!m || !m[2]) return null;
  const a = m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : Number(m[1]); if (isNaN(a)) return null;
  const xs = [], re = /^(?:\(x(?:([+-])\(?([+-]?\d*\.?\d+)\)?)?\)|x)(²?)/; let r = m[2];
  while (r) {
    const t = r.match(re); if (!t) return null;
    const v = t[1] ? (t[1] === "-" ? 1 : -1) * Number(t[2]) : 0; xs.push(v); if (t[3]) xs.push(v); r = r.slice(t[0].length);
  }
  return xs.length === 2 ? { a, xs } : null;
}

function vertexAnswer() {
  return `<div class="slots"><span>y =</span><span class="p ca">a</span><span>·(x −</span><span class="p cd">d</span><span>)² +</span><span class="p ce">e</span>
      <span>y =</span>${inp("a")}<span>·(x −</span>${inp("d")}<span>)² +</span>${inp("e")}</div>`;
}
function generalAnswer() {
  return `<div class="slots"><span>y =</span><span class="p">a</span><span>x² +</span><span class="p">b</span><span>x +</span><span class="p">c</span>
      <span>y =</span>${inp("A")}<span>x² +</span>${inp("B")}<span>x +</span>${inp("C")}</div>`;
}
function nullTask(given,k,p,q,roots) {
  const want = roots.length===1 ? [roots[0],roots[0]] : roots;
  const same = (g, w) => (near(g[0], w[0], 0.01) && near(g[1], w[1], 0.01)) || (near(g[0], w[1], 0.01) && near(g[1], w[0], 0.01));
  return { l:1, k, p, q, roots, phase: 1, key: { a: k, xs: want }, // key: für die Tests
      title: "Bestimme die Nullstellen und die Nullstellenform.", task: given,
      answer: `<p class="q">1. Nullstellen</p>
      <div class="nrow"><span class="cz">x₁</span> = ${inp("x1")} &nbsp; <span class="cd">x₂</span> = ${inp("x2")} <label class="chk" style="font-size:17px;font-weight:700"><input type="checkbox" data-k="none"> keine Nullstelle</label></div>
      <div id="nf2" hidden><p class="q">2. Nullstellenform</p>
      <div class="nfmem">y = <span class="ca">a</span> · (x − <span class="cz">x₁</span>) · (x − <span class="cd">x₂</span>)</div>
      <div class="slots"><span>y =</span><input class="in eq" data-k="nf" autocomplete="off" spellcheck="false" aria-label="Nullstellenform"></div></div>`,
      f: x => k * (x * x + p * x + q),
      // eigene Prüfung: Reihenfolge egal, Kästchen „keine Nullstelle“; danach Teil 2
      check(F, fb) {
        if (this.phase === 2) {
          const g = parseNf(F.nf.value);
          if (!g) { fb.className = "feedback no"; fb.textContent = "Bitte in der Form a · (x − x₁) · (x − x₂) eintippen."; return null; }
          this.guess = { xs: this.guess.xs, nf: g };
          const ok = near(g.a, k, 0.001) && same(g.xs, want); mark(F.nf, ok); return ok;
        }
        if (F.none.checked) { this.guess = { none: true }; [F.x1, F.x2].forEach(el => el.classList.remove("ok", "bad")); return roots.length===0; }
        let g = [parse(F.x1.value), parse(F.x2.value)];
        if (g.every(isNaN)) { fb.className = "feedback no"; fb.textContent = "Bitte ausfüllen (oder „keine Nullstelle“)."; return null; }
        if (g.some(isNaN)) { const v = g.find(x => !isNaN(x)); g = [v, v]; } // ein Feld leer = nur eine Nullstelle
        this.guess = { xs: g };
        if (!want.length) { mark(F.x1,false); mark(F.x2,false); return false; }
        const ok = same(g, want);
        if (!ok) { mark(F.x1, want.some(w => near(w, g[0], 0.01))); mark(F.x2, want.some(w => near(w, g[1], 0.01))); return false; }
        mark(F.x1, true); mark(F.x2, true);
        this.phase = 2; [F.x1, F.x2].forEach(el => el.readOnly = true); F.none.disabled = true; $("nf2").hidden = false; F.nf.focus();
        fb.className = "feedback ok"; fb.textContent = "Richtig! Jetzt Teil 2."; drawTrain();
        return null;
      },
      failMsg() {
        if (this.guess.none) return "Die Parabel hat Nullstellen.";
        if (!roots.length) return "Die Parabel schneidet oder berührt die x-Achse nicht.";
        const nf = this.guess.nf; if (!nf) return;
        if (!near(nf.a, k, 0.001)) return "Prüfe den Faktor a.";
        if (same(nf.xs.map(x => -x), want)) return "Vorzeichen! Zum Beispiel x − (−1) = x + 1.";
      },
      sol: () => roots.length ? nullHTML(k, want[0], want[1], false) : "Keine reelle Nullstelle. Es gibt keine reelle Nullstellenform." };
}

// 0 Scheitelpunktform, 1 Nullstellenform, 2 allgemeine Form (wie beim Umrechnen).
const formProgress = document.createElement("div");
formProgress.id = "formProgress";
formProgress.hidden = true;
$("levels").after(formProgress);
function drawFormProgress() {
  formProgress.hidden = !task || task.l!==1;
  if (formProgress.hidden) return;
  formProgress.innerHTML = formQuota.types.map(k=>{
    const n=prog.byType[k] || 0, [a,b]=k.split("-");
    const active=task.direction===k;
    return `<div class="formPair${active?" active":""}" data-direction="${k}">
      <span>${UM_SHORT[a]} → ${UM_SHORT[b]}</span>
      <span class="dots" aria-label="${n} von 2">${"●".repeat(n)}${"○".repeat(formQuota.each-n)}</span></div>`;
  }).join("");
}
const directions = [];
let lastProgress;
function conversion() {
  if (lastProgress!==prog) { directions.length=0; lastProgress=prog; }
  if (!directions.length) {
    const keys = formQuota.types.filter(k=>(prog.byType[k] || 0)<formQuota.each);
    directions.push(...shuffle(keys.length).map(i=>keys[i]));
    if (task && directions.at(-1)===task.direction) directions.reverse();
  }
  const direction=directions.pop(), [from,to]=direction.split("-").map(Number);
  // Verschiedene Nullstellen gleicher Parität ergeben ganzzahlige Scheitel.
  // Ohne gesuchte oder gegebene Nullstellenform sind auch Parabeln ohne Nullstellen möglich.
  let shape=umMake();
  while (shape.d===0 && from!==1 && to!==1) shape=umMake();
  if (from!==1 && to!==1 && rnd(2)) {
    const {a}=shape, d=nz(-4,4), e=nz(-6,6);
    Object.assign(shape,{d,e,B:-2*a*d,C:a*d*d+e});
  }
  // Die bisherigen Sonderfälle der allgemeinen Form beibehalten.
  if (direction==="2-1" && rnd(5)===0) {
    const {a}=shape, d=nz(-3,3), e=rnd(2) ? a*(1+rnd(3)) : 0;
    Object.assign(shape,{d,e,B:-2*a*d,C:a*d*d+e});
  }
  const {a,x1,x2,d,e,B,C}=shape;
  const given=from===0 ? scheitelHTML(a,d,e) : from===1 ? nullHTML(a,x1,x2) : polyHTML(a,B,C);
  const base={l:1, direction, from, to, a,d,e, task:given, f:x=>a*(x-d)**2+e};
  if (to===1) {
    const roots=e===0 ? [d] : e/a>0 ? [] : [x1,x2];
    return {...base,...nullTask(given,a,B/a,C/a,roots)};
  }
  if (to===0) return {...base, title:"Schreibe in die Scheitelpunktform um.",
    want:{a,d,e}, answer:vertexAnswer(), sol:()=>given+" = "+scheitelHTML(a,d,e,false).slice(4)};
  return {...base, title:"Schreibe in die allgemeine Form um.",
    want:{A:a,B,C}, answer:generalAnswer(), sol:()=>given+" = "+polyBody(a,B,C)};
}
function makeTask(l) {
  $("trCheck").textContent = "Prüfen";
  const stage = $("cTrain").closest(".stage");
  stage.classList.toggle("nosketch", l===3);
  stage.classList.toggle("equation", l>=2);
  if (l>=2) return equations.make(l);
  Object.assign(bTrain, {R: 8, cy: 0, lab: 1});
  if (l===1) {
    const t=conversion();
    EXAMPLES[1]=conversionExamples[t.direction];
    return t;
  }
  const a = pick([1, -1, 2, -2, 0.5, -0.5]), d = rnd(11) - 5, e = rnd(11) - 5;
  return { l, a, d, e, want: { a, d, e },
    title: "Lies die Scheitelpunktform aus der Skizze ab.", task: "",
    answer: vertexAnswer(),
    f: x => a * (x - d) ** 2 + e, sol: () => scheitelHTML(a, d, e, false) };
}

function drawTrain() {
  drawFormProgress();
  if (task && task.l >= 2) return equations.draw();
  const B = bTrain; B.begin(); if (!task) return;
  const reveal = task.state !== "open" || task.phase === 2; // richtige Skizze erst nach richtiger Antwort oder „Lösung zeigen“, sonst könnte man ablesen
  const leg = [];
  if (task.l === 0) {
    B.curve(task.f, tok("--pencil"), 5); leg.push(["--pencil", "Gegebene Parabel"]);
    if (task.state !== "open") B.dot(task.d, task.e, tok("--pencil"), 6);
  } else if (reveal) {
    B.curve(task.f, tok("--pencil"), 5); leg.push(["--pencil", "Richtige Parabel"]);
    if (task.to === 1) (task.roots).forEach(r => B.dot(r, 0, tok("--pencil"), 7));
  }
  const g = task.guess;
  if (g && task.state !== "shown") {
    if (task.to === 2) { B.curve(x => g.A * x * x + g.B * x + g.C, tok("--curve"), 3); leg.push(["--curve", "Deine Parabel"]); }
    if (task.l === 0 || task.to === 0) { B.curve(x => g.a * (x - g.d) ** 2 + g.e, tok("--curve"), 3); leg.push(["--curve", "Deine Parabel"]); }
    if (task.to === 1 && g.nf) { B.curve(x => g.nf.a * (x - g.nf.xs[0]) * (x - g.nf.xs[1]), tok("--curve"), 3); leg.push(["--curve", "Deine Parabel"]); }
    else if (task.to === 1 && g.xs) { g.xs.forEach(x => B.dot(x, 0, tok("--curve"), 5)); leg.push(["--curve", "Deine Nullstellen"]); }
  }
  if (!reveal && task.l !== 0) {
    const c = B.ctx; c.font = `15px ${tok("--body")}`; c.fillStyle = tok("--muted"); c.textAlign = "center";
    B.tag([[task.guess ? "Die richtige Skizze kommt, sobald es stimmt" : "Skizze erscheint nach dem Prüfen", tok("--muted")]], B.w / 2, B.Y(-6), { align: "center", base: "middle" });
  }
  $("legTrain").innerHTML = leg.map(([c, t]) => `<span><i style="background:var(${c})"></i>${t}</span>`).join("");
}

// ---------- Musterbeispiel je Stufe ----------

// Musterbeispiele: Kommentar steht in der Zeile VOR dem Schritt (wie bei Äquivalenzumformungen).
// Farben nur für Zahlen/Terme, Rechenzeichen, Klammern, Exponenten und x bleiben weiß; jedes Objekt behält seine Farbe.
// Darstellungsformen: Streckfaktor und x²-Glieder lila, d orange, Nullstellen türkis, x-Glieder blau, Zahlen grün.
// Umrechnung in die Nullstellenform wie im pq-Tab: p und Mitte −p/2 orange, q lila, Wurzel grün; Faktor a blau, Nullstellen türkis.
const A = t => sp("ca", t), D = t => sp("cd", t), E = t => sp("ce", t), X = t => sp("cx", t), Z = t => sp("cz", t);
const res = t => `<span class="res">${t}</span>`;
// Stufen 3 und 4: Die Differenz der Seiten ist a((x − h)² − D).
// Damit ist p gerade, die reellen Lösungen sind ganzzahlig.
const equations = (() => {
  const value = ([a,b,c], x) => (a*x+b)*x+c;
  function equation(a,h,disc,right) {
    const p = -2*h, q = h*h-disc, diff = [a,a*p,a*q];
    const left = diff.map((v,i)=>v+right[i]);
    const roots = disc<0 ? [] : disc===0 ? [h] : [h-Math.sqrt(disc),h+Math.sqrt(disc)];
    return {a,h,disc,p,q,right,left,diff,roots};
  }
  const samples = [equation(2,2,9,[0,1,2]), equation(-2,1,4,[1,-1,1])];
  const titles = ["Bestimme alle Schnittpunkte.", "Bestimme die Lösungsmenge."];
  // Pro Durchgang alle drei Arten der rechten Seite mischen.
  const pools = [[],[]];
  function generate(l) {
    const pool = pools[l-2];
    if (!pool.length) pool.push(...shuffle(3));
    const type = pool.pop();
    for (;;) {
      const a = pick([1,1,-1,2,-2]);
      const b = type===2 ? pick([-1,1].filter(v=>v!==-a)) : 0;
      const right = [b,type===0 ? 0 : nz(-2,2),nz(-3,3)];
      const e = equation(a,nz(-2,2),pick([-1,0,1,4,4,9]),right);
      const same = other => other && String(other.left)===String(e.left) && String(other.right)===String(right);
      if (!same(task) && !samples.some(same) && e.roots.every(x=>Math.abs(value(right,x))<=12)) return e;
    }
  }

  // Negative Vorzeichen gehören zum Koeffizienten. Operationszeichen bleiben neutral.
  const signed = (v,color) => v<0 ? " "+color("− "+num(-v)) : v>0 ? " + "+color(num(v)) : "";
  const normal = ({p,q}) => "x²"+signed(p,D)+"x"+signed(q,E);
  const pq = ({p,q}) => "p = "+D(num(p))+"　 q = "+E(num(q));
  const rootText = roots => roots.length ? "{ "+roots.map(num).join(" ; ")+" }" : "∅";
  const name = (s,i,n) => s+(n===1 ? "" : ["₁","₂"][i]);
  const xsText = xs => xs.map((x,i)=>name("x",i,xs.length)+" = "+Z(num(x))).join("　");
  const inBrackets = (v,color) => v<0 ? "("+color(num(v))+")" : color(num(v));
  function rows(e,guided) {
    const {left,right,a,diff,p,q,h,disc,roots}=e;
    const out=[[polyBody(...left),"= "+polyBody(...right),"","− ("+polyBody(...right)+")"]];
    if(a!==1) out.push([polyBody(...diff),"= 0","So erhalten wir die Normalform.",": "+paren(a)]);
    out.push([normal(e),"= 0","p und q mit Vorzeichen ablesen."],["",pq(e),"In die pq-Formel einsetzen."]);
    if(disc>=0) {
      out.push(["x","= "+pqFormula(p,q)],["","= "+D(num(h))+" ± "+rootNumber(disc),"Einmal − und einmal + rechnen."],["",xsText(roots),guided?"Für die y-Werte setzen wir x₁ und x₂ rechts ein.":"Die x-Werte bilden die Lösungsmenge."]);
    } else {
      out.push(["",math(mPower(mFrac(mNum(p,"cd"),2))+"<mo>−</mo>"+mNum(q,"ce"))+" = "+E(num(disc))+" < 0","keine reelle Lösung"]);
    }
    if(!guided) out.push(["L","= "+Z(rootText(roots))]);
    else if(!roots.length) out.push(["","Kein Schnittpunkt."]);
    else {
      roots.forEach((x,i)=>{
        const rhs=polyBody(...right).replace(/(\d)?x/g,(_,digit)=>(digit ? digit+" · " : "")+inBrackets(x,Z));
        out.push([name("y",i,roots.length),"= "+rhs+(right[0]||right[1]?" = "+num(value(right,x)):"")]);
      });
      out.push(["",roots.map((x,i)=>name("S",i,roots.length)+"("+Z(num(x))+" | "+num(value(right,x))+")").join("　")]);
    }
    return out;
  }
  function sameNormal(input,e) {
    const s=input.toLowerCase().replace(/\s/g,"").replace(/[−–—]/g,"-")
      .replace(/x\^?2/g,"x²").replace(/(\d)[·*×]x/g,"$1x");
    if(!/^1?x²[+-]\d+x([+-]\d+)?=0$/.test(s)) return false;
    const c=parsePoly(s.slice(0,-2));
    return c && c.A===1 && c.B===e.p && c.C===e.q;
  }
  const numberOf = s => /\d/.test(s) ? parse(s) : NaN;
  function sameRoots(input,roots) {
    const s=input.trim().toLowerCase().replace(/^l\s*=\s*/,"");
    if(!roots.length) return /^(∅|ø|keine( reelle)?( lösung)?|\{\s*\})$/.test(s);
    const parts=s.replace(/^\{(.*)\}$/,"$1").split(s.includes(";") ? ";" : roots.length===2 ? /,|\s+und\s+/ : ";");
    const xs=parts.map(t=>numberOf(t.replace(/^\s*x[₁₂12]?\s*=/,""))).sort((a,b)=>a-b);
    return xs.length===roots.length && roots.every((x,i)=>near(x,xs[i]));
  }
  const textInput=(key,cls,placeholder="")=>`<input class="in ${cls}" data-k="${key}" aria-label="${key}" autocomplete="off" spellcheck="false" placeholder="${placeholder}">`;
  const emptyButton='<button type="button" class="btn small" id="emptySet">∅</button>';
  $("trAnswer").addEventListener("click",ev=>{
    if(ev.target.id!=="emptySet" || task.state!=="open") return;
    const input=fields().Lösungsmenge;
    input.value="∅"; input.focus(); input.dispatchEvent(new Event("input",{bubbles:true}));
  });
  function checkNumber(el,v) {
    const ok=near(numberOf(el.value),v);
    mark(el,ok);
    return ok;
  }
  $("trAnswer").addEventListener("change",ev=>{
    if(task.l!==2 || ev.target.dataset.k!=="none") return;
    $("trAnswer").querySelectorAll("input.in").forEach(el=>el.disabled=ev.target.checked);
    ev.target.classList.remove("bad");
  });
  function stepsFor(e) {
    const steps=[
      {title:"Bringe die Gleichung auf die Form x² + px + q = 0.",
       html:textInput("Gleichung","term"), line:normal(e)+" = 0",
       test:f=>sameNormal(f.Gleichung.value,e)},
      {title:"Lies p und q ab.", html:D("p")+" = "+inp("p")+"　"+E("q")+" = "+inp("q"),
       line:pq(e), test:f=>[checkNumber(f.p,e.p),checkNumber(f.q,e.q)].every(Boolean)}
    ];
    const keys=["x₁","x₂"];
    const rootStep={
      title:"Setze in die pq-Formel ein, um x₁ und x₂ zu bestimmen.",
      html:'<div class="pqRule">x = '+pqFormula()+'</div>'+
        keys.map(k=>'<span>'+k+" = "+inp(k)+'</span>').join(" ")+
        '<label class="chk"><input type="checkbox" data-k="none">Kein Schnittpunkt</label>',
      test:f=>{
        if(f.none.checked) {
          mark(f.none,e.roots.length===0);
          return e.roots.length===0;
        }
        const vals=keys.map(k=>numberOf(f[k].value));
        const ok=vals.map((x,i)=>e.roots.includes(x) && (e.roots.length===1 || vals.indexOf(x)===i));
        if(e.roots.length===1 && ok.some(Boolean)) keys.forEach((k,i)=>{if(!f[k].value.trim()) ok[i]=true;});
        keys.forEach((k,i)=>mark(f[k],ok[i]));
        if(!ok.every(Boolean)) return false;
        const xs=[...new Set(vals.filter(Number.isFinite))];
        rootStep.line=xsText(xs);
        steps[3]={
          title:"Setze rechts ein und ergänze "+(xs.length===1 ? "den Schnittpunkt." : "die Schnittpunkte."),
          html:xs.map((x,i)=>'<span class="punkt">'+name("S",i,xs.length)+"("+Z(num(x))+" | "+inp("y"+(i+1))+")</span>").join(" "),
          test:f=>xs.map((x,i)=>checkNumber(f["y"+(i+1)],value(e.right,x))).every(Boolean)
        };
        return true;
      }
    };
    steps.push(rootStep);
    return steps;
  }
  function make(l) {
    const e=generate(l), guided=l===2;
    const steps=guided ? stepsFor(e) : [{
      html:"L = "+textInput("Lösungsmenge","menge","{ … ; … }")+emptyButton,
      test:f=>sameRoots(f.Lösungsmenge.value,e.roots)
    }];
    let index=0, confirmed=false;
    function renderHistory() {
      return steps.slice(0,index).map(s=>'<div class="weg"><span class="ce">✓</span> '+s.line+'</div>').join("");
    }
    function render() {
      const step=steps[index];
      return renderHistory()+(guided ? `<div class="schritt">${index+1}. ${step.title}</div>` : "")+step.html;
    }
    return {...e,l,title:titles[l-2],task:polyBody(...e.left)+" = "+polyBody(...e.right),
      answer:render(),sol:()=>rows(e,guided).map(([a,b])=>a+" "+b).join("<br>"),
      failMsg:()=>{
        if(guided && index===0) return "Prüfe, ob die Gleichung die Form x² + px + q = 0 hat.";
        if(guided && index===2 && fields().none.checked) return "Prüfe noch einmal, ob sich die Graphen schneiden.";
        return "";
      },
      check(f,fb) {
        if(confirmed) {
          index++; confirmed=false; this.lastBad=null;
          $("trCheck").textContent="Prüfen";
          $("trAnswer").innerHTML=render(); fb.textContent=""; fb.className="feedback";
          $("trAnswer").querySelector("input").focus();
          return null;
        }
        const inputs=Object.values(f);
        if(f.none ? !f.none.checked && !f["x₁"].value.trim() && !f["x₂"].value.trim() : inputs.some(el=>!el.value.trim())){fb.textContent="Ergänze deine Antwort.";return null;}
        const ok=steps[index].test(f);
        if(inputs.length===1) mark(inputs[0],ok);
        if(!ok || index===steps.length-1) {
          if(ok && guided && !e.roots.length) $("trAnswer").innerHTML=renderHistory()+"Kein Schnittpunkt.";
          return ok;
        }
        confirmed=true;
        inputs.forEach(el=>{if(el.type==="checkbox") el.disabled=true; else el.readOnly=true;});
        fb.className="feedback ok"; fb.textContent="Richtig!";
        $("trCheck").textContent="Weiter"; $("trCheck").focus();
        return null;
      }};
  }
  function draw() {
    if(task.state!=="open") {
      $("trCheck").textContent="Prüfen";
      $("trAnswer").querySelectorAll("input,button").forEach(el=>el.disabled=true);
    }
    if(task.l===3) return;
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
    $("legTrain").innerHTML=[left,right].map((c,i)=>`<span><i style="background:var(--${i?"d":"curve"})"></i>y = ${polyBody(...c)}</span>`).join("");
  }
  return {make,draw,examples:samples.map((e,i)=>({sub:titles[i],rows:rows(e,i===0)}))};
})();

const originalExamples = [
  { sub: "Schreibe y = " + A("−2") + "(x − " + D("3") + ")² + " + E("4") + " in die allgemeine Form um.", rows: [
    ["y", "= " + A("−2") + " · (x − " + D("3") + ")² + " + E("4"), "Mit der zweiten binomischen Formel lösen wir das Quadrat auf."],
    ["", "= " + A("−2") + " · (x² − 2 · x · " + D("3") + " + " + D("3") + "²) + " + E("4"), "2 · 3 = 6 und 3² = 9"],
    ["", "= " + A("−2") + " · (x² − " + X("6x") + " + " + E("9") + ") + " + E("4"), "Wir multiplizieren jeden Term in der Klammer mit −2."],
    ["", "= " + A("−2x²") + " + " + X("12x") + " − " + E("18") + " + " + E("4"), "Die Zahlen ohne x fassen wir zusammen."],
    ["", "= " + res(A("−2x²") + " + " + X("12x") + " − " + E("14"))],
  ] },
  { sub: "Schreibe y = " + A("2") + "(x + " + Z("1") + ")(x − " + Z("4") + ") in die allgemeine Form um.", rows: [
    ["y", "= " + A("2") + " · (x + " + Z("1") + ") · (x − " + Z("4") + ")", "Wir multiplizieren x und 1 jeweils mit x und −4."],
    ["", "= " + A("2") + " · (x · x − x · " + Z("4") + " + " + Z("1") + " · x − " + Z("1") + " · " + Z("4") + ")", "Die vier Produkte ausrechnen."],
    ["", "= " + A("2") + " · (x² − " + X("4x") + " + " + X("x") + " − " + E("4") + ")", "Wir fassen die beiden x-Terme zusammen."],
    ["", "= " + A("2") + " · (x² − " + X("3x") + " − " + E("4") + ")", "Wir multiplizieren alle drei Terme mit 2."],
    ["", "= " + res(A("2x²") + " − " + X("6x") + " − " + E("8"))],
  ] },
  { sub: "Bestimme die Nullstellenform von y = " + X("2") + "x² − 4x − 6.", rows: [
    { sec: "1. Für die Nullstellen setzen wir y = 0 und normieren die Gleichung." },
    [X("2") + "x² − 4x − 6", "= 0", "", "| : " + X("2")],
    ["x² " + D("− 2") + "x " + A("− 3"), "= 0"],
    { sec: "2. Wir setzen p und q mit Vorzeichen in die pq-Formel ein." },
    ["x","= "+pqFormula("p","q","ca")],
    ["","= "+pqFormula(-2,-3,"ca"),"Aus − (−3) wird + 3."],
    ["","= "+D("1")+" ± "+math(mRoot(mNum(1,"ce")+"<mo>+</mo>"+mNum(3,"ce")))],
    ["","= "+D("1")+" ± "+rootNumber(4)+" = "+D("1")+" ± "+E("2")],
    { sec: "3. Die beiden Vorzeichen liefern die zwei Nullstellen." },
    ["x₁", "= " + D("1") + " − " + E("2") + " = " + Z("−1")],
    ["x₂", "= " + D("1") + " + " + E("2") + " = " + Z("3")],
    { sec: "4. Wir behalten a bei und setzen die Nullstellen ein." },
    ["y", "= " + X("a") + " · (x − " + Z("x₁") + ") · (x − " + Z("x₂") + ")"],
    ["", "= " + X("2") + " · (x − (" + Z("−1") + ")) · (x − " + Z("3") + ")", "− (−1) = + 1"],
    ["", "= " + res(X("2") + " · (x + " + Z("1") + ") · (x − " + Z("3") + ")")],
  ] },
];
const EXAMPLES = [
  { sub: "Lies die Scheitelpunktform der blauen Parabel ab.", rows: [
    { html: exGraph({ x0: -6, x1: 3, y0: -5, y1: 5, f: x => -2 * (x + 2) ** 2 + 3, label: "Parabel mit Scheitel und Schritt", skipY: [3],
        path: [[[-2, 3], [-1, 3], [-1, 1]]], pathColor: "--a", dots: [[-2, 3, "--pencil"], [-1, 1, "--a"]],
        labels: [[-1.5, 3.3, "1", "--ink"], [-0.75, 2.2, "2", "--a", "start"], [-2.3, 3.6, "S", "--pencil", "end"]] }) },
    { sec: "1. Am Scheitelpunkt lesen wir d und e ab." },
    ["S", "(" + D("−2") + " | " + E("3") + ")"],
    { sec: "2. Für a gehen wir vom Scheitelpunkt eine Einheit nach rechts." },
    ["a", "= " + A("−2"), "Die Parabel liegt dort 2 Einheiten tiefer."],
    { sec: "3. Wir setzen a, d und e in die Scheitelpunktform ein." },
    ["y", "= " + A("−2") + " · (x − (" + D("−2") + "))² + " + E("3"), "− (−2) = + 2"],
    ["y", "= " + res(A("−2") + " · (x + " + D("2") + ")² + " + E("3"))],
  ] },
  null, // wird beim Ziehen der Umrechnung passend zur Richtung gesetzt
  ...equations.examples,
];

/* =============================================================
   5 PROFI: Fragen
   ============================================================= */

const PRO = [
  // Darstellungsformen wechseln und Ergebnisse prüfen
  { q: "Mia schreibt y = (x − 3)² + 1 als y = x² + 10. Bei x = 0 erhält sie beide Male 10. Was hat sie damit geprüft?",
    opts: ["Beide Parabeln haben dieselbe Symmetrieachse.", "Beide Parabeln haben denselben y-Achsenabschnitt.", "Beide Parabeln haben denselben Scheitelpunkt.", "Beide Gleichungen beschreiben dieselbe Parabel."], ok: 1,
    ex: "Bei x = 0 prüfen wir nur den y-Achsenabschnitt. Beim Ausmultiplizieren fehlt der Term −6x. Der fällt bei dieser Probe gar nicht auf." },
  { q: "Du möchtest y = −(x + 1)(x − 3) in die Scheitelpunktform umschreiben. Warum rechnest du d = (−1 + 3) : 2?",
    opts: ["Weil der Scheitelpunkt auf der x-Achse liegt.", "Weil d den Abstand der Nullstellen angibt.", "Weil beide Nullstellen gleich weit von der Symmetrieachse entfernt sind.", "Weil der Faktor −1 die beiden Nullstellen vertauscht."], ok: 2,
    after: [{ f: x => -(x + 1) * (x - 3) }],
    afterPts: [[-1, 0], [3, 0], [1, 4, "S"]], afterSegs: [[1, 0, 1, 4, "--d"]],
    ex: "Die Symmetrieachse verläuft genau in der Mitte zwischen −1 und 3. Deshalb ist d = 1. Setzen wir 1 für x ein, erhalten wir e = 4." },
  { q: "Für y = 2x² − 4x − 6 erhältst du nach dem Normieren die Nullstellen −1 und 3. Was fehlt in y = (x + 1)(x − 3)?",
    opts: ["Der Faktor 2 vor dem Produkt.", "Ein Summand + 2 hinter dem Produkt.", "Der Faktor 2 vor jeder Klammer.", "Nichts, die Nullstellen stimmen."], ok: 0,
    ex: "Zum Lösen durften wir die Gleichung durch 2 teilen. Für die ursprüngliche Parabel brauchen wir den Faktor 2 wieder. Sonst wird aus 2x² nur x²." },
  { q: "Warum lässt sich y = −2(x − 1)² − 3 nicht als y = a(x − x₁)(x − x₂) mit reellen Nullstellen schreiben?",
    opts: ["Weil der Faktor a negativ ist.", "Weil der Scheitel rechts der y-Achse liegt.", "Weil eine nach unten geöffnete Parabel nur eine Nullstelle haben kann.", "Weil selbst der höchste Punkt unter der x-Achse liegt."], ok: 3,
    after: [{ f: x => -2 * (x - 1) ** 2 - 3 }], afterPts: [[1, -3, "S"]],
    ex: "Der größte y-Wert ist −3. Die Parabel erreicht also nie y = 0. Es gibt keine reellen Nullstellen, die wir in die Faktoren einsetzen könnten." },
  { q: "Für y = 2x² − 8x + 6 hast du d = 2 bestimmt. In welchen Term setzt du 2 ein, um die y-Koordinate e des Scheitelpunkts zu erhalten?",
    opts: ["x² − 4x + 3", "2x² − 8x + 6", "−8x + 6", "2(x − 2)²"], ok: 1,
    ex: "Wir setzen d in die ursprüngliche Funktionsgleichung ein. So ergibt sich e = 8 − 16 + 6 = −2. Der normierte Term würde nur den halben y-Wert liefern." },
  { q: "Du schreibst y = (x − 4)(x + 4) in die allgemeine Form um. Warum bleibt kein x-Term übrig?",
    opts: ["Die beiden Nullstellen haben das gleiche Vorzeichen.", "Bei jedem Produkt aus zwei Klammern fällt der x-Term weg.", "Die Produkte 4x und −4x heben sich auf.", "Die Zahlen 4 und −4 ergeben beim Multiplizieren 0."], ok: 2,
    ex: "Ausmultipliziert erhalten wir y = x² + 4x − 4x − 16. Die beiden x-Terme ergeben zusammen 0. Es bleibt y = x² − 16." },

  // Quadratische Gleichungen und Schnittpunkte
  { q: "Beim Gleichsetzen von y = x² und y = x + 2 erhältst du x₁ = −1 und x₂ = 2. Was bedeuten die beiden Lösungen?",
    opts: ["Es sind die x-Koordinaten zweier Schnittpunkte.", "Die Graphen schneiden sich nur im Punkt (−1 | 2).", "Die Parabel hat die Nullstellen −1 und 2.", "Es sind die y-Koordinaten zweier Schnittpunkte."], ok: 0,
    after: [{ f: x => x*x }, { f: x => x+2, c: "--pencil" }], afterPts: [[-1, 1], [2, 4]],
    ex: "Wir setzen jeden x-Wert in y = x + 2 ein. So erhalten wir zwei Schnittpunkte S₁(−1 | 1) und S₂(2 | 4)." },
  { q: "Du suchst die Schnittpunkte von y = x² + 1 und y = 5. Wieso gibt es zwei, obwohl die Parabel keine Nullstelle hat?",
    opts: ["Jede waagerechte Gerade trifft eine Parabel zweimal.", "Die Gerade y = 5 ist die Symmetrieachse der Parabel.", "Die Nullstellen der Parabel liegen bei −2 und 2.", "Gesucht sind die Stellen mit y = 5. Diese Höhe liegt über dem Scheitelpunkt."], ok: 3,
    after: [{ f: x => x*x+1 }, { f: () => 5, c: "--pencil" }], afterPts: [[-2, 5], [2, 5]],
    ex: "Für Nullstellen setzen wir y = 0. Hier lösen wir x² + 1 = 5. Die Parabel erreicht die Höhe 5 bei x = −2 und x = 2." },
  { q: "Beim Gleichsetzen von y = x² + 2x und y = x² + 4 bleibt 2x = 4. Was bedeutet das für die Graphen?",
    opts: ["Sie haben keinen Schnittpunkt, weil das x² wegfällt.", "Sie schneiden sich nur bei x = 2.", "Sie schneiden sich bei x = −2 und x = 2.", "Sie stimmen überall überein, weil beide mit x² beginnen."], ok: 1,
    ex: "Auf beiden Seiten steht derselbe x²-Term. Nach dem Subtrahieren bleibt eine lineare Gleichung mit genau einer Lösung. Der Schnittpunkt ist S(2 | 8)." },
  { q: "Du setzt die Terme einer Geraden und einer Parabel gleich und erhältst (x − 2)² = 0. Was weißt du sicher?",
    opts: ["Der Scheitelpunkt der Parabel ist S(2 | 0).", "Die Gerade schneidet die x-Achse bei x = 2.", "Die Gerade berührt die Parabel bei x = 2.", "Die Graphen treffen sich bei x = −2 und x = 2."], ok: 2,
    after: [{ f: x => (x-1)**2+1 }, { f: x => 2*x-2, c: "--pencil" }], afterPts: [[2, 2]],
    afterCap: "Ein mögliches Beispiel mit dem Berührpunkt (2 | 2).",
    ex: "Nur x = 2 löst die Gleichung. Gerade und Parabel haben also genau einen gemeinsamen Punkt. Seine Höhe kennen wir aus der umgeformten Gleichung noch nicht." },
  { q: "Eine Parabel und eine Gerade schneiden sich in S(2 | 3). Beide Graphen werden um 4 nach oben verschoben. Wo liegt dieser Schnittpunkt jetzt?",
    opts: ["(6 | 3)", "(2 | 7)", "(6 | 7)", "(2 | 3)"], ok: 1,
    ex: "Zu beiden Seiten der Gleichung kommt 4 hinzu. Die Lösung x = 2 bleibt gleich. Der gemeinsame y-Wert steigt von 3 auf 7." },
  { q: "Beim Gleichsetzen von y = (x − 1)² + 2 und y = x² − 2x + 3 bleibt 0 = 0. Wie viele gemeinsame Punkte haben die Graphen?",
    opts: ["Keinen, weil kein x übrig bleibt.", "Einen, weil x = 0 die einzige Lösung ist.", "Zwei, weil beide Gleichungen quadratisch sind.", "Unendlich viele, weil die Gleichung für jedes x stimmt."], ok: 3,
    ex: "Die erste Gleichung ergibt ausmultipliziert genau die zweite. Beide beschreiben dieselbe Parabel. Jeder Punkt der einen liegt auch auf der anderen." },

  { q: "Was stimmt für y = (x + 1)² − 4 und y = (x + 3)(x − 1)?",
    opts: ["Das ist dieselbe Parabel.", "Gleicher Scheitel, aber andere Öffnung", "Gleiche Nullstellen, aber verschiedene Scheitel", "Sie haben nichts gemeinsam."], ok: 0,
    after: [{ f: x => (x + 1) ** 2 - 4 }], afterPts: [[-1, -4], [-3, 0], [1, 0]],
    ex: "Beide Terme ergeben ausmultipliziert x² + 2x − 3. Die Scheitelpunktform zeigt den Scheitel S(−1 | −4), die Nullstellenform die Nullstellen −3 und 1." },
  { q: "Du willst 2x² − 8x = −6 mit der pq-Formel lösen. Welche Werte haben p und q?",
    opts: ["p = −8, q = 6", "p = −4, q = 3", "p = −4, q = −3", "p = 4, q = 3"], ok: 1,
    ex: "Erst alles auf eine Seite: 2x² − 8x + 6 = 0. Dann durch 2 teilen, das ergibt die Normalform x² − 4x + 3 = 0. Also p = −4 und q = 3." },
  { q: "Wie viele Schnittpunkte haben y = x² und die Gerade y = 2x − 1?",
    opts: ["Keinen", "Genau einen", "Zwei", "Kann man ohne Zeichnung nicht sagen"], ok: 1,
    after: [{ f: x => x * x }, { f: x => 2 * x - 1, c: "--pencil" }], afterPts: [[1, 1]],
    ex: "Gleichsetzen: x² = 2x − 1, also x² − 2x + 1 = 0. Unter der Wurzel steht 1 − 1 = 0, also genau eine Lösung x = 1. Die Gerade berührt die Parabel in P(1 | 1)." },
  { q: "Eine Parabel mit a = 0,5 hat die Nullstellen −1 und 5. Wo liegt ihr Scheitel?",
    pts: [[-1, 0], [5, 0]], cap: "Nur die Nullstellen sind eingezeichnet.",
    opts: ["S(2 | −4,5)", "S(3 | −4,5)", "S(2 | 4,5)", "S(−2 | −4,5)"], ok: 0, after: [{ f: x => 0.5 * (x + 1) * (x - 5) }], afterPts: [[2, -4.5]],
    ex: "Die Mitte der Nullstellen liegt bei x = (−1 + 5) : 2 = 2. In der Nullstellenform ergibt sich y = 0,5 · (2 + 1) · (2 − 5) = −4,5." },
  { q: "Welcher Graph gehört zu y = 0,5(x − 2)² − 3?", gopts: [x => 0.5 * (x - 2) ** 2 - 3, x => 0.5 * (x + 2) ** 2 - 3, x => 2 * (x - 2) ** 2 - 3, x => -0.5 * (x - 2) ** 2 - 3], ok: 0,
    ex: "Scheitel S(2 | −3), a = 0,5 ist positiv: nach oben geöffnet, und kleiner als 1: breiter als die Normalparabel." },
  { q: "Die Parabel y = (x − 2)² − 4 wird um 2 nach rechts verschoben. Was passiert mit dem Abstand der Nullstellen?",
    graph: [{ f: x => (x - 2) ** 2 - 4 }], pts: [[0, 0], [4, 0]], cap: "Das ist y = (x − 2)² − 4 mit den Nullstellen 0 und 4.",
    after: [{ f: x => (x - 4) ** 2 - 4, c: "--pencil", dash: true }], afterPts: [[2, 0], [6, 0]],
    afterCap: "Gestrichelt: die verschobene Parabel.",
    opts: ["Er bleibt gleich.", "Er wird größer.", "Er wird kleiner.", "Es gibt danach keine Nullstellen mehr."], ok: 0,
    ex: "Die ganze Parabel wandert mit, ihre Form bleibt gleich. Beide Nullstellen rutschen 2 nach rechts: Aus 0 und 4 werden 2 und 6, der Abstand bleibt 4." },
  { q: "Welche Aussage über diese Parabel ist falsch?", graph: [{ f: x => 0.5 * (x + 2) ** 2 - 2 }],
    opts: ["Der Scheitel ist S(−2 | −2).", "Sie ist gestaucht (breiter als die Normalparabel).", "Ihre Nullstellen sind −4 und 0.", "Sie ist nach unten geöffnet."], ok: 3,
    ex: "Die Parabel ist nach oben geöffnet (a = 0,5 > 0). Alles andere stimmt: y = 0,5(x + 2)² − 2." },
  { q: "Welcher Graph gehört zu y = −(x + 1)(x − 3)?", gopts: [x => (x + 1) * (x - 3), x => -(x - 1) * (x + 3), x => -(x + 1) * (x - 3), x => -((x - 1) ** 2) - 4], ok: 2,
    ex: "Minus vorne: nach unten geöffnet. Nullstellen dort, wo eine Klammer 0 wird: x = −1 und x = 3. Der Scheitel liegt in der Mitte bei x = 1." },
  { q: "Für welches e hat y = −2(x − 1)² + e genau eine Nullstelle?",
    graph: [{ f: x => -2 * (x - 1) ** 2 + 3 }], cap: "So sieht die Parabel zum Beispiel für e = 3 aus.",
    opts: ["e = −2", "e = 0", "e = 1", "e = 2"], ok: 1, after: [{ f: x => -2 * (x - 1) ** 2, c: "--e" }],
    ex: "Genau eine Nullstelle heißt: Der Scheitel S(1 | e) liegt auf der x-Achse. Also e = 0 (grün)." },
  { q: "Was haben y = (x − 3)² + 1 und y = −(x − 3)² + 1 gemeinsam?",
    opts: ["Dieselben Nullstellen", "Denselben Scheitel", "Dieselbe allgemeine Form", "Beide haben keine Nullstellen"], ok: 1,
    after: [{ f: x => (x - 3) ** 2 + 1 }, { f: x => -((x - 3) ** 2) + 1, c: "--pencil" }], afterPts: [[3, 1]],
    ex: "Beide haben S(3 | 1). Die blaue ist nach oben geöffnet und hat keine Nullstellen, die rote nach unten und schneidet die x-Achse bei 2 und 4." },
  { q: "Bei der pq-Formel kommt unter der Wurzel genau 0 heraus. Was bedeutet das für die Parabel y = x² + px + q?",
    opts: ["Der Scheitel liegt auf der x-Achse.", "Der Scheitel liegt auf der y-Achse.", "Die Parabel geht durch den Ursprung.", "Die Parabel hat keine Nullstelle."], ok: 0,
    after: [{ f: x => (x - 2) ** 2 }], afterCap: "Beispiel: x² − 4x + 4 = 0, unter der Wurzel steht 4 − 4 = 0.",
    ex: "x = −p/2 ± √0 liefert nur eine Lösung. Die Parabel berührt die x-Achse also nur in einem Punkt, und das ist ihr Scheitel." },
  { q: "Welche Gleichung gehört zu dieser Parabel?", graph: [{ f: x => (x - 2) ** 2 - 3 }],
    opts: ["y = (x + 2)² − 3", "y = x² − 4x + 1", "y = x² + 4x + 1", "y = (x − 2)² + 3"], ok: 1,
    ex: "Scheitel ablesen: S(2 | −3), also y = (x − 2)² − 3. Die steht hier nicht, aber ausmultipliziert: x² − 4x + 4 − 3 = x² − 4x + 1." },
  { q: "Die Parabel y = a(x − 1)² + 4 hat den Scheitel S(1 | 4) und geht durch P(2 | 2). Wie groß ist a?",
    pts: [[1, 4, "S"], [2, 2, "P"]], cap: "Nur S und P sind eingezeichnet.",
    opts: ["a = −2", "a = 2", "a = −1", "a = −4"], ok: 0, after: [{ f: x => -2 * (x - 1) ** 2 + 4 }],
    ex: "P einsetzen: 2 = a · (2 − 1)² + 4 = a + 4. Also a = −2. In der Skizze: Vom Scheitel 1 nach rechts geht es 2 nach unten." },
  { q: "Die Parabel y = (x − 1)(x − 5) wird zu y = 0,5 · (x − 1)(x − 5) gestaucht. Was passiert?",
    graph: [{ f: x => (x - 1) * (x - 5) }], pts: [[1, 0], [5, 0]], cap: "Das ist y = (x − 1)(x − 5).",
    after: [{ f: x => 0.5 * (x - 1) * (x - 5), c: "--pencil", dash: true }], afterPts: [[3, -2]],
    afterCap: "Gestrichelt: die gestauchte Parabel.",
    opts: ["Die Nullstellen bleiben, der Scheitel rückt näher an die x-Achse.", "Die Nullstellen rücken auseinander.", "Die Nullstellen rücken zusammen.", "Der Scheitel wandert nach rechts."], ok: 0,
    ex: "Wo y = 0 ist, ist auch die Hälfte davon 0: Die Nullstellen bleiben bei 1 und 5. Alle anderen y-Werte werden halbiert, der Scheitel wandert von −4 auf −2." },
  { q: "Welcher Graph gehört zu y = −x² + 2x + 3?", gopts: [x => -(x * x) + 2 * x + 3, x => x * x - 2 * x - 3, x => -(x * x) - 2 * x + 3, x => -(x * x) + 2 * x - 3], ok: 0,
    ex: "Minus vor x²: nach unten geöffnet. x = 0 einsetzen: y = 3, also schneidet sie die y-Achse bei 3. Mit der pq-Formel: Nullstellen −1 und 3, Scheitel S(1 | 4)." },
  { q: "Welcher Graph gehört zu dieser Wertetabelle?", table: [[-1, 0, 1, 2, 3], [3, 0, -1, 0, 3]],
    gopts: [x => (x - 1) ** 2 - 1, x => (x + 1) ** 2 - 1, x => -((x - 1) ** 2) + 1, x => 2 * (x - 1) ** 2 - 1], ok: 0,
    ex: "Bei x = 0 und x = 2 ist y gleich, also liegt der Scheitel genau dazwischen: S(1 | −1). Einen Schritt weiter nach rechts geht es 1 hoch, also a = 1: y = (x − 1)² − 1." },
  { q: "Die Parabel y = x² + px + q hat keine Nullstellen. Was gilt dann sicher?",
    opts: ["(p/2)² − q < 0", "q < 0", "p < 0", "q = 0"], ok: 0,
    after: [{ f: x => x * x - 2 * x + 3 }], afterCap: "Beispiel: y = x² − 2x + 3, unter der Wurzel steht 1 − 3 = −2.",
    ex: "Keine Nullstellen heißt: Unter der Wurzel der pq-Formel steht etwas Negatives. Vorsicht: Bei q < 0 gibt es sogar immer zwei Nullstellen, denn dann ist (p/2)² − q sicher positiv." },
  { q: "Die Parabel y = (x − 1)(x − 5) wird um 2 nach oben verschoben. Was passiert mit den Nullstellen?",
    graph: [{ f: x => (x - 1) * (x - 5) }], pts: [[1, 0], [5, 0]],
    cap: "Das ist y = (x − 1)(x − 5) mit ihren Nullstellen 1 und 5.",
    after: [{ f: x => (x - 1) * (x - 5) + 2, c: "--pencil", dash: true }], afterPts: [[3 - Math.SQRT2, 0], [3 + Math.SQRT2, 0]],
    afterCap: "Gestrichelt: die um 2 nach oben verschobene Parabel mit ihren neuen Nullstellen.",
    opts: ["Sie wandern beide 2 nach oben.", "Sie rücken näher zusammen.", "Sie rücken weiter auseinander.", "Sie bleiben gleich."], ok: 1,
    ex: "Nullstellen liegen immer auf der x-Achse, sie können nicht „nach oben wandern“. Die verschobene Parabel schneidet die x-Achse weiter unten im Bogen, wo er schmaler ist. Aus 1 und 5 werden 3 − √2 ≈ 1,59 und 3 + √2 ≈ 4,41." },
  { q: "Die Parabel y = x² + px + q ist symmetrisch zur gestrichelten Geraden x = 3. Was weißt du über p?",
    graph: [{ f: x => x * x - 6 * x + 5 }], vlines: [3], cap: "Die Parabel ist symmetrisch zur Geraden x = 3.",
    opts: ["p = 3", "p = −3", "p = −6", "p = 6"], ok: 2,
    ex: "Die Symmetrieachse geht durch den Scheitel, und der hat den x-Wert −p/2. Also −p/2 = 3 und damit p = −6. Über q weiß man nichts: Hoch- oder Runterschieben ändert die Achse nicht." },
];

/* =============================================================
   5 UMRECHNEN: eine Form wird gelost, die anderen beiden ausrechnen
   ============================================================= */
const UM_NAMES = ["Scheitelpunktform", "Nullstellenform", "Allgemeine Form"];
// Scheitelpunktform frei eingetippt: a(x − d)² + e, auch x², −(x+2)² → { a, d, e } oder null
function parseSp(str) {
  const s = String(str).toLowerCase().replace(/^\s*y\s*=/, "").replace(/[−–—]/g, "-").replace(/[·*×\s]/g, "").replace(/,/g, ".").replace(/\^2/g, "²").replace(/(\)|x)2/g, "$1²");
  const m = s.match(/^([+-]?\d*\.?\d*)(?:\(x([+-])(\d*\.?\d+)\)²|x²)(?:([+-])(\d*\.?\d+))?$/);
  if (!m) return null;
  const a = m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : Number(m[1]);
  const d = m[2] ? (m[2] === "-" ? 1 : -1) * Number(m[3]) : 0, e = m[4] ? (m[4] === "-" ? -1 : 1) * Number(m[5]) : 0;
  return isNaN(a) || isNaN(d) || isNaN(e) ? null : { a, d, e };
}
// allgemeine Form, zusammengefasst: jede Potenz höchstens einmal → { A, B, C } oder null
function parsePoly(str) {
  let s = String(str).toLowerCase().replace(/^\s*y\s*=/, "").replace(/[−–—]/g, "-").replace(/[·*×\s]/g, "").replace(/,/g, ".").replace(/\^2/g, "²").replace(/x2/g, "x²");
  if (!s) return null;
  if (!/^[+-]/.test(s)) s = "+" + s;
  const terms = s.match(/[+-][^+-]+/g);
  if (!terms || terms.join("") !== s) return null;
  const k = [0, 0, 0], seen = [0, 0, 0];
  for (const t of terms) {
    const m = t.match(/^([+-])(\d*\.?\d*)(x²|x)?$/); if (!m || (!m[2] && !m[3])) return null;
    const deg = m[3] === "x²" ? 2 : m[3] ? 1 : 0, v = (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : Number(m[2]));
    if (isNaN(v) || seen[deg]++) return null; k[deg] = v;
  }
  return { A: k[2], B: k[1], C: k[0] };
}

const bU = new Board($("cUm"), 10); bU.lab = 2;
const umCards = [...document.querySelectorAll(".umc")];
let um = null, umBusy = false, umDone = false, umTimer = null;
function umMake() {
  let a, x1, x2;
  do { a = pick([1, 1, -1, -1, 2, -2, 3, -3]); x1 = rnd(15) - 7; x2 = rnd(15) - 7; }
  while (x1 >= x2 || (x2 - x1) % 2 || Math.abs(a) * ((x2 - x1) / 2) ** 2 > 9 || Math.abs((x1 + x2) / 2) > 5
         || (um && um.a === a && um.x1 === x1 && um.x2 === x2));
  return { a, x1, x2, d: (x1 + x2) / 2, e: -a * ((x2 - x1) / 2) ** 2, B: -a * (x1 + x2), C: a * x1 * x2, given: rnd(3) };
}
const umHTML = (f, col) => f === 0 ? scheitelHTML(um.a, um.d, um.e, col) : f === 1 ? nullHTML(um.a, um.x1, um.x2, col) : polyHTML(um.a, um.B, um.C);
const umPlain = f => umHTML(f, false).replace(/^y = /, "");
function umNew() {
  clearTimeout(umTimer); um = umMake(); umBusy = true; umDone = false;
  $("umFb").textContent = ""; $("umFb").className = "feedback";
  umCards.forEach(c => { c.classList.remove("lit", "given"); c.querySelector(".umbody").innerHTML = ""; });
  [$("umCheck"), $("umSolve")].forEach(b => b.disabled = true);
  drawUm();
  // Los: Rahmen läuft über die drei Karten, wird langsamer und bleibt auf der gezogenen stehen
  const steps = 9 + um.given; let i = 0;
  const tick = () => {
    umCards.forEach((c, j) => c.classList.toggle("lit", j === i % 3));
    if (i === steps) { umTimer = setTimeout(umReveal, 350); return; }
    umTimer = setTimeout(tick, 60 * Math.pow(1.2, i++));
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { i = steps; } tick();
}
function umReveal() {
  umBusy = false;
  umCards.forEach((c, f) => {
    c.classList.remove("lit"); c.classList.toggle("given", f === um.given);
    const b = c.querySelector(".umbody");
    b.innerHTML = f === um.given ? `<div class="formula">${umHTML(f, true)}</div>`
      : `<span class="y">y =</span><input data-f="${f}" autocomplete="off" spellcheck="false" aria-label="${UM_NAMES[f]}"><button class="btn small" data-ex="${f}">Musterbeispiel</button>`;
  });
  document.querySelectorAll(".umc input").forEach(el => el.addEventListener("keydown", e => { if (e.key === "Enter") umCheck(); }));
  document.querySelectorAll(".umc [data-ex]").forEach(b => b.addEventListener("click", () => umOpenEx(um.given, +b.dataset.ex)));
  [$("umCheck"), $("umSolve")].forEach(b => b.disabled = false);
  const first = document.querySelector(".umc input"); if (first && current === "um") first.focus({ preventScroll: true });
}
function umOk(f, str) {
  if (f === 0) { const g = parseSp(str); return g && { ok: near(g.a, um.a) && near(g.d, um.d) && near(g.e, um.e) }; }
  if (f === 1) { const g = parseNf(str); return g && { ok: near(g.a, um.a) && ((near(g.xs[0], um.x1) && near(g.xs[1], um.x2)) || (near(g.xs[0], um.x2) && near(g.xs[1], um.x1))) }; }
  const g = parsePoly(str); return g && { ok: near(g.A, um.a) && near(g.B, um.B) && near(g.C, um.C) };
}
function umCheck() {
  if (umBusy || umDone) return;
  const ins = [...document.querySelectorAll(".umc input")], fb = $("umFb");
  if (ins.some(el => !el.value.trim())) { fb.className = "feedback no"; fb.textContent = "Bitte beide ausfüllen."; return; }
  let all = true, form = null;
  ins.forEach(el => {
    const f = +el.dataset.f, r = umOk(f, el.value);
    if (!r && form === null) form = f;
    const ok = !!(r && r.ok); all = all && ok; mark(el, ok);
  });
  if (all) { umDone = true; ins.forEach(el => el.readOnly = true); fb.className = "feedback ok"; fb.textContent = "Richtig!"; drawUm(); return; }
  fb.className = "feedback no";
  fb.textContent = form !== null ? UM_NAMES[form] + ": Form prüfen." : "Noch nicht.";
}
function umSolve() {
  if (umBusy) return;
  document.querySelectorAll(".umc input").forEach(el => {
    if (el.classList.contains("ok")) return;
    el.value = umPlain(+el.dataset.f); el.classList.remove("bad"); el.classList.add("sol"); el.readOnly = true;
  });
  umDone = true; $("umFb").textContent = ""; drawUm();
}
function drawUm() {
  const B = bU; B.grid = umDone; B.lab = umDone ? 2 : Infinity; B.begin(); // ohne Zahlen, bis gelöst
  if (!um) return;
  B.curve(x => um.a * (x - um.x1) * (x - um.x2), tok("--curve"), 3.5);
  if (!umDone) return;
  const ink = tok("--ink"), cz = tok("--z"), below = um.a > 0;
  [um.x1, um.x2].forEach(x => B.dot(x, 0, cz, 8));
  B.dot(um.d, um.e, tok("--curve"), 7);
  B.tag([["S(", ink], [num(um.d), tok("--d")], ["|", ink], [num(um.e), tok("--e")], [")", ink]], B.X(um.d) + 12, B.Y(um.e) + (below ? 6 : -6), { base: below ? "top" : "bottom" });
}
$("umNew").addEventListener("click", umNew);
$("umCheck").addEventListener("click", umCheck);
$("umSolve").addEventListener("click", umSolve);
window.__um = { get task() { return um; }, parseSp, parsePoly, parseNf }; // für Tests

// ---------- 6 Musterbeispiele, eins pro Übergang ----------
const UM_EX = {
  "0-1": { sub: "Bestimme die Nullstellenform von y = " + A("2") + " · (x − " + D("1") + ")² − " + E("8") + ".", rows: [
    { sec: "1. An den Nullstellen ist y = 0. Wir lösen nach x auf." },
    ["0", "= " + A("2") + " · (x − " + D("1") + ")² − " + E("8"), "", "| + 8"],
    [E("8"), "= " + A("2") + " · (x − " + D("1") + ")²", "", "| : 2"],
    [E("4"), "= (x − " + D("1") + ")²", "Es gibt zwei Lösungen, denn 2² = (−2)² = 4."],
    ["±" + E("2"), "= x − " + D("1"), "", "| + 1"],
    [D("1") + " ± " + E("2"), "= x"],
    { sec: "2. Wir rechnen einmal mit Minus und einmal mit Plus." },
    ["x₁", "= " + D("1") + " − " + E("2") + " = " + Z("−1")],
    ["x₂", "= " + D("1") + " + " + E("2") + " = " + Z("3")],
    { sec: "3. Wir behalten a = 2 bei und setzen beide Nullstellen ein." },
    ["y", "= " + A("2") + " · (x − (" + Z("−1") + ")) · (x − " + Z("3") + ")", "− (−1) = + 1"],
    ["", "= " + res(A("2") + " · (x + " + Z("1") + ") · (x − " + Z("3") + ")")],
  ] },
  "0-2": { sub: "Bestimme die allgemeine Form von y = " + A("3") + " · (x − " + D("2") + ")² − " + E("5") + ".", rows: [
    ["y", "= " + A("3") + " · (x − " + D("2") + ")² − " + E("5"), "Mit der zweiten binomischen Formel lösen wir das Quadrat auf."],
    ["", "= " + A("3") + " · (x² − " + X("4x") + " + " + D("4") + ") − " + E("5"), "Wir multiplizieren jeden Term in der Klammer mit 3."],
    ["", "= " + A("3x²") + " − " + X("12x") + " + " + D("12") + " − " + E("5"), "Die Zahlen ohne x fassen wir zusammen."],
    ["", "= " + res(A("3x²") + " − " + X("12x") + " + " + E("7"))],
  ] },
  "1-0": { sub: "Bestimme die Scheitelpunktform von y = " + A("2") + " · (x + " + Z("1") + ") · (x − " + Z("5") + ").", rows: [
    { sec: "1. Für die Nullstellen setzen wir jede Klammer gleich null." },
    ["x₁", "= " + Z("−1")],
    ["x₂", "= " + Z("5")],
    { sec: "2. Die x-Koordinate d liegt genau zwischen den Nullstellen." },
    ["d", "= (" + Z("−1") + " + " + Z("5") + ") : 2 = " + D("2")],
    { sec: "3. Für die y-Koordinate e setzen wir d = 2 in die Funktionsgleichung ein." },
    ["e", "= " + A("2") + " · (" + D("2") + " + " + Z("1") + ") · (" + D("2") + " − " + Z("5") + ")"],
    ["", "= " + A("2") + " · 3 · (−3)"],
    ["", "= " + E("−18")],
    { sec: "4. Wir übernehmen a und setzen d und e in die Scheitelpunktform ein." },
    ["y", "= " + res(A("2") + " · (x − " + D("2") + ")² − " + E("18"))],
  ] },
  "1-2": { sub: "Bestimme die allgemeine Form von y = " + A("−1") + " · (x − " + Z("2") + ") · (x + " + Z("4") + ").", rows: [
    ["y", "= " + A("−1") + " · (x − " + Z("2") + ") · (x + " + Z("4") + ")", "Wir multiplizieren x und −2 jeweils mit x und 4."],
    ["", "= " + A("−1") + " · (x² + " + X("4x") + " − " + X("2x") + " − " + E("8") + ")", "Wir fassen die beiden x-Terme zusammen."],
    ["", "= " + A("−1") + " · (x² + " + X("2x") + " − " + E("8") + ")", "Der Faktor −1 kehrt alle Vorzeichen um."],
    ["", "= " + res(A("−x²") + " − " + X("2x") + " + " + E("8"))],
  ] },
  "2-0": { sub: "Bestimme die Scheitelpunktform von y = " + A("2") + "x² + " + X("8") + "x − " + E("10") + ".", rows: [
    { sec: "1. Aus der Normalform lesen wir p ab. Damit berechnen wir d = −p/2." },
    [A("2") + "x² + " + X("8") + "x − " + E("10"), "= 0", "", "| : 2"],
    ["x² + " + D("4") + "x − 5", "= 0"],
    ["d", "= −" + D("4") + "/2 = " + D("−2")],
    { sec: "2. Für die y-Koordinate e setzen wir d = −2 in die ursprüngliche Funktion ein." },
    ["e", "= " + A("2") + " · (" + D("−2") + ")² + " + X("8") + " · (" + D("−2") + ") − " + E("10")],
    ["", "= 8 − 16 − 10"],
    ["", "= " + E("−18")],
    { sec: "3. Wir übernehmen a und setzen d und e in die Scheitelpunktform ein." },
    ["y", "= " + A("2") + " · (x − (" + D("−2") + "))² − " + E("18"), "− (−2) = + 2"],
    ["", "= " + res(A("2") + " · (x + " + D("2") + ")² − " + E("18"))],
  ] },
  "2-1": { sub: "Bestimme die Nullstellenform von y = " + A("−")+ "x² + " + X("2") + "x + " + E("8") + ".", rows: [
    { sec: "1. Für die Nullstellen setzen wir y = 0 und normieren die Gleichung." },
    [A("−") + "x² + " + X("2") + "x + " + E("8"), "= 0", "", "| : (−1)"],
    ["x² " + D("− 2") + "x " + A("− 8"), "= 0"],
    { sec: "2. Wir setzen p und q mit Vorzeichen in die pq-Formel ein." },
    ["x","= "+pqFormula("p","q","ca")],
    ["","= "+pqFormula(-2,-8,"ca"),"Aus − (−8) wird + 8."],
    ["","= "+D("1")+" ± "+math(mRoot(mNum(1,"ce")+"<mo>+</mo>"+mNum(8,"ce")))],
    ["","= "+D("1")+" ± "+rootNumber(9)+" = "+D("1")+" ± "+E("3")],
    { sec: "3. Die beiden Vorzeichen liefern die zwei Nullstellen." },
    ["x₁", "= " + D("1") + " − " + E("3") + " = " + Z("−2")],
    ["x₂", "= " + D("1") + " + " + E("3") + " = " + Z("4")],
    { sec: "4. Wir behalten a bei und setzen die Nullstellen ein." },
    ["y", "= " + A("−1") + " · (x − (" + Z("−2") + ")) · (x − " + Z("4") + ")", "− (−2) = + 2"],
    ["", "= " + res(A("−") + "(x + " + Z("2") + ") · (x − " + Z("4") + ")")],
  ] },
};
// Für jede Richtung genau das Beispiel zur gestellten Aufgabe.
const conversionExamples = {
  "0-2":originalExamples[0], "1-2":originalExamples[1], "2-1":originalExamples[2],
  "0-1":{sub:"Bestimme die Nullstellen und die Nullstellenform von y = "+A("2")+"(x − "+D("3")+")² − "+E("8")+".",rows:[
    {sec:"1. An den Nullstellen ist y = 0. Wir lösen nach x auf."},
    ["0","= "+A("2")+"(x − "+D("3")+")² − "+E("8"),"","+ 8"],
    [E("8"),"= "+A("2")+"(x − "+D("3")+")²","",": 2"],
    [E("4"),"= (x − "+D("3")+")²","Es gibt zwei Lösungen, denn 2² = (−2)² = 4."],
    ["x − "+D("3"),"= ±"+rootNumber(4),"","+ 3"],
    ["x","= "+D("3")+" ± "+E("2")],
    ["x₁","= "+D("3")+" − "+E("2")+" = "+Z("1")],
    ["x₂","= "+D("3")+" + "+E("2")+" = "+Z("5")],
    {sec:"2. Wir behalten a = 2 bei und setzen beide Nullstellen ein."},
    ["y","= "+A("a")+"(x − "+Z("x₁")+")(x − "+Z("x₂")+")"],
    ["y","= "+res(A("2")+"(x − "+Z("1")+")(x − "+Z("5")+")")]
  ]},
  "1-0":{sub:"Schreibe y = "+A("−2")+"(x + "+Z("3")+")(x − "+Z("1")+") in die Scheitelpunktform um.",rows:[
    {sec:"1. Die x-Koordinate d des Scheitelpunkts liegt genau zwischen den Nullstellen."},
    ["x₁","= "+Z("−3"),"x + 3 = 0"],
    ["x₂","= "+Z("1"),"x − 1 = 0"],
    ["d","= "+math(mFrac(mNum(-3,"cz")+"<mo>+</mo>"+mNum(1,"cz"),2))+" = "+D("−1")],
    {sec:"2. Für die y-Koordinate e setzen wir d = −1 in die Funktionsgleichung ein."},
    ["e","= "+A("−2")+" · ("+D("−1")+" + "+Z("3")+") · ("+D("−1")+" − "+Z("1")+")"],
    ["","= "+A("−2")+" · 2 · (−2) = "+E("8")],
    ["S","("+D("−1")+" | "+E("8")+")"],
    {sec:"3. Wir übernehmen a und setzen d und e in die Scheitelpunktform ein."},
    ["y","= "+A("−2")+"(x − ("+D("−1")+"))² + "+E("8")],
    ["","= "+res(A("−2")+"(x + "+D("1")+")² + "+E("8"))]
  ]},
  "2-0":{sub:"Schreibe y = "+A("2")+"x² − "+X("8")+"x + 6 in die Scheitelpunktform um.",rows:[
    {sec:"1. Wir setzen y = 0 und normieren die Gleichung, um p abzulesen."},
    [A("2")+"x² − "+X("8")+"x + 6","= 0","",": 2"],
    ["x² "+D("− 4")+"x + 3","= 0"],
    ["p","= "+D("−4")],
    {sec:"2. Mit d = −p/2 berechnen wir die x-Koordinate des Scheitelpunkts."},
    ["d","= "+math("<mo>−</mo>"+mFrac(mNum("p","cd"),2)+"<mo>=</mo><mo>−</mo>"+mFrac(mParen(mNum(-4,"cd")),2))+" = "+D("2")],
    {sec:"3. Für die y-Koordinate e setzen wir d = 2 in die ursprüngliche Funktion ein."},
    ["e","= "+A("2")+" · "+D("2")+"² − "+X("8")+" · "+D("2")+" + 6"],
    ["","= 8 − 16 + 6 = "+E("−2")],
    ["S","("+D("2")+" | "+E("−2")+")"],
    {sec:"4. Wir übernehmen a und setzen d und e in die Scheitelpunktform ein."},
    ["y","= "+res(A("2")+"(x − "+D("2")+")² − "+E("2"))]
  ]}
};

const UM_SHORT = ["Scheitelpunktform", "Nullstellenform", "allgemeine Form"];
$("umPick").innerHTML = ["0-1", "0-2", "1-0", "1-2", "2-0", "2-1"].map(k =>
  `<button type="button" data-k="${k}" aria-pressed="false">${UM_SHORT[k[0]]} → ${UM_SHORT[k[2]]}</button>`).join("");
let umExKey = false;
function umShowEx(k) {
  const E = UM_EX[k];
  $("umPick").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === k));
  $("umExSub").innerHTML = E.sub; $("umExBody").innerHTML = exRender(E);
  document.querySelector(".umexbox").scrollTop = 0;
}
function umOpenEx(from, to, e) {
  umExKey = !!e && e.detail === 0;
  umShowEx(from + "-" + to); $("umWin").hidden = false; $("umExOk").focus({ preventScroll: true });
}
function umCloseEx() { $("umWin").hidden = true; if (document.activeElement) document.activeElement.blur(); }
$("umPick").addEventListener("click", e => { const b = e.target.closest("button"); if (b) umShowEx(b.dataset.k); });
[$("umExOk"), $("umExClose")].forEach(b => b.addEventListener("click", umCloseEx));
$("umWin").addEventListener("click", e => { if (e.target.id === "umWin") umCloseEx(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("umWin").hidden) umCloseEx(); });

/* ---------- Anbindung an das gemeinsame Gerüst ---------- */
// Vor Schema 2 hatten drei Richtungen eigene Zähler. Schema 2 speicherte
// nur eine Summe, die ohne Typnachweise nicht auf die sechs Paare verteilt wird.
function migrateProgress(old) {
  if (old.schema===3) return old;
  const separate=old.schema!==2;
  const merge=([a=0,b=0,c=0,d=0,e=0,f=0]=[])=>[d,a+b+c,e,f];
  const c=separate ? merge(old.c) : old.c.slice();
  const byType={};
  if (separate) ["0-2","1-2","2-1"].forEach((k,i)=>byType[k]=Math.min(2,old.c[i] || 0));
  const prior=c[1]-Object.values(byType).reduce((a,b)=>a+b,0);
  const unl=old.unl || c[1] ? 1 : 0;
  const lvl=separate ? (old.lvl===3 ? 0 : 1) : old.lvl;
  return {...old,schema:3,byType,prior,c,f:separate ? merge(old.f) : old.f,lvl:Math.min(lvl || 0,unl),unl,won:false};
}

const EXPLORE = {
  migrateProgress,
  draw: { pq: drawPq, forms: drawForms, sp: () => { fitVertex(); drawSp(); }, um: drawUm },
  canvases: ["cPq", "cForms", "cSp", "cUm"],
  init() { updPq(); updForms(); updSp(); umNew(); },
  quiz: { tab: "sp", on: () => spMode === "quiz", start: () => setSpMode("quiz") },
  fontsReady: fitVertex,
};
