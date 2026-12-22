// The living world: player levels, islanders walking around, daily events, emotes.
Object.assign(NAMES, {
  boina:["la boina","כומתה"], galera:["la galera","צילינדר"], capa:["la capa","גלימה"], bola:["la bola de boliche","כדור דיסקו"]
});

// Hebrew inside a Spanish sentence: isolated, without its own end punctuation
const heQ = he => "\u2067"+he.replace(/[?!.]+$/,"")+"\u2069";

// First lines of a free chat on the phone: [Spanish, Hebrew, useful words]
LANG_ES.openers = [
  ["¡Hola! ¿Cómo andás? ¿Qué hiciste hoy?","היי! מה שלומך? מה עשית היום?",[["¿Qué hiciste?","מה עשית?"]]],
  ["¡Ey, qué bueno verte! ¿Ya comiste o tenés hambre?","איזה כיף לראות אותך! כבר אכלת או שאת רעבה?",[["tener hambre","להיות רעבה"]]],
  ["¡Hola! Me estoy preparando un mate. ¿Vos qué tomás a la mañana?","היי! אני מכין/ה לי מאטה. מה את שותה בבוקר?",[["a la mañana","בבוקר"]]],
  ["¡Buenas! ¿Qué tenés ganas de hacer este fin de semana?","היי! מה בא לך לעשות בסוף השבוע?",[["tener ganas de","להתחשק"],["el fin de semana","סוף השבוע"]]],
  ["Che, ¿cómo está el tiempo por allá? ¿Hace frío o hace calor?","תגידי, מה מזג האוויר אצלך? קר או חם?",[["hace frío","קר"],["hace calor","חם"]]],
  ["¡Hola! Hoy me levanté temprano. ¿Vos a qué hora te levantás?","היי! היום קמתי מוקדם. באיזו שעה את קמה?",[["levantarse","לקום"],["temprano","מוקדם"]]],
  ["¡Hola, hola! Voy a cocinar algo rico. ¿Cuál es tu comida preferida?","היי היי! אני הולך/ת לבשל משהו טעים. מה האוכל האהוב עלייך?",[["algo rico","משהו טעים"]]],
  ["¡Buenas! Estaba escuchando música. ¿A vos qué música te gusta?","היי! בדיוק הקשבתי למוזיקה. איזו מוזיקה את אוהבת?",[["me gusta","אני אוהבת / מוצא חן בעיניי"]]],
  ["¡Hola! ¿Estás cansada o tenés energía hoy?","היי! את עייפה או שיש לך אנרגיה היום?",[["cansada","עייפה"]]],
  ["Che, contame, ¿cómo te fue hoy en el trabajo?","תגידי, ספרי לי, איך היה לך היום בעבודה?",[["contame","ספרי לי"],["¿Cómo te fue?","איך היה לך?"]]],
  ["¡Hola! Estoy buscando una serie para ver. ¿Me recomendás alguna?","היי! אני מחפש/ת סדרה לראות. את ממליצה לי על משהו?",[["recomendar","להמליץ"]]],
  ["¡Qué lindo que viniste! ¿Tenés un rato para charlar?","איזה יופי שבאת! יש לך קצת זמן לדבר?",[["un rato","קצת זמן"],["charlar","לפטפט"]]]
];

