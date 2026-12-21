// Draws the launcher icon, splash and notification icon from the game's own art. Usage: CHROME=/path node tools/icons.mjs
import puppeteer from "puppeteer-core"; import fs from "fs";
const RES = "android/app/src/main/res/", b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage(); await p.setContent("<body style='margin:0'></body>"); await p.addScriptTag({ path: "www/art.js" });
const pet = await p.evaluate(() => ART.pet({ base: "nigiri", top: "salmon", eyes: "brillo", cheeks: "#ffb3c1", wear: { hat: "monio" } }, "happy"));
async function shot(w, h, size, bg, out, radius = 0, art = pet) {
  await p.setViewport({ width: w, height: h });
  await p.evaluate((o) => { document.body.innerHTML = `<div style="width:${o.w}px;height:${o.h}px;background:${o.bg};border-radius:${o.radius}px;display:grid;place-items:center"><div style="width:${o.size}px;line-height:0">${o.art}</div></div>`; document.querySelectorAll("svg *").forEach(e => { e.style.animation = "none"; }); }, { w, h, size, bg, radius, art });
  fs.mkdirSync(out.replace(/[^/]+$/, ""), { recursive: true }); await p.screenshot({ path: out, omitBackground: true });
}
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }, PINK = "#ffd9e3";
const bell = `<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3c-5 0-9 3.6-9 8.4 0 5 3.4 8.6 9 8.6s9-3.6 9-8.600C21 6.600 17 3 12 3zM8.500 10a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600zm7 0a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600zM9.500 14h5a2.500 2.500 0 0 1-5 0z" fill-rule="evenodd"/></svg>`;
for (const [d, k] of Object.entries(D)) {
  await shot(48 * k, 48 * k, 38 * k, PINK, `${RES}mipmap-${d}/ic_launcher.png`, 11 * k);
  await shot(48 * k, 48 * k, 34 * k, PINK, `${RES}mipmap-${d}/ic_launcher_round.png`, 24 * k);
  await shot(108 * k, 108 * k, 56 * k, "transparent", `${RES}mipmap-${d}/ic_launcher_foreground.png`);
  await shot(24 * k, 24 * k, 24 * k, "transparent", `${RES}drawable-${d}/ic_stat_mochi.png`, 0, bell);
}
await b.close();
