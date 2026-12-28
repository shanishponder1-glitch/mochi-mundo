// The big island you walk around in: its shape, paths, trees and boats; the new places; furniture to sit on.
// Everything here is content and geometry. The game itself (walking, camera, games) is in game.js.

// ================= geometry (pixels of the big map) =================
const MUNDO = (() => {
  const W = 1500, H = 1700;
  // One closed curve through these points is both the drawing and the "can I walk here" test.
  const curve = (P, n = 8) => P.flatMap((_, i) => {
    const [a, b, c, d] = [-1, 0, 1, 2].map(k => P[(i + k + P.length) % P.length]);
    return Array.from({ length: n }, (_, s) => { const t = s / n; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); });
  });
  const isla = curve([[280,220],[520,160],[800,180],[1080,160],[1260,290],[1300,550],[1270,830],[1315,1110],[1230,1400],[980,1520],[700,1500],[440,1540],[240,1390],[195,1110],[230,830],[185,540],[210,340]]);
  const lago = { x: 900, y: 830, rx: 240, ry: 180 }, islote = { x: 930, y: 815, rx: 92, ry: 58 };
  const arroyo = [[1120,860],[1215,898],[1330,888]], ANCHO = 27, puente = { x: 1215, y0: 850, y1: 948, r: 26 };

  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  const inEll = (e, x, y, m = 0) => ((x - e.x) / (e.rx + m)) ** 2 + ((y - e.y) / (e.ry + m)) ** 2 < 1;
  const segDist = (x, y, [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
  const inArroyo = (x, y) => arroyo.slice(1).some((p, i) => segDist(x, y, arroyo[i], p) < ANCHO);
  const enPuente = (x, y) => Math.abs(x - puente.x) < puente.r && y > puente.y0 && y < puente.y1;
  const enIslote = (x, y) => inEll(islote, x, y);
  const land = (x, y) => enPuente(x, y) || (inPoly(isla, x, y) && !inEll(lago, x, y, 8) && !inArroyo(x, y));
  const water = (x, y) => x > 25 && y > 45 && x < W - 25 && y < H - 15 && !enIslote(x, y) && (!inPoly(isla, x, y) || inEll(lago, x, y) || inArroyo(x, y));

  // Places. x,y = the middle of the drawing; people stop just below it.
  const sitios = {
    home:[420,330], plaza:[760,260], teahouse:[1080,300], barrio:[330,560], heladeria:[620,470], ramen:[860,500], temple:[1180,540],
    bici:[650,640], club:[455,740], bamboo:[285,830], juegos:[390,1090], muelle:[622,850], pond:[880,1160], market:[660,1230], granja:[1140,1290], playa:[420,1420], faro:[930,780]
  };
  const node = Object.fromEntries(Object.entries(sitios).map(([k, [x, y]]) => [k, [x, y + 78]]));
  node.faro = [930, 893];                                   // the boat stops here
  Object.assign(node, { a:[540,420], b:[760,440], c:[960,440], d:[1130,460], w1:[440,520], w2:[400,700], w3:[330,985], m1:[565,640], m2:[555,830], m3:[550,1000], m4:[630,1115], s1:[880,1080], s2:[1010,1180], e1:[1210,730], p1:[1215,840], p2:[1215,958], e2:[1185,1120] });
  const caminos = "home-a a-b plaza-b b-c c-teahouse c-d d-temple teahouse-d b-heladeria b-ramen ramen-c heladeria-a heladeria-m1 m1-bici home-w1 w1-barrio w1-heladeria barrio-w2 w2-club w2-bamboo club-m2 m1-m2 bici-m2 m2-muelle m2-m3 bamboo-w3 w3-juegos w3-m3 m3-m4 juegos-m4 m4-market m3-s1 s1-pond pond-market pond-s2 s1-s2 s2-e2 e2-p2 p2-p1 p1-e1 e1-temple e2-granja s2-granja market-playa juegos-playa".split(" ").map(e => e.split("-"));

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const clear = (a, b, ok) => { const n = Math.ceil(dist(a, b) / 10); for (let i = 1; i < n; i++) if (!ok(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const graphs = {};
  function graph(mode) {
    if (graphs[mode]) return graphs[mode];
    const ok = mode === "land" ? land : water, G = { pts: [], to: [] }, add = p => G.pts.push(p) - 1;
    const link = (i, j, k) => { const d = dist(G.pts[i], G.pts[j]) * k; G.to[i].push([j, d]); G.to[j].push([i, d]); };
    if (mode === "land") { const id = {}; for (const k in node) if (k !== "faro") id[k] = add(node[k]); G.to = G.pts.map(() => []); for (const [a, b] of caminos) link(id[a], id[b], 1); }
    else {
      for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; add([lago.x + 15 + Math.cos(t) * 172, lago.y - 5 + Math.sin(t) * 122]); }
      for (const p of [[1130,866],[1170,880],[1215,898],[1270,893],[1335,888]]) add(p);
      for (let i = 0; i < 28; i++) { const t = i * Math.PI / 14; let r = 300; while (!water(750 + Math.cos(t) * r, 850 + Math.sin(t) * r) || inEll(lago, 750 + Math.cos(t) * r, 850 + Math.sin(t) * r, 40) || inArroyo(750 + Math.cos(t) * r, 850 + Math.sin(t) * r)) r += 10; add([750 + Math.cos(t) * (r + 40), 850 + Math.sin(t) * (r + 40)]); }
      G.to = G.pts.map(() => []); for (let i = 0; i < G.pts.length; i++) for (let j = 0; j < i; j++) if (dist(G.pts[i], G.pts[j]) < 420 && clear(G.pts[i], G.pts[j], ok)) link(i, j, 1);
    }
    return graphs[mode] = G;
  }
  // The way from one point to another: straight if it is near and open, otherwise along the paths (or around the coast).
  function route(a, b, mode) {
    const ok = mode === "land" ? land : water, D = dist(a, b); if (D < (mode === "land" ? 230 : 1e9) && clear(a, b, ok)) return [b];
    const G = graph(mode), n = G.pts.length, best = Array(n).fill(1e9), prev = Array(n).fill(-1), done = Array(n).fill(false), off = 1.6;
    const see = p => { const s = G.pts.map((q, i) => [i, dist(p, q)]).filter(([i]) => clear(p, G.pts[i], ok)); return s.length ? s : [G.pts.map((q, i) => [i, dist(p, q)]).sort((x, y) => x[1] - y[1])[0]]; };
    for (const [i, d] of see(a)) best[i] = d * off;
    const end = new Map(see(b).map(([i, d]) => [i, d * off])); let goal = clear(a, b, ok) ? D * off : 1e9, last = -1;
    for (;;) { let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || best[i] < best[u])) u = i; if (u < 0 || best[u] >= goal) break; done[u] = true;
      if (end.has(u) && best[u] + end.get(u) < goal) { goal = best[u] + end.get(u); last = u; }
      for (const [v, d] of G.to[u]) if (best[u] + d < best[v]) { best[v] = best[u] + d; prev[v] = u; } }
    const r = [b]; for (let i = last; i >= 0; i = prev[i]) if (dist(G.pts[i], r[0]) > 2) r.unshift(G.pts[i]); return r;
  }
  // Where a boat stops for somebody who wants to get to a point on land, and where they step out.
  function landing(p) {
    for (let r = 20; r < 900; r += 12) for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12, x = p[0] + Math.cos(t) * r, y = p[1] + Math.sin(t) * r; if (!water(x, y) || inArroyo(x, y)) continue;
      const q = [x + Math.cos(t) * 18, y + Math.sin(t) * 18], boat = water(...q) ? q : [x, y]; for (let s = r; s > 0; s -= 6) { const l = [p[0] + Math.cos(t) * s, p[1] + Math.sin(t) * s]; if (land(...l)) return { boat, shore: [p[0] + Math.cos(t) * Math.max(0, s - 14), p[1] + Math.sin(t) * Math.max(0, s - 14)] }; } }
    return null;
  }

  const fuentes = [{ id:"f1", x:860, y:372 }, { id:"f2", x:515, y:1130 }, { id:"f3", x:1140, y:668 }];
  const bancos = [{ x:760, y:1050 }, { x:300, y:705 }, { x:960, y:1340 }, { x:950, y:560 }], carteles = [{ x:490, y:590 }, { x:760, y:1130 }, { x:1050, y:500 }];
  // little stars with today's words lie along the paths
  const estrellas = caminos.filter((_, i) => i % 2 === 0).map(([a, b]) => [(node[a][0] + node[b][0]) / 2, (node[a][1] + node[b][1]) / 2]);
  return { W, H, isla, lago, islote, arroyo, ANCHO, puente, sitios, node, caminos, land, water, enIslote, route, landing, dist, clear, segDist, fuentes, bancos, carteles, estrellas };
})();