LANG_ES.levels = {
  // A word counts once it was remembered again after a break of several days (interval of a week or more).
  stable:7,
  need:[0,10,22,37,55,76,100,128,160,196], after:40,
  list:[
    {t:"Recién llegada", he:"חדשה באי"},
    {t:"Vecina", he:"שכנה", k:"area", id:"plaza", es:"la plaza", gift:"כיכר חדשה באי", d:"קוקו הקפיברה מחכה לך בכיכר עם משחק הזיכרון Memotest", ic:"coco"},
    {t:"Amiga del barrio", he:"חברה של השכונה", k:"wear", id:"boina", es:"la boina", gift:"כומתה ארגנטינאית", d:"פריט לבוש שאי אפשר לקנות בשוק. מחכה בארון"},
    {t:"Matera", he:"אשת מאטה", k:"mascota", id:"churro", es:"el perrito Churro", gift:"כלבלב בשם צ'ורו", d:"מהיום הוא גר אצלך בבית ומסתובב בסלון"},
    {t:"Charlatana", he:"פטפטנית", k:"area", id:"playa", es:"la playa", gift:"חוף ים", d:"קיקה הפינגווין מחפש איתך אוצר בחול, לפי הוראות בספרדית", ic:"quique"},
    {t:"Porteña", he:"פורטניה", k:"wear", id:"galera", es:"la galera", gift:"צילינדר, וריקוד טנגו", d:"הצילינדר בארון, והטנגו בתפריט התגובות 😊", emote:"tango"},
    {t:"Fiestera", he:"אשת מסיבות", k:"furn", id:"bola", es:"la bola de boliche", gift:"כדור דיסקו לבית", d:"שמים אותו בחדר, לוחצים, וכל החברים באים לרקוד"},
    {t:"Compinche", he:"שותפה לדרך", k:"mascota", id:"pelusa", es:"la gatita Pelusa", gift:"חתלתולה בשם פלוסה", d:"חברה חדשה לצ'ורו. גם היא גרה אצלך"},
    {t:"Capa total", he:"אלופה (ככה אומרים בבואנוס איירס)", k:"wear", id:"capa", es:"la capa", gift:"גלימת גיבורה", d:"capa זה גם גלימה וגם אלופה"},
    {t:"Estrella de la isla", he:"הכוכבת של האי", k:"emote", id:"fuegos", es:"los fuegos artificiales", gift:"זיקוקים", d:"מהיום אפשר להדליק זיקוקים בכל מקום באי, מתפריט התגובות 😊", emote:"fuegos"}
  ],
  legend:{t:"Leyenda", he:"אגדה", k:"coins", id:"cofre", es:"un cofre de monedas", gift:"תיבת מטבעות", d:"60 מטבעות", n:60},
  up:(n)=>`¡Subiste al nivel ${n}! ¡Felicitaciones!`
};

LANG_ES.emotes = [
  {id:"hola", e:"👋", es:"¡Hola!", he:"היי!", a:"wave", re:[["¡Hola! ¿Todo bien?","היי! הכול טוב?"],["¡Buenas!","אהלן!"],["¡Che, hola!","היי!"]]},
  {id:"risa", e:"😂", es:"¡Ja, ja! ¡Qué gracioso!", he:"חחח, איזה מצחיק!", a:"jump", re:[["¡Ja, ja, ja!","חחחח!"],["¡Me muero de risa!","אני מת/ה מצחוק!"]]},
  {id:"amor", e:"❤️", es:"¡Los quiero!", he:"אוהבת אתכם!", a:"jump", re:[["¡Y nosotros a vos!","ואנחנו אותך!"],["¡Ay, qué dulce!","אוי, כמה מתוק!"]]},
  {id:"baile", e:"💃", es:"¡A bailar!", he:"לרקוד!", a:"dance", party:1, re:[["¡Dale, bailemos!","יאללה, בואו נרקוד!"],["¡Me encanta este tema!","אני מת/ה על השיר הזה!"]]},
  {id:"asombro", e:"😮", es:"¡No te puedo creer!", he:"לא מאמינה!", a:"jump", re:[["¿Qué pasó?","מה קרה?"],["¡Contame todo!","ספרי לי הכול!"]]},
  {id:"mate", e:"🧉", es:"¿Quién quiere un mate?", he:"מי רוצה מאטה?", a:"wave", re:[["¡Yo, yo!","אני, אני!"],["¡Dale, gracias!","יאללה, תודה!"],["Para mí sin azúcar.","בשבילי בלי סוכר."]]},
  {id:"tango", e:"🌹", es:"¿Bailamos un tango?", he:"נרקוד טנגו?", a:"tango", party:1, lv:6, re:[["¡Con mucho gusto!","בשמחה רבה!"],["¡Qué elegancia!","איזו אלגנטיות!"]]},
  {id:"fuegos", e:"🎆", es:"¡Miren el cielo!", he:"תסתכלו לשמיים!", a:"jump", fire:1, lv:10, re:[["¡Guau, qué hermoso!","וואו, איזה יופי!"],["¡Otro, otro!","עוד אחד, עוד אחד!"]]}
];

