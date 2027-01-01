// Who is in the photo: pronouns, the verb that goes with each one, and masculine / feminine / plural endings.
// Content only. The game (questions, breaks between reviews, the album) is openFotos and openAlbum in game.js.
LANG_ES.gente = (() => {
  // the 9 persons of the game: [Hebrew, verb column, forms of a person: m f mp fp]
  const per = { yo:["אני",0], vos:["את",1], "él":["הוא",2], ella:["היא",2], nosotras:["אנחנו",3], nosotros:["אנחנו",3], ellos:["הם",4], ellas:["הן",4], ustedes:["אתם",4] };
  // islanders who appear in the photos, by gender
  const quien = { m:["maki","panda","tanuki"], f:["usagi","nigiri","kitsune"] };
  // verb: [yo, vos, él/ella, nosotros/as, ellos/ellas/ustedes], the rest of the sentence, Hebrew [he, she, they m, they f], its rest
  const V = (f, r, he, hr) => ({ f:f.split(" "), r, he:he.split(" "), hr });
  const verbos = [
    V("tomo tomás toma tomamos toman", "mate", "שותה שותה שותים שותות", "מאטה"),
    V("como comés come comemos comen", "empanadas", "אוכל אוכלת אוכלים אוכלות", "אמפנדות"),
    V("vivo vivís vive vivimos viven", "en la isla", "גר גרה גרים גרות", "באי"),
    V("hablo hablás habla hablamos hablan", "castellano", "מדבר מדברת מדברים מדברות", "ספרדית"),
    V("tengo tenés tiene tenemos tienen", "hambre", "רעב רעבה רעבים רעבות", ""),
    V("quiero querés quiere queremos quieren", "helado", "רוצה רוצה רוצים רוצות", "גלידה"),
    V("voy vas va vamos van", "a la plaza", "הולך הולכת הולכים הולכות", "לכיכר"),
    V("hago hacés hace hacemos hacen", "la comida", "מכין מכינה מכינים מכינות", "את האוכל"),
    V("puedo podés puede podemos pueden", "venir mañana", "יכול יכולה יכולים יכולות", "לבוא מחר"),
    V("sé sabés sabe sabemos saben", "cocinar", "יודע יודעת יודעים יודעות", "לבשל"),
    V("bailo bailás baila bailamos bailan", "tango", "רוקד רוקדת רוקדים רוקדות", "טנגו"),
    V("canto cantás canta cantamos cantan", "muy bien", "שר שרה שרים שרות", "יפה מאוד"),
    { f:["soy","sos","es","somos","son"], r:"de Argentina", he:["","","",""], hr:"מארגנטינה" },
    { f:["estoy","estás","está","estamos","están"], r:"en casa", he:["","","",""], hr:"בבית" }
  ];
  const ser = ["soy","sos","es","somos","son"], estar = ["estoy","estás","está","estamos","están"];
  // describing words with four forms; the last ones only have one form for a person and one for several
  const A = (v, es, he) => ({ v, es:es.split(" "), he:he.split(" ") });
  const adj = [
    A(estar, "cansado cansada cansados cansadas", "עייף עייפה עייפים עייפות"), A(estar, "contento contenta contentos contentas", "מרוצה מרוצה מרוצים מרוצות"),
    A(estar, "enojado enojada enojados enojadas", "כועס כועסת כועסים כועסות"), A(estar, "aburrido aburrida aburridos aburridas", "משועמם משועממת משועממים משועממות"),
    A(estar, "nervioso nerviosa nerviosos nerviosas", "לחוץ לחוצה לחוצים לחוצות"), A(estar, "ocupado ocupada ocupados ocupadas", "עסוק עסוקה עסוקים עסוקות"),
    A(estar, "listo lista listos listas", "מוכן מוכנה מוכנים מוכנות"), A(ser, "gracioso graciosa graciosos graciosas", "מצחיק מצחיקה מצחיקים מצחיקות"),
    A(ser, "simpático simpática simpáticos simpáticas", "נחמד נחמדה נחמדים נחמדות"), A(ser, "alto alta altos altas", "גבוה גבוהה גבוהים גבוהות")
  ];
  const igual = [
    A(estar, "feliz feliz felices felices", "שמח שמחה שמחים שמחות"), A(estar, "triste triste tristes tristes", "עצוב עצובה עצובים עצובות"),
    A(ser, "inteligente inteligente inteligentes inteligentes", "חכם חכמה חכמים חכמות"), A(ser, "amable amable amables amables", "אדיב אדיבה אדיבים אדיבות")
  ];
  // describing words for things and animals
  const cosas = [["lindo","יפה"],["chiquito","קטנטן"],["blanco","לבן"],["negro","שחור"],["rojo","אדום",1],["amarillo","צהוב",1],["nuevo","חדש",1],["viejo","ישן",1]];
  // things one can count: only these words of the word list take part (today's words first)
  const contables = new Set(`manzana banana frutilla durazno huevo torta papa tomate cebolla alfajor empanada pizza medialuna milanesa naranja limón zanahoria pera hamburguesa
casa cama mesa silla ventana puerta heladera lámpara planta cortina alfombra cuadro almohadón pileta llave pared balcón escalera ascensor horno almohada sábana frazada cajón vela computadora biblioteca
pelota globo barrilete perro gato pez pájaro hormiga mariposa caracol abeja tarjeta bolsa caja remera pantalón pollera buzo campera gorro sombrero bufanda corona moño vestido cartera mochila gorra corbata traje casco pañuelo medalla poncho
calle plaza colectivo kiosco panadería tren auto taxi supermercado farmacia banco hospital escuela parque bombilla termo pasaje avión valija pasaporte hotel playa montaña mapa regalo
plato vaso taza tenedor cuchillo cuchara cucharita olla servilleta botella árbol flor isla estrella semilla girasol oficina cuaderno lapicera lápiz libro celular mensaje foto video película cine teatro juego`.split(/\s+/));
  const plural = w => /z$/.test(w) ? w.slice(0, -1) + "ces" : /[aeiouáéó]$/.test(w) ? w + "s" : w.replace(/([áéíóú])([ns])$/, (_, a, c) => "aeiou"["áéíóú".indexOf(a)] + c) + "es";
  // What is learned, in the order it opens: id, short name, the rule in one or two lines
  const formas = [
    ["p:yo","yo","yo = אני, לגבר ולאישה. הרבה פעמים פשוט מוותרים עליו, כי הפועל כבר מספר מי: Tomo mate."],
    ["p:vos","vos","vos = את וגם אתה. ככה מדברים בארגנטינה. בסרטים ובשירים ממקומות אחרים תשמעי tú, וזה אותו דבר."],
    ["p:él","él","él = הוא. הסימן מעל ה־é מבדיל אותו מ־el, שזה ה' הידיעה."],
    ["p:ella","ella","ella = היא. בבואנוס איירס ה־ll נשמעת כמו ש': אֶשָה."],
    ["p:nosotras","nosotras","nosotras = אנחנו, כשכולן נשים."],
    ["p:nosotros","nosotros","nosotros = אנחנו, גברים או קבוצה מעורבת. מספיק גבר אחד."],
    ["p:ellos","ellos","ellos = הם, גברים או קבוצה מעורבת."],
    ["p:ellas","ellas","ellas = הן, רק נשים."],
    ["p:ustedes","ustedes","ustedes = אתם וגם אתן, מילה אחת לכולם. הפועל שלו כמו של ellos: ustedes toman."],
    ["n:el","el","el = ה' הידיעה לזכר, יחיד. המין לא תמיד כמו בעברית: el libro זכר כמו ספר, אבל la mesa נקבה, ושולחן זכר. לכן לומדים כל מילה יחד עם el או la."],
    ["n:la","la","la = ה' הידיעה לנקבה, יחידה. רוב המילים שנגמרות ב־a הן נקבה. יוצאים מהכלל: la foto, la mano (נקבה), el mapa, el día (זכר)."],
    ["n:los","los","los = ה' הידיעה לזכר רבים. אחרי תנועה מוסיפים s, ואחרי עיצור es: los gatos, los trenes."],
    ["n:las","las","las = ה' הידיעה לנקבה רבות: las mesas, las flores."],
    ["v:0","yo tomo","עם yo הפועל נגמר בדרך כלל ב־o: tomo, como, vivo."],
    ["v:1","vos tomás","עם vos ההטעמה בסוף: tomás, comés, vivís."],
    ["v:2","ella toma","עם él ועם ella הפועל זהה, ונגמר ב־a או ב־e: toma, come, vive. בעברית משנים (שותה, אוכלת), פה לא."],
    ["v:3","nosotros tomamos","עם nosotros ועם nosotras הפועל תמיד נגמר ב־mos: tomamos, comemos, vivimos."],
    ["v:4","ellos toman","עם ellos, ellas ו־ustedes הפועל נגמר ב־n: toman, comen, viven."],
    ["a:0","cansado","גבר אחד: התואר נגמר ב־o. Él está cansado."],
    ["a:1","cansada","אישה אחת: התואר נגמר ב־a. גם כשאת מדברת על עצמך: Estoy cansada."],
    ["a:2","cansados","גברים או קבוצה מעורבת: os. Ellos están cansados."],
    ["a:3","cansadas","רק נשים: as. Nosotras estamos cansadas."],
    ["a:e","feliz","תואר שנגמר ב־e או בעיצור זהה לגבר ולאישה, ומשתנה רק ברבים: feliz, felices. triste, tristes."],
    ["c","las mesas rojas","התואר בא אחרי שם העצם ומתאים לו במין ובמספר: la mesa roja, los gatos negros."]
  ];
  return { per, quien, verbos, adj, igual, cosas, contables, plural, formas,
    hi:["¿Quién está en la foto?","מי בתמונה?"], bien:["¡Qué lindas fotos! ¿Miramos más?","איזה תמונות יפות! נסתכל על עוד?"], album:["Mirá el álbum: acá están todos.","תראי את האלבום: כולם כאן."],
    // the table in the album
    tabla:[["yo","אני","Yo tomo mate.","אני שותה מאטה."],["vos","את / אתה","Vos sos mi amiga.","את חברה שלי."],["usted","את / אתה (בנימוס, למבוגר שלא מכירים)","¿Usted es el doctor?","אתה הרופא?"],["él","הוא","Él es mi suegro.","הוא חמי."],["ella","היא","Ella es mi suegra.","היא חמותי."],
      ["nosotros","אנחנו (גברים או מעורב)","Nosotros vivimos acá.","אנחנו גרים כאן."],["nosotras","אנחנו (רק נשים)","Nosotras vivimos acá.","אנחנו גרות כאן."],["ustedes","אתם / אתן","¿Ustedes vienen?","אתם באים?"],["ellos","הם (או מעורב)","Ellos son mis primos.","הם בני הדודים שלי."],["ellas","הן","Ellas son mis primas.","הן בנות הדודות שלי."]],
    conj:[["","tomar","comer","vivir"],["yo","tomo","como","vivo"],["vos","tomás","comés","vivís"],["él / ella","toma","come","vive"],["nosotros/as","tomamos","comemos","vivimos"],["ellos/as, ustedes","toman","comen","viven"]],
    gen:[["","אחד / אחת","כמה"],["זכר","el gato negro","los gatos negros"],["נקבה","la mesa negra","las mesas negras"]] };
})();
// The pronouns themselves are cards in the tea house, like any other word.
{ const have = new Set(LANG_ES.vocab.map(v => v.es)), W = [["yo","אני"],["vos","את/ה","בארגנטינה vos ולא tú."],["él","הוא","עם סימן: él = הוא. בלי סימן: el = ה־."],["ella","היא","בבואנוס איירס: אֶשָה."],["nosotros","אנחנו (גברים או מעורב)"],["nosotras","אנחנו (רק נשים)"],["ellos","הם (או מעורב)"],["ellas","הן"],["usted","את/ה (בנימוס)","למבוגר שלא מכירים, במשרד או אצל הרופא. הפועל כמו של él ו־ella."]];
  LANG_ES.vocab.unshift(...W.filter(w => !have.has(w[0])).map(([es, he, n]) => ({ id:"w:" + es, es, he, t:"כינויי גוף", l:1, w:true, ...(n ? { n } : {}) }))); }
