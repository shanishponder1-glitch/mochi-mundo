// Things around the rooms that teach when you tap them: songs, clock, numbers, calendar, globe, pictures and more.
{
// Songs. Each line: four pieces of the lyric (one per chord) | Hebrew | four chords | melody.
// Melody: scale steps in Do (1-7), ' one octave up, , one octave down, *n beats. All original.
const V=3, T=2;
LANG_ES.canciones = [
  {id:"luna",es:"La luna sale en el barrio",he:"הירח עולה בשכונה",st:"vals",per:V,bt:.4,c:["#6a4fb0","#ffd23f"],lines:[
    ["La luna|sale|en el|barrio,","הירח עולה בשכונה,","Lam Lam Rem Lam","3*2 3 6*2 5 4 3 2 3*3"],
    ["y yo|te espero|en el|balcón;","ואני מחכה לך במרפסת;","Rem Rem Sol Do","4*2 4 6*2 5 4 3 2 3*3"],
    ["tomamos|mate|despa|cito,","שותים מאטה לאט לאט,","Do Do Fa Do","5*2 5 1'*2 7 6 5 4 5*3"],
    ["y me|late|el cora|zón.","והלב שלי דופק.","Rem Sol Mim Lam","4*2 3 2*2 3 1 7, 1 6,*3"]],
   q:[[["¿Dónde espera?","איפה היא מחכה?"],["En el balcón.","En la playa.","En el colectivo."]],[["¿Qué toman?","מה הם שותים?"],["Toman mate.","Toman café.","Toman jugo."]],[["¿Es de día o de noche?","זה ביום או בלילה?"],["Es de noche.","Es de día.","Es mediodía."]]]},
  {id:"asado",es:"Domingo de asado",he:"יום ראשון של אסאדו",st:"tango",per:T,bt:.46,c:["#d92c45","#ffe0a8"],lines:[
    ["Un|domingo|de a|sado,","יום ראשון של אסאדו,","Lam Rem Mim Lam","3 3*.5 3*.5 4 3 2*.5 2*.5 1*.5 7,*.5 1*2"],
    ["con la|familia|y el|sol,","עם המשפחה והשמש,","Rem Lam Mim Lam","4 4*.5 4*.5 3 1 2*.5 2*.5 3*.5 2*.5 3*2"],
    ["mi a|buela|canta un|tango,","סבתא שלי שרה טנגו,","Do Fa Sol Do","5 5*.5 5*.5 6 5 4*.5 4*.5 3*.5 2*.5 3*2"],
    ["¡qué lindo|que es|el a|mor!","כמה יפה האהבה!","Rem Lam Mim Lam","4*.5 3*.5 2 3 1 7,*.5 1*.5 2*.5 7,*.5 6,*2"]],
   q:[[["¿Qué día es?","איזה יום היום?"],["Es domingo.","Es lunes.","Es viernes."]],[["¿Quién canta?","מי שרה?"],["La abuela.","El asador.","El vecino."]],[["¿Cómo está el tiempo?","מה מזג האוויר?"],["Hay sol.","Llueve.","Hace mucho frío."]]]},
  {id:"lluvia",es:"Llueve sobre la isla",he:"יורד גשם על האי",st:"arp",per:T,bt:.62,c:["#4b8cef","#cfeeff"],lines:[
    ["Llueve|sobre|la|isla,","יורד גשם על האי,","Do Sol Lam Fa","5 5*.5 3*.5 2 5, 1 1*.5 3*.5 4*2"],
    ["los peces|bailan|en el|mar;","הדגים רוקדים בים;","Do Sol Do Do","3 3*.5 2*.5 2*.5 3*.5 4*.5 2*.5 1*2 -*2"],
    ["yo me|quedo|en ca|sita,","אני נשארת בבית,","Lam Mim Fa Do","6 6*.5 5*.5 5 3 4 4*.5 6*.5 5*2"],
    ["con un|té|para to|mar.","עם תה לשתות.","Fa Sol Do Do","6*.5 5*.5 4 4*.5 3*.5 2 1*2 -*2"]],
   q:[[["¿Qué hacen los peces?","מה הדגים עושים?"],["Bailan.","Duermen.","Cocinan."]],[["¿Dónde se queda?","איפה היא נשארת?"],["En casa.","En la plaza.","En el mar."]],[["¿Qué va a tomar?","מה היא תשתה?"],["Un té.","Un mate.","Una sopa."]]]},
  {id:"bailamos",es:"¿Bailamos?",he:"נרקוד?",st:"cumbia",per:T,bt:.38,c:["#ff8fab","#ffd23f"],lines:[
    ["Che,|¿bailamos|un ra|tito?","היי, נרקוד קצת?","Do Do Sol Sol","3*.5 3*.5 3*.5 5*.5 5 3 2*.5 2*.5 2*.5 4*.5 4 2"],
    ["La mú|sica|está|genial;","המוזיקה מעולה;","Sol Sol Do Do","4*.5 4*.5 4*.5 5*.5 5 4 3*.5 4*.5 3*.5 2*.5 1*2"],
    ["un pa|sito|para a|delante,","צעד קטן קדימה,","Fa Fa Do Do","6*.5 6*.5 6*.5 6*.5 6 1' 5*.5 5*.5 5*.5 4*.5 3*2"],
    ["y otro|pasito|para a|trás.","ועוד צעד אחורה.","Sol Sol Do Do","2*.5 2*.5 2*.5 3*.5 4 2 1*.5 3*.5 5*.5 3*.5 1*2"]],
   q:[[["¿Qué quiere hacer?","מה הוא רוצה לעשות?"],["Quiere bailar.","Quiere dormir.","Quiere comer."]],[["¿Cómo está la música?","איך המוזיקה?"],["Está genial.","Está muy baja.","Está rota."]],[["Primero, ¿para dónde es el pasito?","לאן הצעד הראשון?"],["Para adelante.","Para atrás.","Para arriba."]]]},
  {id:"noches",es:"Buenas noches, Sushimon",he:"לילה טוב, סושימון",st:"vals",per:V,bt:.46,c:["#3a3a6e","#c9b8e8"],lines:[
    ["Mi Sushi|mon|tiene|hambre,","לסושימון שלי יש רעב,","Do Do Sol Do","5*2 3 5*2 3 4*2 2 3*3"],
    ["le doy|arroz|y un|mochi;","אני נותנת לו אורז ומוצ'י;","Fa Do Sol Do","6*2 6 5*2 3 4 3 2 1*3"],
    ["después|se duerme|tran|quilo,","אחר כך הוא נרדם רגוע,","Fa Do Rem Sol","1'*2 6 5*2 3 4*2 4 5*3"],
    ["y le digo:|buenas|noches,|dormí.","ואני אומרת לו: לילה טוב, תישן.","Fa Do Sol Do","6*2 4 3*2 5 4 3 2 1*3"]],
   q:[[["¿Qué le pasa a Sushimon?","מה קורה לסושימון?"],["Tiene hambre.","Tiene frío.","Está enojado."]],[["¿Qué le da?","מה היא נותנת לו?"],["Arroz y un mochi.","Pan y queso.","Una pizza."]],[["¿Qué hace después?","מה הוא עושה אחר כך?"],["Se duerme.","Se va.","Se baña."]]]},
  {id:"bosque",es:"Por el bosque",he:"ביער",st:"arp",per:T,bt:.58,c:["#3a8f4a","#dff3d3"],lines:[
    ["Cami|nando|por el|bosque,","הולכת ביער,","Do Lam Fa Sol","1*.5 2*.5 3 3*.5 5*.5 6 6*.5 5*.5 4 5*2"],
    ["escucho|un pájaro|can|tar;","שומעת ציפור שרה;","Do Lam Rem Sol","5*.5 3*.5 1 1*.5 3*.5 6 4*.5 3*.5 4 2*2"],
    ["el viento|me|dice|hola,","הרוח אומרת לי שלום,","Fa Do Sol Lam","4*.5 5*.5 6 5 3 2*.5 3*.5 4 3*2"],
    ["y me in|vita|a pa|sear.","ומזמינה אותי לטייל.","Fa Sol Do Do","4*.5 4*.5 6 5*.5 4*.5 2 1*2 -*2"]],
   q:[[["¿Por dónde camina?","איפה היא הולכת?"],["Por el bosque.","Por la playa.","Por el centro."]],[["¿Qué escucha?","מה היא שומעת?"],["Un pájaro.","Un perro.","Un tren."]],[["¿Quién le dice hola?","מי אומר לה שלום?"],["El viento.","El vecino.","La luna."]]]},
  {id:"bondi",es:"El colectivo",he:"האוטובוס",st:"cumbia",per:T,bt:.4,c:["#ff9a3c","#4b8cef"],lines:[
    ["Uno, dos,|tres y cuatro,|ya viene|el colectivo;","אחת, שתיים, שלוש וארבע, כבר מגיע האוטובוס;","Do Do Fa Sol","1*.5 3*.5 5 5*.5 5*.5 3 4*.5 4*.5 6 5*.5 4*.5 3*.5 2*.5"],
    ["cinco, seis,|siete y ocho,|me subo|con un amigo;","חמש, שש, שבע ושמונה, אני עולה עם חבר;","Do Do Sol Do","1*.5 3*.5 5 5*.5 5*.5 3 2*.5 2*.5 4 3*.5 2*.5 1"],
    ["nueve y diez,|¡viene lleno!|¿Me das|un lugarcito?","תשע ועשר, הוא מגיע מלא! תפנה לי מקום קטן?","Fa Do Sol Do","6*.5 6*.5 1' 5*.5 5*.5 3 4*.5 4*.5 2 3*.5 4*.5 5"],
    ["Me bajo|en la plaza.|¡Gracias,|chofer querido!","אני יורדת בכיכר. תודה, נהג יקר!","Fa Do Sol Do","6*.5 6*.5 4 5*.5 3*.5 1 2*.5 4*.5 3*.5 2*.5 1*2"]],
   q:[[["¿Con quién se sube?","עם מי היא עולה?"],["Con un amigo.","Con la abuela.","Sola."]],[["¿Cómo viene el colectivo?","איך מגיע האוטובוס?"],["Viene lleno.","Viene vacío.","No viene."]],[["¿Dónde se baja?","איפה היא יורדת?"],["En la plaza.","En la playa.","En el centro."]]]},
  {id:"abuela",es:"Mi abuela cocina",he:"סבתא שלי מבשלת",st:"vals",per:V,bt:.42,c:["#c8453c","#fff3d9"],lines:[
    ["Mi abuela|cocina|los domingos|con amor,","סבתא שלי מבשלת בימי ראשון באהבה,","Lam Rem Mim Lam","1*2 3 4*2 6 5 4 2 3*3"],
    ["la casa|huele a pan|y a salsa|de tomate;","הבית מריח מלחם ומרוטב עגבניות;","Fa Do Sol Do","6*2 6 5*2 3 4 3 2 3*3"],
    ["yo pongo|la mesa|para toda|la familia,","אני עורכת את השולחן לכל המשפחה,","Fa Sol Do Lam","4*2 6 5*2 7 1' 7 5 6*3"],
    ["y nadie|se levanta|hasta tomar|unos mates.","ואף אחד לא קם עד ששותים מאטה.","Rem Lam Mim Lam","6 5 4 3*2 1 2 1 7, 6,*3"]],
   q:[[["¿Cuándo cocina la abuela?","מתי סבתא מבשלת?"],["Los domingos.","Los martes.","Nunca."]],[["¿A qué huele la casa?","ממה הבית מריח?"],["A pan y a salsa.","A pescado.","A flores."]],[["¿Qué hace la que canta?","מה עושה הזמרת?"],["Pone la mesa.","Lava los platos.","Duerme la siesta."]]]},
  {id:"cumple",es:"Hoy es tu cumpleaños",he:"היום יום ההולדת שלך",st:"vals",per:V,bt:.36,c:["#ff8fbf","#8fd3f4"],lines:[
    ["Hoy es|tu cumpleaños,|traje torta|y un globo azul;","היום יום ההולדת שלך, הבאתי עוגה ובלון כחול;","Do Sol Sol Do","5*2 5 2*2 4 4 3 2 3*3"],
    ["pedí|un deseo|y soplá|las velitas;","תבקש משאלה ותכבה את הנרות;","Do Fa Sol Do","3*2 5 6*2 1' 7 6 7 5*3"],
    ["que vengan|los amigos,|que suene|la música,","שיבואו החברים, שתתנגן המוזיקה,","Fa Do Rem Sol","6*2 6 5*2 3 4 5 6 5*3"],
    ["¡que los cumplas|muy feliz,|mi querido|Sushimon!","שיהיה לך יום הולדת שמח, סושימון יקר שלי!","Fa Do Sol Do","1' 6 4 5*2 3 2 3 2 1*3"]],
   q:[[["¿Qué trajo?","מה היא הביאה?"],["Torta y un globo.","Empanadas.","Un libro."]],[["¿De qué color es el globo?","באיזה צבע הבלון?"],["Azul.","Rojo.","Verde."]],[["¿Qué hay que soplar?","על מה צריך לנשוף?"],["Las velitas.","La sopa.","El globo."]]]},
  {id:"perro",es:"El perro de la esquina",he:"הכלב מהפינה",st:"tango",per:T,bt:.5,c:["#5a2c18","#e8b47a"],lines:[
    ["En la esquina|de mi barrio|hay un perro|que me espera;","בפינה של השכונה שלי יש כלב שמחכה לי;","Rem Lam Mim Lam","4*.5 4*.5 5*.5 6*.5 3*.5 3*.5 4*.5 3*.5 2*.5 2*.5 3*.5 2*.5 1*.5 2*.5 3"],
    ["yo le digo:|¡buenas tardes!|y él me mueve|la cola entera;","אני אומרת לו: צהריים טובים! והוא מכשכש לי בכל הזנב;","Rem Lam Mim Lam","6*.5 6*.5 1'*.5 6*.5 5*.5 5*.5 4*.5 3*.5 2*.5 3*.5 4*.5 2*.5 3*.5 2*.5 1"],
    ["si llueve,|si hace frío,|si es verano|o primavera,","אם יורד גשם, אם קר, אם קיץ או אביב,","Fa Do Rem Mim","1'*.5 1'*.5 6 5*.5 5*.5 3 4*.5 5*.5 6*.5 4*.5 3*.5 4*.5 5"],
    ["en la esquina|de mi barrio|hay un perro|que me espera.","בפינה של השכונה שלי יש כלב שמחכה לי.","Rem Lam Mim Lam","4*.5 4*.5 5*.5 6*.5 3*.5 3*.5 4*.5 3*.5 2*.5 1*.5 7,*.5 2*.5 6,*2"]],
   q:[[["¿Dónde está el perro?","איפה הכלב?"],["En la esquina.","En la playa.","En la cocina."]],[["¿Qué le dice?","מה היא אומרת לו?"],["¡Buenas tardes!","¡Buenas noches!","¡Hasta mañana!"]],[["¿Qué hace el perro?","מה הכלב עושה?"],["Mueve la cola.","Se va corriendo.","Duerme."]]]}
];
const joinLine = s => s.split("|").reduce((a,b)=>a?(LANG_ES.cutWord(a,b)?a+b:a+" "+b):b,"");
// pieces that cut a word in the middle are glued back together
const CUT=new Set(["despa|cito,","cora|zón.","a|sado,","a|buela","a|mor!","ca|sita,","to|mar.","ra|tito?","mú|sica","pa|sito","a|delante,","a|trás.","Sushi|mon","tran|quilo,","Cami|nando","can|tar;","in|vita","pa|sear."]);
LANG_ES.cutWord=(a,b)=>CUT.has(a.split(" ").pop()+"|"+b.split(" ")[0]);
for(const s of LANG_ES.canciones) s.lines=s.lines.map(([p,he,ch,mel])=>({p:p.split("|"),es:joinLine(p),he,ch:ch.split(" "),mel:mel.split(" ").map(x=>{ const m=x.match(/^([1-7-])([',]?)(?:\*([\d.]+))?$/); return [m[1]==="-"?null:[0,2,4,5,7,9,11][m[1]-1]+(m[2]==="'"?12:m[2]===","?-12:0), m[3]?+m[3]:1]; })}));
LANG_ES.songs=LANG_ES.canciones.map(s=>({es:s.es,lines:s.lines.map(l=>[l.es,l.he])}));
// chord -> notes (semitones from Do), and its name in words
LANG_ES.acordes={Do:[0,4,7],Rem:[2,5,9],Mim:[4,7,11],Fa:[5,9,12],Sol:[7,11,14],Lam:[9,12,16]};
LANG_ES.acordeEs={Do:"do",Rem:"re menor",Mim:"mi menor",Fa:"fa",Sol:"sol",Lam:"la menor"};
LANG_ES.notas=["do","re","mi","fa","sol","la","si","do"];
// real songs, opened outside the game (only links; nothing is copied)
LANG_ES.famosas=[
  ["Manuelita la tortuga","María Elena Walsh","שיר ילדים ארגנטינאי ידוע על צבה מפואחו שנוסעת לפריז. שפה פשוטה וברורה"],
  ["De música ligera","Soda Stereo","רוק ארגנטינאי שכולם מכירים"],
  ["Color esperanza","Diego Torres","שיר אופטימי, מילים ברורות"],
  ["Flaca","Andrés Calamaro","שיר אהבה בסלנג של בואנוס איירס"],
  ["Gracias a la vida","Mercedes Sosa","הקול הגדול של ארגנטינה, לאט וברור"]
];
LANG_ES.musica={vinyl:["¿Qué disco ponemos?","איזה תקליט נשים?"],guitar:["Yo canto y vos tocás. ¿Dale?","אני שר ואת מנגנת. יאללה?"],bandoneon:["¡El bandoneón es el alma del tango!","הבנדוניאון הוא הנשמה של הטנגו!"],piano:["Escuchá las notas y repetilas.","הקשיבי לתווים וחזרי עליהם."],bravo:["¡Bravo! ¡Otra, otra!","בראבו! עוד אחד, עוד אחד!"]};

// ---- numbers and time ----
const U=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
const D=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
const H=["","ciento","doscientos","trescientos","cuatrocientos","quinientos","seiscientos","setecientos","ochocientos","novecientos"];
const num=LANG_ES.num=n=>n<30?U[n]:n<100?D[Math.floor(n/10)]+(n%10?" y "+U[n%10]:""):n===100?"cien":n<1000?H[Math.floor(n/100)]+(n%100?" "+num(n%100):""):(n<2000?"mil":num(Math.floor(n/1000)).replace(/uno$/,"un")+" mil")+(n%1000?" "+num(n%1000):"");
// "un" / "una" before a noun
LANG_ES.numM=n=>num(n).replace(/veintiuno$/,"veintiún").replace(/uno$/,"un");
LANG_ES.numF=n=>num(n).replace(/uno$/,"una");
LANG_ES.hora=(h,m)=>{ let x=m>30?h+1:h; x=((x+11)%12)+1; const a=x===1?"Es la una":"Son las "+num(x); if(m===0) return a+" en punto"; if(m===30) return a+" y media"; if(m===15) return a+" y cuarto"; if(m===45) return a+" menos cuarto"; return m<30?`${a} y ${num(m)}`:`${a} menos ${num(60-m)}`; };
LANG_ES.parte=h=>h<6?["de la madrugada","לפנות בוקר"]:h<12?["de la mañana","בבוקר"]:h<20?["de la tarde","אחר הצהריים"]:["de la noche","בלילה"];
LANG_ES.reloj={
  ask:["¿Qué hora es?","מה השעה?"], set:h=>[`Poné el reloj: ${h.replace(/^./,c=>c.toLowerCase())}.`,"כווני את השעון לשעה ששמעת."],
  near:["Casi. Mirá otra vez.","כמעט. תסתכלי שוב."],
  tips:["y cuarto = ורבע · y media = וחצי · menos cuarto = רבע ל","בספרדית אומרים “השעות הן ארבע” (Son las cuatro). רק באחת אומרים Es la una.","אחרי החצי סופרים לאחור: Son las cinco menos diez = עשרה לחמש"],
  frames:[[n=>`Cuesta ${LANG_ES.numM(n)} pesos.`,n=>`זה עולה ${n} פסו.`],[n=>`Mi abuelo tiene ${LANG_ES.numM(n)} años.`,n=>`סבא שלי בן ${n}.`,60,99],[n=>`Vivo en el piso ${num(n)}.`,n=>`אני גר בקומה ${n}.`,1,30],[n=>`Son ${LANG_ES.numM(n)} kilómetros.`,n=>`זה ${n} קילומטר.`],[n=>`Tomá el colectivo ${num(n)}.`,n=>`קחי את אוטובוס ${n}.`,1,199]]
};
LANG_ES.dias=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"]; LANG_ES.diasHe=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
LANG_ES.meses=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"]; LANG_ES.mesesHe=["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
// seasons in Argentina are the other way round
LANG_ES.estacion=m=>[["verano","קיץ"],["otoño","סתיו"],["invierno","חורף"],["primavera","אביב"]][[0,0,1,1,1,2,2,2,3,3,3,0][m]];

LANG_ES.paises=[
  ["Argentina","ארגנטינה","Buenos Aires","🧉","el asado y el tango","האסאדו והטנגו"],["Japón","יפן","Tokio","🍣","el sushi","הסושי"],["Venezuela","ונצואלה","Caracas","🫓","las arepas","הארפות"],
  ["México","מקסיקו","Ciudad de México","🌮","los tacos","הטאקו"],["Italia","איטליה","Roma","🍕","la pizza","הפיצה"],["Francia","צרפת","París","🥐","los croissants","הקרואסונים"],
  ["España","ספרד","Madrid","🥘","la paella","הפאייה"],["Brasil","ברזיל","Brasilia","🥁","el samba","הסמבה"],["Perú","פרו","Lima","🦙","Machu Picchu","מאצ'ו פיצ'ו"],
  ["Chile","צ'ילה","Santiago","🏔️","la Isla de Pascua","אי הפסחא"],["Uruguay","אורוגוואי","Montevideo","🥪","el chivito","הצ'יביטו (כריך סטייק)"],["Israel","ישראל","Jerusalén","🌊","el Mar Muerto","ים המלח"]
];
// what each painting shows
LANG_ES.cuadros=[["bamboo","Es un bosque de bambú.","זה יער במבוק."],["pond","Es un estanque con peces.","זו בריכה עם דגים."],["market","Es un mercado.","זה שוק."],["temple","Es un templo.","זה מקדש."],["playa","Es una playa con sol.","זה חוף עם שמש."],["garden","Es un jardín.","זו גינה."],["plaza","Es una plaza.","זו כיכר."]];

// ---- small moments: l = lines, q = a quick question (first answer is right), e = what flies out ----
LANG_ES.objetos={
  alfombra:{e:"✨",l:[["¡Qué suave es la alfombra!","כמה רך השטיח!"],["Me saco los zapatos.","אני חולץ נעליים."]],q:{q:["La alfombra es muy…","השטיח מאוד..."],o:["suave","caliente","rápida"],r:["¡Sí! Me tiro al piso.","כן! אני נשכב על הרצפה."]}},
  almohadon:{e:"💤",l:[["¡Guerra de almohadones!","מלחמת כריות!"],["Me siento acá un ratito.","אני יושב פה רגע."]],q:{q:["¿Para qué es el almohadón?","בשביל מה הכרית?"],o:["Para sentarse cómodo.","Para tomar agua.","Para cortar pan."],r:["¡Exacto! Vení, sentate.","בדיוק! בואי, שבי."]}},
  planta:{e:"💧",l:[["La planta tiene sed.","הצמח צמא."],["¡Mirá, salió una hoja nueva!","תראי, יצא עלה חדש!"]],q:{q:["La planta tiene sed. ¿Qué hacemos?","הצמח צמא. מה עושים?"],o:["Le damos agua.","Le damos pizza.","La apagamos."],r:["¡Ahora está contenta!","עכשיו הוא מרוצה!"]}},
  bonsai:{e:"🍃",l:[["Este arbolito es muy viejo.","העץ הקטן הזה זקן מאוד."],["Despacito, corto una hojita.","לאט לאט, אני גוזר עלה."]],q:{q:["¿Cómo es el bonsái?","איך הבונסאי?"],o:["Es chiquito.","Es enorme.","Es salado."],r:["Chiquito, pero fuerte.","קטנטן, אבל חזק."]}},
  florero:{e:"🌸",l:[["¡Qué rico olor!","איזה ריח טוב!"],["Son flores del jardín.","אלה פרחים מהגינה."]],q:{q:["¿Qué hay en el florero?","מה יש באגרטל?"],o:["Hay flores.","Hay sopa.","Hay zapatos."],r:["¡Y huelen riquísimo!","והם מריחים נהדר!"]}},
  maceta:{e:"🌱",l:[["Acá planté una semilla.","פה שתלתי זרע."],["¡Ya está creciendo!","זה כבר גדל!"]],q:{q:["¿Qué necesita la semilla?","מה הזרע צריך?"],o:["Agua y sol.","Un sombrero.","Un colectivo."],r:["Y un poco de paciencia.","וקצת סבלנות."]}},
  cerezo:{e:"🌸",l:[["¡Llueven flores!","יורד גשם של פרחים!"],["En primavera es hermoso.","באביב זה יפהפה."]],q:{q:["¿Cuándo florece el cerezo?","מתי הדובדבן פורח?"],o:["En primavera.","A las cinco.","En la cocina."],r:["¡Mi estación favorita!","העונה האהובה עליי!"]}},
  banco:{e:"☁️",l:[["Sentate conmigo un ratito.","שבי איתי רגע."],["¡Qué tranquilo está todo!","כמה שקט פה!"]],q:{q:["¿Qué hacemos en el banco?","מה עושים על הספסל?"],o:["Nos sentamos.","Nos bañamos.","Lo comemos."],r:["Y charlamos un poco.","ומפטפטים קצת."]}},
  hamaca:{e:"🎵",l:[["¡Más alto, más alto!","יותר גבוה, יותר גבוה!"],["Me hamaco y me duermo…","אני מתנדנד ונרדם..."]],q:{q:["¿Qué grita Sushimon en la hamaca?","מה סושימון צועק בנדנדה?"],o:["¡Más alto!","¡Más barato!","¡Más salado!"],r:["¡Wiiii!","וויייי!"]}},
  fuente:{e:"🪙",l:[["Tirá una moneda y pedí un deseo.","תזרקי מטבע ותבקשי משאלה."],["El agua hace glu, glu, glu.","המים עושים גלו גלו גלו."]],q:{q:["¿Qué tiramos en la fuente?","מה זורקים למזרקה?"],o:["Una moneda.","Una almohada.","Un ropero."],r:["¡Que se cumpla tu deseo!","שהמשאלה שלך תתגשם!"]}},
  peluche:{e:"❤️",l:[["¡Un abrazo grande!","חיבוק גדול!"],["Se llama Pancho.","קוראים לו פנצ'ו."]],q:{q:["¿Cómo se llama el osito?","איך קוראים לדובון?"],o:["Se llama Pancho.","Tiene tres años.","Es de noche."],r:["Pancho te manda un beso.","פנצ'ו שולח לך נשיקה."]}},
  biombo:{e:"👀",l:[["¿Dónde estoy? ¡Acá atrás!","איפה אני? פה מאחור!"],["No mires, me estoy cambiando.","אל תסתכלי, אני מחליף בגדים."]],q:{q:["¿Dónde está Sushimon?","איפה סושימון?"],o:["Atrás del biombo.","Arriba del sol.","Adentro del mate."],r:["¡Me encontraste!","מצאת אותי!"]}},
  toalla:{e:"💧",l:[["Me seco bien las orejas.","אני מייבש טוב את האוזניים."],["¡Está calentita!","היא חמימה!"]],q:{q:["¿Para qué usás la toalla?","בשביל מה המגבת?"],o:["Para secarme.","Para cocinar.","Para manejar."],r:["¡Listo, sequito!","זהו, יבש!"]}},
  pava:{e:"💨",l:[["¡La pava está silbando!","הקומקום שורק!"],["Que no hierva: es para el mate.","שלא ירתח: זה למאטה."]],q:{q:["¿Para qué calentamos el agua?","בשביל מה מחממים מים?"],o:["Para el mate.","Para los peces.","Para la tele."],r:["¡Justo a tiempo!","בדיוק בזמן!"]}},
  cafetera:{e:"☕",l:[["¿Un cafecito?","קפה קטן?"],["Con leche y sin azúcar, por favor.","עם חלב ובלי סוכר, בבקשה."]],q:{q:["¿Cómo lo querés?","איך את רוצה אותו?"],o:["Con leche, por favor.","A la derecha.","El jueves."],r:["¡Marche un café con leche!","קפה עם חלב בדרך!"]}},
  licuadora:{e:"🍓",l:[["¡Brrrrrr! ¡Qué ruido!","בררר! איזה רעש!"],["Banana, leche y a licuar.","בננה, חלב, ולטחון."]],q:{q:["¿Qué hacemos con la licuadora?","מה עושים עם הבלנדר?"],o:["Un licuado.","Una siesta.","Un vestido."],r:["¡De banana y frutilla!","מבננה ותות!"]}},
  mesa:{e:"🍽️",l:[["¡A la mesa!","לשולחן!"],["¿Me pasás la sal?","תעבירי לי את המלח?"]],q:{q:["¿Me pasás la sal, por favor?","תעבירי לי את המלח בבקשה?"],o:["Sí, tomá.","Sí, es azul.","No, es lunes."],r:["¡Gracias! Buen provecho.","תודה! בתיאבון."]}},
  kotatsu:{e:"🔥",l:[["¡Qué calentito está acá abajo!","כמה חמים פה מתחת!"],["No salgo más de acá.","אני לא יוצא מפה יותר."]],q:{q:["¿Por qué no sale del kotatsu?","למה הוא לא יוצא מהקוטאטסו?"],o:["Porque está calentito.","Porque está roto.","Porque tiene hambre."],r:["Cinco minutitos más…","עוד חמש דקות..."]}},
  mesita:{e:"🔑",l:[["Abro el cajón… ¡una carta!","אני פותח את המגירה... מכתב!"],["¿Dónde dejé las llaves?","איפה שמתי את המפתחות?"]],q:{q:["¿Dónde están las llaves?","איפה המפתחות?"],o:["En el cajón.","En la sopa.","En la luna."],r:["¡Menos mal!","איזה מזל!"]}},
  parrilla:{e:"🔥",l:[["¡Un aplauso para el asador!","מחיאות כפיים לאסאדור!"],["Falta poco para el asado.","עוד מעט האסאדו מוכן."]],q:{q:["¿Cómo está el asado?","איך האסאדו?"],o:["¡Está riquísimo!","¡Está nublado!","¡Está apurado!"],r:["¡Un aplauso para el asador!","מחיאות כפיים לאסאדור!"]}},
  mate:{e:"🧉",l:[["¿Unos mates? ¡Qué rico!","נשתה מאטה? איזה טעים!"],["Este mate está bien calentito.","המאטה הזה חם ונעים."]],q:{q:["¿Querés otro mate?","רוצה עוד מאטה?"],o:["Dale, uno más.","Gracias, son las tres.","No, es verde."],r:["Ojo: si decís «gracias», no te doy más.","שימי לב: אם אומרים 'תודה', לא מוזגים לך עוד."]}},
  sofa:{e:"☁️",l:[["Ahhh, qué cómodo es este sofá.","אהה, כמה נוחה הספה הזאת."],["Hacé lugar, que me siento.","תפני מקום, אני מתיישב."]],q:{q:["¿Cómo es el sofá?","איך הספה?"],o:["Es muy cómodo.","Es muy picante.","Es muy temprano."],r:["Me quedo acá todo el día.","אני נשאר פה כל היום."]}},
  sillon:{e:"☁️",l:[["Ahhh, qué cómodo es este sillón.","אהה, כמה נוחה הכורסה הזאת."],["Leo un libro y descanso.","אני קורא ספר ונח."]],q:{q:["¿Qué hacés en el sillón?","מה את עושה בכורסה?"],o:["Descanso un rato.","Nado un rato.","Cocino pasta."],r:["Te lo merecés.","מגיע לך."]}}
};
LANG_ES.luz={on:["¡Prendé la luz! Ahora sí.","הדליקי את האור! עכשיו כן."],off:["Apagá la luz… ¡qué oscuro!","כבי את האור... כמה חשוך!"]};
// things that call you by themselves
LANG_ES.llaman={reloj:null,cucu:["¡Cu-cú, cu-cú!","קוקו, קוקו!"],tocadiscos:["♪ ¿Ponemos música? ♪","נשים מוזיקה?"],guitarra:["♪ ¿Tocamos algo?","ננגן משהו?"],piano:["♪ Do, re, mi…","דו, רה, מי..."],bandoneon:["♪ ¡Un tanguito!","טנגו קטן!"],bombo:["¡Pum, pum, pum!","פום, פום, פום!"],tele:["¡Empieza la novela!","הטלנובלה מתחילה!"],planta:["Tengo sed…","אני צמא..."],pava:["¡Fiuuu! ¡El agua está lista!","פיוו! המים מוכנים!"],pecera:["Glu, glu… ¿cuántos somos?","בלו בלו... כמה אנחנו?"],calendario:["¿Qué día es hoy?","איזה יום היום?"],globoterraqueo:["¿Viajamos?","נטוס?"],cuadro:["¿Qué ves acá?","מה את רואה פה?"],espejo:["¡Qué facha!","איזה סטייל!"],horno:["¡Mmm, qué olorcito!","ממ, איזה ריח!"],cafetera:["¡Café recién hecho!","קפה טרי!"],estante:["¿Leemos un cuento?","נקרא סיפור?"],peluche:["¡Quiero un abrazo!","אני רוצה חיבוק!"],fuente:["Pedí un deseo…","בקשי משאלה..."],telescopio:["¡Hay estrellas!","יש כוכבים!"],karaoke:["¡A cantar!","לשיר!"]};
LANG_ES.espejo={ask:["¿Qué tengo puesto?","מה אני לובש?"],yes:x=>`Tenés puesto ${x}.`,none:"No tenés nada puesto.",noneHe:"את לא לובשת כלום.",ok:["¡Sí! ¿Me queda bien?","כן! זה יושב עליי טוב?"]};
LANG_ES.pecera={ask:["¿Cuántos peces hay?","כמה דגים יש?"],a:n=>n===1?"Hay un pez.":`Hay ${num(n)} peces.`};
LANG_ES.bombo={ask:["Escuchá. ¿Cuántos golpes?","הקשיבי. כמה דפיקות?"]};
}