// Simulated islanders. They are learning Spanish too, so they quiz each other on today's words.
LANG_ES.islanders = [
  {n:"Mili", look:{base:"mochi",color:"violeta",eyes:"brillo",wear:{hat:"monio"}}, p:1.5, r:1.05},
  {n:"Tincho", look:{base:"nigiri",top:"atun",eyes:"punto",wear:{hat:"gorro"}}, p:.85, r:1.05},
  {n:"Cami", look:{base:"onigiri",top:"salmon",eyes:"feliz",cheeks:"#ff8fab",wear:{hat:"flor"}}, p:1.3, r:1},
  {n:"Nacho", look:{base:"maki",top:"tamago",eyes:"brillo",wear:{face:"lentes"}}, p:.8, r:1.1},
  {n:"Flor", look:{base:"mochi",color:"amarillo",eyes:"feliz",wear:{hat:"flor",neck:"collar"}}, p:1.4, r:.95},
  {n:"Juli", look:{base:"nigiri",top:"langostino",eyes:"brillo",wear:{neck:"mono"}}, p:1.2, r:1.05},
  {n:"Valen", look:{base:"mochi",color:"verde",eyes:"punto",wear:{hat:"orejas"}}, p:1.35, r:1},
  {n:"Lupe", look:{base:"maki",top:"salmon",eyes:"feliz",wear:{hat:"monio",face:"anteojos"}}, p:1.15, r:.95},
  {n:"Santi", look:{base:"onigiri",top:"palta",eyes:"brillo",wear:{neck:"bufanda"}}, p:.9, r:1},
  {n:"Caro", look:{base:"mochi",color:"celeste",eyes:"brillo",wear:{hat:"sombrero"}}, p:1.25, r:1.05},
  {n:"Fede", look:{base:"nigiri",top:"palta",eyes:"punto",wear:{hat:"hachimaki"}}, p:.75, r:1},
  {n:"Agus", look:{base:"mochi",color:"naranja",eyes:"feliz",wear:{hat:"corona"}}, p:1.1, r:1.1}
];

LANG_ES.world = {
  hi:[(p)=>[`¡Hola, ${p}!`,`היי, ${p}!`],(p)=>[`¡Che, ${p}! ¿Todo bien?`,`היי ${p}! הכול טוב?`],(p)=>[`¡Mirá quién vino! ¡${p}!`,`תראו מי בא/ה! ${p}!`],(p)=>[`¡Buenas, ${p}!`,`אהלן, ${p}!`]],
  back:[(p)=>[`¡Volviste, ${p}! ¡Qué bueno!`,`חזרת, ${p}! איזה כיף!`],(p)=>[`¡${p}! Te estaba esperando.`,`${p}! חיכיתי לך.`]],
  join:[["¡Llegué!","הגעתי!"],["¡Hola a todos!","שלום לכולם!"],["¡Perdón, llego tarde!","סליחה על האיחור!"]],
  leave:[["¡Chau, nos vemos!","ביי, נתראה!"],["Me voy a casa. ¡Chau!","אני הולכ/ת הביתה. ביי!"],["¡Hasta mañana!","עד מחר!"]],
  think:["♪","💭","✨","☀️","🌸","😊","🍡"],
  recall:(he)=>[`¿Cómo se decía «${heQ(he)}»?`,`איך אמרו «${heQ(he)}»?`],
  recallOk:(es)=>[`¡Ya sé! «${es}».`,`אני יודע/ת!`],
  recallYes:[["¡Eso! ¡Muy bien!","בדיוק! מצוין!"],["¡Sí! Sos una luz.","כן! מבריק/ה."],["¡Obvio! Gracias.","ברור! תודה."]],
  petRecall:(es)=>[`¿Te acordás? «${es}»`,"לחצי לראות מה זה"],
  petTouch:[["¡Je, je! ¡Me hacés cosquillas!","חחח! את מדגדגת אותי!"],["¡Un abrazo!","חיבוק!"],["¡Te quiero mucho!","אני אוהב/ת אותך מאוד!"],["¡Qué lindo estar con vos!","איזה כיף להיות איתך!"]],
  streak:{5:["¡Cinco seguidas! ¡Qué genia!","חמש ברצף! איזו גאונה!"],10:["¡Diez seguidas! ¡Sos una máquina!","עשר ברצף! את מכונה!"],20:["¡Veinte seguidas! ¡Increíble!","עשרים ברצף! לא ייאמן!"]},
  helpAsk:[(he)=>[`¿Me ayudás? No me acuerdo cómo se dice «${heQ(he)}».`,`תעזרי לי? אני לא זוכר/ת איך אומרים «${heQ(he)}».`],(he)=>[`Che, una pregunta: ¿cómo se dice «${heQ(he)}»?`,`היי, שאלה: איך אומרים «${heQ(he)}»?`]],
  helpOk:[["¡Claro! ¡Mil gracias!","ברור! המון תודה!"],["¡Eso! Sos una genia.","זהו! את גאונה."],["¡Gracias! Ahora sí me acuerdo.","תודה! עכשיו אני זוכר/ת."]],
  helpNo:["Mmm, creo que no…","ממ, נראה לי שלא..."],
  gift:["Tomá, un regalito para vos.","קחי, מתנה קטנה בשבילך."],
  party:["¡Llegaron todos! ¡A bailar!","כולם הגיעו! לרקוד!"],
  mascota:{churro:[["¡Guau, guau!","האו האו!"],["Churro quiere jugar.","צ'ורו רוצה לשחק."],["¡Qué buen perrito!","איזה כלב טוב!"]], pelusa:[["¡Miau!","מיאו!"],["Pelusa tiene sueño.","פלוסה עייפה."],["¡Qué gatita más linda!","איזו חתלתולה יפה!"]]}
};

