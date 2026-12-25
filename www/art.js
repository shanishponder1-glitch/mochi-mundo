// All drawings are inline SVG strings, drawn in code.
const ART = (() => {
const C = {
  rice:"#fffaf0", riceLine:"#eadfcb", nori:"#2f3b33", salmon:"#ff8f6b", salmonStripe:"#ffd2c0",
  tuna:"#e2475c", tamago:"#ffd65a", ebi:"#ff9f80", cheek:"#ffb3c1", ink:"#3a2a2a"
};
const BODY_COLORS = {rosa:"#ffc9d6", verde:"#c8e6b5", blanco:"#fbf7f0", celeste:"#c4e2f7", amarillo:"#ffe7a3", violeta:"#dccbf3", naranja:"#ffcfa1"};

// ---------- face ----------
function face(cx, cy, p, mood){
  const sad = mood==="sad", sleepy = mood==="sleepy", happy = mood==="happy";
  const dx = 13; let eyes="";
  const st = p.eyes||"brillo";
  if(sleepy) eyes = `<path d="M${cx-dx-5} ${cy} q5 3 10 0M${cx+dx-5} ${cy} q5 3 10 0" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  else if(happy || st==="feliz") eyes = `<path d="M${cx-dx-5} ${cy+2} q5 -7 10 0M${cx+dx-5} ${cy+2} q5 -7 10 0" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  else if(st==="punto") eyes = `<circle cx="${cx-dx}" cy="${cy}" r="3.2" fill="${C.ink}"/><circle cx="${cx+dx}" cy="${cy}" r="3.2" fill="${C.ink}"/>`;
  else eyes = `<ellipse cx="${cx-dx}" cy="${cy}" rx="5" ry="6" fill="${C.ink}"/><ellipse cx="${cx+dx}" cy="${cy}" rx="5" ry="6" fill="${C.ink}"/><circle cx="${cx-dx+1.8}" cy="${cy-2.4}" r="2" fill="#fff"/><circle cx="${cx+dx+1.8}" cy="${cy-2.4}" r="2" fill="#fff"/><circle cx="${cx-dx-1.6}" cy="${cy+2}" r="0.9" fill="#fff"/><circle cx="${cx+dx-1.6}" cy="${cy+2}" r="0.9" fill="#fff"/>`;
  const mouth = sad ? `<path d="M${cx-4} ${cy+12} q4 -4 8 0" stroke="${C.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : happy ? `<path d="M${cx-5} ${cy+8} q5 7 10 0z" fill="#d9506a"/>`
    : `<path d="M${cx-5} ${cy+8} q2.5 3 5 0 q2.5 3 5 0" stroke="${C.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const tear = sad ? `<path d="M${cx+dx+5} ${cy+4} q3 5 0 8 q-3 -3 0 -8z" fill="#8fd0ff"/>` : "";
  const brows = sad ? `<path d="M${cx-dx-5} ${cy-9} l8 3M${cx+dx+5} ${cy-9} l-8 3" stroke="${C.ink}" stroke-width="1.8" stroke-linecap="round"/>` : "";
  const ck = p.cheeks||C.cheek;
  return `${brows}${eyes}<ellipse cx="${cx-dx-7}" cy="${cy+7}" rx="5.5" ry="3.3" fill="${ck}" opacity=".8"/><ellipse cx="${cx+dx+7}" cy="${cy+7}" rx="5.5" ry="3.3" fill="${ck}" opacity=".8"/>${mouth}${tear}`;
}

// ---------- pet bodies (viewBox 0 0 120 130) ----------
function limbs(fill, stroke){
  return `<ellipse cx="44" cy="117" rx="9" ry="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><ellipse cx="76" cy="117" rx="9" ry="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
  <ellipse cx="17" cy="86" rx="6" ry="8" fill="${fill}" stroke="${stroke}" stroke-width="1.5" transform="rotate(20 17 86)"/><ellipse cx="103" cy="86" rx="6" ry="8" fill="${fill}" stroke="${stroke}" stroke-width="1.5" transform="rotate(-20 103 86)"/>`;
}
const TOPPINGS = {
  salmon: `<path d="M14 52 Q20 22 60 20 Q102 22 106 52 Q60 62 14 52z" fill="${C.salmon}"/><path d="M30 30 q14 10 10 26M52 23 q12 12 8 32M74 23 q10 14 4 32M94 31 q6 10 -2 23" stroke="${C.salmonStripe}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  atun: `<path d="M14 52 Q20 22 60 20 Q102 22 106 52 Q60 62 14 52z" fill="${C.tuna}"/><path d="M36 28 q10 10 6 24M66 24 q8 12 4 28" stroke="#f07a8a" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  tamago: `<path d="M14 54 Q14 26 60 24 Q106 26 106 54 Q60 60 14 54z" fill="${C.tamago}"/><rect x="50" y="22" width="20" height="78" rx="3" fill="${C.nori}"/>`,
  langostino: `<path d="M14 52 Q20 22 60 20 Q102 22 106 52 Q60 62 14 52z" fill="${C.ebi}"/><path d="M28 34 h64M24 44 h72M36 26 h48" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M98 30 q14 -10 12 -22 q-8 8 -14 6z" fill="${C.ebi}"/>`,
  palta: `<path d="M16 52 Q22 26 60 24 Q98 26 104 52 Q60 60 16 52z" fill="#a8cf6a"/><path d="M24 46 Q60 34 96 46" stroke="#7aa63e" stroke-width="3" fill="none"/>`
};
function pet(p, mood, extra){
  p = p||{}; mood = mood||"ok";
  const base = p.base||"nigiri";
  let body="", fx=60, fy=78, headTop=22;
  if(base==="nigiri"){
    body = `${limbs(C.rice,C.riceLine)}<rect x="16" y="44" width="88" height="72" rx="34" fill="${C.rice}" stroke="${C.riceLine}" stroke-width="2"/>
      <g fill="${C.riceLine}"><ellipse cx="30" cy="100" rx="3" ry="1.6"/><ellipse cx="90" cy="98" rx="3" ry="1.6"/><ellipse cx="84" cy="108" rx="3" ry="1.6"/><ellipse cx="36" cy="109" rx="3" ry="1.6"/></g>
      ${TOPPINGS[p.top||"salmon"]||TOPPINGS.salmon}`;
    fy = 80;
  } else if(base==="onigiri"){
    body = `${limbs(C.rice,C.riceLine)}<path d="M60 14 Q70 14 78 28 L106 90 Q112 116 88 118 H32 Q8 116 14 90 L42 28 Q50 14 60 14z" fill="${C.rice}" stroke="${C.riceLine}" stroke-width="2"/>
      <path d="M30 98 H90 Q100 118 84 118 H36 Q20 118 30 98z" fill="${C.nori}"/>${p.top&&p.top!=="nada"?`<circle cx="60" cy="40" r="6" fill="${({salmon:C.salmon,atun:C.tuna,tamago:C.tamago,langostino:C.ebi,palta:"#a8cf6a"})[p.top]||"#e2475c"}"/>`:""}`;
    fy = 72; headTop = 18;
  } else if(base==="maki"){
    const fill = ({salmon:C.salmon,atun:C.tuna,tamago:C.tamago,langostino:C.ebi,palta:"#a8cf6a"})[p.top]||"#9ccf6a";
    body = `${limbs(C.nori,"#1d2520")}<rect x="14" y="30" width="92" height="88" rx="20" fill="${C.nori}"/><ellipse cx="60" cy="32" rx="46" ry="14" fill="${C.rice}" stroke="${C.nori}" stroke-width="5"/><ellipse cx="60" cy="32" rx="15" ry="6" fill="${fill}"/>
      <rect x="24" y="56" width="72" height="50" rx="22" fill="${C.rice}"/>`;
    fy = 76; headTop = 18;
  } else { // mochi
    const col = BODY_COLORS[p.color]||BODY_COLORS.rosa;
    body = `${limbs(col,"rgba(0,0,0,.12)")}<path d="M60 26 C98 26 110 60 110 86 C110 112 90 120 60 120 C30 120 10 112 10 86 C10 60 22 26 60 26z" fill="${col}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>
      <ellipse cx="44" cy="44" rx="12" ry="6" fill="#fff" opacity=".55"/><g fill="#fff" opacity=".7"><circle cx="80" cy="40" r="1.4"/><circle cx="86" cy="48" r="1.2"/><circle cx="30" cy="70" r="1.2"/></g>`;
    fy = 76; headTop = 26;
  }
  const w = p.wear||{}, X = GEAR(), g = garment(base,fy), bk = X.back?.[w.back], bd = X.body?.[w.body];
  return `<svg viewBox="0 0 120 130" class="petsvg" xmlns="http://www.w3.org/2000/svg">
   <ellipse cx="60" cy="124" rx="40" ry="5" fill="rgba(0,0,0,.12)"/>
   <g class="body">${bk?.b||""}${body}${bd?bd(g,ART.TINT[w.tint]||ART.TINT.rojo):""}${bk?.f?bk.f(g):""}${face(fx,fy,p,mood)}
   ${w.neck?wearNeck(w.neck,fy):""}${w.face?wearFace(w.face,fx,fy):""}${w.hat?wearHat(w.hat,headTop):""}${X.hand?.[w.hand]||""}</g>
   ${extra||""}</svg>`;
}
// market.js adds more things to wear in ART.GEARX
const GEAR = () => (typeof ART==="undefined"||!ART.GEARX) ? {} : ART.GEARX;
// the lower half of each body, where shirts and dresses go
function garment(base, fy){
  const G = {
    nigiri:{y:95,l:18.6,r:101.4,b:116,p:"M18.6 95 Q60 104 101.4 95 A34 34 0 0 1 70 116 H50 A34 34 0 0 1 18.6 95z"},
    onigiri:{y:88,l:15,r:105,b:118,p:"M15 88 Q60 98 105 88 L106 90 Q112 116 88 118 H32 Q8 116 14 90z"},
    maki:{y:93,l:14,r:106,b:118,p:"M14 93 Q60 102 106 93 V98 A20 20 0 0 1 86 118 H34 A20 20 0 0 1 14 98z"},
    mochi:{y:93,l:10.7,r:109.3,b:120,p:"M10.7 93 Q60 102 109.3 93 C107 113 88 120 60 120 C32 120 13 113 10.7 93z"}
  }[base]||{y:fy+17,l:14,r:106,b:118,p:""};
  // half width of the body at a given height below the neckline
  const half = d => { const y=G.y+d, t=base==="nigiri"?10+Math.sqrt(Math.max(0,34*34-(y-82)**2)):base==="mochi"?49.5-Math.max(0,y-98)**1.55*.36:base==="maki"?(y<98?46:26+Math.sqrt(Math.max(0,400-(y-98)**2))):47-Math.max(0,y-104)**1.6*.25; return Math.max(8,t); };
  G.band = (d,h,c) => { const a=half(d+2)-.6, z=half(d+h)-.6; return `<path d="M${60-a} ${G.y+d} Q60 ${G.y+d+7} ${60+a} ${G.y+d} L${60+z} ${G.y+d+h} Q60 ${G.y+d+h+7} ${60-z} ${G.y+d+h}z" fill="${c}"/>`; };
  G.sides = c => `<path d="M${G.l} ${G.y} q8 3 13 3.6 V${G.b-6} Q${G.l+4} ${G.b-10} ${G.l} ${G.y}z M${G.r} ${G.y} q-8 3 -13 3.6 V${G.b-6} Q${G.r-4} ${G.b-10} ${G.r} ${G.y}z" fill="${c}"/>`;
  return G;
}
function wearHat(id, y){
  switch(id){
    case "monio": return `<path d="M42 ${y+4} l-14 -12 l2 18z M78 ${y+4} l14 -12 l-2 18z" fill="#ff6f91"/><circle cx="60" cy="${y+2}" r="7" fill="#ff8fab"/><path d="M42 ${y+4} l14 -4 M78 ${y+4} l-14 -4" stroke="#ff6f91" stroke-width="4"/>`;
    case "flor": return `<g transform="translate(86 ${y+4})">${[0,72,144,216,288].map(a=>`<ellipse rx="5" ry="8" cy="-7" fill="#ffc4d6" transform="rotate(${a})"/>`).join("")}<circle r="4" fill="#ffd65a"/></g>`;
    case "gorro": return `<path d="M26 ${y+18} Q28 ${y-16} 60 ${y-18} Q92 ${y-16} 94 ${y+18}z" fill="#7ec4ff"/><rect x="22" y="${y+12}" width="76" height="10" rx="5" fill="#5aa8ee"/><circle cx="60" cy="${y-20}" r="7" fill="#fff"/>`;
    case "sombrero": return `<ellipse cx="60" cy="${y+10}" rx="54" ry="10" fill="#f4d58d"/><path d="M36 ${y+10} Q38 ${y-16} 60 ${y-16} Q82 ${y-16} 84 ${y+10}z" fill="#f0c96b"/><rect x="37" y="${y+2}" width="46" height="6" fill="#e2475c"/>`;
    case "hachimaki": return `<rect x="16" y="${y+30}" width="88" height="9" rx="4" fill="#fff" stroke="#e2475c" stroke-width="1.5"/><circle cx="60" cy="${y+34.5}" r="3.5" fill="#e2475c"/><path d="M104 ${y+34} l10 -6 l-2 10z" fill="#fff" stroke="#e2475c"/>`;
    case "corona": return `<path d="M36 ${y+8} l6 -20 l9 12 l9 -18 l9 18 l9 -12 l6 20z" fill="#ffd65a" stroke="#e0a800" stroke-width="1.5"/>`;
    case "orejas": return `<path d="M30 ${y+14} l-4 -26 l18 14z M90 ${y+14} l4 -26 l-18 14z" fill="#fff" stroke="#f0a0b5" stroke-width="2"/><path d="M31 ${y+8} l-2 -12 l8 7z M89 ${y+8} l2 -12 l-8 7z" fill="#ffc4d6"/>`;
    case "boina": return `<path d="M24 ${y+12} Q16 ${y-10} 58 ${y-12} Q104 ${y-12} 98 ${y+8} Q80 ${y+16} 34 ${y+16}z" fill="#c83248"/><path d="M34 ${y+16} Q62 ${y+8} 92 ${y+10}" stroke="#8f1f33" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M60 ${y-12} q2 -7 7 -8" stroke="#8f1f33" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    case "galera": return `<ellipse cx="60" cy="${y+10}" rx="42" ry="7" fill="#2b2b3a"/><path d="M36 ${y+9} L33 ${y-20} H87 L84 ${y+9}z" fill="#3a3a4e"/><ellipse cx="60" cy="${y-20}" rx="27" ry="5" fill="#4a4a60"/><path d="M35 ${y+1} Q60 ${y+8} 85 ${y+1} V${y+8} Q60 ${y+14} 35.6 ${y+8}z" fill="#e2475c"/>`;
  } return GEAR().hat?.[id]?.(y)||"";
}
function wearNeck(id, fy){
  const y = fy+20;
  if(id==="capa") return `<path d="M20 ${y-2} Q4 ${y+16} 2 124 Q14 118 22 124 L30 ${y+4}z M100 ${y-2} Q116 ${y+16} 118 124 Q106 118 98 124 L90 ${y+4}z" fill="#e2475c"/><path d="M22 ${y-2} Q60 ${y+12} 98 ${y-2}" stroke="#e2475c" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="60" cy="${y+6}" r="6" fill="#ffd23f" stroke="#e0a800"/>`;
  if(id==="bufanda") return `<path d="M22 ${y} Q60 ${y+12} 98 ${y} l0 8 Q60 ${y+20} 22 ${y+8}z" fill="#e2475c"/><rect x="74" y="${y+6}" width="10" height="20" rx="3" fill="#c83248"/>`;
  if(id==="mono") return `<path d="M60 ${y+4} l-14 -8 v16z M60 ${y+4} l14 -8 v16z" fill="#7ec4ff"/><circle cx="60" cy="${y+4}" r="4" fill="#5aa8ee"/>`;
  if(id==="collar") return `<path d="M30 ${y} Q60 ${y+10} 90 ${y}" stroke="#9b7fe0" stroke-width="4" fill="none"/><circle cx="60" cy="${y+8}" r="5" fill="#ffd65a" stroke="#e0a800"/>`;
  return GEAR().neck?.[id]?.(y)||"";
}
function wearFace(id, fx, fy){
  if(id==="anteojos") return `<g fill="none" stroke="#3a2a2a" stroke-width="2"><circle cx="${fx-13}" cy="${fy}" r="9"/><circle cx="${fx+13}" cy="${fy}" r="9"/><path d="M${fx-4} ${fy} h8"/></g>`;
  if(id==="lentes") return `<g><rect x="${fx-25}" y="${fy-7}" width="20" height="13" rx="5" fill="#2b2b3a"/><rect x="${fx+5}" y="${fy-7}" width="20" height="13" rx="5" fill="#2b2b3a"/><path d="M${fx-5} ${fy-2} h10" stroke="#2b2b3a" stroke-width="2.5"/></g>`;
  return GEAR().face?.[id]?.(fx,fy)||"";
}

// ---------- residents ----------
const NPCS = {
  mochiAbuela:{name:"Doña Mochi", draw:()=>pet({base:"mochi",color:"blanco",eyes:"feliz",wear:{face:"anteojos"}},"happy",`<path d="M40 30 q20 -20 40 0" fill="#d8d8e8"/><circle cx="60" cy="16" r="9" fill="#d8d8e8"/>`)},
  chef:{name:"Kenji", draw:()=>pet({base:"onigiri",eyes:"punto",wear:{hat:"hachimaki"}},"ok")},
  tanuki:{name:"Don Tanuki", draw:()=>animal("#a07856","#f1e0c8","round")},
  kitsune:{name:"Lucía la kitsune", draw:()=>animal("#f39a4b","#fff3e4","fox")},
  neko:{name:"Michi", draw:()=>animal("#fff6ea","#ffd3a8","cat")},
  rana:{name:"Pepe", draw:()=>animal("#8fcf6a","#e9f7d9","frog")},
  usagi:{name:"Sofi", draw:()=>animal("#ffffff","#ffe9ef","bunny")},
  panda:{name:"Tomás", draw:()=>animal("#ffffff","#f2f2f2","panda")},
  maki:{name:"Martín", draw:()=>pet({base:"maki",top:"palta",eyes:"brillo",wear:{neck:"bufanda"}},"ok")},
  ramon:{name:"Don Ramón", draw:()=>animal("#9a9a9a","#ececec","round").replace("</svg>",`<path d="M28 44 q32 -40 64 0z" fill="#ffd23f"/><rect x="22" y="40" width="76" height="7" rx="3.5" fill="#f5c400"/><rect x="56" y="16" width="8" height="26" rx="3" fill="#f5c400"/></svg>`)},
  nigiri:{name:"Graciela", draw:()=>pet({base:"nigiri",top:"tamago",eyes:"feliz",wear:{hat:"flor"}},"happy")},
  coco:{name:"Coco", draw:()=>carpincho()},
  quique:{name:"Quique", draw:()=>pinguino()}
};
function carpincho(){ return `<svg viewBox="0 0 120 130" class="petsvg"><ellipse cx="60" cy="124" rx="42" ry="5" fill="rgba(0,0,0,.12)"/>
   <ellipse cx="42" cy="120" rx="10" ry="6" fill="#7a4e30"/><ellipse cx="78" cy="120" rx="10" ry="6" fill="#7a4e30"/>
   <ellipse cx="60" cy="90" rx="46" ry="34" fill="#a9744a"/><ellipse cx="32" cy="30" rx="8" ry="9" fill="#7a4e30"/><ellipse cx="88" cy="30" rx="8" ry="9" fill="#7a4e30"/>
   <path d="M28 46 Q28 26 60 26 Q92 26 92 46 V76 Q92 94 60 94 Q28 94 28 76z" fill="#b9824f"/><path d="M36 66 Q36 56 60 56 Q84 56 84 66 V78 Q84 92 60 92 Q36 92 36 78z" fill="#8a5a38"/>
   <circle cx="42" cy="48" r="4.5" fill="#3a2a2a"/><circle cx="78" cy="48" r="4.5" fill="#3a2a2a"/><circle cx="43.5" cy="46.5" r="1.5" fill="#fff"/><circle cx="79.5" cy="46.5" r="1.5" fill="#fff"/>
   <ellipse cx="52" cy="65" rx="3" ry="4" fill="#3a2a2a"/><ellipse cx="68" cy="65" rx="3" ry="4" fill="#3a2a2a"/><path d="M50 79 q10 7 20 0" stroke="#3a2a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
   <circle cx="60" cy="19" r="9" fill="#ff9a3c"/><path d="M60 10 q6 -7 12 -3 q-4 6 -12 3z" fill="#5bbf6a"/></svg>`; }
function pinguino(){ return `<svg viewBox="0 0 120 130" class="petsvg"><ellipse cx="60" cy="124" rx="36" ry="5" fill="rgba(0,0,0,.12)"/>
   <path d="M22 72 Q4 88 14 104 Q24 100 30 88z M98 72 Q116 88 106 104 Q96 100 90 88z" fill="#2f4a78"/>
   <path d="M60 14 C94 14 100 52 100 82 C100 112 82 120 60 120 C38 120 20 112 20 82 C20 52 26 14 60 14z" fill="#3a5a90"/>
   <path d="M60 40 C70 28 90 34 88 58 C94 80 92 114 60 114 C28 114 26 80 32 58 C30 34 50 28 60 40z" fill="#fff"/>
   <circle cx="47" cy="56" r="5" fill="#3a2a2a"/><circle cx="73" cy="56" r="5" fill="#3a2a2a"/><circle cx="48.6" cy="54" r="1.7" fill="#fff"/><circle cx="74.6" cy="54" r="1.7" fill="#fff"/>
   <path d="M50 66 Q60 60 70 66 Q60 78 50 66z" fill="#ff9a3c"/><ellipse cx="38" cy="68" rx="6" ry="3.5" fill="#ffb3c1"/><ellipse cx="82" cy="68" rx="6" ry="3.5" fill="#ffb3c1"/>
   <ellipse cx="46" cy="121" rx="12" ry="5" fill="#ff9a3c"/><ellipse cx="74" cy="121" rx="12" ry="5" fill="#ff9a3c"/><path d="M26 84 Q60 98 94 84 l0 9 Q60 107 26 93z" fill="#e2475c"/></svg>`; }
// little animals that live at home
function mascota(id){
  if(id==="churro") return `<svg viewBox="0 0 120 130" class="petsvg"><ellipse cx="60" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.12)"/><path d="M92 92 Q112 84 106 66" stroke="#e8b47a" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="100" rx="34" ry="22" fill="#e8b47a"/><ellipse cx="44" cy="119" rx="9" ry="6" fill="#fff6ea"/><ellipse cx="78" cy="119" rx="9" ry="6" fill="#fff6ea"/>
    <circle cx="52" cy="66" r="30" fill="#f3c790"/><path d="M26 46 Q10 56 18 86 Q30 82 32 58z M78 46 Q94 56 86 86 Q74 82 72 58z" fill="#a9744a"/><ellipse cx="52" cy="78" rx="16" ry="12" fill="#fff6ea"/><circle cx="42" cy="62" r="4" fill="#3a2a2a"/><circle cx="62" cy="62" r="4" fill="#3a2a2a"/><ellipse cx="52" cy="73" rx="5" ry="3.5" fill="#3a2a2a"/><path d="M46 80 q6 5 12 0" stroke="#3a2a2a" stroke-width="2" fill="none"/><path d="M50 83 q2 9 6 0z" fill="#ff8fab"/><path d="M32 92 Q52 102 72 92" stroke="#e2475c" stroke-width="5" fill="none"/><circle cx="52" cy="99" r="4" fill="#ffd23f"/></svg>`;
  return `<svg viewBox="0 0 120 130" class="petsvg"><ellipse cx="60" cy="124" rx="34" ry="5" fill="rgba(0,0,0,.12)"/><path d="M90 104 Q116 96 104 66 Q102 58 94 62" stroke="#c9b8e8" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="102" rx="32" ry="20" fill="#dccbf3"/><ellipse cx="44" cy="119" rx="8" ry="5" fill="#fff"/><ellipse cx="76" cy="119" rx="8" ry="5" fill="#fff"/>
    <path d="M28 54 L30 26 L50 42z M84 54 L82 26 L62 42z" fill="#dccbf3"/><path d="M33 44 L34 33 L43 41z M79 44 L78 33 L69 41z" fill="#ffc4d6"/><ellipse cx="56" cy="66" rx="32" ry="27" fill="#e9defa"/><circle cx="44" cy="64" r="4.5" fill="#3a2a2a"/><circle cx="68" cy="64" r="4.5" fill="#3a2a2a"/><circle cx="45.5" cy="62.5" r="1.5" fill="#fff"/><circle cx="69.5" cy="62.5" r="1.5" fill="#fff"/><path d="M53 73 h6 l-3 3z" fill="#ff8fab"/><path d="M50 79 q3 3 6 -1 q3 4 6 1" stroke="#3a2a2a" stroke-width="1.8" fill="none"/><path d="M20 70 h13M20 77 h13M79 70 h13M79 77 h13" stroke="#b9a2dd" stroke-width="1.5"/></svg>`; }
function animal(fur, belly, kind){
  let ears = "";
  if(kind==="fox") ears = `<path d="M28 40 L22 6 L52 28z M92 40 L98 6 L68 28z" fill="${fur}"/><path d="M30 30 L27 14 L42 26z M90 30 L93 14 L78 26z" fill="#3a2a2a"/>`;
  else if(kind==="cat") ears = `<path d="M26 44 L28 12 L52 30z M94 44 L92 12 L68 30z" fill="${fur}" stroke="#e6d6c0" stroke-width="2"/><path d="M32 36 L33 22 L44 30z" fill="#ffb3c1"/>`;
  else if(kind==="frog") ears = `<circle cx="38" cy="30" r="14" fill="${fur}"/><circle cx="82" cy="30" r="14" fill="${fur}"/>`;
  else if(kind==="bunny") ears = `<ellipse cx="44" cy="22" rx="9" ry="24" fill="${fur}" stroke="#eee" stroke-width="2"/><ellipse cx="76" cy="22" rx="9" ry="24" fill="${fur}" stroke="#eee" stroke-width="2"/><ellipse cx="44" cy="24" rx="4" ry="16" fill="#ffc4d6"/><ellipse cx="76" cy="24" rx="4" ry="16" fill="#ffc4d6"/>`;
  else if(kind==="panda") ears = `<circle cx="30" cy="40" r="12" fill="#333"/><circle cx="90" cy="40" r="12" fill="#333"/>`;
  else ears = `<circle cx="32" cy="30" r="11" fill="${fur}"/><circle cx="88" cy="30" r="11" fill="${fur}"/><circle cx="32" cy="30" r="5" fill="#5a4030"/><circle cx="88" cy="30" r="5" fill="#5a4030"/>`;
  const mask = kind==="panda" ? `<ellipse cx="46" cy="66" rx="10" ry="12" fill="#333" transform="rotate(-20 46 66)"/><ellipse cx="74" cy="66" rx="10" ry="12" fill="#333" transform="rotate(20 74 66)"/>` : kind==="round" ? `<ellipse cx="45" cy="66" rx="14" ry="10" fill="#5a4030"/><ellipse cx="75" cy="66" rx="14" ry="10" fill="#5a4030"/>` : "";
  const eyes = kind==="frog" ? `<circle cx="38" cy="30" r="5" fill="#3a2a2a"/><circle cx="82" cy="30" r="5" fill="#3a2a2a"/><circle cx="39.5" cy="28.5" r="1.6" fill="#fff"/><circle cx="83.5" cy="28.5" r="1.6" fill="#fff"/>`
    : `<circle cx="47" cy="65" r="4.5" fill="${kind==="round"||kind==="panda"?"#fff":"#3a2a2a"}"/><circle cx="73" cy="65" r="4.5" fill="${kind==="round"||kind==="panda"?"#fff":"#3a2a2a"}"/>${kind==="round"||kind==="panda"?`<circle cx="47" cy="65" r="2.6" fill="#3a2a2a"/><circle cx="73" cy="65" r="2.6" fill="#3a2a2a"/>`:""}`;
  const whisk = kind==="cat" ? `<path d="M22 76 h14M22 82 h14M84 76 h14M84 82 h14" stroke="#c8b8a0" stroke-width="1.5"/>` : "";
  return `<svg viewBox="0 0 120 130" class="petsvg"><ellipse cx="60" cy="124" rx="38" ry="5" fill="rgba(0,0,0,.12)"/>
   ${ears}<ellipse cx="60" cy="86" rx="44" ry="40" fill="${fur}" stroke="rgba(0,0,0,.08)" stroke-width="2"/><ellipse cx="60" cy="100" rx="26" ry="20" fill="${belly}"/>
   ${mask}${eyes}<ellipse cx="60" cy="76" rx="4" ry="3" fill="#3a2a2a"/><path d="M54 82 q6 5 12 0" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round"/>${whisk}
   <ellipse cx="34" cy="80" rx="6" ry="3.5" fill="#ffb3c1" opacity=".7"/><ellipse cx="86" cy="80" rx="6" ry="3.5" fill="#ffb3c1" opacity=".7"/>
   <ellipse cx="44" cy="122" rx="10" ry="6" fill="${fur}"/><ellipse cx="76" cy="122" rx="10" ry="6" fill="${fur}"/></svg>`;
}

// ---------- items (viewBox 0 0 60 60) ----------
const I = (s) => `<svg viewBox="0 0 60 60" class="item">${s}</svg>`;
const ball = c => `<circle cx="30" cy="32" r="20" fill="${c}"/><path d="M12 28 Q30 40 48 28" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/><circle cx="23" cy="22" r="4" fill="#fff" opacity=".5"/>`;
const balloon = c => `<ellipse cx="30" cy="24" rx="15" ry="18" fill="${c}"/><path d="M30 42 l-3 4 h6z" fill="${c}"/><path d="M30 46 q-5 6 0 12" stroke="#888" fill="none"/><ellipse cx="24" cy="17" rx="3.5" ry="5" fill="#fff" opacity=".5"/>`;
const kite = c => `<path d="M30 4 L48 24 L30 46 L12 24z" fill="${c}"/><path d="M30 4 V46 M12 24 H48" stroke="#fff" stroke-width="1.5" opacity=".7"/><path d="M30 46 q6 4 0 8 q-6 4 0 6" stroke="#888" fill="none"/>`;
const COLORS = {rojo:"#ef4b5c",azul:"#4b8cef",verde:"#5bbf6a",amarillo:"#ffd23f",rosa:"#ff8fbf",violeta:"#9b7fe0",naranja:"#ff9a3c",blanco:"#f4f4f4",negro:"#333"};
const ITEMS = {
  // food
  agua:I(`<path d="M20 12 h20 l-3 40 h-14z" fill="#cfeeff" stroke="#8cc8ee" stroke-width="2"/><path d="M22 28 h16 l-1.4 22 h-13z" fill="#7ec4ff"/>`),
  arroz:I(`<path d="M8 30 h44 q-2 20 -22 22 q-20 -2 -22 -22z" fill="#e2475c"/><ellipse cx="30" cy="30" rx="22" ry="8" fill="#fff"/><path d="M18 28 q12 -14 24 0" fill="#fff"/><path d="M40 6 l-6 24M46 8 l-10 22" stroke="#8a5a3a" stroke-width="2.5"/>`),
  manzana:I(`<path d="M30 18 C14 10 6 26 12 40 C18 54 26 52 30 50 C34 52 42 54 48 40 C54 26 46 10 30 18z" fill="#ef4b5c"/><path d="M30 18 q0 -8 4 -12" stroke="#7a4a2a" stroke-width="2.5" fill="none"/><path d="M33 12 q8 -6 12 0 q-6 4 -12 0z" fill="#5bbf6a"/>`),
  banana:I(`<path d="M10 16 Q14 46 48 48 Q52 44 48 42 Q22 38 18 14z" fill="#ffd23f" stroke="#e0b020" stroke-width="2"/><path d="M10 16 l-2 -4 l6 2z" fill="#7a5a2a"/>`),
  pan:I(`<path d="M8 34 Q8 16 30 16 Q52 16 52 34 Q52 46 30 46 Q8 46 8 34z" fill="#e8a75a"/><path d="M20 24 l4 6M30 22 l4 6M40 24 l4 6" stroke="#c07a30" stroke-width="2.5" stroke-linecap="round"/>`),
  leche:I(`<path d="M18 16 l6 -8 h12 l6 8 v36 h-24z" fill="#fff" stroke="#9cc8ee" stroke-width="2"/><rect x="18" y="26" width="24" height="14" fill="#7ec4ff"/>`),
  onigiri:I(`<path d="M30 8 Q36 8 40 16 L52 42 Q54 52 44 52 H16 Q6 52 8 42 L20 16 Q24 8 30 8z" fill="#fff" stroke="#e6dccb" stroke-width="2"/><rect x="18" y="36" width="24" height="16" fill="#2f3b33"/>`),
  mochi:I(`<ellipse cx="30" cy="36" rx="20" ry="15" fill="#ffc9d6"/><ellipse cx="30" cy="30" rx="16" ry="11" fill="#ffd9e3"/><ellipse cx="24" cy="26" rx="5" ry="2.5" fill="#fff" opacity=".6"/>`),
  ramen:I(`<path d="M6 28 h48 q-2 22 -24 24 q-22 -2 -24 -24z" fill="#ff9a3c"/><ellipse cx="30" cy="28" rx="24" ry="7" fill="#ffe0a8"/><circle cx="22" cy="27" r="5" fill="#fff"/><circle cx="22" cy="27" r="2.4" fill="#ffd23f"/><path d="M38 6 l-4 24M44 8 l-8 22" stroke="#8a5a3a" stroke-width="2.5"/>`),
  helado:I(`<path d="M18 30 L30 56 L42 30z" fill="#e8a75a"/><circle cx="24" cy="24" r="10" fill="#ffc9d6"/><circle cx="36" cy="24" r="10" fill="#c4e2f7"/><circle cx="30" cy="14" r="9" fill="#fff3c4"/>`),
  frutilla:I(`<path d="M30 52 C12 40 10 22 18 18 C24 14 36 14 42 18 C50 22 48 40 30 52z" fill="#ef4b5c"/><path d="M18 18 l6 -6 l6 4 l6 -4 l6 6z" fill="#5bbf6a"/><g fill="#ffe0a8"><circle cx="24" cy="28" r="1.3"/><circle cx="34" cy="26" r="1.3"/><circle cx="30" cy="36" r="1.3"/><circle cx="38" cy="34" r="1.3"/><circle cx="24" cy="38" r="1.3"/></g>`),
  durazno:I(`<circle cx="30" cy="34" r="19" fill="#ffb47a"/><path d="M30 16 q-4 18 0 36" stroke="#f08a50" stroke-width="2" fill="none"/><path d="M30 16 q8 -10 16 -4 q-8 6 -16 4z" fill="#5bbf6a"/>`),
  galletitas:I(`<circle cx="24" cy="32" r="15" fill="#d9a066"/><circle cx="36" cy="28" r="15" fill="#e8b47a"/><g fill="#6b3e1f"><circle cx="32" cy="24" r="2"/><circle cx="40" cy="30" r="2"/><circle cx="34" cy="34" r="2"/></g>`),
  te:I(`<path d="M12 22 h32 v14 q0 14 -16 14 q-16 0 -16 -14z" fill="#c8e6b5" stroke="#8cbf74" stroke-width="2"/><path d="M44 26 q10 0 8 8 q-2 6 -8 4" stroke="#8cbf74" stroke-width="3" fill="none"/><path d="M22 14 q3 -4 0 -8M30 14 q3 -4 0 -8" stroke="#bbb" stroke-width="2" fill="none"/>`),
  jugo:I(`<path d="M16 14 h28 l-4 40 h-20z" fill="#ffd9a1" stroke="#ffb45a" stroke-width="2"/><path d="M18 26 h24 l-3 26 h-18z" fill="#ff9a3c"/><path d="M34 14 l6 -10" stroke="#ef4b5c" stroke-width="3"/>`),
  torta:I(`<rect x="10" y="26" width="40" height="24" rx="4" fill="#ffe0a8"/><rect x="10" y="22" width="40" height="10" rx="5" fill="#ffc9d6"/><path d="M30 8 v14" stroke="#9b7fe0" stroke-width="3"/><path d="M30 4 q3 3 0 6 q-3 -3 0 -6z" fill="#ffd23f"/>`),
  alfajor:I(`<ellipse cx="30" cy="38" rx="22" ry="8" fill="#6b3e1f"/><rect x="8" y="28" width="44" height="10" fill="#e8c08a"/><ellipse cx="30" cy="28" rx="22" ry="8" fill="#7a4a2a"/><ellipse cx="24" cy="26" rx="6" ry="2" fill="#a06a40"/>`),
  empanada:I(`<path d="M6 40 Q30 4 54 40z" fill="#f0b860"/><path d="M8 40 h46" stroke="#d99a40" stroke-width="4" stroke-dasharray="4 3"/>`),
  dulcedeleche:I(`<path d="M14 18 h32 v32 q0 4 -4 4 h-24 q-4 0 -4 -4z" fill="#fff" stroke="#ddd" stroke-width="2"/><rect x="14" y="24" width="32" height="26" fill="#b5652a"/><rect x="12" y="12" width="36" height="8" rx="2" fill="#4b8cef"/>`),
  // toys
  ...Object.fromEntries(Object.entries(COLORS).flatMap(([n,c])=>[["pelota_"+n,I(ball(c))],["globo_"+n,I(balloon(c))],["barrilete_"+n,I(kite(c))]])),
  // ramen ingredients
  fideos:I(`<path d="M10 20 q10 10 0 20 q10 10 0 14M22 18 q10 12 0 22 q10 10 0 16M34 18 q10 12 0 22 q10 10 0 16M46 20 q8 10 0 20" stroke="#f3cf6b" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  huevo:I(`<ellipse cx="30" cy="32" rx="18" ry="22" fill="#fff" stroke="#e6dccb" stroke-width="2"/><circle cx="30" cy="36" r="10" fill="#ffb02e"/>`),
  cerdo:I(`<circle cx="30" cy="30" r="20" fill="#f6c6a8"/><path d="M30 10 a20 20 0 0 1 20 20" stroke="#b5652a" stroke-width="5" fill="none"/><path d="M22 26 q8 -6 16 4 q-6 8 -14 4" stroke="#fff" stroke-width="3" fill="none"/>`),
  pollo:I(`<path d="M14 40 Q8 20 28 16 Q48 14 48 34 Q46 48 30 48 Q22 48 14 40z" fill="#e8a75a"/><path d="M14 40 l-6 8 l4 2 l6 -6" fill="#fff"/>`),
  verdeo:I(`<g fill="#7cc46a" stroke="#4f9a40" stroke-width="1.5"><circle cx="20" cy="22" r="6"/><circle cx="36" cy="18" r="6"/><circle cx="28" cy="34" r="6"/><circle cx="42" cy="36" r="6"/><circle cx="16" cy="40" r="6"/></g>`),
  choclo:I(`<ellipse cx="30" cy="32" rx="12" ry="22" fill="#ffd23f"/><g stroke="#e0b020" stroke-width="1.2"><path d="M18 22 h24M18 30 h24M18 38 h24M30 10 v44"/></g><path d="M18 40 Q6 34 10 54 Q22 50 22 44z" fill="#7cc46a"/>`),
  alga:I(`<rect x="14" y="8" width="32" height="44" rx="3" fill="#2f3b33"/><path d="M18 18 h24M18 30 h24M18 42 h24" stroke="#4a5a4e" stroke-width="2"/>`),
  hongos:I(`<path d="M10 30 Q10 12 30 12 Q50 12 50 30z" fill="#b5652a"/><rect x="24" y="30" width="12" height="20" rx="5" fill="#f3e6d2"/>`),
  tofu:I(`<path d="M12 24 l18 -10 l18 10 v18 l-18 10 l-18 -10z" fill="#fffaf0" stroke="#e6dccb" stroke-width="2"/><path d="M12 24 l18 10 l18 -10M30 34 v18" stroke="#e6dccb" stroke-width="2" fill="none"/>`),
  aji:I(`<path d="M14 14 Q44 16 48 50 Q30 40 14 14z" fill="#ef4b5c"/><path d="M14 14 l-4 -6 l8 2z" fill="#5bbf6a"/>`),
  // furniture
  lampara:I(`<path d="M18 10 h24 l8 20 h-40z" fill="#ffe7a3"/><rect x="28" y="30" width="4" height="20" fill="#8a5a3a"/><rect x="18" y="50" width="24" height="5" rx="2" fill="#8a5a3a"/>`),
  alfombra:I(`<ellipse cx="30" cy="36" rx="26" ry="12" fill="#ffc9d6"/><ellipse cx="30" cy="36" rx="18" ry="7" fill="none" stroke="#fff" stroke-width="2"/>`),
  planta:I(`<path d="M20 40 h20 l-3 16 h-14z" fill="#d98a5a"/><path d="M30 40 Q14 30 16 14 Q28 20 30 40z M30 40 Q46 30 44 12 Q32 20 30 40z M30 40 Q30 20 30 8" fill="#5bbf6a" stroke="#3f9a50" stroke-width="1"/>`),
  mesa:I(`<rect x="8" y="26" width="44" height="6" rx="2" fill="#c08a5a"/><rect x="12" y="32" width="5" height="18" fill="#a06a40"/><rect x="43" y="32" width="5" height="18" fill="#a06a40"/>`),
  cama:I(`<rect x="6" y="30" width="48" height="16" rx="4" fill="#c4e2f7"/><rect x="6" y="24" width="14" height="10" rx="4" fill="#fff"/><rect x="4" y="46" width="52" height="6" rx="2" fill="#a06a40"/>`),
  cuadro:I(`<rect x="10" y="12" width="40" height="32" rx="2" fill="#a06a40"/><rect x="14" y="16" width="32" height="24" fill="#c4e2f7"/><path d="M14 40 l10 -12 l8 8 l6 -6 l8 10z" fill="#5bbf6a"/><circle cx="40" cy="22" r="3" fill="#ffd23f"/>`),
  linterna:I(`<path d="M30 6 v6" stroke="#333" stroke-width="2"/><ellipse cx="30" cy="32" rx="16" ry="20" fill="#ef4b5c"/><path d="M14 32 h32M16 24 h28M16 40 h28" stroke="#c83248" stroke-width="1.5"/><rect x="24" y="10" width="12" height="4" fill="#333"/><rect x="24" y="50" width="12" height="4" fill="#333"/>`),
  bonsai:I(`<path d="M16 44 h28 l-3 10 h-22z" fill="#4b8cef"/><path d="M30 44 q-4 -10 4 -18" stroke="#7a4a2a" stroke-width="4" fill="none"/><ellipse cx="22" cy="24" rx="12" ry="8" fill="#5bbf6a"/><ellipse cx="38" cy="20" rx="12" ry="8" fill="#4fae5e"/>`),
  almohadon:I(`<rect x="10" y="20" width="40" height="26" rx="10" fill="#ffd23f"/><circle cx="30" cy="33" r="3" fill="#e0b020"/>`),
  pecera:I(`<ellipse cx="30" cy="34" rx="20" ry="18" fill="#cfeeff" stroke="#8cc8ee" stroke-width="2"/><path d="M26 36 q6 -6 12 0 q-6 6 -12 0z M38 36 l4 -4 v8z" fill="#ff9a3c"/>`),
  tele:I(`<rect x="8" y="14" width="44" height="30" rx="4" fill="#333"/><rect x="12" y="18" width="36" height="22" rx="2" fill="#7ec4ff"/><path d="M24 50 h12M30 44 v6" stroke="#333" stroke-width="3"/>`),
  sillon:I(`<rect x="8" y="22" width="44" height="26" rx="10" fill="#9b7fe0"/><rect x="14" y="30" width="32" height="12" rx="5" fill="#b9a2f0"/><rect x="10" y="48" width="5" height="6" fill="#6a4028"/><rect x="45" y="48" width="5" height="6" fill="#6a4028"/>`),
  estante:I(`<rect x="10" y="6" width="40" height="50" rx="2" fill="#c08a5a"/><g fill="#f4e4c8"><rect x="14" y="10" width="32" height="12"/><rect x="14" y="26" width="32" height="12"/><rect x="14" y="42" width="32" height="10"/></g><g><rect x="16" y="12" width="5" height="10" fill="#ef4b5c"/><rect x="22" y="13" width="5" height="9" fill="#4b8cef"/><rect x="28" y="12" width="4" height="10" fill="#5bbf6a"/><circle cx="38" cy="33" r="4" fill="#ffd23f"/></g>`),
  reloj:I(`<circle cx="30" cy="30" r="22" fill="#fff" stroke="#ff8fab" stroke-width="4"/><path d="M30 16 V30 L40 36" stroke="#3a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  florero:I(`<path d="M22 34 h16 l-2 20 h-12z" fill="#4b8cef"/><g><circle cx="24" cy="20" r="6" fill="#ff8fbf"/><circle cx="36" cy="18" r="6" fill="#ffd23f"/><circle cx="30" cy="10" r="6" fill="#ef4b5c"/></g><path d="M30 34 V14M26 34 l-2 -12M34 34 l2 -14" stroke="#5bbf6a" stroke-width="2"/>`),
  kotatsu:I(`<rect x="6" y="20" width="48" height="8" rx="2" fill="#a06a40"/><path d="M8 28 h44 l4 20 h-52z" fill="#e2475c"/><path d="M8 28 h44" stroke="#fff" stroke-width="2"/><ellipse cx="30" cy="18" rx="6" ry="3" fill="#ff9a3c"/>`),
  banco:I(`<rect x="6" y="28" width="48" height="6" rx="2" fill="#c08a5a"/><rect x="6" y="18" width="48" height="5" rx="2" fill="#c08a5a"/><rect x="10" y="34" width="5" height="16" fill="#6a4028"/><rect x="45" y="34" width="5" height="16" fill="#6a4028"/>`),
  cerezo:I(`<path d="M30 56 V30 M30 40 l8 -8 M30 36 l-8 -6" stroke="#7a4a3a" stroke-width="4" fill="none"/><g fill="#ffc4d6"><circle cx="20" cy="22" r="11"/><circle cx="38" cy="20" r="12"/><circle cx="29" cy="12" r="10"/></g>`),
  farol:I(`<rect x="24" y="36" width="12" height="18" fill="#b8b0a0"/><rect x="16" y="28" width="28" height="10" rx="2" fill="#b8b0a0"/><rect x="20" y="16" width="20" height="12" fill="#ffe7a3" stroke="#b8b0a0" stroke-width="3"/><path d="M14 16 L30 4 L46 16z" fill="#a0988a"/>`),
  sofa:I(`<rect x="4" y="20" width="52" height="16" rx="8" fill="#ff8fab"/><rect x="2" y="30" width="56" height="16" rx="6" fill="#ffa8be"/><rect x="2" y="26" width="10" height="20" rx="5" fill="#ff8fab"/><rect x="48" y="26" width="10" height="20" rx="5" fill="#ff8fab"/><rect x="8" y="46" width="4" height="6" fill="#6a4028"/><rect x="48" y="46" width="4" height="6" fill="#6a4028"/>`),
  guitarra:I(`<rect x="28" y="2" width="5" height="26" fill="#6a4028" transform="rotate(20 30 30)"/><circle cx="24" cy="42" r="12" fill="#e8a75a"/><circle cx="30" cy="30" r="9" fill="#e8a75a"/><circle cx="25" cy="40" r="3.5" fill="#6a4028"/>`),
  tocadiscos:I(`<rect x="6" y="24" width="48" height="26" rx="4" fill="#a06a40"/><ellipse cx="26" cy="24" rx="16" ry="6" fill="#333"/><ellipse cx="26" cy="24" rx="4" ry="1.6" fill="#ef4b5c"/><path d="M48 18 l-10 8" stroke="#bbb" stroke-width="2.5"/>`),
  lamparapie:I(`<path d="M20 6 h20 l6 14 h-32z" fill="#ffd9a1"/><rect x="28" y="20" width="4" height="32" fill="#888"/><ellipse cx="30" cy="54" rx="12" ry="3" fill="#888"/>`),
  biombo:I(`<g stroke="#a06a40" stroke-width="2"><path d="M6 10 L20 14 V54 L6 50z" fill="#fff6ea"/><path d="M20 14 L34 10 V50 L20 54z" fill="#fff"/><path d="M34 10 L48 14 V54 L34 50z" fill="#fff6ea"/></g><circle cx="27" cy="28" r="5" fill="#ffc4d6"/><path d="M10 40 q4 -8 8 0 M38 30 q4 -8 8 0" stroke="#5bbf6a" stroke-width="2" fill="none"/>`),
  futon:I(`<rect x="4" y="32" width="52" height="14" rx="4" fill="#fff"/><rect x="4" y="36" width="52" height="10" rx="3" fill="#8fd3f4"/><rect x="6" y="28" width="14" height="8" rx="4" fill="#ffe7a3"/>`),
  ropero:I(`<rect x="10" y="4" width="40" height="50" rx="3" fill="#e8b47a" stroke="#a06a40" stroke-width="2"/><path d="M30 4 v50" stroke="#a06a40" stroke-width="2"/><circle cx="26" cy="30" r="2" fill="#6a4028"/><circle cx="34" cy="30" r="2" fill="#6a4028"/><rect x="10" y="54" width="5" height="4" fill="#6a4028"/><rect x="45" y="54" width="5" height="4" fill="#6a4028"/>`),
  mesita:I(`<rect x="14" y="26" width="32" height="24" rx="3" fill="#c08a5a"/><rect x="18" y="32" width="24" height="7" rx="2" fill="#d9a066"/><circle cx="30" cy="35.5" r="1.6" fill="#6a4028"/><path d="M24 26 v-8 h12 v8" fill="#ffe7a3"/><rect x="28" y="12" width="4" height="6" fill="#888"/>`),
  espejo:I(`<ellipse cx="30" cy="26" rx="16" ry="22" fill="#cfeeff" stroke="#ffd23f" stroke-width="4"/><path d="M22 16 l8 -6 M24 26 l12 -10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
  heladera:I(`<rect x="14" y="2" width="32" height="54" rx="5" fill="#cfeeff" stroke="#8fd3f4" stroke-width="2"/><path d="M14 22 h32" stroke="#8fd3f4" stroke-width="2"/><rect x="40" y="8" width="3" height="10" rx="1" fill="#8fd3f4"/><rect x="40" y="26" width="3" height="14" rx="1" fill="#8fd3f4"/><circle cx="24" cy="12" r="3" fill="#ff8fab"/>`),
  hornalla:I(`<rect x="8" y="20" width="44" height="34" rx="3" fill="#f4f4f4" stroke="#ccc" stroke-width="2"/><rect x="14" y="32" width="32" height="16" rx="2" fill="#333"/><circle cx="20" cy="25" r="2" fill="#888"/><circle cx="30" cy="25" r="2" fill="#888"/><circle cx="40" cy="25" r="2" fill="#888"/><rect x="18" y="12" width="20" height="8" rx="2" fill="#ef4b5c"/>`),
  pava:I(`<path d="M16 26 Q16 14 30 14 Q44 14 44 26 V44 Q44 50 30 50 Q16 50 16 44z" fill="#4b8cef"/><path d="M44 28 l10 -8" stroke="#4b8cef" stroke-width="5" stroke-linecap="round"/><path d="M22 14 q8 -10 16 0" stroke="#333" stroke-width="3" fill="none"/>`),
  mate:I(`<path d="M10 30 q0 22 14 22 q14 0 14 -22z" fill="#a8cf6a" stroke="#7aa63e" stroke-width="2"/><ellipse cx="24" cy="30" rx="14" ry="4" fill="#5a8a2a"/><path d="M28 30 l8 -24" stroke="#c0c0c0" stroke-width="3"/><rect x="42" y="12" width="12" height="42" rx="5" fill="#e2475c"/><rect x="42" y="12" width="12" height="7" rx="3" fill="#333"/>`),
  banadera:I(`<path d="M4 26 h52 v8 q0 14 -14 14 h-24 q-14 0 -14 -14z" fill="#fff" stroke="#bfe4fb" stroke-width="3"/><rect x="10" y="48" width="5" height="6" fill="#ffd23f"/><rect x="45" y="48" width="5" height="6" fill="#ffd23f"/><circle cx="18" cy="22" r="5" fill="#e6f6ff"/><circle cx="28" cy="20" r="6" fill="#e6f6ff"/><path d="M36 20 q4 -6 10 -2 q-2 6 -10 2z" fill="#ffd23f"/>`),
  toalla:I(`<rect x="8" y="10" width="44" height="4" rx="2" fill="#aaa"/><rect x="14" y="12" width="32" height="38" rx="3" fill="#ffc4d6"/><path d="M14 40 h32" stroke="#fff" stroke-width="3"/>`),
  hamaca:I(`<path d="M10 4 v50 M50 4 v50" stroke="#a06a40" stroke-width="4"/><path d="M6 6 h48" stroke="#a06a40" stroke-width="4"/><path d="M20 6 v30 M40 6 v30" stroke="#888" stroke-width="1.5"/><rect x="16" y="34" width="28" height="6" rx="2" fill="#ef4b5c"/>`),
  parrilla:I(`<rect x="8" y="24" width="44" height="14" rx="2" fill="#555"/><path d="M10 24 h40M14 20 v4M22 20 v4M30 20 v4M38 20 v4M46 20 v4" stroke="#aaa" stroke-width="2"/><path d="M14 22 q6 -4 12 0z" fill="#b5652a"/><path d="M32 22 q6 -4 12 0z" fill="#c0503a"/><path d="M14 38 l-4 16 M46 38 l4 16" stroke="#555" stroke-width="3"/><path d="M20 42 q2 -4 0 -6 M30 42 q2 -4 0 -6 M40 42 q2 -4 0 -6" stroke="#ff9a3c" stroke-width="2" fill="none"/>`),
  maceta:I(`<path d="M16 34 h28 l-4 20 h-20z" fill="#d98a5a"/><g><circle cx="22" cy="22" r="7" fill="#ef4b5c"/><circle cx="38" cy="22" r="7" fill="#ffd23f"/><circle cx="30" cy="14" r="7" fill="#9b7fe0"/></g><circle cx="22" cy="22" r="2.5" fill="#fff"/><circle cx="38" cy="22" r="2.5" fill="#fff"/><circle cx="30" cy="14" r="2.5" fill="#fff"/><path d="M30 34 V20" stroke="#5bbf6a" stroke-width="3"/>`),
  fuente:I(`<ellipse cx="30" cy="44" rx="24" ry="8" fill="#b8b0a0"/><ellipse cx="30" cy="42" rx="20" ry="5" fill="#8fd6f2"/><rect x="26" y="20" width="8" height="22" fill="#b8b0a0"/><path d="M30 20 q-10 -12 -16 6 M30 20 q10 -12 16 6" stroke="#8fd6f2" stroke-width="3" fill="none"/>`),
  tomate:I(`<circle cx="30" cy="34" r="19" fill="#ef4b5c"/><path d="M22 16 l8 6 l8 -6 l-2 8 l-6 -2 l-6 2z" fill="#5bbf6a"/><ellipse cx="23" cy="28" rx="4" ry="6" fill="#fff" opacity=".35"/>`),
  cebolla:I(`<path d="M30 10 C44 22 50 30 48 40 C46 52 14 52 12 40 C10 30 16 22 30 10z" fill="#e9c08a"/><path d="M30 12 v-6 M30 14 C24 26 24 44 30 50 M30 14 C36 26 36 44 30 50" stroke="#c99a5a" stroke-width="2" fill="none"/>`),
  aceite:I(`<rect x="22" y="6" width="16" height="8" rx="2" fill="#5bbf6a"/><path d="M24 14 h12 v6 l6 8 v24 a4 4 0 0 1 -4 4 h-16 a4 4 0 0 1 -4 -4 v-24 l6 -8z" fill="#ffd23f" opacity=".85"/><rect x="20" y="32" width="20" height="12" rx="2" fill="#fff"/>`),
  sal:I(`<path d="M20 20 h20 v32 a4 4 0 0 1 -4 4 h-12 a4 4 0 0 1 -4 -4z" fill="#f4f4f4" stroke="#bbb" stroke-width="2"/><path d="M20 20 q10 -12 20 0" fill="#bbb"/><circle cx="27" cy="14" r="1.5" fill="#888"/><circle cx="33" cy="14" r="1.5" fill="#888"/><text x="30" y="44" font-size="11" text-anchor="middle" font-weight="700" fill="#888">SAL</text>`),
  harina:I(`<path d="M14 14 h32 l4 40 h-40z" fill="#f0e6d2"/><path d="M14 14 l4 -6 h24 l4 6" fill="#f0e6d2" opacity=".8"/><rect x="18" y="28" width="24" height="14" rx="3" fill="#fff" opacity=".85"/><text x="30" y="39" font-size="9" text-anchor="middle" font-weight="700" fill="#a07a50">HARINA</text>`),
  azucar:I(`<path d="M14 14 h32 l4 40 h-40z" fill="#e6f0ff"/><path d="M14 14 l4 -6 h24 l4 6" fill="#e6f0ff" opacity=".8"/><rect x="18" y="28" width="24" height="14" rx="3" fill="#fff" opacity=".85"/><text x="30" y="39" font-size="9" text-anchor="middle" font-weight="700" fill="#4b6ca0">AZÚCAR</text>`),
  panrallado:I(`<path d="M14 14 h32 l4 40 h-40z" fill="#e8b47a"/><path d="M14 14 l4 -6 h24 l4 6" fill="#e8b47a" opacity=".8"/><rect x="18" y="28" width="24" height="14" rx="3" fill="#fff" opacity=".85"/><text x="30" y="39" font-size="9" text-anchor="middle" font-weight="700" fill="#7a4a20">PAN</text>`),
  carne:I(`<path d="M10 30 C10 16 34 10 46 18 C56 26 52 44 38 48 C24 52 10 44 10 30z" fill="#d9534f"/><path d="M18 30 C22 22 36 20 42 28" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><circle cx="42" cy="38" r="5" fill="#fff" opacity=".8"/>`),
  tapas:I(`<ellipse cx="30" cy="44" rx="22" ry="7" fill="#f3dcae"/><ellipse cx="30" cy="38" rx="22" ry="7" fill="#f6e4bd"/><ellipse cx="30" cy="32" rx="22" ry="7" fill="#f9ecd0" stroke="#e0c08a"/>`),
  queso:I(`<path d="M8 40 L48 22 L54 40z" fill="#ffd23f"/><path d="M8 40 h46 v10 h-46z" fill="#f5c400"/><circle cx="22" cy="45" r="3" fill="#e0a800"/><circle cx="40" cy="34" r="3" fill="#e0a800"/>`),
  papa:I(`<ellipse cx="30" cy="34" rx="22" ry="16" fill="#c9a06a"/><circle cx="22" cy="30" r="1.5" fill="#8a6a40"/><circle cx="36" cy="38" r="1.5" fill="#8a6a40"/><circle cx="40" cy="28" r="1.5" fill="#8a6a40"/>`),
  ensalada:I(`<path d="M6 32 h48 q-2 20 -24 20 q-22 0 -24 -20z" fill="#fff" stroke="#ddd" stroke-width="2"/><circle cx="20" cy="30" r="7" fill="#ef4b5c"/><circle cx="36" cy="28" r="7" fill="#ef4b5c"/><path d="M12 30 q6 -10 14 -2 M30 30 q8 -12 16 0" stroke="#5bbf6a" stroke-width="5" fill="none"/><ellipse cx="28" cy="30" rx="5" ry="3" fill="#f3e3ff"/>`),
  panqueques:I(`<ellipse cx="30" cy="46" rx="24" ry="6" fill="#fff" stroke="#ddd" stroke-width="2"/><rect x="10" y="30" width="40" height="12" rx="6" fill="#f3c27a"/><rect x="12" y="22" width="36" height="11" rx="5.5" fill="#f6cc8a"/><path d="M14 27 h32" stroke="#8a4a1a" stroke-width="3"/><path d="M12 36 h36" stroke="#8a4a1a" stroke-width="3"/>`),
  milanesa:I(`<ellipse cx="30" cy="40" rx="26" ry="10" fill="#fff" stroke="#ddd" stroke-width="2"/><path d="M8 36 C8 24 34 20 46 26 C54 30 52 42 40 44 C26 46 8 46 8 36z" fill="#d99a3c"/><circle cx="20" cy="32" r="1.5" fill="#a86a20"/><circle cx="32" cy="30" r="1.5" fill="#a86a20"/><circle cx="40" cy="36" r="1.5" fill="#a86a20"/><path d="M44 24 l8 -6 l2 6z" fill="#fff36a"/>`),
  chocotorta:I(`<path d="M8 26 h44 v24 h-44z" fill="#5a3420"/><path d="M8 32 h44 M8 40 h44" stroke="#f0d6b0" stroke-width="3"/><path d="M8 26 h44 v-4 h-44z" fill="#3a2010"/><circle cx="18" cy="22" r="2" fill="#f0d6b0"/><circle cx="30" cy="21" r="2" fill="#f0d6b0"/><circle cx="42" cy="22" r="2" fill="#f0d6b0"/>`),
  piano:I(`<path d="M6 22 Q6 8 22 8 h20 q12 0 12 14 v14 h-48z" fill="#222"/><rect x="6" y="34" width="48" height="8" fill="#fff"/><path d="M12 34 v5 M18 34 v5 M26 34 v5 M32 34 v5 M38 34 v5 M46 34 v5" stroke="#222" stroke-width="2.5"/><rect x="10" y="42" width="4" height="14" fill="#222"/><rect x="46" y="42" width="4" height="14" fill="#222"/><circle cx="30" cy="16" r="3" fill="#ffd23f"/>`),
  dosel:I(`<rect x="6" y="36" width="48" height="12" rx="3" fill="#ffc9d6"/><rect x="6" y="30" width="12" height="8" rx="3" fill="#fff"/><rect x="4" y="48" width="52" height="5" fill="#c08a5a"/><path d="M6 8 v40 M54 8 v40" stroke="#c08a5a" stroke-width="3"/><path d="M4 8 h52 v4 q-26 14 -52 0z" fill="#ff8fab"/><path d="M8 12 q4 18 0 30 M52 12 q-4 18 0 30" stroke="#ffd9e3" stroke-width="5" fill="none" opacity=".9"/>`),
  onsen:I(`<ellipse cx="30" cy="42" rx="26" ry="12" fill="#9aa5ad"/><ellipse cx="30" cy="40" rx="21" ry="8" fill="#8fd3f4"/><circle cx="8" cy="36" r="5" fill="#7d8890"/><circle cx="52" cy="38" r="6" fill="#7d8890"/><path d="M20 30 q-4 -6 0 -12 q4 -6 0 -12 M30 30 q-4 -6 0 -12 q4 -6 0 -12 M40 30 q-4 -6 0 -12 q4 -6 0 -12" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>`),
  telescopio:I(`<path d="M12 30 L44 14 l4 8 L16 38z" fill="#4b8cef"/><rect x="42" y="10" width="8" height="14" rx="2" transform="rotate(-27 46 17)" fill="#2f5fb0"/><path d="M28 32 L18 56 M30 32 L30 56 M32 32 L42 56" stroke="#7a4a3a" stroke-width="3"/><circle cx="50" cy="6" r="2" fill="#ffd23f"/>`),
  karaoke:I(`<rect x="14" y="6" width="32" height="48" rx="6" fill="#9b7fe0"/><rect x="18" y="10" width="24" height="16" rx="3" fill="#2a2035"/><path d="M22 20 q8 -8 16 0" stroke="#ff8fab" stroke-width="2" fill="none"/><circle cx="24" cy="38" r="6" fill="#2a2035"/><circle cx="36" cy="38" r="6" fill="#2a2035"/><rect x="20" y="48" width="20" height="3" rx="1.5" fill="#ffd23f"/><path d="M50 30 l4 -8" stroke="#555" stroke-width="3"/><circle cx="55" cy="20" r="3" fill="#555"/>`),
  brote:I(`<path d="M10 50 h40" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="M30 48 v-14" stroke="#5bbf6a" stroke-width="3"/><path d="M30 38 q-10 -8 -14 -2 q8 6 14 2z M30 36 q10 -10 14 -4 q-8 8 -14 4z" fill="#5bbf6a"/>`),
  planta2:I(`<path d="M10 52 h40" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="M30 50 v-30" stroke="#3f9f50" stroke-width="3"/><g fill="#5bbf6a"><ellipse cx="22" cy="40" rx="8" ry="4" transform="rotate(-30 22 40)"/><ellipse cx="38" cy="34" rx="8" ry="4" transform="rotate(30 38 34)"/><ellipse cx="22" cy="28" rx="7" ry="3.5" transform="rotate(-30 22 28)"/><ellipse cx="38" cy="22" rx="7" ry="3.5" transform="rotate(30 38 22)"/></g>`),
  seco:I(`<path d="M10 52 h40" stroke="#8a5a3a" stroke-width="6" stroke-linecap="round"/><path d="M30 50 q-2 -14 6 -22" stroke="#a08050" stroke-width="3" fill="none"/><path d="M34 32 q-12 0 -16 8 M32 40 q10 -2 14 6" stroke="#b89a60" stroke-width="3" fill="none"/>`),
  tierra:I(`<ellipse cx="30" cy="46" rx="24" ry="8" fill="#8a5a3a"/><path d="M14 44 h6 M26 46 h6 M38 44 h6" stroke="#6a4028" stroke-width="2"/>`),
  yuyo:I(`<path d="M20 50 q-4 -16 -10 -20 M24 50 q0 -18 6 -24 M28 50 q6 -14 14 -16" stroke="#7a9a3a" stroke-width="3" fill="none"/>`),
  ladrillo:I(`<rect x="6" y="20" width="48" height="22" rx="2" fill="#c8553d"/><path d="M6 31 h48 M22 20 v11 M38 31 v11" stroke="#f0d6b0" stroke-width="2"/>`),
  cemento:I(`<path d="M12 14 h36 l4 40 h-44z" fill="#b8b8b8"/><rect x="18" y="28" width="24" height="12" rx="2" fill="#fff" opacity=".8"/><text x="30" y="37" font-size="7" text-anchor="middle" font-weight="700" fill="#666">CEMENTO</text>`),
  madera:I(`<rect x="6" y="18" width="48" height="8" rx="2" fill="#c08a5a"/><rect x="6" y="28" width="48" height="8" rx="2" fill="#a06a40"/><rect x="6" y="38" width="48" height="8" rx="2" fill="#c08a5a"/>`),
  vidrio:I(`<rect x="12" y="8" width="36" height="44" rx="2" fill="#bfe4fb" stroke="#8fc6ea" stroke-width="3"/><path d="M18 20 l10 -8 M18 32 l20 -16" stroke="#fff" stroke-width="3"/>`),
  teja:I(`<path d="M8 40 q11 -16 22 0 q11 -16 22 0 v8 h-44z" fill="#d9663d"/><path d="M8 40 q11 -16 22 0 q11 -16 22 0" stroke="#a8442a" stroke-width="2" fill="none"/>`),
  pintura:I(`<rect x="14" y="16" width="32" height="38" rx="4" fill="#ff8fab"/><rect x="14" y="16" width="32" height="8" fill="#e0587e"/><path d="M14 18 q16 -14 32 0" stroke="#555" stroke-width="2" fill="none"/>`),
  baldosa:I(`<rect x="8" y="8" width="20" height="20" fill="#f4f0e6" stroke="#cfc6b4"/><rect x="32" y="8" width="20" height="20" fill="#e0d8c8" stroke="#cfc6b4"/><rect x="8" y="32" width="20" height="20" fill="#e0d8c8" stroke="#cfc6b4"/><rect x="32" y="32" width="20" height="20" fill="#f4f0e6" stroke="#cfc6b4"/>`),
  caja:I(`<path d="M8 24 h44 v28 h-44z" fill="#d9a066"/><path d="M8 24 l6 -10 h32 l6 10z" fill="#e8b47a"/><path d="M30 24 v28" stroke="#a06a40" stroke-width="2"/><rect x="24" y="30" width="12" height="6" rx="2" fill="#fff" opacity=".6"/>`),
  peluche:I(`<circle cx="30" cy="36" r="16" fill="#e8b47a"/><circle cx="18" cy="22" r="6" fill="#e8b47a"/><circle cx="42" cy="22" r="6" fill="#e8b47a"/><circle cx="24" cy="34" r="2" fill="#333"/><circle cx="36" cy="34" r="2" fill="#333"/><ellipse cx="30" cy="40" rx="5" ry="4" fill="#fff3e4"/><circle cx="30" cy="39" r="1.6" fill="#333"/>`),
  bola:I(`<path d="M30 2 v10" stroke="#888" stroke-width="2"/><circle cx="30" cy="32" r="20" fill="#b9a2f0"/><g stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"><path d="M11 26 H49 M10 34 H50 M14 42 H46 M30 12 V52 M20 15 Q12 32 20 49 M40 15 Q48 32 40 49"/></g><rect x="20" y="20" width="8" height="6" fill="#ffd23f"/><rect x="32" y="28" width="8" height="6" fill="#ff8fab"/><rect x="22" y="36" width="8" height="6" fill="#8fd3f4"/><path d="M50 8 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2z" fill="#ffd23f"/>`),
  // clothes previews reuse wear drawings on a mini pet
};
function wearPreview(slot, id, tint){
  const w = {tint}; w[slot]=id;
  return pet({base:"mochi",color:"blanco",eyes:"punto",wear:w},"ok");
}

// ---------- scenes (viewBox 0 0 360 480) ----------
const sky = (a,b) => `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="360" height="480" fill="url(#sky)"/>`;
const cloud = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="22" ry="12"/><ellipse cx="18" cy="-6" rx="16" ry="12"/><ellipse cx="34" cy="2" rx="16" ry="10"/></g>`;
const sakura = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 q-4 -40 4 -70 M2 -40 q14 -10 22 -24 M0 -30 q-14 -8 -22 -20" stroke="#7a4a3a" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#ffc4d6"><circle cx="-24" cy="-60" r="20"/><circle cx="6" cy="-82" r="24"/><circle cx="30" cy="-62" r="20"/><circle cx="-4" cy="-56" r="18"/></g><g fill="#ffdbe6"><circle cx="-10" cy="-78" r="10"/><circle cx="20" cy="-74" r="8"/></g></g>`;
const lantern = (x,y) => `<g transform="translate(${x} ${y})"><path d="M0 -14 v6" stroke="#333" stroke-width="2"/><ellipse cx="0" cy="6" rx="10" ry="13" fill="#ef4b5c"/><rect x="-5" y="-9" width="10" height="3" fill="#333"/><rect x="-5" y="18" width="10" height="3" fill="#333"/></g>`;
const grid = (rows,cols,f,extra=0) => Array.from({length:rows},(_,i)=>Array.from({length:cols+extra},(_,j)=>f(i,j)).join("")).join("");
const wallPat = k => ({ liso:()=>"",
  lunares:()=>grid(7,9,(i,j)=>`<circle cx="${j*42+(i%2)*21+8}" cy="${i*42+16}" r="7"/>`),
  flores:()=>grid(6,7,(i,j)=>{ const x=j*56+(i%2)*28+12, y=i*50+20; return `<g transform="translate(${x} ${y})"><circle cx="0" cy="-7" r="5"/><circle cx="7" cy="-1" r="5"/><circle cx="4" cy="7" r="5"/><circle cx="-4" cy="7" r="5"/><circle cx="-7" cy="-1" r="5"/><circle r="3.5" fill="#fff"/></g>`; }),
  cuadros:()=>`<g opacity=".55">${Array.from({length:9},(_,i)=>`<rect x="${i*42}" width="21" height="300"/>`).join("")}${Array.from({length:7},(_,i)=>`<rect y="${i*42}" width="360" height="21"/>`).join("")}</g>`,
  estrellas:()=>grid(6,7,(i,j)=>`<path transform="translate(${j*56+(i%2)*28+12} ${i*50+20})" d="M0 -10 L3 -3 L10 -3 L4.5 2 L6.5 9 L0 5 L-6.5 9 L-4.5 2 L-10 -3 L-3 -3z"/>`),
  azulejos:()=>`${Array.from({length:10},(_,i)=>`<rect x="${i*36}" width="3" height="300"/>`).join("")}${Array.from({length:9},(_,i)=>`<rect y="${i*36}" width="360" height="3"/>`).join("")}`,
  ladrillos:()=>grid(13,7,(i,j)=>`<rect x="${j*56-(i%2)*28+2}" y="${i*23+2}" width="51" height="18" rx="2"/>`)
}[k]||(()=>Array.from({length:12},(_,i)=>`<rect x="${i*32}" y="0" width="14" height="300"/>`).join("")))();
const floorPat = (k,c) => ({ liso:()=>"",
  ajedrez:()=>`<g fill="${c}">${grid(5,9,(i,j)=>(i+j)%2?"":`<rect x="${j*40}" y="${284+i*40}" width="40" height="40"/>`)}</g>`,
  espiga:()=>`<g stroke="${c}" stroke-width="2.5" fill="none">${Array.from({length:9},(_,i)=>`<path d="M0 ${300+i*24} ${Array.from({length:12},(_,j)=>`l15 ${j%2?16:-16} l15 ${j%2?-16:16}`).join(" ")}"/>`).join("")}</g>`
}[k]||(()=>`<g stroke="${c}" stroke-width="2">${[310,350,400,450].map(y=>`<path d="M0 ${y} H360"/>`).join("")}</g>`))();
const SCENES = {
  map: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="480" fill="#8fd3f4"/><g stroke="#fff" stroke-width="2" opacity=".5" fill="none"><path d="M20 40 q10 -6 20 0M290 440 q10 -6 20 0M300 60 q10 -6 20 0M30 430 q10 -6 20 0"/></g>
    <path d="M60 70 Q180 10 300 80 Q350 200 320 330 Q290 450 170 450 Q50 450 30 330 Q10 180 60 70z" fill="#f6e3b4"/>
    <path d="M72 84 Q180 32 290 92 Q334 200 306 322 Q280 432 172 434 Q66 432 46 324 Q28 186 72 84z" fill="#a8dc8c"/>
    <path d="M110 150 Q180 200 250 150 M180 200 V320 M110 300 Q180 260 250 300 M180 320 Q150 380 120 390" stroke="#f6e3b4" stroke-width="12" fill="none" stroke-linecap="round"/>
    ${cloud(40,40,1)}${cloud(260,30,.8)}${sakura(300,200,.5)}${sakura(60,250,.45)}
    <g fill="#5aa64a">${[[90,200],[100,214],[262,250],[280,236],[230,390],[248,404]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join("")}</g>
   </svg>`,
  // wp, fp: patterns of the wall and the floor (names in L.paint)
  home: (w1="#ffe9ef",w2="#ffd9e3",fl="#e9c79a",fl2="#d8b080",wp="rayas",fp="tablas") => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="300" fill="${w1}"/><g fill="${w2}">${wallPat(wp)}</g>
    <rect y="280" width="360" height="200" fill="${fl}"/>${floorPat(fp,fl2)}
    <rect x="120" y="60" width="120" height="110" rx="6" fill="#bfe4fb" stroke="#fff" stroke-width="8"/><path d="M180 60 v110 M120 115 h120" stroke="#fff" stroke-width="6"/>${cloud(150,100,.6)}
    <rect y="276" width="360" height="8" fill="#d6a974"/>
   </svg>`,
  patio: (s1="#c4e2f7",s2="#e9f6ff",f1="#e0a07c",f2="#c8835f") => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky(s1,s2)}${cloud(60,70,.9)}${cloud(250,110,.7)}
    <rect y="236" width="360" height="244" fill="${f1}"/><g fill="${f2}" opacity=".55">${grid(4,8,(i,j)=>`<path d="M${j*45+(i%2)*45-45} ${240+i*60} h45 l0 60 h-45z" opacity="${j%2?0:1}"/>`,1)}</g>
    <g fill="#fff" stroke="#d8cfc4">${Array.from({length:13},(_,i)=>`<rect x="${i*30+2}" y="194" width="9" height="46" rx="4"/>`).join("")}</g><rect y="188" width="360" height="9" rx="3" fill="#fff" stroke="#d8cfc4"/><rect y="236" width="360" height="7" fill="#b9a894"/>
   </svg>`,
  garden: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#c4e2f7","#e9f6ff")}${cloud(60,60,.9)}${cloud(250,90,.7)}
    <rect y="230" width="360" height="250" fill="#a8dc8c"/><path d="M0 230 h360 v14 h-360z" fill="#d9a066"/>${[0,1,2,3,4,5,6,7,8].map(i=>`<rect x="${i*42+4}" y="196" width="10" height="48" rx="3" fill="#d9a066"/>`).join("")}<rect y="206" width="360" height="8" fill="#c08a5a"/>
    <g fill="#8fcf6a">${[[40,300],[300,330],[180,420],[90,440],[260,450]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="14" ry="5"/>`).join("")}</g>
   </svg>`,
  barrio: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#ffe0ec","#fff6dc")}${cloud(40,50,.8)}${cloud(260,40,.7)}${sakura(330,250,.5)}${sakura(20,240,.45)}
    <rect y="240" width="360" height="240" fill="#a8dc8c"/><path d="M0 330 H360 V380 H0z" fill="#e6d2a8"/><path d="M0 355 H360" stroke="#fff" stroke-width="3" stroke-dasharray="14 12"/>
   </svg>`,
  teahouse: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="300" fill="#f7efe0"/><g stroke="#b88a5a" stroke-width="5">${[0,60,120,180,240,300,360].map(x=>`<path d="M${x} 0 V300"/>`).join("")}<path d="M0 100 H360M0 200 H360"/></g>
    <rect y="0" width="360" height="40" fill="#5a3a2a"/>${lantern(70,70)}${lantern(290,70)}
    <rect y="290" width="360" height="190" fill="#d9d39a"/><g stroke="#b9b373" stroke-width="3">${[0,90,180,270,360].map(x=>`<path d="M${x} 290 V480"/>`).join("")}<path d="M0 385 H360"/></g>
    <rect x="110" y="330" width="140" height="18" rx="4" fill="#8a5a3a"/><rect x="122" y="348" width="10" height="26" fill="#6a4028"/><rect x="228" y="348" width="10" height="26" fill="#6a4028"/>
    <g transform="translate(160 312)"><path d="M0 18 h22 v-4 q0 -14 -11 -14 q-11 0 -11 14z" fill="#c8e6b5"/></g>
   </svg>`,
  ramen: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#ffcf9e","#ffe9cf")}<rect y="60" width="360" height="260" fill="#7a4a2a"/><rect y="60" width="360" height="30" fill="#5a3420"/>
    <g fill="#f4f0e6">${[30,100,170,240,310].map(x=>`<rect x="${x-28}" y="90" width="58" height="80" rx="2"/>`).join("")}</g>
    <text x="180" y="140" text-anchor="middle" font-size="34" fill="#c83248" font-weight="700">ラーメン</text>
    ${lantern(30,200)}${lantern(330,200)}
    <rect y="300" width="360" height="40" fill="#c08a5a"/><rect y="340" width="360" height="140" fill="#e8d5b0"/>
    <g fill="#ef4b5c">${[60,140,220,300].map(x=>`<rect x="${x-14}" y="352" width="28" height="12" rx="6"/>`).join("")}</g>
   </svg>`,
  pond: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="480" fill="#a8dc8c"/>${sakura(70,120,.8)}${sakura(300,110,.7)}
    <ellipse cx="180" cy="320" rx="170" ry="120" fill="#7fc8e8"/><ellipse cx="180" cy="320" rx="150" ry="100" fill="#8fd6f2"/>
    <g fill="#5bbf6a">${[[90,280],[260,360],[230,260],[110,380]].map(([x,y])=>`<path d="M${x} ${y} a14 9 0 1 1 6 0z"/>`).join("")}</g>
    <path d="M10 210 Q180 160 350 210" stroke="#c83248" stroke-width="10" fill="none"/><path d="M10 222 Q180 172 350 222" stroke="#c83248" stroke-width="5" fill="none"/>
    <g stroke="#c83248" stroke-width="4">${[60,120,180,240,300].map(x=>`<path d="M${x} ${210-Math.sin(x/360*Math.PI)*40} v16"/>`).join("")}</g>
   </svg>`,
  bamboo: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    <rect width="360" height="480" fill="#d9f0c4"/>
    ${[20,60,95,140,240,280,320,345].map((x,i)=>`<g><rect x="${x}" y="0" width="${12+i%3*3}" height="480" fill="${i%2?"#6fbf5a":"#8fd06e"}"/>${[80,190,300,410].map(y=>`<rect x="${x-1}" y="${y+i*7}" width="${14+i%3*3}" height="4" fill="#4f9a40"/>`).join("")}<path d="M${x+6} ${120+i*20} q20 -10 30 -2 q-16 8 -30 2z" fill="#5aa64a"/></g>`).join("")}
    <path d="M150 480 Q170 360 190 300 Q210 240 200 200" stroke="#e9d9b0" stroke-width="70" fill="none" stroke-linecap="round"/>
    <g fill="#cfc2a0">${[[160,440],[200,380],[176,330]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="18" ry="8"/>`).join("")}</g>
   </svg>`,
  temple: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#c4e2f7","#fbe6f0")}${cloud(40,60,.9)}${cloud(250,40,.7)}
    <path d="M0 260 Q180 220 360 260 V480 H0z" fill="#e9e0d0"/>
    <g fill="#c83248"><rect x="80" y="110" width="200" height="16" rx="4"/><rect x="70" y="94" width="220" height="14" rx="5"/><rect x="104" y="126" width="16" height="160"/><rect x="240" y="126" width="16" height="160"/><rect x="96" y="150" width="168" height="10"/></g>
    <rect x="96" y="94" width="168" height="5" fill="#333"/>
    ${sakura(30,300,.7)}${sakura(330,310,.6)}
    <g fill="#b8b0a0">${[60,300].map(x=>`<rect x="${x-8}" y="320" width="16" height="40"/><rect x="${x-16}" y="308" width="32" height="14" rx="3"/><path d="M${x-18} 308 L${x} 294 L${x+18} 308z"/>`).join("")}</g>
    <path d="M140 480 L160 290 H200 L220 480z" fill="#d6cbb4"/>
   </svg>`,
  plaza: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#bfe6fb","#fdf1dc")}${cloud(60,50,.9)}${cloud(250,80,.7)}
    <path d="M0 236 Q90 200 180 226 Q270 200 360 236 V300 H0z" fill="#8fcf6a"/>
    ${[[52,250],[308,250]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M-5 10 Q-2 -40 -16 -62 M4 10 Q4 -40 20 -58" stroke="#7a5a4a" stroke-width="8" fill="none" stroke-linecap="round"/><g fill="#a78bea"><circle cx="-26" cy="-72" r="24"/><circle cx="6" cy="-92" r="28"/><circle cx="32" cy="-68" r="24"/><circle cx="2" cy="-62" r="22"/></g><g fill="#c6b3f5"><circle cx="-14" cy="-88" r="10"/><circle cx="18" cy="-96" r="9"/><circle cx="30" cy="-74" r="8"/></g></g>`).join("")}
    <rect y="262" width="360" height="218" fill="#f0dfbd"/><ellipse cx="180" cy="350" rx="150" ry="72" fill="#e6cf9f"/><ellipse cx="180" cy="350" rx="118" ry="54" fill="#f0dfbd"/>
    <g transform="translate(180 236)"><ellipse cx="0" cy="34" rx="58" ry="16" fill="#b8b0a0"/><ellipse cx="0" cy="30" rx="48" ry="11" fill="#8fd6f2"/><rect x="-7" y="-14" width="14" height="42" fill="#c8c0b0"/><ellipse cx="0" cy="-14" rx="26" ry="7" fill="#b8b0a0"/><ellipse cx="0" cy="-16" rx="20" ry="4.5" fill="#8fd6f2"/><path d="M0 -18 q-22 -30 -34 8 M0 -18 q22 -30 34 8 M0 -18 v-20" stroke="#cfeeff" stroke-width="4" fill="none" stroke-linecap="round"/></g>
    <g fill="#c6b3f5">${[[40,300],[80,330],[290,310],[330,350],[60,430],[250,440],[140,460]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3"/>`).join("")}</g>
   </svg>`,
  playa: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#8fd9f7","#fff1cf")}<circle cx="292" cy="70" r="30" fill="#ffd95a"/>${cloud(50,60,1)}${cloud(180,40,.7)}
    <rect y="150" width="360" height="120" fill="#46b4d8"/><g stroke="#bfeaf7" stroke-width="4" fill="none" stroke-linecap="round"><path d="M20 180 q14 -8 28 0 t28 0M210 172 q14 -8 28 0 t28 0M110 210 q14 -8 28 0 t28 0M290 220 q14 -8 28 0"/></g>
    <path d="M0 262 Q60 246 120 262 T240 262 T360 258 V290 H0z" fill="#dff5fb"/><path d="M0 274 Q60 260 120 274 T240 274 T360 270 V480 H0z" fill="#f7dfa6"/>
    <g fill="#e9cb87">${[[40,320],[110,360],[250,330],[320,400],[180,430],[70,450],[290,460]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="4"/>`).join("")}</g>
    <g transform="translate(46 330)"><path d="M0 0 Q10 -70 -4 -120" stroke="#a9744a" stroke-width="11" fill="none" stroke-linecap="round"/><g fill="#4fae5a"><path d="M-4 -122 q-44 -18 -54 18 q30 -14 54 -18z"/><path d="M-4 -122 q46 -24 62 12 q-36 -14 -62 -12z"/><path d="M-4 -122 q-20 -46 -52 -26 q30 6 52 26z"/><path d="M-4 -122 q24 -46 54 -24 q-32 4 -54 24z"/></g><circle cx="-8" cy="-116" r="6" fill="#7a4e30"/><circle cx="4" cy="-114" r="6" fill="#7a4e30"/></g>
    <g transform="translate(300 330)"><path d="M0 0 V-70" stroke="#a06a40" stroke-width="5"/><path d="M-46 -62 Q0 -112 46 -62z" fill="#ff8fab"/><path d="M-16 -62 Q-10 -92 0 -87 Q10 -92 16 -62z" fill="#fff"/></g>
   </svg>`,
  market: () => `<svg viewBox="0 0 360 480" preserveAspectRatio="xMidYMid slice">
    ${sky("#ffe7a3","#fff6dc")}${cloud(260,50,.8)}
    ${[[10,"#ef4b5c"],[130,"#4b8cef"],[250,"#5bbf6a"]].map(([x,c])=>`<g><rect x="${x}" y="150" width="100" height="150" fill="#f4e4c8"/><path d="M${x-6} 150 h112 l-8 -40 h-96z" fill="${c}"/><g fill="#fff">${[0,1,2,3,4].map(i=>`<path d="M${x-6+i*22.4} 150 h11.2 l-2 -40 h-9z"/>`).join("")}</g><path d="M${x-6} 150 ${[0,1,2,3,4].map(i=>`q11.2 14 22.4 0`).join(" ")}" fill="${c}"/><rect x="${x}" y="250" width="100" height="14" fill="#c08a5a"/></g>`).join("")}
    <rect y="300" width="360" height="180" fill="#e6d2a8"/><g fill="#d6bf90">${Array.from({length:10},(_,i)=>`<rect x="${(i%5)*76+((i>4)?38:0)}" y="${330+(i>4?60:0)}" width="60" height="20" rx="4"/>`).join("")}</g>
   </svg>`
};
const house = (roof, wall) => `<svg viewBox="0 0 60 60"><path d="M4 28 L30 6 L56 28z" fill="${roof}"/><rect x="10" y="28" width="40" height="28" fill="${wall}"/><rect x="25" y="38" width="10" height="18" rx="3" fill="#a06a40"/><rect x="14" y="33" width="8" height="8" fill="#bfe4fb"/><rect x="38" y="33" width="8" height="8" fill="#bfe4fb"/></svg>`;
// small map icons
const MAPICON = {
  barrio:`<svg viewBox="0 0 60 60"><path d="M2 30 L16 18 L30 30z" fill="#9b7fe0"/><rect x="5" y="30" width="22" height="20" fill="#fff6ea"/><path d="M30 26 L44 12 L58 26z" fill="#5bbf6a"/><rect x="33" y="26" width="22" height="24" fill="#ffe9ef"/><rect x="40" y="38" width="7" height="12" fill="#a06a40"/></svg>`,
  h1:house("#ef4b5c","#fff6ea"),h2:house("#5bbf6a","#ffe9ef"),h3:house("#4b8cef","#fffaf0"),h4:house("#9b7fe0","#fff3c4"),h5:house("#ff9a3c","#e9f6ff"),h6:house("#333","#fff"),
  home:`<svg viewBox="0 0 60 60"><path d="M8 30 L30 10 L52 30z" fill="#ef4b5c"/><rect x="14" y="30" width="32" height="24" fill="#fff6ea"/><rect x="26" y="38" width="10" height="16" fill="#a06a40"/></svg>`,
  teahouse:`<svg viewBox="0 0 60 60"><path d="M4 26 Q30 8 56 26 l-6 4 H10z" fill="#5a3a2a"/><rect x="12" y="30" width="36" height="24" fill="#f7efe0" stroke="#b88a5a" stroke-width="2"/><path d="M24 30 v24M36 30 v24" stroke="#b88a5a" stroke-width="2"/></svg>`,
  ramen:`<svg viewBox="0 0 60 60"><rect x="6" y="18" width="48" height="36" fill="#7a4a2a"/><rect x="6" y="12" width="48" height="8" fill="#c83248"/><rect x="12" y="22" width="36" height="14" fill="#f4f0e6"/><circle cx="12" cy="44" r="5" fill="#ef4b5c"/><circle cx="48" cy="44" r="5" fill="#ef4b5c"/></svg>`,
  pond:`<svg viewBox="0 0 60 60"><ellipse cx="30" cy="34" rx="26" ry="18" fill="#7fc8e8"/><path d="M20 34 q8 -8 16 0 q-8 8 -16 0z M36 34 l6 -5 v10z" fill="#ff9a3c"/></svg>`,
  bamboo:`<svg viewBox="0 0 60 60"><g fill="#6fbf5a"><rect x="12" y="6" width="8" height="50"/><rect x="26" y="2" width="8" height="54"/><rect x="40" y="8" width="8" height="48"/></g><g fill="#4f9a40"><rect x="12" y="24" width="8" height="3"/><rect x="26" y="18" width="8" height="3"/><rect x="40" y="30" width="8" height="3"/></g></svg>`,
  temple:`<svg viewBox="0 0 60 60"><g fill="#c83248"><rect x="6" y="12" width="48" height="6" rx="2"/><rect x="10" y="20" width="40" height="4"/><rect x="14" y="18" width="6" height="38"/><rect x="40" y="18" width="6" height="38"/></g></svg>`,
  plaza:`<svg viewBox="0 0 60 60"><ellipse cx="30" cy="48" rx="26" ry="8" fill="#e6cf9f"/><path d="M14 46 V28 M46 46 V28" stroke="#7a5a4a" stroke-width="4"/><circle cx="14" cy="22" r="12" fill="#a78bea"/><circle cx="46" cy="22" r="12" fill="#c6b3f5"/><ellipse cx="30" cy="44" rx="12" ry="4.5" fill="#8fd6f2" stroke="#b8b0a0" stroke-width="2"/><path d="M30 42 q-8 -14 -10 0 M30 42 q8 -14 10 0 M30 42 v-12" stroke="#5bb8e0" stroke-width="2.5" fill="none"/></svg>`,
  playa:`<svg viewBox="0 0 60 60"><path d="M4 34 h52 q0 18 -26 18 q-26 0 -26 -18z" fill="#f7dfa6"/><path d="M4 36 q6 -6 13 0 t13 0 t13 0 t13 0 v-6 h-52z" fill="#46b4d8"/><path d="M34 46 V16" stroke="#a06a40" stroke-width="3"/><path d="M14 22 Q34 -4 54 22z" fill="#ff8fab"/><path d="M27 22 Q30 6 34 8 Q38 6 41 22z" fill="#fff"/></svg>`,
  market:`<svg viewBox="0 0 60 60"><rect x="8" y="26" width="44" height="28" fill="#f4e4c8"/><path d="M4 26 h52 l-4 -14 h-44z" fill="#5bbf6a"/><path d="M14 26 l-1 -14 M26 26 v-14 M38 26 v-14 M50 26 l1 -14" stroke="#fff" stroke-width="4"/></svg>`
};
return {pet, animal, mascota, NPCS, ITEMS, COLORS, BODY_COLORS, TOPPINGS, SCENES, MAPICON, wearPreview, wearHat, wearNeck, wearFace};
})();