// ================= the map drawing =================
ART.SCENES.map = () => {
  if (ART.SCENES.map.svg) return ART.SCENES.map.svg;
  const M = MUNDO, d = P => "M" + P.map(p => p.map(v => v.toFixed(1)).join(" ")).join("L") + "Z", cx = 750, cy = 850;
  const grow = k => M.isla.map(([x, y]) => { const r = Math.hypot(x - cx, y - cy); return [cx + (x - cx) * (r + k) / r, cy + (y - cy) * (r + k) / r]; });
  const line = (a, b) => `M${M.node[a].join(" ")}L${M.node[b].join(" ")}`, paths = M.caminos.map(([a, b]) => line(a, b)).join("");
  let s = 7; const rand = () => (s = s * 16807 % 2147483647) / 2147483647;
  // trees and flowers keep away from the water, the paths and the houses
  const keep = [...Object.values(M.sitios), ...[...M.fuentes, ...M.bancos, ...M.carteles].map(o => [o.x, o.y])], free = (x, y, m) => M.land(x, y) && [[m,0],[-m,0],[0,m],[0,-m]].every(([a, b]) => M.land(x + a, y + b)) && M.caminos.every(([a, b]) => M.segDist(x, y, M.node[a], M.node[b]) > m) && keep.every(p => Math.hypot(p[0] - x, (p[1] - y)) > 78);
  const spread = (n, m, gap) => { const out = []; for (let i = 0; i < 4000 && out.length < n; i++) { const p = [190 + rand() * 1130, 170 + rand() * 1360]; if (free(...p, m) && out.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > gap)) out.push(p); } return out.sort((a, b) => a[1] - b[1]); };
  const round = (x, y, k, a, b) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k})"><ellipse cy="4" rx="24" ry="7" fill="rgba(0,0,0,.1)"/><rect x="-5" y="-20" width="10" height="24" rx="4" fill="#8a5a3a"/><circle cy="-42" r="27" fill="${a}"/><circle cx="-17" cy="-29" r="16" fill="${a}"/><circle cx="17" cy="-29" r="16" fill="${a}"/><circle cx="-8" cy="-50" r="11" fill="${b}"/></g>`;
  const pine = (x, y, k) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k})"><ellipse cy="4" rx="20" ry="6" fill="rgba(0,0,0,.1)"/><rect x="-4" y="-14" width="8" height="18" fill="#7a4e30"/><path d="M0 -84L24 -40H-24z M0 -66L28 -12H-28z" fill="#4f9a55"/><path d="M0 -84L8 -68L-6 -60z" fill="#7fc27a"/></g>`;
  const palm = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 4Q8 -30 -2 -62" stroke="#a9744a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-2 -62q-30 -14 -38 12q22 -10 38 -12zM-2 -62q32 -16 42 8q-24 -8 -42 -8zM-2 -62q-12 -32 -34 -18q20 4 34 18zM-2 -62q16 -30 36 -16q-20 2 -36 16z" fill="#4fae5a"/></g>`;
  const trees = spread(74, 40, 52).map(([x, y], i) => i % 9 === 0 ? round(x, y, .95, "#ffc4d6", "#ffe0ea") : i % 7 === 0 ? round(x, y, .9, "#a78bea", "#c6b3f5") : i % 3 === 0 ? pine(x, y, .85) : round(x, y, .85 + rand() * .25, "#5fb863", "#8fd487")).join("");
  const flowers = spread(120, 24, 26).map(([x, y]) => { const c = ["#ff8fab","#ffd23f","#fff","#c6b3f5"][Math.floor(rand() * 4)]; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path d="M0 0v8" stroke="#5aa64a" stroke-width="2"/><circle r="4.500" fill="${c}"/><circle r="1.700" fill="#e0a000"/></g>`; }).join("");
  const waves = Array.from({ length: 90 }, () => [rand() * M.W, rand() * M.H]).filter(([x, y]) => M.water(x, y) && M.water(x + 30, y)).map(([x, y]) => `M${x.toFixed(0)} ${y.toFixed(0)}q8 -6 16 0t16 0`).join("");
  const { lago: l, islote: i, puente: b } = M, river = "M" + M.arroyo.map(p => p.join(" ")).join("L"), planks = Array.from({ length: 9 }, (_, k) => `<rect x="${b.x - 27}" y="${b.y0 + 4 + k * 10.4}" width="54" height="8" rx="2" fill="${k % 2 ? "#d9a066" : "#c98d53"}"/>`).join("");
  return ART.SCENES.map.svg = `<svg viewBox="0 0 ${M.W} ${M.H}">
    <rect width="${M.W}" height="${M.H}" fill="#6cc4e8"/><path d="${d(grow(70))}" fill="#7fcfee"/><path d="${d(grow(34))}" fill="#9adcf4"/>
    <path d="${d(M.isla)}" fill="#f7e2b0"/><path d="${d(grow(-30))}" fill="#b4e39a"/><path d="${d(grow(-60))}" fill="#a8dc8c"/>
    <path d="${river.replace("L1330 888", "L1268 892")}" stroke="#f7e2b0" stroke-width="${M.ANCHO * 2 + 14}" fill="none"/><ellipse cx="${l.x}" cy="${l.y}" rx="${l.rx + 12}" ry="${l.ry + 12}" fill="#f7e2b0"/>
    <path d="${river}" stroke="#7fcfee" stroke-width="${M.ANCHO * 2}" fill="none"/><ellipse cx="${l.x}" cy="${l.y}" rx="${l.rx}" ry="${l.ry}" fill="#7fcfee"/><ellipse cx="${l.x}" cy="${l.y}" rx="${l.rx - 26}" ry="${l.ry - 24}" fill="#8fd8f2"/>
    <path d="${waves}" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>
    <ellipse cx="${i.x}" cy="${i.y}" rx="${i.rx}" ry="${i.ry}" fill="#f7e2b0"/><ellipse cx="${i.x}" cy="${i.y - 4}" rx="${i.rx - 14}" ry="${i.ry - 13}" fill="#a8dc8c"/>
    <path d="${paths}" stroke="#dcc48c" stroke-width="40" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${paths}" stroke="#f3dfae" stroke-width="32" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${paths}" stroke="#e6cd94" stroke-width="5" stroke-dasharray="1 34" fill="none" stroke-linecap="round"/>
    <g>${planks}<path d="M${b.x - 28} ${b.y0}V${b.y1}M${b.x + 28} ${b.y0}V${b.y1}" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/></g>
    <g fill="#c98d53"><rect x="640" y="898" width="68" height="16" rx="3"/><rect x="650" y="912" width="6" height="14" fill="#8a5a3a"/><rect x="694" y="912" width="6" height="14" fill="#8a5a3a"/></g>
    ${flowers}${trees}${palm(300, 1440)}${palm(560, 1490)}${palm(1190, 1420)}${palm(222, 480)}${palm(1275, 640)}
    <g fill="#5bbf6a">${[[760,740],[1040,700],[1010,960],[780,930]].map(([x, y]) => `<path d="M${x} ${y}a15 9 0 1 1 6 0z"/><circle cx="${x + 8}" cy="${y - 9}" r="4" fill="#ffb3cb"/>`).join("")}</g>
  </svg>`;
};

// ================= places, people and vehicles =================
(() => {
  const S = s => `<svg viewBox="0 0 60 60">${s}</svg>`, top = (svg, s) => svg.replace("</svg>", s + "</svg>");
  Object.assign(ART.MAPICON, {
    juegos: S(`<path d="M4 26L30 8L56 26z" fill="#ff9a3c"/><rect x="8" y="26" width="44" height="28" fill="#fff3c4"/><rect x="25" y="36" width="10" height="18" rx="3" fill="#a06a40"/><g transform="rotate(-10 16 38)"><rect x="11" y="31" width="10" height="14" rx="2" fill="#fff" stroke="#ff8fab" stroke-width="2"/></g><g transform="rotate(10 44 38)"><rect x="39" y="31" width="10" height="14" rx="2" fill="#fff" stroke="#8fd3f4" stroke-width="2"/></g><circle cx="30" cy="20" r="4" fill="#fff"/>`),
    heladeria: S(`<rect x="8" y="24" width="44" height="30" fill="#ffe9ef"/><path d="M4 24h52l-4 -10H8z" fill="#8fd3f4"/><path d="M14 24l1 -10M26 24v-10M38 24v-10M49 24l-2 -10" stroke="#fff" stroke-width="4"/><path d="M24 34h12l-6 18z" fill="#d9a066"/><circle cx="27" cy="32" r="5" fill="#ff8fab"/><circle cx="33" cy="32" r="5" fill="#fff3c4"/><circle cx="30" cy="27" r="5" fill="#9ddcb5"/>`),
    granja: S(`<path d="M10 24L30 8L50 24V54H10z" fill="#d8453f"/><path d="M6 26L30 6L54 26" stroke="#fff" stroke-width="4" fill="none"/><rect x="22" y="34" width="16" height="20" fill="#fff"/><path d="M22 34L38 54M38 34L22 54" stroke="#d8453f" stroke-width="2.500"/><circle cx="30" cy="22" r="4" fill="#fff"/>`),
    bici: S(`<rect x="8" y="22" width="44" height="32" fill="#e9f6ff"/><path d="M4 22h52l-5 -10H9z" fill="#5bbf6a"/><g fill="none" stroke="#3a4a5a" stroke-width="2.500"><circle cx="21" cy="44" r="7"/><circle cx="40" cy="44" r="7"/><path d="M21 44l6 -11h9l4 11M27 33l5 11h-11M36 33l1 -4h4" stroke="#ef4b5c"/></g>`),
    muelle: S(`<path d="M4 44q7 -5 13 0t13 0t13 0t13 0v10H4z" fill="#6cc4e8"/><path d="M12 38h36l-6 11H18z" fill="#c0553f"/><path d="M29 38V8" stroke="#7a4e30" stroke-width="3"/><path d="M31 10q18 10 16 24H31z" fill="#fff" stroke="#d5cbe0"/><path d="M27 14q-10 8 -11 20h11z" fill="#ffd23f"/>`),
    faro: S(`<path d="M23 20h14l5 34H18z" fill="#fff" stroke="#e6d6d6"/><path d="M22 28h16l1.500 9h-19zM20 46h20l1 8H19z" fill="#ef4b5c"/><rect x="21" y="12" width="18" height="9" rx="2" fill="#ffd23f" stroke="#5a4a5a" stroke-width="2"/><path d="M19 12L30 3L41 12z" fill="#ef4b5c"/><path d="M41 14L58 8v14L41 18zM19 14L2 8v14L19 18z" fill="#fff3a8" opacity=".75"/>`),
    cartel: S(`<rect x="27" y="10" width="6" height="46" rx="2" fill="#8a5a3a"/><path d="M12 12h34l8 7l-8 7H12z" fill="#e0ab6c" stroke="#8a5a3a" stroke-width="2"/><path d="M48 30H16l-8 7l8 7h32z" fill="#f0c48c" stroke="#8a5a3a" stroke-width="2"/>`)
  });
  const hatOf = (c, d) => `<path d="M34 40q26 -34 52 0z" fill="${c}"/><rect x="26" y="37" width="68" height="8" rx="4" fill="${d}"/>`;
  Object.assign(ART.NPCS, {
    pancho: { name: "Pancho", draw: () => top(ART.animal("#d9c3a5", "#fff6ea", "bunny"), `<path d="M30 50q30 -36 60 0z" fill="#ef4b5c"/><path d="M42 40q18 -14 36 0" stroke="#fff" stroke-width="4" fill="none"/>`) },
    olga: { name: "Olga", draw: () => top(ART.animal("#8fb8d8", "#f3faff", "round"), `${hatOf("#fff", "#2f4a78")}<circle cx="60" cy="31" r="5" fill="#ffd23f"/>`) },
    gigi: { name: "Gigi", draw: () => top(ART.animal("#ffd9e3", "#fff", "cat"), `<path d="M36 34q0 -20 24 -20t24 20z" fill="#fff" stroke="#e6d6e0" stroke-width="2"/><path d="M40 112q20 -14 40 0l-4 10H44z" fill="#8fd3f4"/>`) },
    nelly: { name: "Nelly", draw: () => top(ART.animal("#fff", "#ffd9e3", "round"), `<ellipse cx="32" cy="98" rx="12" ry="10" fill="#4a3a3a"/><ellipse cx="90" cy="92" rx="9" ry="12" fill="#4a3a3a"/>${hatOf("#e9c46a", "#d9a94a")}`) },
    zoe: { name: "Zoe", draw: () => top(ART.animal("#ffb45c", "#fff6ea", "cat"), `<path d="M60 46v10M50 47v8M70 47v8M18 82l10 2M18 92l10 0M102 82l-10 2M102 92l-10 0" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/>`) },
    farero: { name: "Don Fausto", draw: () => top(ART.animal("#b9b3c6", "#fff", "round"), `<path d="M36 84q24 40 48 0q-10 34 -24 34t-24 -34z" fill="#fff"/>${hatOf("#ffd23f", "#e0b000")}`) }
  });
  // drawn over the pet, so it looks like it sits inside
  ART.BICI = `<svg viewBox="0 0 140 80" class="veh bici"><g fill="none" stroke="#3a3a4a" stroke-width="5"><circle class="wh" cx="30" cy="52" r="22" stroke-dasharray="118 6"/><circle class="wh" cx="110" cy="52" r="22" stroke-dasharray="118 6"/></g><path d="M30 52L56 20H96L110 52M56 20L72 52H30M96 20L72 52M96 20L92 6H108" stroke="#ef4b5c" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 16h20" stroke="#3a3a4a" stroke-width="8" stroke-linecap="round"/><circle cx="72" cy="52" r="6" fill="#ffd23f"/></svg>`;
  ART.BOTE = `<svg viewBox="0 0 160 70" class="veh bote"><path d="M6 14H154Q146 56 118 58H42Q14 56 6 14z" fill="#c0553f"/><path d="M6 14H154L151 26H9z" fill="#fff6ea"/><path d="M26 42H134" stroke="#a03f2e" stroke-width="4"/><path d="M0 58q14 -10 28 0t28 0t28 0t28 0t28 0t20 -2v14H0z" fill="#8fd8f2"/></svg>`;

  // ---- scenes ----
  const sky = (a, b) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="480" fill="url(#sky)"/>`, SV = s => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
  Object.assign(ART.SCENES, {
    heladeria: () => SV(`<rect width="360" height="300" fill="#e3f6fd"/><g fill="#d2eefa">${[0,1,2,3,4,5,6,7,8].map(i => `<rect x="${i * 44}" width="20" height="300"/>`).join("")}</g><rect x="40" y="50" width="280" height="54" rx="14" fill="#ff8fab"/><text x="180" y="87" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">HELADOS</text>
      <rect y="286" width="360" height="194" fill="#ffe3ea"/><g fill="#fff">${Array.from({ length: 24 }, (_, i) => (i + Math.floor(i / 6)) % 2 ? "" : `<rect x="${i % 6 * 60}" y="${286 + Math.floor(i / 6) * 49}" width="60" height="49"/>`).join("")}</g>
      <rect x="20" y="210" width="320" height="100" rx="12" fill="#fff" stroke="#bfe4fb" stroke-width="4"/>${["#ff8fab","#7a4a2a","#d99a4a","#fff3a8","#9ddcb5","#fffaf0"].map((c, i) => `<circle cx="${52 + i * 51}" cy="232" r="19" fill="${c}" stroke="rgba(0,0,0,.08)" stroke-width="2"/>`).join("")}<rect x="20" y="238" width="320" height="26" fill="#d9eefa"/>`),
    granja: () => SV(`${sky("#bfe6fb", "#fdf6dc")}<path d="M0 220Q90 180 180 212T360 200V300H0z" fill="#8fcf6a"/><rect y="250" width="360" height="230" fill="#b4e08c"/>
      <g transform="translate(30 120)"><path d="M0 60L60 14L120 60V150H0z" fill="#d8453f"/><path d="M-8 64L60 10L128 64" stroke="#fff" stroke-width="8" fill="none"/><rect x="34" y="84" width="52" height="66" fill="#fff"/><path d="M34 84L86 150M86 84L34 150" stroke="#d8453f" stroke-width="6"/></g>
      <g transform="translate(250 170)"><rect width="64" height="100" rx="10" fill="#d5cbe0"/><path d="M0 10Q32 -34 64 10z" fill="#b9a9cc"/><path d="M0 40H64M0 70H64" stroke="#b9a9cc" stroke-width="4"/></g>
      <g fill="#fff6ea" stroke="#d9c09a" stroke-width="2">${[0,1,2,3,4,5,6,7,8].map(i => `<path d="M${i * 42 + 4} 292l7 -10l7 10v40h-14z"/>`).join("")}<rect y="300" width="360" height="8"/></g>
      <g fill="#e9c46a">${[[300,350],[326,362],[60,440]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="28" ry="17"/><path d="M${x - 18} ${y - 4}h36" stroke="#c99a3a" stroke-width="2"/>`).join("")}</g>`),
    faro: () => SV(`${sky("#8fd9f7", "#fff1cf")}<rect y="190" width="360" height="110" fill="#46b4d8"/><path d="M20 220q14 -8 28 0t28 0M230 214q14 -8 28 0t28 0M120 250q14 -8 28 0t28 0" stroke="#bfeaf7" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M0 300Q180 252 360 300V480H0z" fill="#a8dc8c"/><path d="M0 300Q180 252 360 300V314Q180 266 0 314z" fill="#f7dfa6"/>
      <g transform="translate(92 60)"><path d="M150 14L268 -10V56L150 34zM22 14L-92 -10V56L22 34z" fill="#fff3a8" opacity=".55"/><path d="M52 40h68l18 220H34z" fill="#fff"/><path d="M49 84h74l5 48H45zM41 180h90l5 48H37z" fill="#ef4b5c"/><rect x="44" y="4" width="84" height="38" rx="6" fill="#ffd95a" stroke="#5a4a5a" stroke-width="5"/><path d="M34 6L86 -36L138 6z" fill="#ef4b5c"/><rect x="70" y="222" width="32" height="40" rx="14" fill="#7a4e30"/></g>`),
    juegos: () => SV(`<rect width="360" height="300" fill="#efe6ff"/>${[["#ff8fab",40,60],["#8fd3f4",110,110],["#ffd23f",300,70],["#9ddcb5",250,130],["#ff9a3c",60,170],["#c6b3f5",320,180]].map(([c, x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 23 - 40})"><rect x="-20" y="-27" width="40" height="54" rx="7" fill="#fff" stroke="${c}" stroke-width="5"/><text y="9" text-anchor="middle" font-size="24" font-weight="800" fill="${c}">${"ñ¡á¿éo"[i]}</text></g>`).join("")}
      <rect y="284" width="360" height="196" fill="#d9b48a"/><g stroke="#c89e72" stroke-width="2"><path d="M0 330H360M0 380H360M0 430H360"/></g><ellipse cx="180" cy="400" rx="150" ry="58" fill="#c4e2f7"/><ellipse cx="180" cy="400" rx="126" ry="46" fill="#dff0fb"/><rect y="280" width="360" height="8" fill="#b98f62"/>`)
  });
})();

// ================= furniture: sitting, tables, pool =================
(() => {
  const I = s => `<svg viewBox="0 0 60 60" class="item">${s}</svg>`, legs = (c, ...x) => x.map(v => `<rect x="${v}" y="38" width="4" height="17" rx="1.500" fill="${c}"/>`).join("");
  Object.assign(ART.ITEMS, {
    juguetes: I(`<path d="M8 28h44l-4 26H12z" fill="#ffd23f"/><path d="M8 28h44v6H8z" fill="#f5b800"/><circle cx="20" cy="22" r="10" fill="#ef4b5c"/><path d="M11 21q9 7 18 0" stroke="#fff" stroke-width="2.500" fill="none"/><path d="M34 28V12l14 4v12" fill="#4b8cef"/><circle cx="41" cy="13" r="6" fill="#5bbf6a"/>`),
    silla: I(`${legs("#a06a40", 16, 40)}<rect x="15" y="6" width="5" height="32" rx="2" fill="#a06a40"/><rect x="40" y="6" width="5" height="32" rx="2" fill="#a06a40"/><rect x="15" y="9" width="30" height="7" rx="3" fill="#c98d53"/><rect x="15" y="20" width="30" height="6" rx="3" fill="#c98d53"/><rect x="12" y="32" width="36" height="9" rx="4" fill="#ff8fab"/>`),
    sillajardin: I(`<g fill="none" stroke="#fff" stroke-width="4"><path d="M16 55L20 34M44 55L40 34M14 34Q12 6 30 6T46 34"/><path d="M24 33V9M30 33V7M36 33V9" stroke-width="2.500"/></g><g fill="none" stroke="#c9d6e2" stroke-width="1"><path d="M12 34Q10 4 30 4T48 34"/></g><rect x="11" y="31" width="38" height="8" rx="4" fill="#9ddcb5"/>`),
    banqueta: I(`<path d="M20 34L14 55M40 34L46 55M17 46H43" stroke="#a06a40" stroke-width="4" stroke-linecap="round"/><ellipse cx="30" cy="32" rx="19" ry="7" fill="#c98d53"/><ellipse cx="30" cy="29" rx="19" ry="7" fill="#ffd23f"/>`),
    puf: I(`<path d="M6 44Q4 20 30 18T54 44Q54 54 30 54T6 44z" fill="#4b8cef"/><path d="M16 26Q30 34 44 26Q38 18 30 18T16 26z" fill="#7fb0f7"/><path d="M30 32V54M16 28Q12 42 16 52M44 28Q48 42 44 52" stroke="#2f62b8" stroke-width="2" fill="none"/>`),
    mecedora: I(`<path d="M8 50Q30 62 52 50" stroke="#7a4e30" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M17 36V52M43 36V52M17 38L13 8M43 38L47 8" stroke="#a06a40" stroke-width="4" stroke-linecap="round"/><path d="M14 9H46M15 17H45M16 25H44" stroke="#c98d53" stroke-width="4"/><rect x="12" y="33" width="36" height="8" rx="4" fill="#9b7fe0"/>`),
    reposera: I(`<path d="M8 50L22 32M50 50L40 34M30 50L36 34" stroke="#a06a40" stroke-width="3.500" stroke-linecap="round"/><path d="M4 16L20 34H56" stroke="#a06a40" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M5 13L21 31H56" stroke="#8fd3f4" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 21l5 6M30 31h6M44 31h6" stroke="#fff" stroke-width="7"/>`),
    hamacaparaguaya: I(`<path d="M5 54V10M55 54V10" stroke="#a06a40" stroke-width="5" stroke-linecap="round"/><path d="M5 16L14 26M55 16L46 26" stroke="#d9c09a" stroke-width="2"/><path d="M11 24Q30 58 49 24Q42 46 30 46T11 24z" fill="#ff9a3c"/><path d="M14 28Q30 60 46 28L43 34Q30 56 17 34z" fill="#ef4b5c"/><path d="M18 37Q30 52 42 37" stroke="#ffd23f" stroke-width="2.500" fill="none"/>`),
    pileta: I(`<ellipse cx="30" cy="40" rx="28" ry="14" fill="#ff8fab"/><ellipse cx="30" cy="35" rx="28" ry="14" fill="#ffd3de"/><ellipse cx="30" cy="34" rx="23" ry="10" fill="#6cc4e8"/><path d="M14 33q4 -3 8 0t8 0M32 39q4 -3 8 0" stroke="#fff" stroke-width="1.700" fill="none" stroke-linecap="round"/><g fill="#fff"><circle cx="8" cy="45" r="2"/><circle cx="20" cy="51" r="2"/><circle cx="40" cy="51" r="2"/><circle cx="52" cy="45" r="2"/></g>`),
    sombrilla: I(`<path d="M30 12V54" stroke="#a06a40" stroke-width="3.500"/><path d="M4 28Q8 6 30 6T56 28z" fill="#ef4b5c"/><path d="M17 28Q20 10 30 6Q40 10 43 28z" fill="#fff"/><path d="M26 28Q27 12 30 6Q33 12 34 28z" fill="#ef4b5c"/><ellipse cx="30" cy="55" rx="10" ry="3" fill="#b8b0a0"/>`),
    mesajardin: I(`<path d="M30 30V52M18 55Q30 46 42 55" stroke="#8fa6b8" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="29" rx="26" ry="8" fill="#c9d6e2"/><ellipse cx="30" cy="26" rx="26" ry="8" fill="#fff" stroke="#c9d6e2" stroke-width="1.500"/><path d="M22 25q0 -9 6 -9t6 9z" fill="#ffd23f"/><circle cx="41" cy="24" r="3" fill="#ef4b5c"/>`),
    mesaratona: I(`${legs("#7a4e30", 10, 46)}<rect x="4" y="32" width="52" height="8" rx="4" fill="#c98d53"/><rect x="14" y="27" width="16" height="5" rx="1.500" fill="#4b8cef"/><rect x="16" y="23" width="13" height="4" rx="1.500" fill="#ffd23f"/><path d="M38 23h9v6q0 3 -4.500 3t-4.500 -3z" fill="#fff" stroke="#d5cbe0"/>`),
    escritorio: I(`<rect x="4" y="26" width="52" height="6" rx="2" fill="#c98d53"/><rect x="36" y="32" width="18" height="22" fill="#e0ab6c" stroke="#a06a40"/><path d="M36 43h18M43 38h4M43 48h4" stroke="#a06a40" stroke-width="2"/><rect x="6" y="32" width="4" height="22" fill="#a06a40"/><path d="M12 26V14l10 4v8z" fill="#fff" stroke="#ff8fab" stroke-width="2"/><path d="M22 26V18l9 -4v12z" fill="#fff" stroke="#8fd3f4" stroke-width="2"/><path d="M44 26V12M44 12l-7 6" stroke="#5a4a5a" stroke-width="2.500"/><path d="M33 14l8 8l-3 3q-7 -2 -5 -11z" fill="#ffd23f"/>`)
  });
  Object.assign(NAMES, {
    juguetes:["los juguetes","צעצועים"], silla:["la silla","כיסא"], sillajardin:["la silla de jardín","כיסא גינה"], banqueta:["la banqueta","שרפרף"], puf:["el puf","פוף"], mecedora:["la mecedora","כיסא נדנדה"],
    reposera:["la reposera","כיסא נוח"], hamacaparaguaya:["la hamaca paraguaya","ערסל"], pileta:["la pileta","בריכה"], sombrilla:["la sombrilla","שמשייה"], mesajardin:["la mesa de jardín","שולחן גינה"], mesaratona:["la mesa ratona","שולחן סלון"], escritorio:["el escritorio","שולחן כתיבה"]
  });
  Object.assign(LANG_ES.market.prices, { cama:80, juguetes:30, silla:25, sillajardin:30, banqueta:20, puf:35, mecedora:65, reposera:55, hamacaparaguaya:85, pileta:160, sombrilla:45, mesajardin:60, mesaratona:45, escritorio:75 });
  Object.assign(LANG_ES.objetos, {
    silla:{e:"✨",l:[["¡Qué silla más cómoda!","איזה כיסא נוח!"],["Sentate vos también.","שבי גם את."]],q:{q:["¿Para qué es la silla?","בשביל מה הכיסא?"],o:["Para sentarse.","Para volar.","Para cocinar."],r:["¡Claro! Estoy re cómodo.","ברור! ממש נוח לי."]}},
    sillajardin:{e:"🌼",l:[["Acá se escuchan los pájaros.","פה שומעים את הציפורים."],["Me quedo un rato al sol.","אני נשאר קצת בשמש."]],q:{q:["¿Dónde va la silla de jardín?","איפה שמים את כיסא הגינה?"],o:["Afuera.","En la heladera.","En el techo."],r:["¡Sí, al aire libre!","כן, באוויר הפתוח!"]}},
    banqueta:{e:"✨",l:[["Es chiquita, pero alcanza.","הוא קטן, אבל מספיק."],["Me subo a la banqueta.","אני עולה על השרפרף."]],q:{q:["La banqueta no tiene…","לשרפרף אין..."],o:["respaldo","patas","color"],r:["¡Exacto! No me puedo apoyar.","בדיוק! אי אפשר להישען."]}},
    puf:{e:"💙",l:[["¡Me hundo en el puf!","אני שוקע בפוף!"],["De acá no me levanto más.","מפה אני לא קם יותר."]],q:{q:["¿Cómo es el puf?","איך הפוף?"],o:["Blandito.","Duro.","Mojado."],r:["Blandito como un mochi.","רך כמו מוצ'י."]}},
    mecedora:{e:"💤",l:[["Para adelante y para atrás…","קדימה ואחורה..."],["Mi abuela tenía una igual.","לסבתא שלי היה אחד כזה."]],q:{q:["¿Cómo se mueve la mecedora?","איך זז כיסא הנדנדה?"],o:["Para adelante y para atrás.","Para arriba.","No se mueve."],r:["Me está dando sueño…","זה עושה לי חשק לישון..."]}},
    reposera:{e:"☀️",l:[["¡Esto es vida!","אלה חיים!"],["¿Me ponés protector solar?","תשימי לי קרם הגנה?"]],q:{q:["¿Qué hago en la reposera?","מה אני עושה בכיסא הנוח?"],o:["Tomo sol.","Lavo los platos.","Manejo un colectivo."],r:["Y no pienso hacer nada más.","ואני לא מתכוון לעשות שום דבר אחר."]}},
    hamacaparaguaya:{e:"💤",l:[["¡Qué paz! Me duermo una siesta.","איזו שלווה! אני הולך לנמנם."],["Despacito, que me caigo.","לאט לאט, שלא אפול."]],q:{q:["¿Dónde duermo la siesta?","איפה אני ישן צהריים?"],o:["En la hamaca paraguaya.","En la heladera.","En el horno."],r:["Shh… cinco minutitos más.","ששש... עוד חמש דקות."]}},
    pileta:{e:"💦",l:[["¡Al agua, pato!","קפיצה למים! (ביטוי)"],["¡El agua está hermosa!","המים נהדרים!"]],q:{q:["¿Cómo está el agua?","איך המים?"],o:["¡Está fresquita!","Está enojada.","Está de oferta."],r:["¡Metete, dale!","תיכנסי, נו!"]}},
    sombrilla:{e:"☀️",l:[["A la sombra se está mejor.","בצל יותר נעים."],["¡Qué sol que hay hoy!","איזו שמש יש היום!"]],q:{q:["¿Para qué es la sombrilla?","בשביל מה השמשייה?"],o:["Para tener sombra.","Para la sopa.","Para dormir."],r:["¡Así no me quemo!","ככה אני לא נשרף!"]}},
    mesajardin:{e:"🍋",l:[["¿Comemos afuera?","נאכל בחוץ?"],["Traé la limonada.","תביאי את הלימונדה."]],q:{q:["¿Dónde comemos hoy?","איפה אוכלים היום?"],o:["Afuera, en el jardín.","Adentro del ropero.","Abajo de la cama."],r:["¡Me encanta comer afuera!","אני אוהב לאכול בחוץ!"]}},
    mesaratona:{e:"☕",l:[["Dejé el café en la mesa ratona.","השארתי את הקפה על שולחן הסלון."],["¡Cuidado con el dedito del pie!","זהירות על האצבע ברגל!"]],q:{q:["¿Qué hay en la mesa ratona?","מה יש על שולחן הסלון?"],o:["Libros y una taza.","Un ratón.","Un colectivo."],r:["Se llama ratona, pero no hay ratones.","קוראים לו 'של עכבר', אבל אין שם עכברים."]}}
  });
  // where the pet ends up on each seat: up = feet above the bottom of the drawing (part of its height), k = pet size, pose
  LANG_ES.asientos = {
    silla:{up:.3,k:.62}, sillajardin:{up:.32,k:.62}, banqueta:{up:.42,k:.6}, puf:{up:.34,k:.74}, mecedora:{up:.3,k:.66,pose:"meced"}, sillon:{up:.26,k:.74}, sofa:{up:.26,k:.8}, banco:{up:.36,k:.72}, almohadon:{up:.4,k:.8}, hamaca:{up:.3,k:.6,pose:"meced"},
    reposera:{up:.38,k:.74,pose:"acostado"}, hamacaparaguaya:{up:.3,k:.6,pose:"colgado"}, pileta:{up:.3,k:.62,pose:"nada"}
  };
  LANG_ES.meSiento = { def:n=>[`Me siento en ${n}.`,"אני מתיישב/ת לנוח."], reposera:["Me acuesto en la reposera.","אני נשכב/ת על כיסא הנוח."], hamacaparaguaya:["Me acuesto en la hamaca paraguaya.","אני נשכב/ת בערסל."], pileta:["¡Me meto en la pileta!","אני נכנס/ת לבריכה!"], almohadon:["Me siento en el almohadón.","אני מתיישב/ת על הכרית."] };
  LANG_ES.casa = {
    base:[["heladera",30,50,"להאכיל"],["banadera",70,52,"לרחוץ"],["juguetes",14,76,"לשחק"],["cama",84,77,"לישון"],["ropero",50,49,"להתלבש"]],
    // the rooms stand in a row; the attic is up the stairs
    fila:["terraza","altillo","bano","dormitorio","sala","cocina","jardin","quincho"], ic:{terraza:"🌇",altillo:"🪟",bano:"🛁",dormitorio:"🛏️",sala:"🛋️",cocina:"🍳",jardin:"🌳",quincho:"🔥"}
  };
})();