// Small talk between islanders. t = topics (of the day's word set) or rooms where it fits. Each line: [speaker, es, he]
LANG_ES.gossip = [
  {t:["אוכל","market","ramen"], l:[[0,"¿Ya comiste?","כבר אכלת?"],[1,"No, todavía no. Tengo un hambre…","לא, עוד לא. אני כל כך רעב/ה..."],[0,"Dale, vamos a comer algo.","בוא/י, נלך לאכול משהו."]]},
  {t:["אוכל","market"], l:[[0,"¿Qué compraste?","מה קנית?"],[1,"Pan, queso y unas frutillas.","לחם, גבינה וכמה תותים."],[0,"¡Qué rico! ¿Me das una?","טעים! תתנ/י לי אחד?"]]},
  {t:["אוכל","ramen"], l:[[0,"Este ramen está buenísimo.","הראמן הזה מעולה."],[1,"¿No está muy picante?","הוא לא חריף מדי?"],[0,"Un poco, pero me gusta.","קצת, אבל אני אוהב/ת."]]},
  {t:["קניות","market"], l:[[0,"¿Cuánto sale ese gorro?","כמה עולה הכובע הזה?"],[1,"Treinta monedas.","שלושים מטבעות."],[0,"¡Uy, qué caro!","אוי, איזה יקר!"]]},
  {t:["קניות","בגדים","market"], l:[[0,"¿Me queda bien el sombrero?","הכובע יושב עליי טוב?"],[1,"¡Te queda pintado!","יושב עליך מושלם!"],[0,"Listo, me lo llevo.","סגור, אני לוקח/ת אותו."]]},
  {t:["זמן"], l:[[0,"¿A qué hora nos vemos mañana?","באיזו שעה ניפגש מחר?"],[1,"A las cinco, ¿te va?","בחמש, מתאים לך?"],[0,"Perfecto. No llegues tarde.","מושלם. אל תאחר/י."]]},
  {t:["זמן"], l:[[0,"¿Qué hiciste ayer?","מה עשית אתמול?"],[1,"Nada, me quedé en casa.","כלום, נשארתי בבית."],[0,"Yo también. Estaba muerto de sueño.","גם אני. הייתי מת מעייפות."]]},
  {t:["משפחה"], l:[[0,"El domingo viene mi abuela.","ביום ראשון סבתא שלי באה."],[1,"¡Qué lindo! ¿Cocina ella?","איזה יופי! היא מבשלת?"],[0,"Obvio. Hace unas pastas tremendas.","ברור. היא מכינה פסטה מטורפת."]]},
  {t:["משפחה"], l:[[0,"¿Tenés hermanos?","יש לך אחים?"],[1,"Sí, una hermana más chica.","כן, אחות קטנה."],[0,"Yo soy hijo único.","אני בן יחיד."]]},
  {t:["בית"], l:[[0,"¿Dónde dejé las llaves?","איפה השארתי את המפתחות?"],[1,"Fijate arriba de la mesa.","תבדוק/תבדקי על השולחן."],[0,"¡Acá están! Gracias.","הנה הם! תודה."]]},
  {t:["בית"], l:[[0,"Hoy tengo que limpiar la casa.","היום אני צריכ/ה לנקות את הבית."],[1,"Uf, qué fiaca.","אוף, איזה עצלות."],[0,"¿Me ayudás?","תעזור/תעזרי לי?"],[1,"Eh… me llaman. ¡Chau!","אה... קוראים לי. ביי!"]]},
  {t:["פעלים"], l:[[0,"¿Querés jugar a algo?","רוצה לשחק במשהו?"],[1,"Dale. ¿A qué jugamos?","יאללה. במה נשחק?"],[0,"A las escondidas. ¡Vos contás!","מחבואים. את/ה סופר/ת!"]]},
  {t:["פעלים"], l:[[0,"¿Sabés cocinar?","את/ה יודע/ת לבשל?"],[1,"Sé hacer huevos fritos.","אני יודע/ת להכין ביצת עין."],[0,"Bueno, algo es algo.","טוב, גם זה משהו."]]},
  {t:["רגשות","מצבים"], l:[[0,"¿Qué te pasa? Tenés mala cara.","מה קרה לך? את/ה לא נראה/ית טוב."],[1,"Dormí re mal.","ישנתי ממש רע."],[0,"Tomate un mate y se te pasa.","קח/י מאטה וזה יעבור."]]},
  {t:["רגשות"], l:[[0,"¡Estoy re contento hoy!","אני ממש שמח היום!"],[1,"¿Por qué? Contame.","למה? ספר לי."],[0,"¡Aprendí diez palabras nuevas!","למדתי עשר מילים חדשות!"]]},
  {t:["מצבים"], l:[[0,"¿No tenés frío?","לא קר לך?"],[1,"Un poco. ¿Me prestás la bufanda?","קצת. תשאיל/י לי את הצעיף?"],[0,"Tomá, abrigate.","קח/י, תתלבש/י חם."]]},
  {t:["צבעים"], l:[[0,"¿Cuál es tu color favorito?","מה הצבע האהוב עליך?"],[1,"El celeste. ¿Y el tuyo?","תכלת. ושלך?"],[0,"El naranja, como el salmón.","כתום, כמו סלמון."]]},
  {t:["מספרים"], l:[[0,"¿Cuántas palabras sabés?","כמה מילים את/ה יודע/ת?"],[1,"Más o menos cien.","בערך מאה."],[0,"¡Un montón! Yo sé veinte.","המון! אני יודע/ת עשרים."]]},
  {t:["גוף"], l:[[0,"Me duele la panza.","כואבת לי הבטן."],[1,"¿Cuántos alfajores comiste?","כמה אלפחורס אכלת?"],[0,"Seis…","שישה..."],[1,"¡Y bueno!","נו, אז מה ציפית!"]]},
  {t:["חיות"], l:[[0,"¿Viste el gato de Michi?","ראית את החתול של מיצ'י?"],[1,"Michi es un gato.","מיצ'י הוא חתול."],[0,"Ah. Con razón.","אה. עכשיו זה מובן."]]},
  {t:["עיר","מקום","barrio"], l:[[0,"Perdón, ¿dónde queda la plaza?","סליחה, איפה הכיכר?"],[1,"Seguí derecho y doblá a la derecha.","תמשיך/י ישר ותפנה/י ימינה."],[0,"¡Gracias! ¿Queda lejos?","תודה! זה רחוק?"],[1,"No, acá nomás.","לא, ממש פה."]]},
  {t:["עיר","barrio"], l:[[0,"El colectivo no viene más.","האוטובוס לא מגיע."],[1,"Vamos caminando, es cerca.","נלך ברגל, זה קרוב."]]},
  {t:["מזג אוויר"], l:[[0,"Me parece que va a llover.","נראה לי שיירד גשם."],[1,"¡Y yo sin paraguas!","ואני בלי מטרייה!"],[0,"Corramos a la casa de té.","בוא/י נרוץ לבית התה."]]},
  {t:["מזג אוויר","playa"], l:[[0,"¡Qué calor hace!","איזה חום!"],[1,"¿Vamos al agua?","נלך למים?"],[0,"Vos primero. Está helada.","את/ה קודם. הם קפואים."]]},
  {t:["תארים"], l:[[0,"¿Es difícil el castellano?","ספרדית זה קשה?"],[1,"Al principio sí. Después es fácil.","בהתחלה כן. אחר כך קל."]]},
  {t:["תרבות","club"], l:[[0,"¿Vos tomás mate dulce o amargo?","את/ה שותה מאטה מתוק או מר?"],[1,"Amargo, como se debe.","מר, כמו שצריך."],[0,"Yo le pongo azúcar.","אני שם/ה סוכר."],[1,"¡Qué pecado!","איזה חטא!"]]},
  {t:["club","תרבות"], l:[[0,"¿Escuchaste el tema nuevo?","שמעת את השיר החדש?"],[1,"Sí, no me lo saco de la cabeza.","כן, הוא לא יוצא לי מהראש."]]},
  {t:["תרבות"], l:[[0,"¿Viste el partido de anoche?","ראית את המשחק אתמול בלילה?"],[1,"Sí, ¡qué golazo!","כן, איזה גול!"],[0,"Todavía estoy sin voz.","אני עדיין בלי קול."]]},
  {t:["pond"], l:[[0,"Shh, que se asustan los peces.","ששש, הדגים נבהלים."],[1,"¿Pescaste algo?","דגת משהו?"],[0,"Una zapatilla vieja.","נעל ספורט ישנה."]]},
  {t:["pond"], l:[[0,"Mirá ese pez naranja.","תראה/י את הדג הכתום הזה."],[1,"¡Es más grande que yo!","הוא יותר גדול ממני!"]]},
  {t:["bamboo"], l:[[0,"¿Escuchaste ese ruido?","שמעת את הרעש הזה?"],[1,"Es el viento, tranqui.","זו הרוח, הכול טוב."],[0,"El viento no estornuda.","הרוח לא מתעטשת."]]},
  {t:["bamboo"], l:[[0,"Don Tanuki cuenta los mejores cuentos.","דון טנוקי מספר את הסיפורים הכי טובים."],[1,"Sí, pero siempre me duermo.","כן, אבל אני תמיד נרדמ/ת."]]},
  {t:["temple"], l:[[0,"¿Qué deseo pediste?","איזו משאלה ביקשת?"],[1,"Si te cuento, no se cumple.","אם אספר, זה לא יתגשם."]]},
  {t:["temple"], l:[[0,"Qué paz que hay acá.","איזה שקט יש פה."],[1,"Shh. Justamente.","ששש. בדיוק."]]},
  {t:["teahouse"], l:[[0,"¿Té verde o té negro?","תה ירוק או תה שחור?"],[1,"Verde, y con galletitas.","ירוק, ועם עוגיות."],[0,"¡Dejame una!","תשאיר/י לי אחת!"]]},
  {t:["teahouse"], l:[[0,"Hoy repasé mis palabras.","היום חזרתי על המילים שלי."],[1,"¿Y te acordaste de todas?","וזכרת את כולן?"],[0,"De casi todas. Una se me escapó.","כמעט את כולן. אחת ברחה לי."]]},
  {t:["plaza"], l:[[0,"Coco me ganó otra vez al Memotest.","קוקו ניצח אותי שוב במשחק הזיכרון."],[1,"Ese carpincho tiene una memoria…","יש לקפיברה הזאת זיכרון..."]]},
  {t:["plaza"], l:[[0,"¿Nos sentamos cerca de la fuente?","נשב ליד המזרקה?"],[1,"Dale. Traje facturas.","יאללה. הבאתי מאפים."]]},
  {t:["playa"], l:[[0,"Encontré un caracol.","מצאתי צדף."],[1,"¿Se escucha el mar?","שומעים את הים?"],[0,"No, se escucha a Quique cantando.","לא, שומעים את קיקה שר."]]},
  {t:["playa"], l:[[0,"¿Te pusiste protector?","שמת קרם הגנה?"],[1,"Soy un pedazo de sushi.","אני חתיכת סושי."],[0,"Con más razón.","עוד יותר חשוב."]]},
  {t:["map"], l:[[0,"¿Para dónde vas?","לאן את/ה הולכ/ת?"],[1,"Al mercado. ¿Venís?","לשוק. בא/ה?"],[0,"¡Vamos!","הולכים!"]]},
  {t:["map","barrio"], l:[[0,"¿Vas a la fiesta de hoy?","את/ה הולכ/ת למסיבה היום?"],[1,"¡Obvio! ¿Y vos?","ברור! ואת/ה?"],[0,"No me la pierdo.","לא מפספס/ת."]]},
  {t:["עבודה"], l:[[0,"¿Cómo va el trabajo?","איך הולך בעבודה?"],[1,"Mucho lío, pero bien.","הרבה בלגן, אבל טוב."]]},
  {t:["*"], l:[[0,"¿Todo bien?","הכול טוב?"],[1,"Todo tranqui. ¿Vos?","הכול רגוע. ואת/ה?"],[0,"Acá andamos.","ככה, מסתדרים."]]},
  {t:["*"], l:[[0,"¡Qué lindo día!","איזה יום יפה!"],[1,"Hermoso. Ideal para unos mates.","נהדר. מושלם למאטה."]]},
  {t:["*"], l:[[0,"¿Me sacás una foto?","תצלם/י אותי?"],[1,"Dale. ¡Sonreí!","יאללה. תחייכ/י!"]]}
];

