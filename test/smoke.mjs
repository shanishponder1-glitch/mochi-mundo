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
// study holds words and short expressions: no sentence in the deck, old sentence cards are set aside with nothing deleted, progress of a replaced phrase stays
const pal = await p.evaluate(async () => { const S = __mm.S(), G = __mm.G(), L = LANGS.es, D = 864e5, now = Date.now(); __mm.closeSheet(); S.days = {}; G.exp = {}; G.met = {};
  S.custom = { a1: { id: "a1", es: "Son las ocho y Ana está apurada.", he: "השעה שמונה ואנה ממהרת.", t: "סיפור", at: 1 }, a2: { id: "a2", es: "Hace calor hoy, ¿no?", he: "חם היום, לא?", t: "משיחה", at: 2 }, a3: { id: "a3", es: "¡Qué rico!", he: "איזה טעים!", t: "סיפור", at: 3 }, a4: { id: "a4", es: "costar un huevo", he: "לעלות הון", t: "שלי", at: 4 } };
  S.cards = {}; for (const k of ["a1", "a2", "a3", "suegra"]) S.cards[k + "|r"] = { v: 2, sc: 4, ok: 2, dn: 1, ivl: 2, reps: 2, last: now - 3 * D, due: now - D }; G.focus = { day: G.focus.day, lang: "es", nw: ["a1"], rv: ["viste"], hits: {}, theme: "" }; __mm.moveCards();
  const q = __mm.buildQueue().map(k => __mm.itemById(k.split("|")[0]).es), names = /^(?:[A-ZÁÉÍÓÚ]|[¿¡])/, long = __mm.items().filter(x => __mm.isSentence(x.es)).map(x => x.es), tok = new Set(); for (const e of [...L.stories.flatMap(s => s.s.map(x => x[0])), ...[...L.radio, ...L.tv, ...L.ronda].flatMap(x => x.lines.map(l => l[1]))]) for (const w of e.match(/\p{L}+/gu)) if (!__mm.wordOf(w)?.he) tok.add(w);
  return { long, inQueue: q.filter(e => /Ana|Hace calor hoy/.test(e)), rico: q.includes("¡Qué rico!"), suegra: q.includes("la suegra") && !!S.cards["w:la suegra|r"], kept: !!S.custom.a1 && !!S.cards["a1|r"], focus: __mm.focusItems().length, bad: Object.entries(L.gone).filter(([, b]) => !__mm.itemById(b)), unknown: [...tok], refuse: __mm.addCustom("Hace mucho frío hoy, ¿no te parece?", "x"), form: ["llaves", "compraron", "contentas"].map(w => __mm.wordOf(w)?.es) }; });
assert(pal.focus > 9); delete pal.focus; assert.deepEqual(pal, { long: [], inQueue: [], rico: true, suegra: true, kept: true, bad: [], unknown: [], refuse: false, form: ["la llave", "comprar", "contento"] });
// a tapped word of a story shows its meaning and only it is added, first in line
await p.evaluate(() => __mm.openStories()); await sleep(200); await p.evaluate(() => [...document.querySelectorAll(".sent .pal")].find(x => x.textContent === "apurada").click()); assert.match(await p.$eval(".palbox:not(:empty)", e => e.textContent), /apurado.*ממהר/); await shot("17-story-word"); await p.click("[data-pa]");
assert.deepEqual(await p.evaluate(() => { const S = __mm.S(), c = Object.values(S.custom).filter(x => x.wd); return [c.length, c[0].es, __mm.buildQueue().map(k => k.split("|")[0]).filter(id => !S.cards[id + "|r"])[0] === c[0].id]; }), [1, "apurado", true]);
await p.evaluate(() => { __mm.closeSheet(); __mm.openDict(); document.querySelector("#dout").open = true; document.querySelector("#dout").scrollIntoView(); }); assert.equal(await p.$$eval("[data-lo]", e => e.length), 2); await shot("18-set-aside"); await p.evaluate(() => document.querySelector("#view-dict").classList.remove("on"));
// moving on: a known word counts at once and a new one takes its place, more words on request, and what happens on the island counts
const go = await p.evaluate(() => { const S = __mm.S(), G = __mm.G(), q = s => document.querySelector("#sh-body " + s), D = 864e5, now = Date.now(); S.cards = {}; S.custom = {}; S.days = {}; G.exp = {}; G.met = {}; G.focus = null;
  __mm.openReview(); q("#go").click(); let known = 0, n = 0; while (q("#show") && n < 60) { q("#show").click(); n++; if (known < 3) { q("#yaSe").click(); known++; } else q('[data-g="4"]').click(); } const day = Object.values(S.days)[0], cards = () => Object.keys(S.cards).filter(k => k.endsWith("|r")).length, first = [__mm.lvProgress().stable, day.nw, cards()]; q("#masnew").click(); n = 0; while (q("#show") && n++ < 60) { q("#show").click(); q('[data-g="4"]').click(); } const more = cards(); __mm.closeSheet();
  const id = "w:la llave", k = id + "|r"; S.cards[k] = { v: 2, sc: 7, ok: 2, dn: 1, ld: "x", m: 0, ivl: 2, reps: 2, last: now - D, due: now + D }; __mm.credit(id); const m = __mm.mastered(S.cards[k]); S.cards["w:el pan|r"] = { v: 2, sc: 2, ok: 1, dn: 1, ld: "x", m: 0, ivl: 1, reps: 1, last: now, due: now + D }; __mm.said("Compré pan"); __mm.said("Quiero pan"); __mm.heard("La enfermera abrió la ventana grande.");
  return { first, more, m, pan: S.cards["w:el pan|r"].sc, seen: !!G.exp.es["w:la enfermera"]?.seen }; });
