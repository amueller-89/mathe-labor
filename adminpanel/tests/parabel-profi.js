// Vom Projektstamm aus nach python3 build.py starten.
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const {pathToFileURL} = require("node:url");

(async () => {
  const browser = await chromium.launch({args: ["--mute-audio"]});
  try {
    const p = await browser.newPage({viewport: {width: 1366, height: 900}, colorScheme: "dark"});
    const errors = [];
    p.on("pageerror", e => errors.push(e.message));
    p.setDefaultTimeout(6000);
    await p.goto(pathToFileURL("labore/Parabel-Labor.html").href + "#profi/alle");
    await p.waitForSelector("#proQuiz");
    const keys = [1,2,0,3,1,2,0,3,1,2,1,3,0,1,1,0,0,0,3,2,1,1,0,1,0,0,0,0,0,1,2];
    assert.equal(await p.locator("#proJump button").count(), keys.length);
    const option = k => p.locator('#proOpts button[data-k="' + k + '"]');
    const order = () => p.evaluate(() => __lab.pro().order);
    const questions = new Set();
    for (const [i,k] of keys.entries()) {
      const q = await p.textContent("#proQ");
      questions.add(q);
      assert.equal(await p.locator("#proOpts button").count(), 4, q);
      assert.ok(await p.isHidden("#proEx"), q);
      if (i < 12) {
        assert.ok(await p.isHidden("#cPro"), q);
        const choices = await p.locator("#proOpts button span:last-child").allTextContents();
        assert.equal(new Set(choices).size, 4, q);
      }
      if (!i) {
        const before = await order();
        await option(0).click();
        assert.ok(await p.isVisible("#proLock"));
        assert.ok(await p.isHidden("#proNext"));
        await p.waitForSelector("#proLock", {state:"hidden"});
        assert.notDeepEqual(await order(), before);
        assert.equal(await p.textContent("#proQ"), q);
      }
      await option(k).click();
      assert.ok(await p.isVisible("#proEx"), q);
      assert.ok((await p.textContent("#proEx")).trim(), q);
      if (i < 12) assert.equal(await p.isVisible("#cPro"), [2,4,7,8,10].includes(i+1), q);
      await p.click("#proNext");
    }
    assert.equal(questions.size, keys.length);
    await p.click("#nextClose");
    assert.match(await p.textContent("#proDoneS"), /^30 von 31 /);
    assert.equal(await p.locator("#proList .revitem").count(), keys.length);
    await p.click("#proList .revitem.had");
    assert.equal(await p.textContent("#proQ"), [...questions][0]);
    assert.ok(await p.isVisible("#proEx"));
    await p.click("#proNext");
    await p.click("#proAgain");
    assert.equal(await p.textContent("#proQ"), [...questions][0]);
    assert.ok(await p.isHidden("#proEx"));
    assert.deepEqual(errors, []);
    console.log("31 Profi-Fragen, Fehlversuch, Skizzen, Auswertung und Neustart geprüft.");
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