// Islander asks, she picks the reply that makes sense. First option is the right one.
LANG_ES.smalltalk = [
  {q:["¿Cómo andás?","מה שלומך?"], o:["Bien, ¿y vos?","A las cinco.","Es azul."], r:["¡Todo bien, gracias!","הכול טוב, תודה!"]},
  {q:["¿De dónde sos?","מאיפה את?"], o:["Soy de Israel.","Soy un ramen.","Voy en colectivo."], r:["¡Qué lejos! Me encantaría ir.","כמה רחוק! הייתי מת/ה לנסוע."]},
  {q:["¿Querés un mate?","רוצה מאטה?"], o:["Sí, dale, gracias.","Tiene tres años.","Está en la heladera."], r:["Cuidado, que está caliente.","זהירות, זה חם."]},
  {q:["¿Qué hacés hoy?","מה את עושה היום?"], o:["Voy a pasear por la isla.","Ayer fue lunes.","Me llamo pan."], r:["¡Qué buen plan!","איזו תוכנית טובה!"]},
  {q:["¿Tenés hambre?","את רעבה?"], o:["Sí, me comería una empanada.","Sí, es mi hermana.","No, es verde."], r:["¡Yo también! Vamos al mercado.","גם אני! הולכים לשוק."]},
  {q:["¿Te gusta la isla?","האי מוצא חן בעינייך?"], o:["¡Me encanta! Es hermosa.","No, son las ocho.","Con dos huevos."], r:["¡A mí también!","גם בעיניי!"]},
  {q:["¿Hace mucho que estudiás castellano?","את לומדת ספרדית הרבה זמן?"], o:["No, hace poco.","Sí, con queso.","A la izquierda."], r:["¡Pero hablás re bien!","אבל את מדברת ממש טוב!"]},
  {q:["Uy, se me cayó el helado…","אוי, נפלה לי הגלידה..."], o:["¡Qué lástima! ¿Querés otro?","¡Feliz cumpleaños!","Buen provecho."], r:["Sos un amor. Sí, porfa.","את מתוקה. כן, בבקשה."]},
  {q:["¡Hoy es mi cumpleaños!","היום יום ההולדת שלי!"], o:["¡Feliz cumple! ¡Que la pases lindo!","Lo siento mucho.","Hasta mañana."], r:["¡Gracias! Hay torta para todos.","תודה! יש עוגה לכולם."]},
  {q:["¿Me decís la hora?","תגידי לי מה השעה?"], o:["Son las tres y media.","Son mis amigos.","Es de madera."], r:["¡Uy, llego tarde! Gracias.","אוי, אני מאחר/ת! תודה."]},
  {q:["¿Con quién vivís?","עם מי את גרה?"], o:["Con mi mascota.","Con cuchara.","Mañana."], r:["¡Qué tierno!","איזה חמוד!"]},
  {q:["Perdón, ¿te molesto?","סליחה, אני מפריע/ה לך?"], o:["No, para nada. Decime.","Sí, son dos.","Está lloviendo."], r:["Nada, solo quería charlar.","סתם, רציתי לפטפט."]},
  {q:["¿Qué preferís, dulce o salado?","מה את מעדיפה, מתוק או מלוח?"], o:["Dulce, siempre.","El martes.","Muy lejos."], r:["¡Entonces probá el dulce de leche!","אז תטעמי דולסה דה לצ'ה!"]},
  {q:["Estoy re cansado hoy.","אני ממש עייף היום."], o:["Andá a descansar un rato.","¡Felicitaciones!","Cuesta diez."], r:["Tenés razón. Una siestita.","את צודקת. תנומה קטנה."]},
  {q:["¿Venís a la fiesta?","את באה למסיבה?"], o:["¡Obvio! ¿A qué hora es?","Sí, está rota.","Es un pez."], r:["¡Ahora mismo! Dale.","ממש עכשיו! יאללה."]},
  {q:["Che, ¡qué lindo tu sushimon!","היי, איזה סושימון יפה!"], o:["¡Gracias! ¡Sos muy amable!","De nada, son cinco.","No, gracias, ya comí."], r:["¡Es la verdad!","זו האמת!"]}
];

