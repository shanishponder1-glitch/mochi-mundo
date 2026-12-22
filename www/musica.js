// Real songs. Two kinds:
//  coro:  traditional songs, played on sampled instruments. tools/render-music.mjs turns the notes below into www/audio/<id>-g.mp3 (guitar) and <id>-b.mp3 (bandoneon).
//  disco: old recordings in the public domain, cut into www/audio/<id>.mp3, with the second each line starts and ends.
// A coro line: Hebrew, then pieces "lyric|chord|melody". Melody: scale steps in Do (1-7), ' an octave up, , an octave down, *n beats (no star = 1).
{
const tag=(t,o)=>({...o,t});
const coro=[
  {id:"cumple",es:"Que los cumplas feliz",he:"יום הולדת שמח",by:"Canción tradicional de cumpleaños",byHe:"שיר יום ההולדת, כמו ששרים אותו בארגנטינה",tags:["familia","gente"],bpm:104,bar:3,pre:1,c:["#ff8fbf","#8fd3f4"],lines:[
    ["שיהיה לך יום הולדת שמח,","Que los|Do|5*.5 5*.5","cumplas|Do|6 5","feliz,|Sol|1' 7*2"],
    ["שיהיה לך יום הולדת שמח,","que los|Sol|5*.5 5*.5","cumplas|Sol|6 5","feliz,|Do|2' 1'*2"],
    ["יום הולדת שמח, סושימון,","que los|Do|5*.5 5*.5","cumplas,|Do|5' 3'","Sushimon,|Fa|1' 7 6"],
    ["שיהיה לך יום הולדת שמח!","que los|Fa|4'*.5 4'*.5","cumplas|Do|3' 1'","feliz!|Sol Do|2' 1'*2"]],
   q:[[["¿Cuándo se canta esta canción?","מתי שרים את השיר הזה?"],["En un cumpleaños.","En la playa.","En el trabajo."]],[["¿A quién le cantan?","למי שרים?"],["A Sushimon.","Al chofer.","A la luna."]]]},
  {id:"pollitos",es:"Los pollitos dicen",he:"האפרוחים אומרים",by:"Ismael Parraguez (1907)",byHe:"שיר ילדים מצ'ילה, שכל דרום אמריקה מכירה",tags:["comida","animales","casa"],bpm:104,bar:4,pre:0,c:["#ffd23f","#ff9a3c"],lines:[
    ["האפרוחים אומרים: ציוץ, ציוץ, ציוץ,","Los pollitos|Do|1*.5 5,*.5 1*.5 2*.5","dicen:|Do|3 3","pío, pío,|Sol|2*.5 4*.5 3*.5 2*.5","pío,|Do|1 1"],
    ["כשהם רעבים, כשקר להם.","cuando tienen|Fa|1*.5 7,*.5 6,*.5 5,*.5","hambre,|Sol|2 2","cuando tienen|Sol|5,*.5 5,*.5 6,*.5 7,*.5","frío.|Do|1 1"],
    ["התרנגולת מחפשת את התירס ואת החיטה,","La gallina|Do|1*.5 5,*.5 1*.5 2*.5","busca|Do|3 3","el maíz y el|Sol|2*.5 4*.5 3*.5 2*.5","trigo,|Do|1 1"],
    ["נותנת להם את האוכל ומחסה חם.","les da la co|Fa|1*.5 7,*.5 6,*.5 5,*.5","mida|Sol|2 2","y les presta|Sol|5,*.5 5,*.5 6,*.5 7,*.5","abrigo.|Do|1 1"],
    ["מתחת לשתי הכנפיים שלה, מכורבלים,","Bajo sus dos|Do|1*.5 5,*.5 1*.5 2*.5","alas,|Do|3 3","acurruca|Sol|2*.5 4*.5 3*.5 2*.5","ditos,|Do|1 1"],
    ["עד מחר ישנים האפרוחים.","hasta el otro|Fa|1*.5 7,*.5 6,*.5 5,*.5","día|Sol|2 2","duermen los po|Sol|5,*.5 5,*.5 6,*.5 7,*.5","llitos.|Do|1 1"]],
   q:[[["¿Qué busca la gallina?","מה התרנגולת מחפשת?"],["El maíz y el trigo.","Pan y queso.","Un mate."]],[["¿Cuándo dicen pío, pío?","מתי הם אומרים ציוץ ציוץ?"],["Cuando tienen hambre y frío.","Cuando bailan.","Cuando llueve."]],[["¿Dónde duermen los pollitos?","איפה ישנים האפרוחים?"],["Bajo las alas de la gallina.","En una cama.","En el mar."]]]},
  {id:"arroz",es:"Arroz con leche",he:"אורז בחלב",by:"Ronda infantil tradicional",byHe:"שיר מעגל של ילדים, מוכר בכל ארגנטינה",tags:["comida","casa","familia"],bpm:100,bar:2,pre:.5,c:["#fff3d9","#d99a5b"],lines:[
    ["אורז בחלב, אני רוצה להתחתן","Arroz con|Do|5,*.5 1*1.5 3*.5","leche, me|Do|1 1*.5 5,*.5","quiero|Do|1 1*.5","casar|Sol|3*.5 2*1.5"],
    ["עם בחורה מסן ניקולאס,","con una|Fa|3*.5 4*.5 3*.5","señorita|Sol|2*.5 1*.5 7, 7,*.5","de San Ni|Sol|5,*.5 6, 7,*.5","colás,|Do|7,*.5 1*1.5"],
    ["שיודעת לתפור, שיודעת לרקום,","que sepa|Do|5,*.5 1 1*.5","coser,|Do|3*.5 1*1.5","que sepa|Do|5,*.5 1 1*.5","bordar,|Sol|3*.5 2*1.5"],
    ["שיודעת לפתוח את הדלת כדי לצאת לשחק.","que sepa abrir|Fa|3*.5 4*.5 3*.5 2*.5","la puerta|Sol|1*.5 7, 7,*.5","para ir a|Sol|5,*.5 6, 7,*.5","jugar.|Do|7,*.5 1*1.5"]],
   q:[[["¿Con quién se quiere casar?","עם מי הוא רוצה להתחתן?"],["Con una señorita.","Con la abuela.","Con nadie."]],[["¿Qué comida nombra?","איזה אוכל מוזכר?"],["Arroz con leche.","Pan con queso.","Una sopa."]],[["¿Para qué abre la puerta?","למה פותחים את הדלת?"],["Para ir a jugar.","Para ir a trabajar.","Para dormir."]]]},
  {id:"elefante",es:"Un elefante se balanceaba",he:"פיל אחד התנדנד",by:"Canción infantil tradicional",byHe:"שיר ספירה: בכל בית מצטרף עוד פיל",tags:["animales","numeros"],bpm:112,bar:4,pre:0,c:["#9ab8c9","#5a7f96"],lines:[
    ["פיל אחד התנדנד","Un elefante|Do|5 5*.5 5*.5 3 3","se balanceaba|Do|5 5*.5 5*.5 3 3"],
    ["על קורי עכביש;","sobre la tela|Do|5 5*.5 5*.5 6*.5 5*.5","de una araña;|Sol|4*.5 3*.5 4*2 2*2"],
    ["כשראה שהקור מחזיק,","como veía|Sol|4 4*.5 4*.5 2 2","que resistía,|Sol|4 4*.5 4*.5 2 2"],
    ["הלך לקרוא לעוד פיל.","fue a llamar a|Sol|4 4*.5 4*.5 5*.5 4*.5","otro elefante.|Do|3*.5 2*.5 3*2 1*2"],
    ["שני פילים התנדנדו","Dos elefantes|Do|5 5*.5 5*.5 3 3","se balanceaban|Do|5 5*.5 5*.5 3 3"],
    ["על קורי עכביש;","sobre la tela|Do|5 5*.5 5*.5 6*.5 5*.5","de una araña;|Sol|4*.5 3*.5 4*2 2*2"],
    ["כשראו שהקור מחזיק,","como veían|Sol|4 4*.5 4*.5 2 2","que resistía,|Sol|4 4*.5 4*.5 2 2"],
    ["הלכו לקרוא לעוד פיל.","fueron a llamar a|Sol|4*.5 4*.5 4*.5 4*.5 5*.5 4*.5","otro elefante.|Do|3*.5 2*.5 3*2 1*2"]],
   q:[[["¿Dónde se balanceaba?","איפה הוא התנדנד?"],["Sobre la tela de una araña.","En un árbol.","En una silla."]],[["¿A quién fue a llamar?","למי הוא הלך לקרוא?"],["A otro elefante.","A la araña.","A un perro."]],[["¿Cuántos elefantes hay al final?","כמה פילים יש בסוף הבית השני?"],["Tres.","Uno.","Diez."]]]},
  {id:"llueva",es:"Que llueva, que llueva",he:"שיירד גשם",by:"Canción infantil tradicional",byHe:"שיר גשם ישן, ששרים כשמתחיל לטפטף",tags:["clima","animales","naturaleza"],bpm:104,bar:2,pre:.5,c:["#4b8cef","#cfeeff"],lines:[
    ["שיירד גשם, שיירד גשם, הזקנה במערה,","Que llueva,|Do|3*.5 5 5*.5","que llueva,|Do|6*.5 5 5*.5","la vieja está|Do|3*.5 5*.5 5*.5 5*.5","en la cueva,|Do|6*.5 5 5*.5"],
    ["הציפורים שרות, הזקנה קמה.","los pajaritos|Do|3*.5 5*.5 5*.5 5*.5 6*.5","cantan,|Do|5 5*.5","la vieja|Do|3*.5 5*.5 5*.5","se levanta.|Do|5*.5 6*.5 5 5*.5"],
    ["שכן, שלא, שיירד מבול!","¡Que sí,|Do|3*.5 5*1.5","que no,|Do|3*.5 5*1.5","que caiga un|Do|3*.5 5*.5 6*.5","chaparrón!|Do|5*.5 3*.5 5*1.5"]],
   q:[[["¿Qué quieren?","מה הם רוצים?"],["Que llueva.","Que haga sol.","Que nieve."]],[["¿Dónde está la vieja?","איפה הזקנה?"],["En la cueva.","En la cocina.","En la playa."]],[["¿Quiénes cantan?","מי שר?"],["Los pajaritos.","Los gatos.","Los chicos."]]]},
  {id:"santiago",es:"Fray Santiago",he:"אחינו יעקב, בספרדית",by:"Canción tradicional",byHe:"אותה מנגינה כמו \"אחינו יעקב\", ככה שרים אותה בארגנטינה",tags:["rutina","tiempo"],bpm:112,bar:4,pre:0,c:["#6a4fb0","#ffd23f"],lines:[
    ["אח סנטיאגו, אח סנטיאגו,","Fray Santiago,|Do|1 2 3 1","fray Santiago,|Do|1 2 3 1"],
    ["אתה ישן? אתה ישן?","¿duerme usted?|Do|3 4 5*2","¿Duerme usted?|Do|3 4 5*2"],
    ["הפעמונים מצלצלים, הפעמונים מצלצלים,","Suenan las campanas,|Do|5*.5 6*.5 5*.5 4*.5 3 1","suenan las campanas,|Do|5*.5 6*.5 5*.5 4*.5 3 1"],
    ["דין, דון, דאן.","din, don, dan,|Sol Do|1 5, 1*2","din, don, dan.|Sol Do|1 5, 1*2"]],
   q:[[["¿Qué le preguntan a Fray Santiago?","מה שואלים את אח סנטיאגו?"],["Si duerme.","Si tiene hambre.","Si canta."]],[["¿Qué suena?","מה מצלצל?"],["Las campanas.","El teléfono.","La guitarra."]]]},
  {id:"estrellita",es:"Estrellita, ¿dónde estás?",he:"כוכב קטן, איפה אתה?",by:"Melodía tradicional francesa",byHe:"המנגינה של \"נצנץ כוכב קטן\", במילים הספרדיות",tags:["naturaleza","tiempo"],bpm:100,bar:4,pre:0,c:["#3a3a6e","#ffe066"],lines:[
    ["כוכב קטן, איפה אתה?","Estrellita,|Do|1 1 5 5","¿dónde estás?|Fa Do|6 6 5*2"],
    ["אני שואלת את עצמי מה אתה.","Me pregunto|Fa Do|4 4 3 3","qué serás.|Sol Do|2 2 1*2"],
    ["בשמיים או בים,","En el cielo|Do Fa|5 5 4 4","o en el mar,|Do Sol|3 3 2*2"],
    ["יהלום אמיתי.","un diamante|Do Fa|5 5 4 4","de verdad.|Do Sol|3 3 2*2"],
    ["כוכב קטן, איפה אתה?","Estrellita,|Do|1 1 5 5","¿dónde estás?|Fa Do|6 6 5*2"],
    ["אני שואלת את עצמי מה אתה.","Me pregunto|Fa Do|4 4 3 3","qué serás.|Sol Do|2 2 1*2"]],
   q:[[["¿A quién le canta?","למי שרים?"],["A una estrella.","A la luna.","A un pez."]],[["¿Dónde puede estar?","איפה הוא יכול להיות?"],["En el cielo o en el mar.","En la cocina.","En el colectivo."]]]},
  {id:"cucaracha",es:"La cucaracha",he:"הג'וק",by:"Canción tradicional",byHe:"שיר עממי ישן שכל דוברי הספרדית מכירים",tags:["animales","cuerpo"],bpm:126,bar:4,pre:1.5,c:["#c8453c","#ffd23f"],lines:[
    ["הג'וק, הג'וק","La cuca|Do|5,*.5 5,*.5 5,*.5","racha,|Do|1*1.5 3","la cuca|Do|5,*.5 5,*.5 5,*.5","racha|Do|1*1.5 3*2.5"],
    ["כבר לא יכול ללכת,","ya no puede|Do|1*1.5 1*.5 7,*.5 7,*.5","caminar,|Sol|6,*.5 6,*.5 5,*2.5"],
    ["כי אין לו, כי חסרות לו","porque no|Do|5,*.5 5,*.5 5,*.5","tiene,|Sol|7,*1.5 2","porque le|Sol|5,*.5 5,*.5 5,*.5","faltan|Sol|7,*1.5 2*2.5"],
    ["שתי הרגליים מאחור.","las dos patitas|Sol|5*1.5 6*.5 5*.5 4*.5 3*.5","de atrás.|Do|2*.5 1*2.5"]],
   q:[[["¿Qué no puede hacer?","מה הוא לא יכול לעשות?"],["Caminar.","Cantar.","Comer."]],[["¿Qué le falta?","מה חסר לו?"],["Las dos patitas de atrás.","La cola.","Las alas."]]]},
  {id:"dale",es:"Dale, dale, dale",he:"תני לה, תני לה",by:"Canción tradicional de piñata",byHe:"שרים את זה בימי הולדת כששוברים פיניאטה",tags:["familia","gente"],bpm:112,bar:4,pre:0,c:["#ff9a3c","#ff8fbf"],lines:[
    ["תני לה, תני לה, תני לה, אל תאבדי את הכיוון,","Dale, dale,|Do|5*.5 5*.5 5*.5 3*.5","dale,|Fa|6 6","no pierdas el|Sol|7*.5 7*.5 7*.5 5*.5","tino,|Do|1' 1'"],
    ["כי אם תאבדי אותו, תאבדי את הדרך.","porque si lo|Do|5*.5 5*.5 5*.5 3*.5","pierdes,|Fa|6 6","pierdes el ca|Sol|7*.5 7*.5 7*.5 5*.5","mino.|Do|1' 1'"]],
   q:[[["¿Qué no hay que perder?","מה אסור לאבד?"],["El tino.","Las llaves.","El colectivo."]],[["Si perdés el tino, ¿qué perdés?","אם מאבדים את הכיוון, מה מאבדים?"],["El camino.","La torta.","El perro."]]]}
];
const discos=[];

const GLUE=new Set(["co|mida","acurruca|ditos,","po|llitos.","Ni|colás,","cuca|racha,","cuca|racha","ca|mino."]);
LANG_ES.cutWord=(a,b)=>GLUE.has(a.split(" ").pop()+"|"+(b||"").split(" ")[0]);
const glue=p=>p.reduce((a,b)=>a?(LANG_ES.cutWord(a,b)?a+b:a+" "+b):b,"");
const note=x=>{ const m=x.match(/^([1-7-])([',]?)(?:\*([\d.]+))?$/); return [m[1]==="-"?null:[0,2,4,5,7,9,11][m[1]-1]+(m[2]==="'"?12:m[2]===","?-12:0), m[3]?+m[3]:1]; };
const LEAD=.12; // seconds of silence at the start of a rendered file
for(const s of coro){ s.kind="coro"; let at=0; const b=60/s.bpm;
  s.lines=s.lines.map(([he,...ps])=>{ const l={he,p:[],ch:[],mel:[],pt:[]}; for(const x of ps){ const [w,c,m]=x.split("|"), ns=m.split(" ").map(note), t0=LEAD+at*b; at+=ns.reduce((a,n)=>a+n[1],0); l.p.push(w); l.ch.push(c); l.mel.push(ns); l.pt.push([t0,LEAD+at*b]); } l.es=glue(l.p); l.t=[l.pt[0][0],l.pt[l.pt.length-1][1]]; return l; });
  s.beats=at; }
for(const s of discos) s.kind="disco";
LANG_ES.canciones=coro.concat(discos);
LANG_ES.songs=LANG_ES.canciones;
}
