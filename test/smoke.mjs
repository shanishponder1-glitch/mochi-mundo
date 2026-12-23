// Runs the game in Chrome with a fake phone behind Capacitor and checks the phone-only features.
import puppeteer from "puppeteer-core"; import http from "http"; import fs from "fs"; import path from "path"; import assert from "assert";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { const f = path.join("www", q.url === "/" ? "index.html" : q.url.split("?")[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": types[path.extname(f)] || "" }); r.end(fs.readFileSync(f)); }).listen(0);
const url = `http://localhost:${srv.address().port}/`; fs.mkdirSync("test/shots", { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
const errors = []; p.on("pageerror", e => errors.push(e.message)); p.on("dialog", d => d.dismiss());
await p.setRequestInterception(true);
let aiStatus = 200, aiPlan = null; const aiCalls = [];
p.on("request", r => { const u = r.url(); if (u.startsWith(url) || u.startsWith("data:") || u.startsWith("blob:")) return r.continue();
  const J = o => r.respond({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, contentType: "application/json", body: JSON.stringify(o) });
  if (r.method() === "OPTIONS") return J({});
  if (u.endsWith("packs/index.json")) return J({ packs: [{ id: "test-1", version: 1 }] });
  if (u.endsWith("packs/test-1.json")) return J({ kind: "mochi-pack", id: "test-1", version: 1, lang: "es", level: 6, words: [["la palabrita <b>nueva", "מילה חדשה", "בדיקה"], ["hola", "כפול", "בדיקה"]] });
  if (u.includes("releases/latest")) return J({ tag_name: "v1.0.99", assets: [{ name: "a.apk", browser_download_url: "https://github.com/x/a.apk" }] });
  if (u.includes("generativelanguage")) { aiCalls.push(u); if (aiPlan) return aiPlan(u, JSON.parse(r.postData()).contents[0].parts[0].text, o => J({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] }), (status, o) => r.respond({ status, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(o) })); return aiStatus === 200 ? J({ candidates: [{ content: { parts: [{ text: '{"reply":"¡Hola! ¿Cómo andás?","he":"היי","fix":"","better":"","words":[]}' }] } }] }) : r.respond({ status: aiStatus, headers: { "access-control-allow-origin": "*" }, body: "{}" }); }
  r.abort(); });
await p.evaluateOnNewDocument(() => {
  const log = window.__calls = [], ls = {}; let id = 0;
  const emit = (pl, ev, d) => (ls[pl + ev] || []).forEach(f => f(d));
  window.__mic = "ok"; window.__pending = [];
  const impl = {
    Mic: { start: async () => { if (__mic === "deny") throw { message: "not-allowed", code: "not-allowed" }; const s = ++id; setTimeout(() => { emit("Mic", "mic", { session: s, type: "partial", value: "hoy" }); if (__mic === "ok") emit("Mic", "mic", { session: s, type: "final", value: "hoy trabajé" }); else emit("Mic", "mic", { session: s, type: "error", value: "no-speech" }); emit("Mic", "mic", { session: s, type: "end", value: "" }); }, 50); return { session: s }; }, stop: async () => {} },
    TextToSpeech: { getSupportedVoices: async () => ({ voices: [{ name: "en", lang: "en-US", voiceURI: "en", localService: true }, { name: "es-us-1", lang: "es-US", voiceURI: "es-us-1", localService: true }, { name: "es-es-1", lang: "es-ES", voiceURI: "es-es-1", localService: true }] }), speak: async () => {}, stop: async () => {} },
    LocalNotifications: { requestPermissions: async () => ({ display: "granted" }), checkPermissions: async () => ({ display: "granted" }), getPending: async () => ({ notifications: __pending }), cancel: async () => { __pending = []; }, schedule: async o => { __pending = o.notifications; return o; }, createChannel: async () => {}, removeAllDeliveredNotifications: async () => {} },
    Filesystem: { writeFile: async o => ({ uri: "file:///x/" + o.path }) }, Share: { share: async () => ({}) }, App: { getInfo: async () => ({ version: "1.0.1", build: "1" }), minimizeApp: async () => {} }
  };
  const Plugins = {}; window.Capacitor = { Plugins, PluginHeaders: Object.keys(impl).map(name => ({ name, methods: [...Object.keys(impl[name]).map(n => ({ name: n, rtype: "promise" })), { name: "addListener", rtype: "callback" }, { name: "removeListener" }] })),
    getPlatform: () => "android", isNativePlatform: () => true, isPluginAvailable: () => true,
    nativePromise: (pl, m, o) => { log.push([pl, m, o]); return impl[pl][m](o); },
    nativeCallback: (pl, m, o, cb) => { if (m === "addListener") (ls[pl + o.eventName] = ls[pl + o.eventName] || []).push(cb); return Promise.resolve("cb" + ++id); } };
  window.androidBridge = { postMessage() {} }; window.__emit = emit;
});
const sleep = ms => new Promise(r => setTimeout(r, ms)), calls = (pl, m) => p.evaluate((a, c) => __calls.filter(x => x[0] === a && x[1] === c), pl, m);
const shot = n => p.screenshot({ path: `test/shots/${n}.png` });
await p.goto(url); await sleep(800); await shot("1-creator");
await p.click("#done"); await sleep(1500); await shot("2-home");
await p.evaluate(() => __mm.closeSheet());
assert(await p.evaluate(() => !!__mm.G().pets.es), "pet created");
await p.evaluate(() => { __mm.openSettings(); document.querySelector("#s-test").click(); }); await sleep(200);
let sp = await calls("TextToSpeech", "speak"); assert(sp.length, "spoke"); assert.equal(sp.at(-1)[2].voice, 1, "latin american voice, original index");
await p.evaluate(() => __mm.closeSheet());
// microphone in a guided chat
await p.evaluate(() => __mm.openChat()); await sleep(200); await shot("3-guided");
await p.click("#gmic"); await sleep(250); assert.equal(await p.$eval("#gin", e => e.value), "hoy trabajé"); assert(!(await p.$eval("#gmic", e => e.dataset.on)), "mic released");
await p.click("#gsend"); await sleep(300); assert(await p.$("#gnext")); await shot("4-guided-answer");
await p.click("#gnext"); await sleep(100); await p.evaluate(() => { __mic = "silent"; }); await p.click("#gmic"); await sleep(250); assert(!(await p.$eval("#gmic", e => e.dataset.on)), "mic released after silence");
// settings, AI key
await p.evaluate(() => { __mm.closeSheet(); __mm.openSettings(); }); await sleep(200); await p.$eval("#s-native", e => e.scrollIntoView()); await shot("5-settings");
aiStatus = 401; await p.type("#n-key", "AQ.bad"); await p.click("#n-keysave"); await sleep(400);
assert.match(await p.$eval("#n-keymsg", e => e.textContent), /Google דחתה.*401/); assert(!(await p.evaluate(() => localStorage["mm-ai-key"])), "bad key not saved");
aiStatus = 200; await p.$eval("#n-key", e => { e.value = "\u200f KEY\u200e "; }); await p.click("#n-keysave"); await sleep(400); assert.equal(await p.evaluate(() => localStorage["mm-ai-key"]), "KEY");
await p.evaluate(() => { __mm.closeSheet(); __mm.openChat(); }); await sleep(150);
{ // the chat opens at once without asking Google; a full quota moves to the next model; an answer posing as a correction is asked for again
  const said = "Jo soy vegeterian. Me puedo tomar veg?", reply = "¡Dale, obvio! ¿Querés que compre vegetales o preferís traer algo vos?", right = "Yo soy vegetariana. ¿Puedo comer algo vegetariano?", used = [];
  const log = () => p.$eval("#log", e => e.textContent), send = async t => { await p.type("#cin", t); await p.click("#csend"); await sleep(500); };
  const n = aiCalls.length; assert.equal(await p.$$eval(".msg.them", e => e.length), 1); assert.equal(aiCalls.length, n, "opening line needs no network");
  aiPlan = (u, prompt, ok, bad) => { const m = u.match(/models\/([^:]+)/)[1]; used.push(m); if (m === "gemini-flash-latest") return bad(429, { error: { status: "RESOURCE_EXHAUSTED", message: "quota", details: [{ retryDelay: "40s" }] } }); if (prompt.startsWith("Sos profesora")) return ok({ better: right, fix: "כותבים Yo ולא Jo" }); return ok({ better: "Dale, no pasa nada. ¿Querés que compre vegetales o preferís traer algo vos?", fix: "אפשר להגיד", reply, he: "סבבה", words: [{ es: "¿Querés?", he: "רוצה?" }] }); };
  await send(said); let t = await log(); assert(t.includes(reply) && t.includes(right) && !t.includes("no pasa nada"), t); assert.deepEqual(used, ["gemini-flash-latest", "gemini-3.6-flash", "gemini-3.6-flash"]); await shot("6-ai-chat");
  aiPlan = (u, prompt, ok, bad) => bad(503, {}); await send("Hola Kenji"); t = await log(); assert(t.includes("Hola Kenji") && t.includes("לנסות שוב"), "message kept, retry offered"); assert(await p.evaluate(() => document.querySelector("#cretry").getBoundingClientRect().bottom <= document.querySelector(".composer").getBoundingClientRect().top), "retry visible"); await shot("6b-ai-retry");
  aiPlan = (u, prompt, ok) => ok({ better: "", fix: "", reply: "Todo bien, ¿y vos?", he: "הכול טוב", words: [] }); await p.click("#cretry"); await sleep(500); t = await log(); assert(t.includes("Todo bien") && t.split("Hola Kenji").length === 2 && !t.includes("לנסות שוב"));
  let late; aiPlan = (u, prompt, ok) => { late = () => ok({ reply: "Llegué tarde", he: "" }); }; await send("Otra cosa"); await p.click('[data-sc="p-maki"]'); await sleep(100); late(); await sleep(300); t = await log(); assert(!t.includes("Llegué tarde") && !t.includes("…"), "late answer does not leak into another chat"); aiPlan = null;
}
// key must never leave in a backup
const text = await p.evaluate(() => { __mm.G().coins = 777; __mm.G().garden = { plots: [{ c: "tomate", t0: Date.now(), lw: Date.now() }, {}, {}, {}, {}] }; __mm.G().house.rooms.push("jardin"); return __mm.exportText(); }); assert(!text.includes("KEY")); assert.equal(JSON.parse(text).app, "mochi-mundo");
// reminders
const plan = await p.evaluate(() => MM.plan()); console.log(plan.map(n => new Date(n.at).toString().slice(0, 21) + " " + n.es + " | " + n.he).join("\n"));
assert(plan.length > 3); for (const n of plan) { const h = new Date(n.at).getHours(); assert(h >= 9 && h < 22); }
await p.evaluate(() => MM.hidden()); await sleep(300); const pend = await p.evaluate(() => __pending); assert.equal(pend.length, plan.length); assert(pend.every(n => n.isExactNotification === false));
assert((await calls("Filesystem", "writeFile")).length, "auto backup");
// back button
await p.evaluate(() => { __mm.closeSheet(); __mm.enterRoom("map"); }); await sleep(300); await p.evaluate(() => __emit("App", "backButton", {})); await sleep(300); assert.equal(await p.evaluate(() => __mm.room()), "home");
// reminders name what really waits in the game, stay within the limits, follow the switches and open the right place
const rem = await p.evaluate(() => { const by = {}, days = {}; const P = MM.plan(); for (const n of P) { by[n.kind] = (by[n.kind] || 0) + 1; (days[new Date(n.at).toDateString()] ||= []).push(n.at); }
  const G = __mm.G(), ahead = __mm.news().ahead[0][0], cfgKey = Object.keys(localStorage).find(k => (localStorage[k] || "").includes('"asked"')), c = JSON.parse(localStorage[cfgKey]); localStorage[cfgKey] = JSON.stringify({ ...c, max: 3, r_msg: false }); const less = MM.plan(); localStorage[cfgKey] = JSON.stringify(c);
  const D = Math.max(...Object.values(less.reduce((o, n) => { const k = new Date(n.at).toDateString(); o[k] = (o[k] || 0) + 1; return o; }, {})));
  return { kinds: ["msg", "event", "study"].every(k => by[k]), max: Math.max(...Object.values(days).map(d => d.length)), gap: Math.min(...Object.values(days).flatMap(d => d.slice(1).map((t, i) => (t - d[i]) / 6e4))), real: P.some(n => n.es.startsWith(ahead.who)), off: less.some(n => n.kind === "msg"), D }; });
assert(rem.kinds && rem.max <= 6 && rem.max > 3 && rem.gap >= 75 && rem.real && !rem.off && rem.D <= 3, JSON.stringify(rem));
await p.evaluate(() => __emit("LocalNotifications", "localNotificationActionPerformed", { notification: { extra: { go: "phone" } } })); await sleep(1000); assert(await p.$("[data-pt]"), "a reminder opens the phone"); await p.evaluate(() => __mm.closeSheet());
await p.evaluate(() => { __mm.openSettings(); document.querySelector("#n-kinds").scrollIntoView(); }); await sleep(200); await shot("16-reminders"); await p.evaluate(() => __mm.closeSheet());
// words: the score follows the answers, the breaks grow, nothing that was counted is lost
const word = await p.evaluate(() => { const D = 864e5, t0 = new Date(); t0.setHours(12, 0, 0, 0); const run = g => { let c = {}, now = +t0, n = 0, gaps = []; while (!c.m && n < 40) { c = __mm.sched(c, g, now); n++; gaps.push(c.ivl); now = Math.max(now + 6e4, c.ivl ? c.due + 5 * 36e5 : c.due); } return { n, days: Math.round((c.last - t0) / D), gaps, c }; };
  const good = run(3), easy = run(4), hard = run(2), next = [good.c]; for (let i = 0; i < 3; i++) next.push(__mm.sched(next.at(-1), 3, next.at(-1).due + 36e5)); const lost = __mm.sched(next[1], 1, next[1].due), low = __mm.sched({ ...__mm.sched({}, 1, +t0) }, 1, +t0);
  const two = __mm.sched({ v: 2, sc: 5, ok: 3, dn: 2, ivl: 4, last: +t0 }, 1, +t0);
  return { good: [good.n, good.days, good.gaps.join()], easy: [easy.n, easy.days], hard: hard.days, later: next.map(c => c.ivl), lost: [lost.m, lost.sc, lost.ivl], low: low.sc, two: [two.sc, two.ivl], old: [__mm.mastered({ ivl: 8, reps: 4 }), __mm.mastered({ ivl: 3, reps: 3 }), !!__mm.sched({ ivl: 3, reps: 3, last: +t0 - 3 * D }, 3, +t0).m] }; });
assert.deepEqual(word, { good: [4, 3, "0,1,2,7"], easy: [3, 3], hard: 6, later: [7, 21, 60, 60], lost: [0, 5, 0], low: 0, two: [3, 1], old: [true, false, true] });
// every word gives a fair quiz question: four different answers, one of them right, and the gap is really in the sentence
const qz = await p.evaluate(() => { const bad = []; let own = 0; const V = LANGS.es.vocab.concat(LANGS.es.deck); V.forEach((it, i) => { for (const k of [i, i + 1]) { const q = __mm.examQ(it, k), T = q.opts.map(o => o.t); if (T.length !== 4 || new Set(T).size !== 4 || q.opts.filter(o => o.ok).length !== 1 || !q.s.es.includes(q.s.w) || !/[א-ת]/.test(q.s.he)) bad.push(it.es + " " + q.kind + " " + T); } if (it.w && __mm.quizSentence(it)) own++; }); return { bad: bad.slice(0, 10), own: own / LANGS.es.vocab.length, frases: LANGS.es.frases.every(f => f.length === 3 && f[1].split("*").length === 3) }; });
assert.deepEqual(qz.bad, []); assert(qz.own > .9 && qz.frases, "sentences: " + qz.own);
// levels: enough mastered words open a quiz, failing costs nothing, passing gives the level, and it never drops
const lv = await p.evaluate(() => { const S = __mm.S(), v = LANGS.es.vocab, D = 864e5, now = Date.now(); const put = (n, ivl) => v.slice(0, n).forEach(x => { S.cards[x.id + "|r"] = { ivl, due: now + ivl * D, reps: 3, last: now }; });
  put(30, 3); __mm.levelCheck(); const a = __mm.examReady(); put(10, 8); __mm.levelCheck(); return [a, __mm.examReady(), __mm.playerLv(), __mm.partyOpen()]; });
assert.deepEqual(lv, [false, true, 1, false]);
const exam = async () => { for (let i = 0; i < 12 && await p.$("[data-x]"); i++) { await p.evaluate(() => { const B = [...document.querySelectorAll("[data-x]")], q = __mm.exam(); B[q.opts.findIndex(o => !o.ok)].click(); }); if (i === 0) { await sleep(400); await shot("13-exam"); assert(await p.$eval("#qnext", e => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; }), "next button in view"); } await p.$eval("#qnext", e => e.click()); await sleep(30); } };
await p.evaluate(() => { __mm.openExam(); }); await shot("13-exam-intro"); await p.click("#exs"); await exam(); assert(await p.$("#exr"), "a failed quiz offers a short review");
{ assert.equal(await p.evaluate(() => __mm.playerLv()), 1); await shot("14-exam-again"); await p.click("#exr"); await sleep(50); await shot("15-exam-review"); for (let i = 0; i < 9 && await p.$("#exn"); i++) { await p.$eval("#exn", e => e.click()); await sleep(30); } assert(await p.$("[data-x]"), "after the short review the quiz starts again"); }
// answer it right, from the word list
await p.evaluate(() => { __mm.closeSheet(); __mm.openExam(); document.querySelector("#exs").click(); });
for (let i = 0; i < 9 && await p.$("[data-x]"); i++) { await p.evaluate(() => { const B = [...document.querySelectorAll("[data-x]")], q = __mm.exam(); B[q.opts.findIndex(o => o.ok)].click(); }); await p.$eval("#qnext", e => e.click()); await sleep(30); }
assert.deepEqual(await p.evaluate(() => [__mm.playerLv(), __mm.partyOpen()]), [2, true]); await sleep(300); await p.click("#lvopen"); await sleep(700); await shot("9-level-gift"); await p.click("#lvgo"); await sleep(400); assert.equal(await p.evaluate(() => __mm.room()), "plaza"); assert(await p.evaluate(() => __mm.actors().length >= 2), "islanders"); await shot("10-plaza");
assert.equal(await p.evaluate(() => { for (const k in __mm.S().cards) __mm.S().cards[k] = { ivl: 1, reps: 2, due: Date.now() }; __mm.levelCheck(); return __mm.playerLv(); }), 2);
// packs + update check
await p.evaluate(() => { __mm.closeSheet(); return MM.checkOnline(true); }); await p.reload(); await sleep(800);
assert(await p.evaluate(() => LANGS.es.vocab.some(v => v.es === "la palabrita bnueva"))); assert.equal(await p.evaluate(() => LANGS.es.vocab.filter(v => v.es === "hola").length), 1);
// restore on a clean phone, with the family name
await p.evaluate(() => localStorage.clear()); await p.reload(); await sleep(600);
const bk = JSON.parse(text); bk.partner = { es: "Beto", he: "בטו" };
await p.evaluate(() => __mm.openSettings()); await sleep(200); await p.click("#n-load");
await p.evaluate(() => { document.querySelector("#n-text").value = "zzz"; document.querySelector("#n-read").click(); }); assert.match(await p.$eval("#n-conf", e => e.textContent), /לא נקרא/);
await p.evaluate(t => { document.querySelector("#n-text").value = t; document.querySelector("#n-read").click(); }, JSON.stringify(bk)); await p.$eval("#n-conf", e => e.scrollIntoView()); await shot("7-restore");
await Promise.all([p.waitForNavigation(), p.click("#n-go")]); await sleep(800);
assert.equal(await p.evaluate(() => __mm.G().coins), 777); assert(await p.evaluate(() => JSON.stringify(STORIES).includes("Beto") && !JSON.stringify(STORIES).includes("Nico"))); await shot("8-restored");
// tea house: the translation comes with the answer, and a saved word without one can get it
await p.evaluate(() => { const S = __mm.S(); S.cards = {}; S.custom = { u1: { id: "u1", es: "la palabrota", he: "", t: "שלי", at: 1 } }; __mm.meet?.("u1"); S.cards["u1|r"] = { ivl: 1, due: 1, reps: 1, last: 1 }; __mm.closeSheet(); __mm.openReview(); document.querySelector("#go").click(); }); await sleep(200);
assert.match(await p.$eval("#show", e => e.textContent), /להציג תרגום/); await p.click("#show"); await p.type("#nohe", "מילה גסה"); await p.click("#nohes"); assert.equal(await p.$eval(".fc .he", e => e.textContent), "מילה גסה"); await p.click('[data-g="3"]'); await sleep(200);
await p.click("#show"); assert.match(await p.$eval(".fc .he", e => e.textContent), /[א-ת]/); await shot("11-card");
// market, cooking with bought ingredients, and the objects that teach
const mk = await p.evaluate(() => { __mm.closeSheet(); const g = __mm.G(); g.coins = 500; g.house = { ...(g.house || {}), rooms: ["sala", "cocina"] }; __mm.openCook(); const q = s => document.querySelector("#sh-body " + s);
  q('[data-r="licuado"]').click(); const missing = !!q("#cbuy"); q("#cbuy").click(); const coins = g.coins, ready = !!q("#cgo"), sugar = g.fridge.azucar; q('#cl0').click(); q('[data-ct="horno"]').click(); const locked = !q('[data-r="pizza"]') && !q('[data-buyr="pizza"]'); g.furn.push({ u: "h1", id: "horno", room: null, x: 50, y: 70 }); q('[data-ct="horno"]').click(); const open = !!q('[data-buyr="pizza"]');
  const L = LANGS.es, food = [...__mm.FURN, ...L.cook.recipes.map(r => r.dish), ...L.cook.pantry, ...L.market.meals, ...Object.values(L.market.food).flatMap(x => x.ids), ...Object.values(L.market.ing).flatMap(x => x.ids)];
  return { missing, coins, ready, sugar, locked, open, noArt: food.filter(x => !ART.ITEMS[x] || !NAMES[x]), noName: Object.values(__mm.WEAR).flat().filter(x => !NAMES[x]), noPrice: food.filter(x => !(__mm.PRICES[x] >= 0) && !L.cook.recipes.some(r => r.dish === x) && !["agua", "arroz", "leche", "pan", "manzana", "banana"].includes(x)), hours: [L.hora(1, 0), L.hora(12, 45), L.hora(4, 30), L.num(1521)] }; });
assert.deepEqual(mk, { missing: true, coins: 497, ready: true, sugar: 6, locked: true, open: true, noArt: [], noName: [], noPrice: [], hours: ["Es la una en punto", "Es la una menos cuarto", "Son las cuatro y media", "mil quinientos veintiuno"] });
for (const o of ["openVinyl", "openPiano", "openBombo", "openClock", "openCalendar", "openGlobe", "openPicture", "openPeces", "openMirror"]) { await p.evaluate(o => { __mm.closeSheet(); __mm[o](); }, o); await sleep(60); assert(await p.$eval("#sh-body", e => e.children.length > 1), o); }
// real songs: every file is there, the notes fill whole bars, and a song can be played to its end
const mus = await p.evaluate(() => LANG_ES.canciones.map(s => ({ id: s.id, kind: s.kind, n: s.lines.length, ok: s.lines.every(l => l.es && l.he && l.t[1] > l.t[0]) && s.q.every(q => q[1].length === 3), bars: s.kind === "coro" ? s.beats % s.bar : 0 })));
for (const s of mus) { assert(s.ok && s.n > 1 && s.bars === 0, s.id); for (const f of s.kind === "coro" ? [s.id + "-g", s.id + "-b"] : [s.id]) assert(fs.statSync(`www/audio/${f}.mp3`).size > 2e4, f); }
for (const inst of ["guitarra", "bandoneon"]) { await p.evaluate(i => { __mm.closeSheet(); __mm.openGuitar(i, LANG_ES.canciones.find(s => s.id === "dale")); }, inst); let end = false;
  for (let i = 0; i < 120 && !end; i++) { end = await p.evaluate(() => { if (document.querySelector("#gplay")) return true; const all = LANG_ES.canciones.find(s => s.id === "dale").lines.flatMap(l => l.p), now = document.querySelector(".gline .now b"), o = [...document.querySelectorAll("[data-o]")].find(b => all.includes(b.textContent.trim())), c = now && document.querySelector(`[data-c="${now.textContent}"]`), b = o || c; if (b && !b.disabled) b.click(); return false; }); if (!end) await sleep(150); } assert(end, "song played to its end: " + inst); }
await shot("12-song");
// varied listening and talking: enough of everything, today's picks do not repeat, and the topic can be changed
const vary = await p.evaluate(() => { __mm.closeSheet(); const L = LANGS.es, ids = a => new Set(a.map(x => x.id)).size === a.length, G = __mm.G(), day = k => { __mm.closeSheet(); __mm.openListen(k); return [...document.querySelectorAll("[data-li]")].map(b => b.dataset.li); }; const a = day("tv"), again = day("tv"); G.listenDay.tv.day = "old"; const b = day("tv"); __mm.closeSheet();
  return { ids: ids(L.tv) && ids(L.radio) && ids(L.ronda) && ids(L.temas) && ids(L.canciones), n: [L.tv.length >= 10, L.radio.length >= 20, L.ronda.length >= 14, L.temas.length >= 25], same: a.join() === again.join(), fresh: a.length === 3 && b.every(x => !a.includes(x)) }; });
assert.deepEqual(vary, { ids: true, n: [true, true, true, true], same: true, fresh: true });
assert.deepEqual(errors, []); console.log("all checks passed"); await b.close(); srv.close();