// One event a day, in turn. A small round with today's words gives that event's stamp.
LANG_ES.events = [
  {id:"empanadas", es:"La feria de las empanadas", he:"יריד האמפנדות", room:"market", s:"🥟", x:86, y:84, fx:["🥟","🎈"], c:["#ef4b5c","#ffd23f","#5bbf6a"], line:["¡Pasen, pasen! ¡Empanadas calentitas!","בואו, בואו! אמפנדות חמות!"]},
  {id:"faroles", es:"La noche de los faroles", he:"ליל הפנסים", room:"temple", s:"🏮", x:20, y:80, fx:["🏮","✨"], c:["#ef4b5c","#ff9a3c","#ffd23f"], night:1, line:["Cada farol lleva un deseo.","כל פנס נושא משאלה."]},
  {id:"pesca", es:"El torneo de pesca", he:"תחרות הדיג", room:"pond", s:"🎣", x:47, y:85, fx:["🐟","💧"], c:["#4b8cef","#8fd3f4","#ffffff"], line:["¡Hoy pica todo el mundo!","היום כולם תופסים!"]},
  {id:"milonga", es:"Noche de milonga", he:"ערב מילונגה (ריקודים)", room:"club", s:"🎶", x:86, y:86, fx:["🎵","🎶"], c:["#9b7fe0","#ff8fab","#ffd23f"], night:1, line:["¡Esta noche se baila!","הלילה רוקדים!"]},
  {id:"merienda", es:"Merienda en el barrio", he:"ארוחת ארבע בשכונה", room:"barrio", s:"🧁", x:22, y:88, fx:["🧁","🍪"], c:["#ff8fab","#ffd9e3","#9ddcb5"], line:["Cada uno trajo algo rico.","כל אחד הביא משהו טעים."]},
  {id:"cuentos", es:"Noche de cuentos", he:"ערב סיפורים ביער", room:"bamboo", s:"📖", x:24, y:78, fx:["✨","🍃"], c:["#5bbf6a","#ffd23f","#8fd3f4"], night:1, line:["Había una vez una isla…","היה היה פעם אי..."]},
  {id:"te", es:"El festival del té", he:"פסטיבל התה", room:"teahouse", s:"🍵", x:84, y:84, fx:["🍃","🌸"], c:["#9ddcb5","#fffaf0","#ff8fab"], line:["Probá este té. ¡Es de flores!","תטעמי את התה הזה. הוא מפרחים!"]},
  {id:"ramen", es:"El gran concurso de ramen", he:"תחרות הראמן הגדולה", room:"ramen", s:"🍜", x:58, y:86, fx:["🍜","🔥"], c:["#ff9a3c","#ef4b5c","#ffd23f"], line:["¿Quién hace el mejor caldo?","מי מכין את המרק הכי טוב?"]}
];

// Treasure hunt on the beach
LANG_ES.tesoro = {
  n:["cero","uno","dos","tres","cuatro"],
  step:{r:(w)=>`${w} a la derecha`, l:(w)=>`${w} a la izquierda`, u:(w)=>`${w} para arriba`, d:(w)=>`${w} para abajo`},
  he:{r:"ימינה",l:"שמאלה",u:"למעלה",d:"למטה"},
  hi:["Escondí tesoros en la arena. Escuchá bien y cavá.","החבאתי אוצרות בחול. הקשיבי טוב ותחפרי."],
  ok:["¡Lo encontraste!","¡Tesoro!","¡Ahí estaba!"], no:["Acá no hay nada. Escuchá otra vez.","אין פה כלום. הקשיבי שוב."],
  loot:["🐚","💎","🪙","⭐","🦀"]
};
LANG_ES.memo = {hi:["¿Jugamos al Memotest? Buscá los pares.","נשחק במשחק הזיכרון? חפשי את הזוגות."], end:["¡Qué memoria! Ganaste.","איזה זיכרון! ניצחת."]};
