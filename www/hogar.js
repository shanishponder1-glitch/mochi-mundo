// The house you design yourself, the garden that needs you, and quick cooking: content only.
// The logic is in game.js (house plan, plots, fire). Loaded before palabras.js.
{
const I = s => `<svg viewBox="0 0 60 60">${s}</svg>`;

// ================= kinds of rooms =================
// look: wall, wall 2, floor, floor 2, wall pattern, floor pattern. need: what makes the room complete.
LANG_ES.tipos = {
  sala:{es:"el living",he:"הסלון",ic:"🛋️",para:["para charlar y ver la tele","לשבת, לדבר ולראות טלוויזיה"],look:["#ffe9ef","#ffd9e3","#e9c79a","#d8b080","rayas","tablas"],need:["sofa","tele","alfombra","lamparapie"]},
  cocina:{es:"la cocina",he:"המטבח",ic:"🍳",para:["para cocinar","לבשל"],look:["#e9f6ff","#d6ecfb","#f4f0e6","#e0d8c8","rayas","tablas"],need:["heladera","hornalla","mesa","silla"]},
  dormitorio:{es:"el dormitorio",he:"חדר השינה",ic:"🛏️",para:["para dormir","לישון"],look:["#f3ecff","#e6dbff","#d9b48a","#c89e72","rayas","tablas"],need:["cama","mesita","comoda","espejo"]},
  bano:{es:"el baño",he:"חדר האמבטיה",ic:"🛁",para:["para bañarse","להתקלח"],look:["#e6fbf3","#cff3e3","#ffffff","#e6e6e6","rayas","tablas"],need:["banadera","lavatorio","inodoro","toalla"]},
  estudio:{es:"el estudio",he:"חדר העבודה",ic:"💻",para:["para trabajar y estudiar","לעבוד וללמוד"],look:["#e8f0e4","#d6e4cf","#b98a5e","#a0744b","liso","espiga"],need:["escritorio","silladeoficina","computadora","estante"]},
  comedor:{es:"el comedor",he:"פינת האוכל",ic:"🍽️",para:["para comer con amigos","לאכול עם חברים"],look:["#fff0e3","#ffdcc0","#a87452","#8e5f40","cuadros","espiga"],need:["mesa","silla","aparador","candelabro"]},
  biblioteca:{es:"la biblioteca",he:"הספרייה",ic:"📚",para:["para leer en paz","לקרוא בשקט"],look:["#efe3d0","#e0cfb4","#8e5f40","#774d33","rayas","espiga"],need:["estante","sillon","lampara","globoterraqueo"]},
  juegos:{es:"el cuarto de juegos",he:"חדר המשחקים",ic:"🎯",para:["para jugar","לשחק"],look:["#e6f4ff","#ffd23f","#c4d6f2","#a9c1e8","estrellas","ajedrez"],need:["metegol","dardos","puf","juguetes"]},
  musica:{es:"la sala de música",he:"חדר המוזיקה",ic:"🎵",para:["para tocar y cantar","לנגן ולשיר"],look:["#f0e6ff","#d9c6fb","#a87452","#8e5f40","lunares","tablas"],need:["guitarra","tocadiscos","bateria","sillon"]},
  taller:{es:"el taller",he:"הסטודיו לציור",ic:"🎨",para:["para pintar","לצייר"],look:["#fbfbfb","#ffc4d6","#e9c79a","#d8b080","lunares","tablas"],need:["caballete","banqueta","cuadro","planta"]},
  lavadero:{es:"el lavadero",he:"חדר הכביסה",ic:"🧺",para:["para lavar la ropa","לכבס"],look:["#e6f7fb","#c4e6f0","#f4f4f4","#cfdde2","azulejos","ajedrez"],need:["lavarropas","tendedero","toalla"]},
  altillo:{es:"el altillo",he:"עליית הגג",ic:"🪟",para:["para guardar recuerdos","לשמור מזכרות"],look:["#fff3df","#f6dfbb","#c9a27a","#b88a5a","rayas","tablas"],need:["telescopio","puf","alfombra","lampara"]},
  jardin:{out:1,es:"el jardín",he:"הגינה",ic:"🌳",para:["para plantar","לגדל צמחים"],need:["hamaca","fuente","banco"]},
  terraza:{out:1,es:"la terraza",he:"המרפסת על הגג",ic:"🌇",scene:"patio",para:["para tomar sol","להשתזף"],look:["#ffd9c4","#fff1dc","#f4f0e6","#d9cdb8"],need:["reposera","sombrilla","mesajardin","farol"]},
  quincho:{out:1,es:"el quincho",he:"הקינצ'ו",ic:"🔥",para:["para hacer un asado","לעשות על האש"],need:["parrilla","mesajardin","sillajardin"]},
  patio:{out:1,es:"el patio",he:"הפטיו",ic:"🪴",scene:"patio",para:["para tomar mate afuera","לשתות מאטה בחוץ"],look:["#c4e2f7","#e9f6ff","#e0a07c","#c8835f"],need:["maceta","banco","fuente","farol"]}
};
LANG_ES.plano = {
  hi:["¿Cómo ordenamos la casa? Arrastrá los cuartos adonde quieras.","איך נסדר את הבית? גררי את החדרים לאן שבא לך."],
  tipo:n=>[`¿Qué hacemos con ${n}? ¿Para qué lo vas a usar?`,"מה נעשה עם החדר? בשביל מה תשתמשי בו?"],
  ahora:(a)=>[`¡Listo! Ahora es ${a}.`,"מוכן! זה החדר החדש."],
  lado:{l:["a la derecha de","מימין ל"],r:["a la izquierda de","משמאל ל"],u:["abajo de","מתחת ל"],d:["arriba de","מעל "]},
  pos:{l:["a la izquierda de","משמאל ל"],r:["a la derecha de","מימין ל"],u:["atrás de","מאחורי "],d:["adelante de","לפני "]},
  falta:n=>[`Para ${n} necesitamos estas cosas.`,"לחדר הזה צריך את הדברים האלה."],
  completo:["¡Quedó completo! Me encanta.","החדר מושלם! אני מת/ה על זה."],
  guardar:["¿Cómo se llama esta casa?","איך קוראים לסידור הזה?"],
  nombres:[["Todos los días","יומיום"],["Verano","קיץ"],["Invierno","חורף"],["Fiesta","מסיבה"],["Visitas","אורחים"]],
  guardada:n=>`Guardamos la casa: ${n}.`, cambiada:n=>`Ahora la casa está en modo ${n}.`
};
LANG_ES.paint.wallPats=[["rayas","a rayas","פסים"],["liso","lisa","חלק"],["lunares","con lunares","נקודות"],["flores","con flores","פרחים"],["cuadros","a cuadros","משבצות"],["estrellas","con estrellas","כוכבים"],["azulejos","con azulejos","אריחי קיר"],["ladrillos","de ladrillos","לבנים"]];
LANG_ES.paint.floorPats=[["tablas","de tablas","קרשים"],["ajedrez","de ajedrez","שחמט"],["espiga","en espiga","דגם אדרה"],["liso","liso","חלק"]];
LANG_ES.paint.patPrice=15;
LANG_ES.paint.luces=[["dia","la luz del día","אור יום","☀️"],["calida","una luz cálida","אור חמים","💡"],["fria","una luz fría","אור קריר","❄️"],["velas","la luz de las velas","אור נרות","🕯️"],["fiesta","las luces de colores","אורות צבעוניים","🪩"],["luna","la luz de la luna","אור ירח","🌙"]];

// ================= new furniture =================
Object.assign(NAMES,{
  computadora:["la computadora","מחשב"],pizarron:["el pizarrón","לוח כתיבה"],silladeoficina:["la silla de oficina","כיסא משרדי"],aparador:["el aparador","מזנון כלים"],candelabro:["el candelabro","פמוט"],
  lavarropas:["el lavarropas","מכונת כביסה"],tendedero:["el tendedero","מתלה כביסה"],caballete:["el caballete","כן ציור"],metegol:["el metegol","כדורגל שולחן"],dardos:["los dardos","קליעה למטרה"],bateria:["la batería","מערכת תופים"],
  microondas:["el microondas","מיקרוגל"],inodoro:["el inodoro","אסלה"],lavatorio:["el lavatorio","כיור רחצה"],comoda:["la cómoda","שידה"],
  girasol:["el girasol","חמנייה"],huevosfritos:["los huevos fritos","ביצי עין"],arrozblanco:["el arroz blanco","אורז לבן"],manzanaasada:["la manzana asada","תפוח אפוי"],tostadasbanana:["las tostadas con banana","טוסט עם בננה"],
  papasasadas:["las papas al horno","תפוחי אדמה בתנור"],verdurasparrilla:["las verduras a la parrilla","ירקות על האש"],chocloasado:["el choclo asado","תירס על האש"],pescadoparrilla:["el pescado a la parrilla","דג על האש"]
});
const plate=`<ellipse cx="30" cy="44" rx="27" ry="10" fill="#fff" stroke="#ddd" stroke-width="2"/>`, grill=`<path d="M8 34 l44 0 M8 40 l44 0" stroke="#555" stroke-width="2" opacity=".35"/>`;
Object.assign(ART.ITEMS,{
  computadora:I(`<rect x="8" y="8" width="44" height="30" rx="4" fill="#4a4458"/><rect x="12" y="12" width="36" height="22" rx="2" fill="#8fd3f4"/><path d="M17 19 h14 M17 25 h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M26 38 h8 l2 8 h-12z" fill="#8a849a"/><rect x="12" y="47" width="36" height="7" rx="3" fill="#cfc9dc"/>`),
  pizarron:I(`<rect x="4" y="6" width="52" height="36" rx="3" fill="#c08a5a"/><rect x="8" y="10" width="44" height="28" fill="#2f6b52"/><text x="30" y="29" font-size="13" font-weight="700" text-anchor="middle" fill="#fff">¡Hola!</text><path d="M14 42 L8 57 M46 42 L52 57" stroke="#a06a40" stroke-width="4"/><rect x="34" y="39" width="9" height="3" fill="#fff"/>`),
  silladeoficina:I(`<rect x="17" y="4" width="26" height="26" rx="8" fill="#4b8cef"/><rect x="13" y="32" width="34" height="9" rx="4" fill="#2f6fd0"/><path d="M30 41 v8 M30 49 L15 54 M30 49 L45 54 M30 49 v6" stroke="#666" stroke-width="3"/><g fill="#333"><circle cx="15" cy="55" r="3"/><circle cx="45" cy="55" r="3"/><circle cx="30" cy="56" r="3"/></g>`),
  aparador:I(`<rect x="6" y="4" width="48" height="24" rx="2" fill="#c08a5a"/><rect x="10" y="8" width="40" height="16" fill="#8e5f40"/><g fill="#fff"><circle cx="18" cy="17" r="5"/><circle cx="30" cy="17" r="5"/><circle cx="42" cy="17" r="5"/></g><rect x="4" y="28" width="52" height="26" rx="2" fill="#d9a066"/><path d="M30 30 v22" stroke="#a06a40" stroke-width="2"/><circle cx="26" cy="41" r="2" fill="#6a4028"/><circle cx="34" cy="41" r="2" fill="#6a4028"/>`),
  candelabro:I(`<path d="M30 52 V26 M14 26 v4 q0 8 16 8 q16 0 16 -8 v-4" stroke="#e0b030" stroke-width="4" fill="none"/><ellipse cx="30" cy="54" rx="13" ry="4" fill="#e0b030"/><g fill="#fff"><rect x="11" y="13" width="6" height="13"/><rect x="27" y="11" width="6" height="15"/><rect x="43" y="13" width="6" height="13"/></g><g fill="#ff9a3c"><path d="M14 4 q4 5 0 8 q-4 -3 0 -8zM30 2 q4 5 0 8 q-4 -3 0 -8zM46 4 q4 5 0 8 q-4 -3 0 -8z"/></g>`),
  lavarropas:I(`<rect x="8" y="4" width="44" height="52" rx="5" fill="#fff" stroke="#c8d4dc" stroke-width="2"/><path d="M8 16 h44" stroke="#c8d4dc" stroke-width="2"/><circle cx="16" cy="10" r="2.5" fill="#ff8fab"/><rect x="34" y="7" width="13" height="6" rx="2" fill="#8fd3f4"/><circle cx="30" cy="35" r="15" fill="#cfd8de"/><circle cx="30" cy="35" r="11" fill="#8fd3f4"/><path d="M20 37 q5 -5 10 0 q5 5 10 0" stroke="#fff" stroke-width="3" fill="none"/>`),
  tendedero:I(`<path d="M6 12 h48 M10 12 L18 56 M50 12 L42 56" stroke="#9aa5ad" stroke-width="3"/><path d="M14 12 h12 v18 h-12z" fill="#ff8fab"/><path d="M30 12 h8 l2 6 l-2 14 h-3 l-1 -12 l-1 12 h-3z" fill="#4b8cef"/><rect x="42" y="12" width="6" height="12" rx="2" fill="#ffd23f"/>`),
  caballete:I(`<path d="M30 2 V12 M16 56 L26 10 M44 56 L34 10 M30 40 V56" stroke="#a06a40" stroke-width="4"/><rect x="10" y="10" width="40" height="30" fill="#fff" stroke="#d9a066" stroke-width="2"/><circle cx="40" cy="18" r="4" fill="#ffd23f"/><path d="M12 38 L24 22 L32 32 L38 26 L48 38z" fill="#5bbf6a"/><rect x="8" y="40" width="44" height="4" fill="#a06a40"/>`),
  metegol:I(`<path d="M10 34 L6 56 M50 34 L54 56" stroke="#7a4a3a" stroke-width="5"/><rect x="4" y="16" width="52" height="22" rx="3" fill="#a06a40"/><rect x="8" y="19" width="44" height="15" fill="#5bbf6a"/><path d="M30 19 v15" stroke="#fff" stroke-width="1.5"/><path d="M18 11 v28 M30 11 v28 M42 11 v28" stroke="#bbb" stroke-width="2"/><g><rect x="16" y="23" width="4" height="7" fill="#ef4b5c"/><rect x="28" y="21" width="4" height="7" fill="#4b8cef"/><rect x="40" y="25" width="4" height="7" fill="#ef4b5c"/></g>`),
  dardos:I(`<circle cx="30" cy="30" r="26" fill="#333"/><circle cx="30" cy="30" r="21" fill="#fff3d6"/><circle cx="30" cy="30" r="15" fill="#ef4b5c"/><circle cx="30" cy="30" r="9" fill="#fff3d6"/><circle cx="30" cy="30" r="4" fill="#5bbf6a"/><path d="M32 28 L50 10" stroke="#4b8cef" stroke-width="3"/><path d="M46 8 l8 -4 l-2 10z" fill="#ffd23f"/>`),
  bateria:I(`<ellipse cx="12" cy="16" rx="11" ry="3" fill="#ffd23f"/><ellipse cx="48" cy="14" rx="11" ry="3" fill="#ffd23f"/><path d="M12 16 V54 M48 14 V54" stroke="#999" stroke-width="2"/><rect x="16" y="20" width="12" height="10" rx="2" fill="#ff8fab"/><rect x="32" y="20" width="12" height="10" rx="2" fill="#ff8fab"/><circle cx="30" cy="42" r="14" fill="#e0587e"/><circle cx="30" cy="42" r="10" fill="#fff"/><text x="30" y="46" font-size="10" font-weight="700" text-anchor="middle" fill="#e0587e">CHE</text>`),
  microondas:I(`<rect x="4" y="14" width="52" height="34" rx="4" fill="#e6e6ea" stroke="#bbb" stroke-width="2"/><rect x="9" y="19" width="32" height="24" rx="2" fill="#3a3448"/><ellipse cx="25" cy="38" rx="11" ry="3" fill="#ffd23f" opacity=".7"/><rect x="45" y="19" width="8" height="6" fill="#5bbf6a"/><g fill="#999"><circle cx="49" cy="31" r="2"/><circle cx="49" cy="37" r="2"/></g>`),
  inodoro:I(`<rect x="16" y="4" width="28" height="18" rx="4" fill="#fff" stroke="#c8d4dc" stroke-width="2"/><rect x="21" y="9" width="7" height="3" rx="1.5" fill="#aaa"/><ellipse cx="30" cy="29" rx="18" ry="8" fill="#fff" stroke="#c8d4dc" stroke-width="2"/><ellipse cx="30" cy="29" rx="12" ry="4.5" fill="#bfe4fb"/><path d="M15 34 q3 12 8 13 v9 h14 v-9 q5 -1 8 -13 q-15 7 -30 0z" fill="#fff" stroke="#c8d4dc" stroke-width="2"/>`),
  lavatorio:I(`<path d="M30 6 q8 0 8 8" stroke="#9aa5ad" stroke-width="4" fill="none"/><path d="M30 6 v16" stroke="#9aa5ad" stroke-width="4"/><path d="M38 17 v5" stroke="#8fd3f4" stroke-width="3"/><path d="M8 24 h44 q0 14 -14 16 h-16 q-14 -2 -14 -16z" fill="#fff" stroke="#c8d4dc" stroke-width="2"/><rect x="25" y="40" width="10" height="16" fill="#eef2f4" stroke="#c8d4dc" stroke-width="2"/>`),
  comoda:I(`<rect x="6" y="14" width="48" height="38" rx="3" fill="#e8b47a"/><path d="M6 27 h48 M6 39 h48" stroke="#b57f48" stroke-width="2"/><g fill="#fff"><circle cx="30" cy="21" r="2.5"/><circle cx="30" cy="33" r="2.5"/><circle cx="30" cy="45" r="2.5"/></g><path d="M10 52 v5 M50 52 v5" stroke="#b57f48" stroke-width="4"/><circle cx="16" cy="9" r="5" fill="#ff8fab"/>`),
  girasol:I(`<path d="M30 56 V28" stroke="#3f9f50" stroke-width="4"/><ellipse cx="21" cy="45" rx="9" ry="4" fill="#5bbf6a" transform="rotate(25 21 45)"/><g fill="#ffc300">${Array.from({length:12},(_,i)=>`<ellipse cx="30" cy="8" rx="4" ry="8" transform="rotate(${i*30} 30 20)"/>`).join("")}</g><circle cx="30" cy="20" r="8" fill="#7a4a1a"/>`),
  huevosfritos:I(plate+`<path d="M10 38 q2 -12 12 -8 q9 0 8 9 q-3 8 -11 6 q-9 0 -9 -7z" fill="#fffdf6" stroke="#eee"/><circle cx="20" cy="37" r="5" fill="#ffb800"/><path d="M31 40 q2 -12 12 -8 q8 2 6 10 q-5 6 -11 4 q-7 0 -7 -6z" fill="#fffdf6" stroke="#eee"/><circle cx="40" cy="39" r="5" fill="#ffb800"/>`),
  arrozblanco:I(`<path d="M8 32 h44 q-2 20 -22 20 q-20 0 -22 -20z" fill="#8fd3f4"/><path d="M10 32 q4 -16 20 -16 q16 0 20 16z" fill="#fff" stroke="#e4e4e4"/><g stroke="#d6d6d6" stroke-width="2" stroke-linecap="round"><path d="M20 26 l3 -2 M30 22 l3 1 M38 27 l3 -2 M27 28 l3 1"/></g>`),
  manzanaasada:I(plate+`<path d="M30 20 q-16 -6 -17 9 q0 15 12 16 q5 -2 10 0 q12 -1 12 -16 q-1 -15 -17 -9z" fill="#c8452e"/><path d="M30 20 q0 -8 5 -11" stroke="#7a4a3a" stroke-width="3" fill="none"/><path d="M22 20 q8 7 16 0 q0 9 -3 10 q-2 -4 -5 -3 q-4 6 -8 -7z" fill="#e8a040"/>`),
  tostadasbanana:I(plate+`<rect x="9" y="22" width="24" height="22" rx="6" fill="#d99a4a"/><rect x="12" y="25" width="18" height="16" rx="4" fill="#f6dba6"/><rect x="29" y="25" width="23" height="21" rx="6" fill="#d99a4a"/><rect x="32" y="28" width="17" height="15" rx="4" fill="#f6dba6"/><g fill="#fff2a8" stroke="#e0c040"><circle cx="18" cy="31" r="4"/><circle cx="25" cy="36" r="4"/><circle cx="38" cy="33" r="4"/><circle cx="44" cy="38" r="4"/></g>`),
  papasasadas:I(plate+`<g fill="#e8b04a" stroke="#b57a28" stroke-width="1.5"><path d="M10 40 l6 -12 l10 4 l-3 11z"/><path d="M25 42 l4 -14 l11 3 l-3 13z"/><path d="M38 41 l3 -11 l10 5 l-4 9z"/></g><g fill="#5bbf6a"><circle cx="20" cy="35" r="1.6"/><circle cx="33" cy="36" r="1.6"/><circle cx="44" cy="37" r="1.6"/></g>`),
  verdurasparrilla:I(plate+`<path d="M10 40 q-2 -14 9 -13 q9 2 6 14z" fill="#f59638"/><path d="M26 42 q-3 -16 7 -16 q9 1 5 17z" fill="#ef4b5c"/><ellipse cx="44" cy="37" rx="7" ry="8" fill="#e9c08a"/><path d="M18 27 v-4 M33 26 v-4" stroke="#3f9f50" stroke-width="3"/>`+grill),
  chocloasado:I(plate+`<g transform="rotate(-18 30 34)"><rect x="8" y="26" width="40" height="15" rx="7.5" fill="#ffd23f"/><g stroke="#d99a00" stroke-width="1.5"><path d="M15 26 v15 M21 26 v15 M27 26 v15 M33 26 v15 M39 26 v15 M9 33 h38"/></g><path d="M46 28 l11 4 l-11 7z" fill="#8fcf6a"/><path d="M17 29 l6 9 M30 29 l6 9" stroke="#7a4a1a" stroke-width="2.5"/></g>`),
  pescadoparrilla:I(plate+`<path d="M7 35 Q22 19 41 33 L52 25 V46 L41 38 Q22 50 7 35z" fill="#8fb8cc"/><circle cx="15" cy="34" r="2" fill="#333"/><path d="M22 28 l5 14 M30 29 l4 11" stroke="#55707e" stroke-width="2.5"/><circle cx="43" cy="49" r="5" fill="#ffe14d" stroke="#fff"/>`),
  galpon:I(`<path d="M4 26 L30 6 L56 26z" fill="#c8553d"/><rect x="9" y="26" width="42" height="28" fill="#d9a066"/><rect x="22" y="33" width="16" height="21" fill="#8e5f40"/><path d="M15 26 v28 M45 26 v28" stroke="#b57f48" stroke-width="2"/><circle cx="34" cy="44" r="1.6" fill="#ffd23f"/><path d="M53 54 V32 M49 32 h8 v-7 h-8z" stroke="#666" stroke-width="2.5" fill="#9aa5ad"/>`),
  tierra2:I(`<ellipse cx="30" cy="46" rx="25" ry="9" fill="#6a4028"/><ellipse cx="18" cy="42" rx="8" ry="5" fill="#8a5a3a"/><ellipse cx="40" cy="43" rx="9" ry="5" fill="#8a5a3a"/><ellipse cx="30" cy="48" rx="7" ry="3" fill="#4a2a18"/>`)
});
// what goes where in the shop, prices, and how it answers a tap
LANG_ES.muebles = {
  shop:{cocina:["microondas"],dormitorio:["comoda"],bano:["lavatorio","inodoro"],estudio:["escritorio","silladeoficina","computadora","pizarron","estante"],comedor:["mesa","silla","aparador","candelabro"],juegos:["metegol","dardos","puf"],musica:["bateria","guitarra","tocadiscos"],taller:["caballete"],lavadero:["lavarropas","tendedero"]},
  prices:{computadora:95,pizarron:45,silladeoficina:55,aparador:75,candelabro:35,lavarropas:90,tendedero:25,caballete:50,metegol:110,dardos:35,bateria:120,microondas:60,inodoro:50,lavatorio:45,comoda:55},
  size:{metegol:104,aparador:96,bateria:96,lavarropas:78,silladeoficina:72,pizarron:92,caballete:86,comoda:84,tendedero:86,inodoro:70,lavatorio:72,computadora:66,candelabro:54,microondas:62},
  act:{computadora:"games",metegol:"games",bateria:"bombo",caballete:"picture",lavatorio:"wash",candelabro:"light"}
};
LANG_ES.asientos.silladeoficina={up:.36,k:.64};
Object.assign(LANG_ES.objetos,{
  computadora:{e:"💻",l:[["Tengo que contestar un mail.","אני צריכ/ה לענות למייל."]]},
  metegol:{e:"⚽",l:[["¡Gol! ¿Jugamos otro partido?","גול! עוד משחק?"]]}, bateria:{e:"🥁",l:[["¡Uno, dos, tres, va!","אחת, שתיים, שלוש, קדימה!"]]}, caballete:{e:"🎨",l:[["Estoy pintando un paisaje.","אני מצייר/ת נוף."]]}, lavatorio:{e:"🫧",l:[["Me lavo las manos.","אני שוטפ/ת ידיים."]]}, candelabro:{e:"🕯️",l:[["Una cena con velas, qué romántico.","ארוחה עם נרות, כמה רומנטי."]]},
  pizarron:{e:"✏️",l:[["Hoy escribo las palabras nuevas acá.","היום אני כותב/ת פה את המילים החדשות."],["¿Quién borró el pizarrón?","מי מחק את הלוח?"]],q:{q:["¿Qué escribo en el pizarrón?","מה כותבים על הלוח?"],o:["Las palabras nuevas.","Una sopa.","El colectivo."],r:["¡Así no me las olvido!","ככה אני לא שוכח/ת אותן!"]}},
  silladeoficina:{e:"💼",l:[["¡Gira, gira, gira!","מסתובב, מסתובב, מסתובב!"]],q:{q:["¿Dónde me siento para trabajar?","איפה יושבים כדי לעבוד?"],o:["En la silla de oficina.","En la bañadera.","En la heladera."],r:["Y no me levanto hasta terminar.","ואני לא קם/ה עד שאני מסיימ/ת."]}},
  aparador:{e:"🍽️",l:[["Acá guardo los platos lindos.","פה אני שומר/ת את הצלחות היפות."],["Son para cuando vienen visitas.","הן לזמן שבאים אורחים."]],q:{q:["¿Qué hay en el aparador?","מה יש במזנון?"],o:["Platos y vasos.","Peces y nubes.","Zapatos mojados."],r:["¡Cuidado, que se rompen!","זהירות, הם נשברים!"]}},
  lavarropas:{e:"🫧",l:[["Hoy lavo la ropa blanca.","היום אני מכבס/ת לבן."],["¡Se perdió una media otra vez!","שוב נעלמה גרב!"]],q:{q:["¿Qué pongo en el lavarropas?","מה שמים במכונת הכביסה?"],o:["La ropa sucia.","La torta.","Los libros."],r:["Y después la cuelgo al sol.","ואחר כך אני תולה בשמש."]}},
  tendedero:{e:"👕",l:[["La ropa ya está seca.","הכביסה כבר יבשה."],["¡Va a llover! Entremos la ropa.","עומד לרדת גשם! בואי נכניס את הכביסה."]],q:{q:["¿Para qué es el tendedero?","בשביל מה המתלה?"],o:["Para colgar la ropa.","Para cocinar.","Para nadar."],r:["Con sol se seca en un rato.","בשמש זה מתייבש מהר."]}},
  dardos:{e:"🎯",l:[["¡Justo en el medio!","בול באמצע!"],["Uy, casi le pego al cuadro.","אופס, כמעט פגעתי בתמונה."]],q:{q:["¿Adónde tiro el dardo?","לאן זורקים את החץ?"],o:["Al centro.","A la sopa.","Al techo."],r:["¡Cien puntos!","מאה נקודות!"]}},
  microondas:{e:"♨️",l:[["Caliento la leche un minuto.","אני מחמם/ת את החלב דקה."],["¡Pip, pip! Ya está.","פיפ פיפ! מוכן."]],q:{q:["¿Para qué uso el microondas?","בשביל מה המיקרוגל?"],o:["Para calentar la comida.","Para lavar los platos.","Para dormir."],r:["¡Cuidado, que quema!","זהירות, זה חם!"]}},
  inodoro:{e:"🧻",l:[["¡Está ocupado!","תפוס!"],["Se terminó el papel.","נגמר הנייר."]],q:{q:["¿Qué falta en el baño?","מה חסר בשירותים?"],o:["Papel higiénico.","Una pizza.","Un caballo."],r:["¡Siempre pasa lo mismo!","תמיד קורה אותו דבר!"]}},
  comoda:{e:"🧦",l:[["En el primer cajón están las medias.","במגירה הראשונה יש גרביים."],["Tengo que ordenar los cajones.","אני צריכ/ה לסדר את המגירות."]],q:{q:["¿Qué guardo en la cómoda?","מה שומרים בשידה?"],o:["Ropa.","Helado.","Un bote."],r:["Todo doblado, bueno… casi.","הכול מקופל, טוב... כמעט."]}}
});

// ================= the garden =================
const GD=LANG_ES.garden;
Object.assign(GD.crops,{
  zanahoria:{lv:2,grow:6,seed:5,yield:4,sell:3,pl:"las zanahorias"}, lechuga:{lv:3,grow:4,seed:4,yield:3,sell:3,pl:"las lechugas"}, zapallo:{lv:4,grow:12,seed:9,yield:3,sell:7,pl:"los zapallos"}, girasol:{lv:5,grow:8,seed:6,yield:3,sell:6,flor:1,pl:"los girasoles"}, ajo:{lv:6,grow:9,seed:6,yield:5,sell:3,pl:"los ajos"},
  sandia:{lv:7,grow:14,seed:12,yield:2,sell:14,pl:"las sandías"}, limon:{lv:8,grow:12,seed:30,yield:4,sell:3,arbol:1,pl:"los limones"}, brocoli:{lv:9,grow:8,seed:8,yield:3,sell:5,pl:"los brócolis"}, uvas:{lv:10,grow:12,seed:35,yield:4,sell:5,arbol:1,tutor:1,pl:"las uvas"},
  pera:{lv:11,grow:12,seed:35,yield:4,sell:4,arbol:1,pl:"las peras"}, palta:{lv:12,grow:14,seed:45,yield:4,sell:6,arbol:1,pl:"las paltas"}, cerezas:{lv:13,grow:13,seed:50,yield:4,sell:7,arbol:1,pl:"las cerezas"}, kiwi:{lv:14,grow:14,seed:50,yield:5,sell:5,arbol:1,tutor:1,pl:"los kiwis"}
});
for(const k of ["tomate","choclo","aji"]) GD.crops[k].tutor=1;
GD.plotLv=[1,1,1,1,1,2,4,6,8,10];
// things for the shed: open at a level, bought once
GD.gear={
  compost:{lv:3,cost:30,ic:"🪱",es:"el compost",he:"קומפוסט",d:"דשן ביתי: כל דישון מזרז את הצמח פי שניים",say:"El compost es comida para la tierra."},
  aspersor:{lv:5,cost:60,ic:"⛲",es:"el aspersor",he:"ממטרה",d:"הצמחים מחזיקים 6 שעות יותר בין השקיה להשקיה",say:"Con el aspersor, la tierra queda húmeda más tiempo."},
  espantapajaros:{lv:7,cost:50,ic:"🎃",es:"el espantapájaros",he:"דחליל",d:"צמחים חדשים לא מקבלים מזיקים",say:"El espantapájaros cuida las plantas."},
  invernadero:{lv:9,cost:120,ic:"🏡",es:"el invernadero",he:"חממה",d:"היבול מחכה לך יום נוסף לפני שהוא נרקב, והזנחה פוגעת פחות",say:"En el invernadero no hace frío."}
};
Object.assign(GD.acts,{cavar:"⛏️",abonar:"🧪",bichos:"🐛",atar:"🪢",podar:"✂️"});
Object.assign(GD.actEs,{cavar:"cavar",abonar:"poner abono",bichos:"sacar los bichos",atar:"atar la planta",podar:"podar"});
const cap=s=>s[0].toUpperCase()+s.slice(1);
Object.assign(GD.say,{
  empty:["La tierra está dura. Primero hay que cavar.","האדמה קשה. קודם צריך לחפור."],
  dug:["La tierra está lista. ¿Qué sembramos?","האדמה מוכנה. מה נזרע?"],
  abono:pl=>[`${cap(pl)} están débiles. Necesitan abono.`,"הצמחים חלשים. הם צריכים דשן."],
  bichos:["¡Hay bichos en las hojas! Hay que sacarlos.","יש חרקים על העלים! צריך להוריד אותם."],
  tutor:["La planta se cae. Hay que atarla a un palo.","הצמח נופל. צריך לקשור אותו למקל."],
  podar:["Hay ramas secas. Hay que podar.","יש ענפים יבשים. צריך לגזום."],
  mustio:["La planta está triste porque nadie la cuidó.","הצמח עצוב כי אף אחד לא טיפל בו."],
  dead:["Uy… la planta se secó porque nadie la cuidó. Sacala y empezamos de nuevo.","אוי... הצמח נבל כי אף אחד לא טיפל בו. תוציאי אותו ונתחיל מחדש."],
  vender:(pl,n)=>[`¿Guardamos ${pl} o los vendemos por ${n} pesos?`.replace(/(las .*) o los/,"$1 o las"),"נשמור במקרר או נמכור?"],
  vendido:n=>`¡Vendido! Son ${n} pesos.`,
  galpon:["Este es el galpón. Acá guardamos las herramientas.","זה המחסן של הגינה. פה שומרים את הכלים."]
});
// the hands-on part: tap exactly as many times as you hear, or take only what was named
GD.tap={
  cavar:{e:"⛏️",min:2,es:n=>`Cavá ${n} ${n==="una"?"vez":"veces"} con la pala.`,he:n=>`תחפרי ${n} פעמים עם האת.`,fem:1},
  regar:{e:"💧",min:2,es:n=>`Echale ${n} ${n==="una"?"jarra":"jarras"} de agua.`,he:n=>`תשפכי עליו ${n} כדי מים.`,fem:1},
  abonar:{e:"🥄",min:1,es:n=>`Poné ${n} ${n==="una"?"cucharada":"cucharadas"} de abono.`,he:n=>n===1?"תשימי כף דשן אחת.":`תשימי ${n} כפות דשן.`,fem:1},
  atar:{e:"🪢",min:2,es:n=>`Atá la planta al palo con ${n} ${n==="un"?"nudo":"nudos"}.`,he:n=>`תקשרי את הצמח למקל ב-${n} קשרים.`}
};
GD.pasaste=["¡Pará, te pasaste! Empezá de nuevo.","עצרי, הגזמת! תתחילי מחדש."]; GD.falta=["Todavía falta. Escuchá otra vez.","עוד לא. תקשיבי שוב."];
GD.pick={
  yuyos:[[["🌿","los yuyos","העשבים"],["🌼","las flores","הפרחים"]]],
  podar:[[["🍂","las hojas secas","העלים היבשים"],["🍃","las hojas verdes","העלים הירוקים"]]],
  bichos:[[["🐜","las hormigas","הנמלים"],["🦋","las mariposas","הפרפרים"]],[["🐌","los caracoles","החלזונות"],["🐝","las abejas","הדבורים"]],[["🐛","las orugas","הזחלים"],["🐞","las vaquitas de San Antonio","החיפושיות"]]]
};
GD.sacar=(a,b)=>[`Sacá ${a[1]}, pero dejá ${b[1]}.`,`תוציאי את ${a[2]}, אבל תשאירי את ${b[2]}.`];
GD.no=b=>[`¡No, ${b[1]} no!`,`לא, לא את ${b[2]}!`];

// ================= quick cooking, and cooking on the fire =================
Object.assign(LANG_ES.cook.acts,{calentar:"♨️",tostar:"🍞",prender:"🔥"});
const st=(es,he,act,ing,num)=>({es,he,act,...(ing?{ing}:{}),...(num?{num}:{})});
LANG_ES.cook.recipes.push(
  {id:"arrozblanco",es:"Arroz blanco",he:"אורז לבן",cost:0,dish:"arrozblanco",n:2,need:"cocina",facil:1,steps:[st("Lavá el arroz.","תשטפי את האורז.","lavar",{arroz:1}),st("Hervilo en agua quince minutos.","תבשלי אותו במים רבע שעה.","hervir",{agua:1},15),st("Servilo bien calentito.","תגישי אותו חם חם.","servir")]},
  {id:"tostadas",es:"Tostadas con banana",he:"טוסט עם בננה",cost:0,dish:"tostadasbanana",n:2,need:"cocina",facil:1,steps:[st("Tostá el pan dos minutos.","תקלי את הלחם שתי דקות.","tostar",{pan:1},2),st("Cortá una banana en rodajas.","תחתכי בננה אחת לפרוסות.","cortar",{banana:1}),st("Poné la banana arriba del pan.","תשימי את הבננה על הלחם.","poner")]},
  {id:"huevosfritos",es:"Huevos fritos",he:"ביצי עין",cost:0,dish:"huevosfritos",n:2,need:"cocina",facil:1,steps:[st("Calentá un poco de aceite en la sartén.","תחממי קצת שמן במחבת.","calentar",{aceite:1}),st("Freí dos huevos tres minutos.","תטגני שתי ביצים שלוש דקות.","freir",{huevo:2},3),st("Agregá sal y servilos con pan.","תוסיפי מלח ותגישי עם לחם.","servir",{sal:1,pan:1})]},
  {id:"manzanaasada",es:"Manzanas asadas",he:"תפוחים אפויים",cost:0,dish:"manzanaasada",n:2,need:"horno",facil:1,steps:[st("Lavá dos manzanas.","תשטפי שני תפוחים.","lavar",{manzana:2}),st("Poné una cucharada de azúcar arriba.","תשימי כף סוכר מלמעלה.","poner",{azucar:1}),st("Horneá las manzanas veinte minutos.","תאפי את התפוחים עשרים דקות.","hornear",null,20)]},
  {id:"papasasadas",es:"Papas al horno",he:"תפוחי אדמה בתנור",cost:0,dish:"papasasadas",n:2,need:"horno",facil:1,steps:[st("Cortá dos papas en cubos.","תחתכי שני תפוחי אדמה לקוביות.","cortar",{papa:2}),st("Agregá aceite y sal.","תוסיפי שמן ומלח.","agregar",{aceite:1,sal:1}),st("Horneá las papas treinta minutos.","תאפי את תפוחי האדמה שלושים דקות.","hornear",null,30)]},
  {id:"chocloasado",es:"Choclo a la parrilla",he:"תירס על האש",cost:0,dish:"chocloasado",n:2,need:"parrilla",facil:1,steps:[st("Prendé el fuego.","תדליקי את האש.","prender"),st("Poné dos choclos en la parrilla.","תשימי שני קלחי תירס על הגריל.","poner",{choclo:2}),st("Cocinalos diez minutos.","תבשלי אותם עשר דקות.","cocinar",null,10),st("Agregá manteca y sal.","תוסיפי חמאה ומלח.","agregar",{manteca:1,sal:1})]},
  {id:"verdurasparrilla",es:"Verduras a la parrilla",he:"ירקות על האש",cost:20,dish:"verdurasparrilla",n:3,need:"parrilla",steps:[st("Cortá un zapallo, un ají y una cebolla.","תחתכי דלעת אחת, פלפל אחד ובצל אחד.","cortar",{zapallo:1,aji:1,cebolla:1}),st("Mezclá las verduras con aceite y sal.","תערבבי את הירקות עם שמן ומלח.","mezclar",{aceite:1,sal:1}),st("Prendé el fuego.","תדליקי את האש.","prender"),st("Cociná las verduras quince minutos.","תבשלי את הירקות רבע שעה.","cocinar",null,15)]},
  {id:"pescadoparrilla",es:"Pescado a la parrilla",he:"דג על האש",cost:35,dish:"pescadoparrilla",n:2,need:"parrilla",steps:[st("Prendé el fuego.","תדליקי את האש.","prender"),st("Poné sal y aceite en el pescado.","תשימי מלח ושמן על הדג.","poner",{pescado:1,sal:1,aceite:1}),st("Cocinalo diez minutos de cada lado.","תבשלי אותו עשר דקות מכל צד.","cocinar",null,10),st("Servilo con limón.","תגישי אותו עם לימון.","servir",{limon:1})]},
  {id:"asado",es:"Asado",he:"אסאדו",cost:40,dish:"asadito",n:3,need:"parrilla",steps:[st("Prendé el fuego con paciencia.","תדליקי את האש בסבלנות.","prender"),st("Poné sal en la carne.","תשימי מלח על הבשר.","poner",{carne:2,sal:1}),st("Cociná la carne cuarenta minutos a fuego lento.","תבשלי את הבשר ארבעים דקות על אש קטנה.","cocinar",null,40),st("Serví el asado con una ensalada de lechuga.","תגישי את האסאדו עם סלט חסה.","servir",{lechuga:1})]}
);
LANG_ES.fuego = {
  hambre:d=>[`¡Tengo hambre! ¿Me cocinás ${d}?`,""], hambreHe:d=>`אני רעב/ה! תבשלי לי ${d}?`,
  nivel:{bajo:["Ponelo a fuego bajo.","על אש קטנה."],medio:["Ponelo a fuego medio.","על אש בינונית."],fuerte:["Ponelo a fuego fuerte.","על אש גבוהה."]}, nombres:{bajo:"bajo",medio:"medio",fuerte:"fuerte"},
  horno:{160:["Poné el horno a ciento sesenta grados.","תחממי את התנור ל-160 מעלות."],180:["Poné el horno a ciento ochenta grados.","תחממי את התנור ל-180 מעלות."],200:["Poné el horno a doscientos grados.","תחממי את התנור ל-200 מעלות."]},
  ojo:["Miralo bien y sacalo cuando esté dorado.","תשגיחי, ותוציאי כשזה זהוב."],
  crudo:["¡Todavía está crudo! Esperá un poquito más.","זה עוד לא מוכן! חכי עוד קצת."], quemado:["¡Uy, se quema! Probemos otra vez.","אוי, זה נשרף! ננסה שוב."], punto:["¡Justo a punto!","בדיוק במידה!"], no:["No, así no. Escuchá otra vez.","לא, לא ככה. תקשיבי שוב."],
  come:["¡Qué rico! Cocinás re bien. Estoy lleno.","איזה טעים! את מבשלת מעולה. אני שבע/ה."]
};

// ================= new words, each with its sentence for the level quiz =================
{ const seen=new Set(LANG_ES.vocab.map(v=>v.es.toLowerCase()));
  const W=`
בית|3|el estudio|חדר עבודה|Trabajo en el *estudio* a la mañana.|אני עובדת בחדר העבודה בבוקר.
בית|3|la biblioteca|ספרייה|En la *biblioteca* no se puede gritar.|בספרייה אסור לצעוק.
בית|4|el lavadero|חדר כביסה|La ropa sucia está en el *lavadero*.|הכביסה המלוכלכת בחדר הכביסה.
בית|3|el patio|פטיו, חצר פנימית|Tomamos mate en el *patio*.|אנחנו שותים מאטה בפטיו.
בית|3|la computadora|מחשב|Se me rompió la *computadora*.|התקלקל לי המחשב.
בית|4|el pizarrón|לוח כתיבה|La profesora escribe en el *pizarrón*.|המורה כותבת על הלוח.
בית|3|el lavarropas|מכונת כביסה|El *lavarropas* hace mucho ruido.|מכונת הכביסה עושה הרבה רעש.
בית|4|el tendedero|מתלה כביסה|Colgá la remera en el *tendedero*.|תתלי את החולצה על המתלה.
בית|3|el microondas|מיקרוגל|Calentá la sopa en el *microondas*.|תחממי את המרק במיקרוגל.
בית|4|la cómoda|שידת מגירות|Las medias están en la *cómoda*.|הגרביים בשידה.
משחק|4|el metegol|כדורגל שולחן|Jugamos al *metegol* en el bar.|שיחקנו כדורגל שולחן בבר.
בית|3|la vela|נר|Se cortó la luz, prendé una *vela*.|נפל החשמל, תדליקי נר.
טבע|3|la pala|את חפירה|Hago un pozo con la *pala*.|אני חופרת בור עם האת.
טבע|3|la semilla|זרע|Planté una *semilla* de tomate.|שתלתי זרע של עגבנייה.
טבע|4|el abono|דשן|Esta tierra necesita *abono*.|האדמה הזו צריכה דשן.
טבע|4|los yuyos|עשבים שוטים|El jardín está lleno de *yuyos*.|הגינה מלאה בעשבים שוטים.
טבע|3|la rama|ענף|El pájaro está en la *rama*.|הציפור על הענף.
חיות|3|la hormiga|נמלה|Hay una *hormiga* en el azúcar.|יש נמלה בסוכר.
חיות|3|la mariposa|פרפר|Vi una *mariposa* azul en el jardín.|ראיתי פרפר כחול בגינה.
חיות|4|el caracol|חילזון|El *caracol* camina muy despacio.|החילזון הולך לאט מאוד.
חיות|3|la abeja|דבורה|La *abeja* busca flores.|הדבורה מחפשת פרחים.
טבע|3|el girasol|חמנייה|El *girasol* mira al sol.|החמנייה מסתכלת אל השמש.
פעלים|4|cavar|לחפור|Hay que *cavar* más hondo.|צריך לחפור עמוק יותר.
פעלים|4|sembrar|לזרוע|En primavera vamos a *sembrar* girasoles.|באביב נזרע חמניות.
פעלים|3|regar|להשקות|Me olvidé de *regar* las plantas.|שכחתי להשקות את הצמחים.
פעלים|4|cosechar|לקטוף, לקצור|Mañana vamos a *cosechar* los tomates.|מחר נקטוף את העגבניות.
מטבח|3|el horno|תנור|La pizza está en el *horno*.|הפיצה בתנור.
מטבח|3|la olla|סיר|Poné la *olla* en el fuego.|תשימי את הסיר על האש.
מטבח|3|la sartén|מחבת|Hago los huevos en la *sartén*.|אני מכינה את הביצים במחבת.
מטבח|4|el fuego lento|אש קטנה|La salsa se cocina a *fuego lento*.|הרוטב מתבשל על אש קטנה.
פעלים|3|calentar|לחמם|Voy a *calentar* el agua para el mate.|אני הולכת לחמם מים למאטה.
מטבח|4|crudo|נא, לא מבושל|El pollo está *crudo* por adentro.|העוף נא מבפנים.
`.trim().split("\n").map(l=>l.split("|"));
  for(const [t,l,es,he,s,sh] of W){ if(seen.has(es)) continue; seen.add(es); LANG_ES.vocab.push({id:"w:"+es,es,he,t,l:+l,w:true}); if(!LANG_ES.frases.some(f=>f[0]===es)) LANG_ES.frases.push([es,s,sh]); } }
}
