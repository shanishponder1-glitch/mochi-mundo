// The photo game: pronouns, verbs and masculine / feminine / plural. Every kind of question is right, a round can be played, and forms come back on time.
import puppeteer from "puppeteer-core"; import http from "http"; import fs from "fs"; import path from "path"; import assert from "assert";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { const f = path.join("www", q.url === "/" ? "index.html" : q.url.split("?")[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": types[path.extname(f)] || "" }); r.end(fs.readFileSync(f)); }).listen(0);
const url = `http://localhost:${srv.address().port}/`; fs.mkdirSync("test/shots", { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 }); const errors = []; p.on("pageerror", e => errors.push(e.message));
await p.setRequestInterception(true); p.on("request", r => { const u = r.url(); u.startsWith(url) && !u.endsWith("native.js") || u.startsWith("data:") ? r.continue() : r.abort(); });
const sleep = ms => new Promise(r => setTimeout(r, ms)), shot = n => p.screenshot({ path: `test/shots/g-${n}.png` });
await p.goto(url); await sleep(700); await p.click("#done"); await sleep(1200); await p.evaluate(() => { __mm.closeSheet(); __mm.openWelcome(); });
assert(await p.$('[data-wn="fotos"]'), "the welcome sheet tells about the photos"); await p.evaluate(() => document.querySelector('[data-wn="fotos"]').click()); await sleep(1200);
assert.equal(await p.evaluate(() => __mm.room()), "juegos"); await shot("1-intro");
const bad = await p.evaluate(() => { const X = LANGS.es.gente, out = [], miss = [...X.contables].filter(w => !LANGS.es.vocab.some(v => v.es === "el " + w || v.es === "la " + w)), F = X.quien.f, girl = n => n === "yo" || F.includes(n);
  for (const [id] of X.formas) for (let i = 0; i < 250; i++) { const q = __mm.fotoQ(id), fail = t => out.push(id + " " + t + " " + JSON.stringify(q));
    if (q.opts.filter(o => o === q.w).length !== 1 || new Set(q.opts).size !== q.opts.length || q.opts.length < 2) fail("options");
    if (q.es.replace("___", q.w).toLowerCase() !== q.full.toLowerCase()) fail("sentence"); if (!/[א-ת]/.test(q.he) || /undefined/.test(JSON.stringify(q))) fail("hebrew");
    if (q.in_) { const P = q.full.split(" ")[0].toLowerCase(), all = q.in_.every(girl), n = q.in_.length; if (new Set(q.in_).size !== n || ["yo", "vos", "él", "ella"].includes(P) !== (n === 1)) fail("people");
      if (["nosotras", "ellas", "ella"].includes(P) && !all || ["nosotros", "ellos", "él"].includes(P) && all) fail("gender");
      if (id[0] === "a" && id !== "a:e" && (/as?\.$/.test(q.full) !== all || /s\.$/.test(q.full) !== n > 1)) fail("agreement"); } }
  return { out: out.slice(0, 5), miss, pl: ["mesa", "lápiz", "balcón", "flor", "café", "árbol", "tren"].map(X.plural).join() }; });
assert.deepEqual(bad, { out: [], miss: [], pl: "mesas,lápices,balcones,flores,cafés,árboles,trenes" });
// a round: the first answer wrong on purpose, that form comes again in the same round
await p.click("#fgo"); await sleep(500); await shot("2-pregunta");
const answer = ok => p.evaluate(ok => { const q = __mm.foto(); [...document.querySelectorAll("[data-fo]")].find(x => (x.textContent === q.w) === ok && !x.disabled).click(); }, ok);
await answer(false); await sleep(100); let n = 0; while (await p.$("[data-fo]") && n < 20) { await answer(true); n++; if (n === 1) { await sleep(400); await shot("3-respuesta"); } if (n === 6) { await sleep(300); await shot("4-otra"); } await p.$eval("#fnext", e => e.click()); await sleep(40); }
assert.equal(n, 9, "8 questions and one more for the mistake"); await sleep(300); await shot("5-fin");
const st = await p.evaluate(() => { const C = __mm.G().gente.es, due = __mm.genteDue(), at = Date.now() - 864e5; const keys = Object.keys(C); C["p:vos"] = { v: 2, sc: 6, ok: 3, dn: 2, ivl: 4, due: Date.now() + 3 * 864e5, last: at, reps: 3 }; __mm.genteGrade("p:vos", true); const same = C["p:vos"].sc; __mm.genteGrade("p:vos", false); return { keys, due, same, low: C["p:vos"].sc }; });
assert.deepEqual(st.keys.sort(), ["p:ella", "p:vos", "p:yo", "p:él"]); assert.deepEqual([st.same, st.low], [6, 4]); assert(st.due > 0);
await p.click("#falb"); await sleep(300); await shot("6-album"); await p.evaluate(() => document.querySelector(".tabla").scrollIntoView()); await sleep(100); await shot("7-tablas");
assert.equal(await p.evaluate(() => { const s = document.querySelector("#sh-body"); return s.scrollWidth <= s.clientWidth + 1; }), true, "tables fit the screen");
// things, verbs, adjectives, seen once each
for (const id of ["n:las", "c", "v:3", "a:3", "p:ustedes"]) { await p.evaluate(id => { const G = __mm.G(); G.gente = { es: {} }; for (const [f] of LANGS.es.gente.formas) G.gente.es[f] = { v: 2, sc: 4, ok: 2, dn: 1, ivl: f === id ? 1 : 7, due: Date.now() + (f === id ? -1 : 9 * 864e5), last: 1, reps: 1 }; __mm.openFotos(); document.querySelector("#fgo").click(); }, id); await sleep(150); for (let i = 0; i < 8 && await p.evaluate(() => __mm.foto().id) !== id; i++) { await answer(true); await p.$eval("#fnext", e => e.click()); await sleep(40); } await sleep(200); await shot("8-" + id.replace(":", "")); }
await p.evaluate(() => { __mm.closeSheet(); __mm.openJuegos(); }); await sleep(200); await shot("9-menu"); await p.evaluate(() => __mm.closeSheet()); await sleep(300); await shot("10-sala");
// the pronouns are words in the tea house too
assert.deepEqual(await p.evaluate(() => ["yo", "vos", "él", "ella", "nosotros", "nosotras", "ellos", "ellas", "usted"].filter(w => !__mm.itemById("w:" + w)?.he || __mm.wordOf(w)?.id !== "w:" + w)), []); assert.notEqual(await p.evaluate(() => __mm.wordOf("el").id), "w:él");
assert.deepEqual(errors, []); await b.close(); srv.close(); console.log("ok");