assert.deepEqual(go, { first: [3, 10, 13], more: 18, m: true, pan: 3, seen: true });
await p.evaluate(() => { const S = __mm.S(); S.days = {}; __mm.openReview(); document.querySelector("#go").click(); document.querySelector("#show").click(); }); await sleep(200); await shot("19-known"); await p.evaluate(() => __mm.closeSheet());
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
// the house: what was fixed in the living room is furniture now, rooms are walked through one by one, any piece can move and be sat on
const until = async (f, ms = 12000) => { for (let t = 0; t < ms; t += 80) { if (await p.evaluate(f)) return true; await sleep(80); } return false; };
await p.evaluate(() => { __mm.closeSheet(); const G = __mm.G(); delete G.house.base; G.furn = G.furn.filter(f => !f.b); G.house.rooms = ["sala", "cocina", "dormitorio", "jardin"]; delete G.house.pos; __mm.enterRoom("home", true); });
assert.deepEqual(await p.evaluate(() => { __mm.migrateHouse(); return __mm.G().furn.filter(f => f.b).map(f => f.id + f.room).sort(); }), ["banaderasala", "camasala", "heladerasala", "juguetessala", "roperosala"]);
await p.evaluate(() => { window.__seen = []; new MutationObserver(() => { const r = __mm.room(); if (__seen.at(-1) !== r) __seen.push(r); }).observe(document.querySelector("#spots"), { childList: true }); __mm.enterRoom("home-dormitorio", true); __mm.walkHouse("jardin"); });
assert(await until(() => __mm.room() === "home-jardin"), "walked to the garden"); await sleep(1200); assert.deepEqual(await p.evaluate(() => __seen), ["home-dormitorio", "home", "home-cocina", "home-jardin"]); assert(!(await p.$("#ghost")));
await p.evaluate(() => { __mm.enterRoom("home", true); document.querySelector('[data-spot="deco"]').click(); }); { const r = await (await p.$('[data-fu="base-cama"]')).boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + 20); } await sleep(100); await shot("17-move-furniture"); await p.click('[data-mv="dormitorio"]');
assert.equal(await p.evaluate(() => __mm.G().furn.find(f => f.id === "cama").room), "dormitorio"); await p.click("#edone");
await p.evaluate(() => { __mm.G().furn.push({ u: "p1", id: "pileta", room: "jardin", x: 50, y: 74 }, { u: "h2", id: "hamacaparaguaya", room: "jardin", x: 30, y: 62 }); __mm.enterRoom("home-jardin", true); document.querySelector('[data-fu="p1"]').click(); }); assert(await until(() => __mm.seat()?.id === "pileta"), "in the pool"); await sleep(500); await shot("18-pool");
await p.evaluate(() => document.querySelector('[data-fu="h2"]').click()); assert(await until(() => __mm.seat()?.id === "hamacaparaguaya"), "in the hammock"); await p.evaluate(() => __mm.enterRoom("home", true)); assert.equal(await p.evaluate(() => __mm.seat()), null);
// the island: every place can be reached on foot without crossing water, and by boat without crossing land
const geo = await p.evaluate(() => { const M = MUNDO, bad = [], K = Object.keys(M.sitios).filter(k => k !== "faro"); const ok = (a, path, f, n) => { for (const q of path) { if (!M.clear(a, q, f)) bad.push(n); a = q; } };
  for (const a of K) { for (const b of K) ok(M.node[a], M.route(M.node[a], M.node[b], "land"), M.land, a + ">" + b); const l = M.landing(M.node[a]); if (!l || !M.land(...l.shore)) bad.push("landing " + a); else ok(M.node.faro, M.route(M.node.faro, l.boat, "water"), M.water, "boat " + a); }
  for (const o of [...M.fuentes, ...M.bancos, ...M.carteles]) if (!M.land(o.x, o.y + 50)) bad.push("thing " + o.x); for (const [id, ic, es, he] of LANGS.es.isla.sitios) if (!M.sitios[id] || !(ART.MAPICON[ic] || ART.ITEMS[ic]) || !es || !he) bad.push("site " + id); return bad; });