// ================= Spanish of the big island =================
LANG_ES.isla = {
  sitios:[["home","home","Mi casa","הבית שלי"],["teahouse","teahouse","La casa de té","בית התה: חזרות"],["ramen","ramen","El ramen de Kenji","דוכן הראמן"],["pond","pond","El estanque","בריכת הקוי: דיג מילים"],["bamboo","bamboo","El bosque de bambú","יער הבמבוק: סיפורים"],["temple","temple","El templo","המקדש: שיחה"],["market","market","El mercado","השוק"],["barrio","barrio","El barrio","השכונה: לבקר חברים"],["club","mate","El club del mate","מועדון המאטה: האזנה"],["plaza","plaza","La plaza","הכיכר: משחק זיכרון"],["playa","playa","La playa","החוף: ציד אוצרות"],
    ["juegos","juegos","El salón de juegos","חדר המשחקים: משחקי מילים"],["heladeria","heladeria","La heladería","הגלידרייה"],["granja","granja","La granja","החווה: חיות"],["bici","bici","La bicicletería","השכרת אופניים"],["muelle","muelle","El muelle","המזח: השכרת סירה"],["faro","faro","El faro","המגדלור (בסירה)"]],
  fuentes:{f1:["la fuente del norte","המזרקה הצפונית"],f2:["la fuente del sur","המזרקה הדרומית"],f3:["la fuente del este","המזרקה המזרחית"]},
  agua:["No sé nadar tan lejos. ¿Alquilamos un bote en el muelle?","אני לא יודע/ת לשחות כל כך רחוק. נשכור סירה במזח?"],
  sube:["¡Todos a bordo!","כולם לסיפון!"], baja:["¡Tierra firme!","יבשה!"], pedal:["¡A pedalear!","יוצאים לרכוב!"],
  dir:{r:"a la derecha",l:"a la izquierda",u:"para arriba",d:"para abajo"}, dirHe:{r:"ימינה",l:"שמאלה",u:"למעלה",d:"למטה"},
  cartel:["¿Para dónde vamos?","לאן הולכים?"],
  mision:{ es:a=>a.length<3?`Andá primero a ${a[0]} y después a ${a[1]}.`:`Andá primero a ${a[0]}, después a ${a[1]} y al final a ${a[2]}.`, he:a=>`קודם: ${a[0]}. אחר כך: ${a[1]}.${a[2]?` בסוף: ${a[2]}.`:""}`, ok:["¡Llegamos! ¿Y ahora?","הגענו! ועכשיו?"], fin:["¡Paseo completo! No nos perdimos.","סיימנו את הטיול! לא הלכנו לאיבוד."] },
  estrella:["¡Todas las estrellas de hoy!","כל הכוכבים של היום!"],
  deseo:[["Quiero viajar a la Argentina.","אני רוצה לטוס לארגנטינה."],["Ojalá que mañana haya sol.","הלוואי שמחר תהיה שמש."],["Quiero hablar castellano re bien.","אני רוצה לדבר ספרדית ממש טוב."],["Ojalá que todos estén bien.","הלוואי שכולם יהיו בסדר."],["Quiero comer un helado gigante.","אני רוצה לאכול גלידה ענקית."],["Ojalá que nos veamos pronto.","הלוואי שניפגש בקרוב."]]
};
LANG_ES.alquiler = {
  tiempo:[["una hora","שעה",4,1],["tres horas","שלוש שעות",8,3],["todo el día","כל היום",12,14]], cuanto:["¿Por cuánto tiempo?","לכמה זמן?"],
  bici:{ npc:"pancho", t:"La bicicletería", he:"השכרת אופניים", ya:["Ya tenés una bici. ¡Disfrutala!","כבר יש לך אופניים. תיהני!"], fin:["¡Listo! Ponete el casco y andá con cuidado.","מוכן! שימי קסדה וסעי בזהירות."],
    q:[{q:["¡Hola! ¿Qué necesitás?","היי! מה את צריכה?"],o:["Quiero alquilar una bici.","Quiero alquilar una sopa.","Tengo cinco años."]},{q:["¿Sabés andar en bici?","את יודעת לרכוב על אופניים?"],o:["Sí, desde chica.","Sí, con leche.","No, son las tres."]},{q:["¿Qué bici te gusta más?","איזה אופניים את אוהבת יותר?"],o:["La roja, me encanta.","La semana que viene.","Mi hermano también."]},{q:["Los frenos andan bien. ¿Probamos?","הבלמים עובדים טוב. ננסה?"],o:["Dale, vamos a probar.","No, gracias, ya comí.","Está nublado."]}] },
  bote:{ npc:"olga", t:"El muelle", he:"השכרת סירה", ya:["El bote es tuyo. Tocá el agua y salimos.","הסירה שלך. לחצי על המים ויוצאים."], fin:["¡Listo! Ponete el salvavidas. El faro está en la isla del lago.","מוכן! שימי חגורת הצלה. המגדלור נמצא על האי שבאגם."],
    q:[{q:["¡Buenas! ¿Querés salir a navegar?","אהלן! רוצה לצאת לשוט?"],o:["Sí, quiero un bote, por favor.","Sí, quiero un bife, por favor.","No, es azul."]},{q:["¿Sabés remar?","את יודעת לחתור?"],o:["Más o menos, voy despacio.","Más o menos, son verdes.","Ayer a la noche."]},{q:["Hoy hay un poco de viento. ¿Te animás?","היום יש קצת רוח. יש לך אומץ?"],o:["¡Obvio, me animo!","¡Obvio, es martes!","Con papas fritas."]},{q:["¿Para dónde vas a navegar?","לאן תשוטי?"],o:["Voy hasta el faro.","Voy a los treinta años.","Voy de madera."]}] }
};
LANG_ES.helados = {
  gustos:{frutilla:["frutilla","תות","#ff8fab"],chocolate:["chocolate","שוקולד","#7a4a2a"],dulce:["dulce de leche","דולסה דה לצ'ה","#d99a4a"],limon:["limón","לימון","#fff08a"],menta:["menta","מנטה","#9ddcb5"],vainilla:["vainilla","וניל","#fff3d6"],arandano:["arándano","אוכמניות","#8f86e8"],naranja:["naranja","תפוז","#ffb45c"]},
  en:{cucurucho:["un cucurucho","גביע"],vasito:["un vasito","כוסית"]}, bochas:["","una bocha","dos bochas","tres bochas"], bochasHe:["","כדור אחד","שני כדורים","שלושה כדורים"],
  es:(e,n,g)=>`Quiero ${e} con ${n}: ${g}.`, he:(e,n,g)=>`אני רוצה ${e} עם ${n}: ${g}.`,
  ok:[["¡Mmm, qué rico! Gracias.","מממ, איזה טעים! תודה."],["¡Justo lo que quería!","בדיוק מה שרציתי!"]], no:["Mmm, no era así. Escuchá otra vez.","ממ, לא ככה. הקשיבי שוב."]
};
LANG_ES.granja = {
  animales:[["la vaca","פרה","🐄","muu"],["la oveja","כבשה","🐑","bee"],["el chancho","חזיר","🐖","oinc oinc"],["la gallina","תרנגולת","🐔","co co co"],["el gallo","תרנגול","🐓","quiquiriquí"],["el pato","ברווז","🦆","cuac cuac"],["el caballo","סוס","🐎","iiii"],["el perro","כלב","🐕","guau guau"],["el gato","חתול","🐈","miau"],["el conejo","ארנב","🐇",""],["la cabra","עז","🐐","mee"]],
  pl:{vaca:"vacas",oveja:"ovejas",chancho:"chanchos",gallina:"gallinas",gallo:"gallos",pato:"patos",caballo:"caballos",perro:"perros",gato:"gatos",conejo:"conejos",cabra:"cabras"}
};
LANG_ES.faro = {
  cosas:[["el barco","הסירה","⛵"],["el pez","הדג","🐟"],["la nube","הענן","☁️"],["el pájaro","הציפור","🐦"],["la estrella","הכוכב","⭐"],["el globo","הבלון","🎈"],["la ballena","הלווייתן","🐋"],["el sol","השמש","☀️"]],
  donde:{l:["a la izquierda","משמאל"],r:["a la derecha","מימין"],u:["arriba","למעלה"],d:["abajo","למטה"]}
};
LANG_ES.juegos = {
  fotos:["¿Quién es?","מי בתמונה?"],
  tarjetas:["Las tarjetas","כרטיסיות"], memo:["El Memotest","משחק הזיכרון"], arrastrar:["Unir palabras","להתאים מילים"],
  hi:["¿A qué jugamos hoy?","במה נשחק היום?"], bien:["¡Muy bien! ¿Jugamos otra?","כל הכבוד! עוד משחק?"]
};