assert.deepEqual(geo, []);
await p.evaluate(() => { __mm.G().coins = 100; __mm.G().alq = {}; __mm.enterRoom("map", true); }); await sleep(200); await shot("19-island"); assert(await p.evaluate(() => document.querySelectorAll('[data-spot="home"]').length === 1 && !__mm.islandState().sail));
await p.evaluate(() => __mm.goSite("heladeria")); assert(await until(() => __mm.room() === "heladeria"), "walked to the ice cream shop"); await p.evaluate(() => { __mm.enterRoom("map"); __mm.goSite("faro"); });
assert(await until(() => document.querySelector("[data-ao]")), "no boat yet: the pet goes to rent one"); for (const b of await p.$$("[data-ao]")) await b.evaluate(e => e.click()); await sleep(1800); { const c = await p.evaluate(() => __mm.G().coins); await p.click("[data-at='0']"); await sleep(100); assert.equal(await p.evaluate(() => __mm.G().coins), c - 4); } await p.click("#agot"); await p.click("#afaro"); assert(await until(() => __mm.islandState().sail), "sailing"); await sleep(400); await shot("20-boat"); assert(await until(() => __mm.room() === "faro"), "reached the lighthouse");
await p.evaluate(() => { __mm.enterRoom("map"); __mm.G().mision = { s: ["f3", "home"], i: 0 }; document.querySelector('[data-fuente="f3"]').click(); }); assert(await until(() => __mm.G().mision?.i === 1), "directions: first stop"); assert(!(await p.evaluate(() => __mm.islandState().sail)), "back on land"); await p.evaluate(() => __mm.goSite("home")); assert(await until(() => __mm.G().mision === null), "directions: done"); assert.equal(await p.evaluate(() => __mm.room()), "map");
// word games: matching by dragging, cards that come back until known
await p.evaluate(() => { __mm.closeSheet(); __mm.openArrastrar(); }); await sleep(200); { const mid = async q => { const r = await (await p.$(q)).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const ids = await p.$$eval(".ficha", a => a.map(x => x.dataset.a)); assert.equal(ids.length, 5); const drag = async (a, b) => { await p.mouse.move(...await mid(`[data-a="${a}"]`)); await p.mouse.down(); await p.mouse.move(...await mid(`[data-b="${b}"]`), { steps: 5 }); await p.mouse.up(); };
  await drag(ids[0], ids[1]); assert.equal((await p.$$(".hueco.ok")).length, 0); for (const i of ids.slice(0, 4)) await drag(i, i); await sleep(500); await shot("21-matching"); await p.click(`[data-a="${ids[4]}"]`); await p.click(`[data-b="${ids[4]}"]`); assert.equal((await p.$$(".hueco.ok")).length, 5); await sleep(1500); assert.equal((await p.$$(".hueco.ok")).length, 0, "next round"); }
await p.evaluate(() => { __mm.closeSheet(); __mm.openTarjetas(); }); { let n = 0; for (; n < 30 && await p.$("#fl"); n++) { await p.$eval("#fl", e => e.click()); await p.$eval(n === 1 ? "#fno" : "#fyes", e => e.click()); } assert.equal(n, 11, "ten cards, one of them twice"); }
for (const g of ["openGranja", "openFaro"]) { await p.evaluate(g => { __mm.closeSheet(); __mm[g](); }, g); for (let i = 0; i < 5; i++) { for (const c of await p.$$("[data-q]")) { await c.evaluate(e => e.click()); if (await p.$("#qnext")) break; } await p.$eval("#qnext", e => e.click()); } assert(await p.$("#qmore"), g); }
assert.deepEqual(errors, []); console.log("all checks passed"); await b.close(); srv.close();
