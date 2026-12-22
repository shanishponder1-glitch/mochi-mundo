// Deck: id, es, he, n (Hebrew note, optional), t (topic)
const DECK = [
 // יומיום
 {id:"qhaces",es:"¿Qué hacés?",he:"מה קורה? מה נשמע?",n:"Voseo: עם vos הפועל מקבל הטעמה בסוף: hacés (ולא haces).",t:"יומיום"},
 {id:"todobien",es:"¿Todo bien?",he:"הכל טוב?",t:"יומיום"},
 {id:"comoandas",es:"¿Cómo andás?",he:"מה שלומך? איך הולך?",n:"andar = ללכת. כאן: איך את/ה מסתדר/ת. שוב voseo: andás.",t:"יומיום"},
 {id:"qonda",es:"¿Qué onda?",he:"מה העניינים?",n:"onda = גל, וייב. מאוד נפוץ בין צעירים.",t:"יומיום"},
 {id:"dale",es:"Dale",he:"סבבה / יאללה / בסדר",n:"המילה הכי שימושית בארגנטינה: הסכמה, עידוד, 'קדימה'.",t:"יומיום"},
 {id:"che",es:"Che, ¿me pasás la sal?",he:"תגיד/י, תעביר/י לי את המלח?",n:"che = 'היי', 'תגיד'. סימן ההיכר של ארגנטינה.",t:"ארוחה"},
 {id:"relindo",es:"Está re lindo",he:"זה ממש יפה",n:"re לפני תואר = ממש, מאוד. re lindo, re cansada, re bien.",t:"יומיום"},
 {id:"viste",es:"Hace calor, ¿viste?",he:"חם, נכון?",n:"¿viste? בסוף משפט = 'נכון?', 'אתה יודע?'.",t:"יומיום"},
 {id:"posta",es:"¿Posta?",he:"באמת? ברצינות?",n:"posta = באמת. גם כתשובה: 'Posta.' = 'אני רציני'.",t:"יומיום"},
 {id:"barbaro",es:"¡Bárbaro!",he:"מעולה!",t:"יומיום"},
 {id:"copado",es:"¡Qué copado!",he:"איזה מגניב!",t:"יומיום"},
 {id:"buenaonda",es:"Es muy buena onda",he:"הוא/היא ממש נחמד/ה, אחלה וייב",t:"יומיום"},
 {id:"niidea",es:"Ni idea",he:"אין לי מושג",t:"יומיום"},
 {id:"recansada",es:"Estoy re cansada",he:"אני ממש עייפה",t:"יומיום"},
 {id:"fiaca",es:"Tengo fiaca",he:"אין לי כוח (עצלות)",t:"יומיום"},
 {id:"quilombo",es:"¡Qué quilombo!",he:"איזה בלגן!",t:"יומיום"},
 {id:"bajon",es:"¡Qué bajón!",he:"איזה באסה!",t:"יומיום"},
 {id:"garron",es:"¡Qué garrón!",he:"איזה באסה / חוסר מזל",n:"ארגנטינאי מאוד. garrón = משהו מבאס שנפל עליך.",t:"יומיום"},
 {id:"yafue",es:"Ya fue",he:"עזוב, לא משנה, נגמר",t:"יומיום"},
 {id:"tranqui",es:"Tranqui, no pasa nada",he:"רגוע, זה בסדר",n:"tranqui = tranquilo בקיצור.",t:"יומיום"},
 {id:"altoque",es:"Lo hago al toque",he:"אני עושה את זה מיד",n:"al toque = מיד. un toque = קצת, רגע.",t:"יומיום"},
 {id:"untoque",es:"Esperá un toque",he:"חכה/י רגע",n:"Esperá: ציווי עם vos, ההטעמה בסוף.",t:"יומיום"},
 {id:"ahoravengo",es:"Ahora vengo",he:"אני כבר חוזר/ת",t:"יומיום"},
 {id:"unabanda",es:"Había una banda de gente",he:"היו המון אנשים",n:"una banda = המון.",t:"יומיום"},
 {id:"podrida",es:"Estoy podrida del frío",he:"נמאס לי מהקור",n:"estar podrido/a de = נמאס לי מ־ (מילולית: רקוב).",t:"יומיום"},
 {id:"verguenza",es:"Me da vergüenza",he:"זה מביך אותי",t:"יומיום"},
 {id:"ojo",es:"¡Ojo con el escalón!",he:"זהירות עם המדרגה!",n:"¡Ojo! = שים לב! (מילולית: עין).",t:"יומיום"},
 {id:"vamos",es:"¿Vamos?",he:"זזים?",t:"יומיום"},
 {id:"lindodia",es:"¡Qué lindo día!",he:"איזה יום יפה!",n:"בארגנטינה lindo נפוץ הרבה יותר מ־bonito.",t:"יומיום"},
 {id:"laburo",es:"Me voy a laburar",he:"אני הולכת לעבודה",n:"laburo = עבודה, laburar = לעבוד (מאיטלקית).",t:"יומיום"},
 {id:"bondi",es:"Me tomo el bondi",he:"אני לוקחת אוטובוס",t:"יומיום"},
 {id:"guita",es:"No tengo un mango",he:"אין לי גרוש",n:"mango = פסו (סלנג). כסף: plata או guita.",t:"יומיום"},
 {id:"carisimo",es:"Está carísimo",he:"זה יקר מאוד",n:"־ísimo = מאוד: carísimo, buenísimo, lindísimo.",t:"יומיום"},
 {id:"birra",es:"¿Tomamos una birra?",he:"נשתה בירה?",t:"יומיום"},
 {id:"caebien",es:"Me cae re bien",he:"הוא/היא ממש מוצא/ת חן בעיניי",t:"יומיום"},
 {id:"boludo",es:"¡Dale, boludo!",he:"יאללה, אחי!",n:"זהירות: בין חברים זה חיבה, אבל בטון אחר זה 'אידיוט'. רק להבין, לא להתחיל להשתמש מול החמות.",t:"יומיום"},
 {id:"nolocreo",es:"¡No te puedo creer!",he:"אני לא מאמינה!",t:"יומיום"},
 // vos
 {id:"vosqueres",es:"¿Vos querés café?",he:"את/ה רוצה קפה?",n:"vos במקום tú. querer → querés.",t:"vos"},
 {id:"vossabes",es:"Vos sabés cómo es",he:"את/ה יודע/ת איך זה",n:"saber → sabés.",t:"vos"},
 {id:"sos",es:"¿De dónde sos?",he:"מאיפה את/ה?",n:"ser עם vos = sos (במקום eres).",t:"vos"},
 {id:"tenes",es:"¿Tenés hambre?",he:"את/ה רעב/ה?",n:"tener → tenés.",t:"vos"},
 {id:"podes",es:"¿Podés venir mañana?",he:"את/ה יכול/ה לבוא מחר?",n:"poder → podés.",t:"vos"},
 {id:"veni",es:"¡Vení, sentate acá!",he:"בוא/י, שב/י פה!",n:"ציווי עם vos: מורידים את ה־r מהמקור ומטעימים: venir → vení, sentar(se) → sentate.",t:"vos"},
 {id:"mira",es:"Mirá esto",he:"תסתכל/י על זה",t:"vos"},
 {id:"escuchame",es:"Escuchame una cosa",he:"תקשיב/י לי רגע",t:"vos"},
 {id:"decime",es:"Decime la verdad",he:"תגיד/י לי את האמת",t:"vos"},
 {id:"contame",es:"Contame, ¿cómo te fue?",he:"ספר/י לי, איך היה?",t:"vos"},
 {id:"habla",es:"Hablá más despacio, por favor",he:"דבר/י יותר לאט, בבקשה",t:"vos"},
 {id:"repetis",es:"¿Me lo repetís?",he:"תחזור/י על זה?",t:"vos"},
 {id:"ustedes",es:"¿Ustedes vienen el sábado?",he:"אתם באים בשבת?",n:"באמריקה הלטינית אין vosotros: לרבים תמיד ustedes, גם בין חברים.",t:"vos"},
 // ארוחה ואסאדו
 {id:"asado",es:"¿A qué hora es el asado?",he:"באיזו שעה האסאדו?",t:"ארוחה"},
 {id:"aplauso",es:"¡Un aplauso para el asador!",he:"מחיאות כפיים לאסאדור!",n:"מסורת: בסוף האסאדו כולם מוחאים כפיים למי שצלה.",t:"ארוחה"},
 {id:"rico",es:"Está riquísimo",he:"זה טעים מאוד",n:"לאוכל אומרים rico (טעים), לא bueno.",t:"ארוחה"},
 {id:"servis",es:"¿Me servís un poquito más?",he:"תגיש/י לי עוד קצת?",t:"ארוחה"},
 {id:"alcanzas",es:"¿Me alcanzás el pan?",he:"תעביר/י לי את הלחם?",n:"alcanzar = להושיט, להעביר.",t:"ארוחה"},
 {id:"llena",es:"No puedo más, estoy llena",he:"אני לא יכולה יותר, אני שבעה",t:"ארוחה"},
 {id:"muerohambre",es:"Me muero de hambre",he:"אני מתה מרעב",t:"ארוחה"},
 {id:"morfar",es:"¿Morfamos algo?",he:"נאכל משהו?",n:"morfar = לאכול (סלנג).",t:"ארוחה"},
 {id:"provecho",es:"¡Buen provecho!",he:"בתיאבון!",t:"ארוחה"},
 {id:"salud",es:"¡Salud!",he:"לחיים!",t:"ארוחה"},
 {id:"sobremesa",es:"Nos quedamos de sobremesa",he:"נשארנו לשבת ולדבר אחרי האוכל",n:"sobremesa = הזמן הארוך ליד השולחן אחרי הארוחה. קדוש בארגנטינה.",t:"ארוחה"},
 {id:"yacomiste",es:"¿Ya comiste?",he:"כבר אכלת?",t:"ארוחה"},
 {id:"ayude",es:"¿Querés que te ayude?",he:"רוצה שאעזור לך?",n:"אחרי querer que בא סוביונקטיבו: ayude (ולא ayudo).",t:"ארוחה"},
 {id:"facturas",es:"Traje facturas",he:"הבאתי מאפים",n:"facturas = מאפים מתוקים (לא חשבוניות!). medialunas = קרואסונים.",t:"ארוחה"},
 {id:"heladera",es:"Está en la heladera",he:"זה במקרר",n:"heladera בארגנטינה, nevera בספרד.",t:"ארוחה"},
 // מאטה
 {id:"mates",es:"¿Tomamos unos mates?",he:"נשתה קצת מאטה?",t:"מאטה"},
 {id:"cebas",es:"¿Me cebás uno?",he:"תמזוג/י לי אחד?",n:"cebar = למזוג/להכין מאטה. מי שמוזג נקרא cebador/a.",t:"מאטה"},
 {id:"gracias",es:"Gracias, ya estoy",he:"תודה, סיימתי",n:"בסבב מאטה 'gracias' = 'לא רוצה עוד'. אם רוצים להמשיך, מחזירים בלי להגיד תודה.",t:"מאטה"},
 {id:"amargo",es:"¿Lo tomás amargo o dulce?",he:"את/ה שותה אותו מר או מתוק?",t:"מאטה"},
 // משפחה
 {id:"suegra",es:"Mi suegra cocina increíble",he:"חמותי מבשלת מדהים",n:"suegra/suegro = חמות/חם. cuñado/a = גיס/ה.",t:"משפחה"},
 {id:"cunado",es:"Mi cuñado es muy gracioso",he:"הגיס שלי מאוד מצחיק",t:"משפחה"},
 {id:"chicos",es:"¿Dónde están los chicos?",he:"איפה הילדים / החבר'ה?",t:"משפחה"},
 {id:"pibe",es:"Es un pibe re bueno",he:"הוא בחור ממש טוב",n:"pibe/piba = ילד/ה, צעיר/ה.",t:"משפחה"},
 {id:"abuela",es:"¿Cómo está la abuela?",he:"מה שלום סבתא?",t:"משפחה"},
 {id:"querida",es:"¡Hola, querida!",he:"שלום, יקירה!",t:"משפחה"},
 {id:"verte",es:"¡Qué bueno verte!",he:"איזה כיף לראות אותך!",t:"משפחה"},
 {id:"extranamos",es:"Te extrañamos mucho",he:"התגעגענו אליך מאוד",t:"משפחה"},
 {id:"tequiero",es:"Te quiero mucho",he:"אני אוהבת אותך מאוד (משפחה, חברים)",n:"te quiero לבני משפחה וחברים, te amo לבן/בת זוג.",t:"משפחה"},
 {id:"unbeso",es:"Un beso grande",he:"נשיקה גדולה",n:"כך מסיימים שיחה או הודעה, גם עם חמים.",t:"משפחה"},
 {id:"besosatodos",es:"Besos a todos",he:"נשיקות לכולם",t:"משפחה"},
 {id:"cumple",es:"¡Feliz cumple!",he:"יום הולדת שמח!",n:"cumple = cumpleaños.",t:"משפחה"},
 // תכנונים
 {id:"quedamos",es:"¿A qué hora quedamos?",he:"לאיזו שעה קבענו?",n:"quedar = לקבוע (פגישה).",t:"תכנונים"},
 {id:"alasocho",es:"Quedamos a las ocho",he:"קבענו לשמונה",t:"תכנונים"},
 {id:"vamospara",es:"Mañana vamos para allá",he:"מחר אנחנו באים אליכם",t:"תכנונים"},
 {id:"llegamostarde",es:"Perdón, llegamos tarde",he:"סליחה, הגענו מאוחר",t:"תכנונים"},
 {id:"pasajes",es:"Estamos mirando pasajes",he:"אנחנו מסתכלים על כרטיסי טיסה",t:"תכנונים"},
 {id:"nosvemos",es:"Nos vemos el domingo",he:"נתראה ביום ראשון",t:"תכנונים"},
 {id:"chau",es:"Chau, nos vemos",he:"ביי, נתראה",t:"תכנונים"},
 // ללמוד
 {id:"castellano",es:"Estoy aprendiendo castellano",he:"אני לומדת ספרדית",n:"בארגנטינה קוראים לשפה castellano יותר מאשר español.",t:"ללמוד"},
 {id:"noentendi",es:"Perdón, no entendí",he:"סליחה, לא הבנתי",t:"ללמוד"},
 {id:"comosedice",es:"¿Cómo se dice esto en castellano?",he:"איך אומרים את זה בספרדית?",t:"ללמוד"},
 {id:"significa",es:"¿Qué significa «quilombo»?",he:"מה זה 'קילומבו'?",t:"ללמוד"},
 {id:"hablasbien",es:"Hablás re bien",he:"את/ה מדבר/ת ממש טוב",t:"ללמוד"},
 // ונצואלה
 {id:"quemas",es:"¿Qué más?",he:"מה נשמע? (ונצואלה)",n:"בוונצואלה ובקולומביה: ¿Qué más? = מה קורה.",t:"ונצואלה"},
 {id:"chevere",es:"¡Qué chévere!",he:"איזה מגניב! (ונצואלה)",n:"chévere בוונצואלה = copado בארגנטינה.",t:"ונצואלה"},
 {id:"pana",es:"Él es mi pana",he:"הוא חבר שלי (ונצואלה)",t:"ונצואלה"},
 {id:"chamo",es:"¿Qué pasó, chamo?",he:"מה קרה, אחי? (ונצואלה)",n:"chamo/chama = בחור/ה, חבר/ה. בארגנטינה היו אומרים pibe.",t:"ונצואלה"},
 {id:"fino",es:"¡Qué fino!",he:"איזה כיף, מעולה! (ונצואלה)",t:"ונצואלה"}
];

const STORIES = [
 {id:"asado",title:"El asado del domingo",he:"האסאדו של יום ראשון",s:[
  ["El domingo hay asado en la casa de los papás de Nico.","ביום ראשון יש אסאדו בבית של ההורים של ניקו."],
  ["El suegro prende el fuego temprano, como siempre.","החם מדליק את האש מוקדם, כמו תמיד."],
  ["—Che, ¿alguien me alcanza el carbón? —pregunta.","\"תגידו, מישהו מביא לי את הפחם?\" הוא שואל."],
  ["La abuela trae una ensalada y un montón de pan.","סבתא מביאה סלט והמון לחם."],
  ["Primero comemos chorizo y morcilla, y después la carne.","קודם אוכלים צ'וריסו ונקניק דם, ואחר כך את הבשר."],
  ["—¡Está riquísimo! ¡Un aplauso para el asador!","\"זה טעים מאוד! מחיאות כפיים לאסאדור!\""],
  ["Todos aplauden y el suegro se ríe.","כולם מוחאים כפיים והחם צוחק."],
  ["Después viene la sobremesa: mate, facturas y charla hasta tarde.","אחר כך מגיעה הסוֹבְּרֶמֶסָה: מאטה, מאפים ושיחה עד מאוחר."]]},
 {id:"mate",title:"Mate a la tarde",he:"מאטה אחר הצהריים",s:[
  ["A las cinco, mi suegra pone el agua para el mate.","בחמש, חמותי שמה מים למאטה."],
  ["—¿Tomás mate? —me pregunta.","\"את שותה מאטה?\" היא שואלת אותי."],
  ["—Sí, dale, pero no sé cebar.","\"כן, יאללה, אבל אני לא יודעת להכין.\""],
  ["—No pasa nada, yo te enseño. Mirá: el agua no tiene que hervir.","\"לא נורא, אני אלמד אותך. תראי: המים לא צריכים לרתוח.\""],
  ["Ella me pasa el mate y yo lo tomo hasta el final.","היא מעבירה לי את המאטה ואני שותה עד הסוף."],
  ["Se lo devuelvo y ella ceba otro para Nico.","אני מחזירה לה, והיא מכינה עוד אחד לניקו."],
  ["Cuando ya no quiero más, digo «gracias».","כשאני כבר לא רוצה עוד, אני אומרת \"תודה\"."],
  ["—¡Ah, ya aprendiste todo! —dice ella, re contenta.","\"אה, כבר למדת הכל!\" היא אומרת, מרוצה מאוד."]]},
 {id:"abuela",title:"Llamada con la abuela",he:"שיחת טלפון עם סבתא",s:[
  ["Suena el teléfono. Es la abuela, desde Buenos Aires.","הטלפון מצלצל. זו סבתא, מבואנוס איירס."],
  ["—¡Hola, querida! ¿Cómo andás?","\"שלום, יקירה! מה שלומך?\""],
  ["—Bien, abuela, ¿y vos? ¿Cómo está todo por allá?","\"טוב, סבתא, ואת? איך הכל אצלכם?\""],
  ["—Acá hace un frío bárbaro, pero estamos bien.","\"פה קר נורא, אבל אנחנו בסדר.\" (bárbaro כאן = עצום, נוראי)"],
  ["—¿Y cuándo vienen a visitarnos? Los extrañamos una banda.","\"ומתי אתם באים לבקר? אנחנו מתגעגעים אליכם המון.\""],
  ["—Estamos mirando pasajes para el verano.","\"אנחנו מסתכלים על כרטיסים לקיץ.\""],
  ["—¡Qué bueno! Te voy a hacer empanadas.","\"איזה יופי! אני אכין לך אמפנדס.\""],
  ["—¡Me encanta! Un beso grande, abuela. Chau, chau.","\"אני מתה על זה! נשיקה גדולה, סבתא. ביי, ביי.\""]]},
 {id:"bondi",title:"En el bondi",he:"באוטובוס",s:[
  ["Hoy me tomo el bondi para ir al centro.","היום אני לוקחת אוטובוס למרכז."],
  ["Está lleno de gente y hace un calor terrible.","הוא מלא אנשים ויש חום נוראי."],
  ["Un pibe me deja el asiento: —Sentate, por favor.","בחור צעיר מפנה לי מקום: \"שבי, בבקשה.\""],
  ["—Gracias, sos re amable.","\"תודה, אתה ממש נחמד.\""],
  ["—De nada. ¿Sos de acá? Tenés otro acento.","\"אין בעד מה. את מפה? יש לך מבטא אחר.\""],
  ["—No, soy de Israel. Estoy aprendiendo castellano.","\"לא, אני מישראל. אני לומדת ספרדית.\""],
  ["—¡Qué copado! Hablás re bien, posta.","\"איזה מגניב! את מדברת ממש טוב, באמת.\""],
  ["Me bajo en la esquina, re contenta.","אני יורדת בפינה, מרוצה מאוד."]]},
 {id:"caracas",title:"Una amiga de Caracas",he:"חברה מקראקס",s:[
  ["Mi amiga Ana es de Caracas.","החברה שלי אנה מקראקס."],
  ["Cuando me ve, me dice: «¿Qué más, chama?»","כשהיא רואה אותי, היא אומרת: \"מה נשמע, חמודה?\""],
  ["En Venezuela no usan «vos»: dicen «tú».","בוונצואלה לא משתמשים ב־vos: אומרים tú."],
  ["—¿Quieres una arepa? Están buenísimas.","\"את רוצה ארפה? הן מעולות.\""],
  ["—¡Sí, qué fino! —le digo.","\"כן, איזה כיף!\" אני אומרת לה."],
  ["Ana me presenta a su pana Luis.","אנה מכירה לי את החבר שלה, לואיס."],
  ["Luis se ríe: —Hablas como argentina, ¿sabías?","לואיס צוחק: \"את מדברת כמו ארגנטינאית, ידעת?\""]]}
];

const SCENES = [
 {id:"cena",he:"ארוחת שישי אצל המשפחה",who:"Graciela, la suegra",p:"Sos Graciela, la mamá de Nico, argentina de Buenos Aires, cálida y charlatana. Estás en una cena familiar con la novia de tu hijo, que es israelí y está aprendiendo castellano. Le ofrecés comida, le preguntás por su vida y le contás cosas de la familia."},
 {id:"abuela",he:"טלפון עם הסבתא בבואנוס איירס",who:"La abuela Marta",p:"Sos la abuela Marta, de Buenos Aires, tenés 80 años, sos tierna y un poco chismosa. Hablás por teléfono con la novia israelí de tu nieto Nico. Le preguntás cuándo vienen, le contás del clima y del barrio."},
 {id:"asado",he:"מתכננים אסאדו",who:"Martín, el cuñado",p:"Sos Martín, el hermano de Nico, argentino, divertido y medio cargador (bromista). Estás organizando un asado para el domingo con la novia de tu hermano: quién trae qué, a qué hora, qué carne comprar."},
 {id:"libre",he:"שיחה חופשית",who:"Lucía, una amiga porteña",p:"Sos Lucía, una amiga porteña de 30 años, simpática y curiosa. Charlás de lo que sea con una amiga israelí que está aprendiendo castellano: su día, planes, series, comida, viajes."}
];

// ---------- Vocabulary by level: "spanish|hebrew|topic" ----------
const VOCAB_RAW = {
1:`hola|שלום|ברכות
chau|ביי|ברכות
gracias|תודה|ברכות
por favor|בבקשה|ברכות
perdón|סליחה|ברכות
sí|כן|בסיס
no|לא|בסיס
bien|טוב|בסיס
mal|רע|בסיס
el agua|המים|אוכל
el arroz|האורז|אוכל
el pan|הלחם|אוכל
la leche|החלב|אוכל
la manzana|התפוח|אוכל
la banana|הבננה|אוכל
la frutilla|התות|אוכל
el durazno|האפרסק|אוכל
el huevo|הביצה|אוכל
el pollo|העוף|אוכל
el pescado|הדג (אוכל)|אוכל
la carne|הבשר|אוכל
el queso|הגבינה|אוכל
el helado|הגלידה|אוכל
la torta|העוגה|אוכל
el té|התה|אוכל
el café|הקפה|אוכל
el jugo|המיץ|אוכל
las galletitas|העוגיות|אוכל
la papa|תפוח האדמה|אוכל
el choclo|התירס|אוכל
la palta|האבוקדו|אוכל
el tomate|העגבנייה|אוכל
la cebolla|הבצל|אוכל
comer|לאכול|פעלים
tomar|לשתות / לקחת|פעלים
dormir|לישון|פעלים
jugar|לשחק|פעלים
querer|לרצות / לאהוב|פעלים
tener|שיש לי / להחזיק|פעלים
ser|להיות (קבוע)|פעלים
estar|להיות (מצב, מקום)|פעלים
ir|ללכת / לנסוע|פעלים
venir|לבוא|פעלים
hacer|לעשות|פעלים
hablar|לדבר|פעלים
ver|לראות|פעלים
mirar|להסתכל|פעלים
escuchar|להקשיב|פעלים
lavar|לשטוף / לרחוץ|פעלים
dar|לתת|פעלים
rojo|אדום|צבעים
azul|כחול|צבעים
verde|ירוק|צבעים
amarillo|צהוב|צבעים
rosa|ורוד|צבעים
violeta|סגול|צבעים
naranja|כתום|צבעים
blanco|לבן|צבעים
negro|שחור|צבעים
celeste|תכלת|צבעים
uno|אחת|מספרים
dos|שתיים|מספרים
tres|שלוש|מספרים
cuatro|ארבע|מספרים
cinco|חמש|מספרים
seis|שש|מספרים
siete|שבע|מספרים
ocho|שמונה|מספרים
nueve|תשע|מספרים
diez|עשר|מספרים
la cabeza|הראש|גוף
los ojos|העיניים|גוף
la boca|הפה|גוף
la panza|הבטן|גוף
los pies|כפות הרגליים|גוף
las manos|הידיים|גוף
los cachetes|הלחיים|גוף
las orejas|האוזניים|גוף
la nariz|האף|גוף
el pelo|השיער|גוף
la casa|הבית|בית
la cama|המיטה|בית
la mesa|השולחן|בית
la silla|הכיסא|בית
la luz|האור|בית
la ventana|החלון|בית
la puerta|הדלת|בית
la heladera|המקרר|בית
la lámpara|המנורה|בית
la planta|הצמח|בית
la pelota|הכדור|משחק
el globo|הבלון|משחק
el barrilete|העפיפון|משחק
la mamá|אמא|משפחה
el papá|אבא|משפחה
el hermano|האח|משפחה
la hermana|האחות|משפחה
la abuela|סבתא|משפחה
el abuelo|סבא|משפחה
el novio|החבר (בן זוג)|משפחה
la novia|החברה (בת זוג)|משפחה
el perro|הכלב|חיות
el gato|החתול|חיות
el pez|הדג (חי)|חיות
el pájaro|הציפור|חיות
hoy|היום|זמן
mañana|מחר / בוקר|זמן
ayer|אתמול|זמן
ahora|עכשיו|זמן
grande|גדול|תארים
chico|קטן|תארים
lindo|יפה, חמוד|תארים
rico|טעים|תארים
feliz|שמח|רגשות
triste|עצוב|רגשות
cansado|עייף|רגשות`,
2:`tengo hambre|אני רעב/ה|מצבים
tengo sed|אני צמא/ה|מצבים
tengo sueño|אני עייף/ה, רוצה לישון|מצבים
tengo frío|קר לי|מצבים
tengo calor|חם לי|מצבים
estoy aburrido|משעמם לי|מצבים
estoy contento|אני שמח/ה|רגשות
enojado|כועס|רגשות
nervioso|לחוץ, עצבני|רגשות
asustado|מפוחד|רגשות
sucio|מלוכלך|תארים
limpio|נקי|תארים
caliente|חם (טמפרטורה)|תארים
frío|קר|תארים
nuevo|חדש|תארים
viejo|ישן, זקן|תארים
lento|איטי|תארים
rápido|מהיר|תארים
fácil|קל|תארים
difícil|קשה|תארים
barato|זול|קניות
caro|יקר|קניות
la plata|הכסף|קניות
el precio|המחיר|קניות
comprar|לקנות|קניות
pagar|לשלם|קניות
vender|למכור|קניות
¿cuánto sale?|כמה זה עולה?|קניות
el vuelto|העודף|קניות
la remera|החולצה (טי שירט)|בגדים
el pantalón|המכנסיים|בגדים
la pollera|החצאית|בגדים
el buzo|הסווטשירט|בגדים
la campera|המעיל, הג'קט|בגדים
las zapatillas|נעלי הספורט|בגדים
los zapatos|הנעליים|בגדים
el gorro|הכובע (צמר)|בגדים
el sombrero|הכובע (עם שוליים)|בגדים
la bufanda|הצעיף|בגדים
los anteojos|המשקפיים|בגדים
los lentes de sol|משקפי השמש|בגדים
la corona|הכתר|בגדים
el moño|הפפיון, הסרט|בגדים
los fideos|האטריות|אוכל
el cerdo|החזיר (בשר)|אוכל
la cebolla de verdeo|הבצל הירוק|אוכל
los hongos|הפטריות|אוכל
el tofu|הטופו|אוכל
el ají|הצ'ילי|אוכל
el alga|האצה|אוכל
el alfajor|האלפחור|אוכל
la empanada|האמפנדה|אוכל
el dulce de leche|הדולסה דה לצ'ה|אוכל
la sopa|המרק|אוכל
el desayuno|ארוחת הבוקר|אוכל
el almuerzo|ארוחת הצהריים|אוכל
la cena|ארוחת הערב|אוכל
la merienda|ארוחת ארבע (מאטה ועוגיות)|אוכל
prender|להדליק|פעלים
apagar|לכבות|פעלים
abrir|לפתוח|פעלים
cerrar|לסגור|פעלים
poner|לשים|פעלים
sacar|להוציא|פעלים
tirar|לזרוק|פעלים
buscar|לחפש|פעלים
encontrar|למצוא|פעלים
traer|להביא|פעלים
llevar|לקחת (איתך)|פעלים
necesitar|להיות צריך|פעלים
saber|לדעת|פעלים
poder|יכול|פעלים
salir|לצאת|פעלים
llegar|להגיע|פעלים
volver|לחזור|פעלים
esperar|לחכות / לקוות|פעלים
cocinar|לבשל|פעלים
limpiar|לנקות|פעלים
bañarse|להתרחץ|פעלים
despertarse|להתעורר|פעלים
acostarse|ללכת לישון, לשכב|פעלים
ayudar|לעזור|פעלים
entender|להבין|פעלים
la tele|הטלוויזיה|בית
la cortina|הווילון|בית
la alfombra|השטיח|בית
el cuadro|התמונה (ממוסגרת)|בית
el almohadón|הכרית (נוי)|בית
la pileta|הבריכה / הכיור|בית
la cocina|המטבח|בית
el baño|השירותים / חדר האמבטיה|בית
arriba|למעלה|מקום
abajo|למטה|מקום
adentro|בפנים|מקום
afuera|בחוץ|מקום
al lado de|ליד|מקום
enfrente de|מול|מקום
cerca|קרוב|מקום
lejos|רחוק|מקום
a la derecha|ימינה|מקום
a la izquierda|שמאלה|מקום
derecho|ישר|מקום
la esquina|הפינה|עיר
la calle|הרחוב|עיר
la plaza|הכיכר, הגן הציבורי|עיר
el colectivo|האוטובוס|עיר
el subte|הרכבת התחתית|עיר
el kiosco|הקיוסק|עיר
la verdulería|חנות הירקות|עיר
la panadería|המאפייה|עיר
el lunes|יום שני|זמן
el martes|יום שלישי|זמן
el miércoles|יום רביעי|זמן
el jueves|יום חמישי|זמן
el viernes|יום שישי|זמן
el sábado|שבת|זמן
el domingo|יום ראשון|זמן
temprano|מוקדם|זמן
tarde|מאוחר / אחר הצהריים|זמן
siempre|תמיד|זמן
nunca|אף פעם|זמן
a veces|לפעמים|זמן
todavía|עדיין|זמן
ya|כבר|זמן
después|אחר כך|זמן
antes|לפני|זמן
el sol|השמש|מזג אוויר
la lluvia|הגשם|מזג אוויר
llueve|יורד גשם|מזג אוויר
hace frío|קר (בחוץ)|מזג אוויר
hace calor|חם (בחוץ)|מזג אוויר
el viento|הרוח|מזג אוויר
nublado|מעונן|מזג אוויר`,
3:`la sobremesa|השיחה אחרי הארוחה|תרבות
el asado|האסאדו|תרבות
el asador|מי שצולה|תרבות
la parrilla|הגריל|תרבות
el mate|המאטה|תרבות
la yerba|עלי המאטה|תרבות
la bombilla|הקש של המאטה|תרבות
el termo|התרמוס|תרבות
cebar|למזוג מאטה|תרבות
el chori|הכריך נקניק (צ'וריפאן)|תרבות
las medialunas|הקרואסונים|תרבות
las facturas|המאפים המתוקים|תרבות
el barrio|השכונה|עיר
el laburo|העבודה|סלנג
laburar|לעבוד|סלנג
el bondi|האוטובוס (סלנג)|סלנג
la guita|הכסף (סלנג)|סלנג
el mango|פסו (סלנג)|סלנג
el pibe|הבחור, הילד|סלנג
la piba|הבחורה, הילדה|סלנג
el chabón|הבחור, הטיפוס|סלנג
la mina|הבחורה (סלנג)|סלנג
copado|מגניב|סלנג
bárbaro|מעולה|סלנג
re|ממש, מאוד|סלנג
posta|באמת|סלנג
la onda|הוייב|סלנג
el quilombo|הבלגן|סלנג
la fiaca|העצלות|סלנג
morfar|לאכול (סלנג)|סלנג
la birra|הבירה|סלנג
al toque|מיד|סלנג
un toque|קצת, רגע|סלנג
el garrón|הבאסה|סלנג
el bajón|הדכדוך, הבאסה|סלנג
mandar fruta|לדבר שטויות, לקשקש|סלנג
hacerse el boludo|לעשות את עצמו לא מבין|סלנג
estar al horno|להיות בצרה|סלנג
ni a palos|בשום אופן|סלנג
la previa|הפרה־פארטי|סלנג
el finde|סוף השבוע|סלנג
el cumple|יום ההולדת|סלנג
la compu|המחשב|סלנג
el celu|הנייד|סלנג
la facu|האוניברסיטה|סלנג
el depto|הדירה|סלנג
extrañar|להתגעגע|רגשות
enamorado|מאוהב|רגשות
orgulloso|גאה|רגשות
preocupado|מודאג|רגשות
celoso|מקנא|רגשות
avergonzado|נבוך|רגשות
la suegra|החמות|משפחה
el suegro|החם|משפחה
el cuñado|הגיס|משפחה
la cuñada|הגיסה|משפחה
el sobrino|האחיין|משפחה
la sobrina|האחיינית|משפחה
el primo|בן הדוד|משפחה
la prima|בת הדודה|משפחה
el tío|הדוד|משפחה
la tía|הדודה|משפחה
el nieto|הנכד|משפחה
los parientes|הקרובים|משפחה
casarse|להתחתן|משפחה
el casamiento|החתונה|משפחה
festejar|לחגוג|משפחה
el brindis|ההרמה כוסית|משפחה
contar|לספר / לספור|פעלים
pensar|לחשוב|פעלים
creer|להאמין, לחשוב ש|פעלים
parecer|להיראות, נראה ש|פעלים
gustar|למצוא חן (me gusta)|פעלים
encantar|לאהוב מאוד (me encanta)|פעלים
doler|לכאוב (me duele)|פעלים
quedar|להישאר / לקבוע|פעלים
quedarse|להישאר|פעלים
acordarse|לזכור|פעלים
olvidarse|לשכוח|פעלים
darse cuenta|לשים לב, להבין פתאום|פעלים
ponerse|ללבוש / להיעשות|פעלים
probar|לטעום / לנסות|פעלים
elegir|לבחור|פעלים
pedir|לבקש / להזמין|פעלים
preguntar|לשאול|פעלים
responder|לענות|פעלים
viajar|לטייל, לנסוע|טיולים
el pasaje|כרטיס הטיסה|טיולים
el avión|המטוס|טיולים
el aeropuerto|שדה התעופה|טיולים
la valija|המזוודה|טיולים
el pasaporte|הדרכון|טיולים
el hotel|המלון|טיולים
la playa|החוף|טיולים
la montaña|ההר|טיולים
el río|הנהר|טיולים
porque|כי|מילות קישור
pero|אבל|מילות קישור
entonces|אז|מילות קישור
también|גם|מילות קישור
tampoco|גם לא|מילות קישור
aunque|למרות ש|מילות קישור
igual|בכל זאת / אותו דבר|מילות קישור
capaz|אולי (ארגנטינה)|מילות קישור
o sea|כלומר|מילות קישור
bueno|טוב, אז ככה|מילות קישור
che|היי, תגיד|מילות קישור
viste|נכון? אתה יודע|מילות קישור
dale|סבבה, יאללה|מילות קישור`
};
const VOCAB_MORE = {
1:`
buenos días|בוקר טוב|ברכות
buenas tardes|צהריים טובים|ברכות
buenas noches|לילה טוב / ערב טוב|ברכות
¿cómo andás?|מה נשמע?|ברכות
todo bien|הכול טוב|ברכות
nos vemos|נתראה|ברכות
hasta mañana|להתראות מחר|ברכות
bienvenido|ברוך הבא|ברכות
de nada|אין בעד מה|ברכות
disculpá|סליחה (כדי לפנות)|ברכות
el hombre|הגבר|אנשים
la mujer|האישה|אנשים
el chico|הילד / הבחור|אנשים
la chica|הילדה / הבחורה|אנשים
el bebé|התינוק|אנשים
la gente|האנשים|אנשים
el amigo|החבר|אנשים
la amiga|החברה|אנשים
el vecino|השכן|אנשים
el nene|הילד הקטן|אנשים
la nena|הילדה הקטנה|אנשים
el papá|אבא|משפחה
la mamá|אמא|משפחה
el abuelo|סבא|משפחה
la abuela|סבתא|משפחה
el tío|הדוד|משפחה
la tía|הדודה|משפחה
el primo|בן הדוד|משפחה
la prima|בת הדודה|משפחה
el hijo|הבן|משפחה
la hija|הבת|משפחה
el novio|החבר (בן הזוג)|משפחה
la novia|החברה (בת הזוג)|משפחה
el marido|הבעל|משפחה
la esposa|האישה (רעיה)|משפחה
uno|אחד|מספרים
dos|שתיים|מספרים
tres|שלוש|מספרים
cuatro|ארבע|מספרים
cinco|חמש|מספרים
seis|שש|מספרים
siete|שבע|מספרים
ocho|שמונה|מספרים
nueve|תשע|מספרים
diez|עשר|מספרים
cien|מאה|מספרים
mil|אלף|מספרים
el lunes|יום שני|זמן
el martes|יום שלישי|זמן
el miércoles|יום רביעי|זמן
el jueves|יום חמישי|זמן
el viernes|יום שישי|זמן
el sábado|שבת|זמן
el domingo|יום ראשון|זמן
hoy|היום|זמן
mañana|מחר|זמן
ayer|אתמול|זמן
ahora|עכשיו|זמן
después|אחר כך|זמן
antes|לפני|זמן
siempre|תמיד|זמן
nunca|אף פעם|זמן
la mañana|הבוקר|זמן
la tarde|אחר הצהריים|זמן
la noche|הלילה|זמן
la hora|השעה|זמן
el día|היום (יממה)|זמן
la semana|השבוע|זמן
el mes|החודש|זמן
el año|השנה|זמן
la casa|הבית|בית
la puerta|הדלת|בית
la ventana|החלון|בית
la cocina|המטבח|בית
el baño|השירותים / חדר האמבטיה|בית
la pieza|החדר (ארגנטינה)|בית
la llave|המפתח|בית
el piso|הרצפה / הקומה|בית
la pared|הקיר|בית
el techo|התקרה / הגג|בית
el agua|המים|אוכל
el café|הקפה|אוכל
el queso|הגבינה|אוכל
el pollo|העוף|אוכל
la carne|הבשר|אוכל
la papa|תפוח האדמה|אוכל
el tomate|העגבנייה|אוכל
la cebolla|הבצל|אוכל
la sal|המלח|אוכל
el azúcar|הסוכר|אוכל
la fruta|הפרי|אוכל
la verdura|הירק|אוכל
el desayuno|ארוחת הבוקר|אוכל
el almuerzo|ארוחת הצהריים|אוכל
la cena|ארוחת הערב|אוכל
la merienda|ארוחת ארבע (מנחה)|אוכל
el perro|הכלב|חיות
el gato|החתול|חיות
el pájaro|הציפור|חיות
el pez|הדג|חיות
grande|גדול|תארים
chico|קטן (ארגנטינה)|תארים
lindo|יפה, חמוד|תארים
feo|מכוער|תארים
nuevo|חדש|תארים
viejo|ישן / זקן|תארים
caliente|חם (טמפרטורה)|תארים
frío|קר|תארים
rico|טעים / עשיר|תארים
fácil|קל|תארים
difícil|קשה|תארים
contento|שמח|רגשות
triste|עצוב|רגשות
cansado|עייף|רגשות`,
2:`
el cumpleaños|יום ההולדת|חגים
la fiesta|המסיבה|חגים
el regalo|המתנה|חגים
la sorpresa|ההפתעה|חגים
la Navidad|חג המולד|חגים
el Año Nuevo|השנה החדשה|חגים
las vacaciones|החופשה|זמן
el fin de semana|סוף השבוע|זמן
el mediodía|הצהריים|זמן
la medianoche|חצות|זמן
temprano|מוקדם|זמן
tarde|מאוחר|זמן
todavía|עדיין|זמן
ya|כבר|זמן
enseguida|מיד|זמן
a veces|לפעמים|זמן
de repente|פתאום|זמן
el reloj|השעון|זמן
el minuto|הדקה|זמן
el segundo|השנייה|זמן
once|אחת עשרה|מספרים
doce|שתים עשרה|מספרים
quince|חמש עשרה|מספרים
veinte|עשרים|מספרים
treinta|שלושים|מספרים
cuarenta|ארבעים|מספרים
cincuenta|חמישים|מספרים
la mitad|החצי|מספרים
el primero|הראשון|מספרים
el último|האחרון|מספרים
el suegro|החם (אבא של בן הזוג)|משפחה
la suegra|החמות|משפחה
el cuñado|הגיס|משפחה
la cuñada|הגיסה|משפחה
el sobrino|האחיין|משפחה
la sobrina|האחיינית|משפחה
el nieto|הנכד|משפחה
la nieta|הנכדה|משפחה
los padres|ההורים|משפחה
los parientes|הקרובים (משפחה)|משפחה
el padrino|הסנדק|משפחה
la madrina|הסנדקית|משפחה
el living|הסלון|בית
el comedor|פינת האוכל|בית
el dormitorio|חדר השינה|בית
el patio|החצר|בית
el balcón|המרפסת|בית
la escalera|המדרגות|בית
el ascensor|המעלית|בית
la heladera|המקרר|בית
el horno|התנור|בית
la pileta|הכיור / הבריכה (ארגנטינה)|בית
la canilla|הברז|בית
la ducha|המקלחת|בית
el inodoro|האסלה|בית
la almohada|הכרית|בית
la sábana|הסדין|בית
la frazada|השמיכה|בית
el cajón|המגירה|בית
el placard|ארון הקיר|בית
la luz|האור|בית
el enchufe|השקע (חשמל)|בית
la basura|הזבל|בית
el plato|הצלחת|מטבח
el vaso|הכוס|מטבח
la taza|הספל|מטבח
el tenedor|המזלג|מטבח
el cuchillo|הסכין|מטבח
la cuchara|הכף|מטבח
la cucharita|הכפית|מטבח
la olla|הסיר|מטבח
la sartén|המחבת|מטבח
la servilleta|המפית|מטבח
la botella|הבקבוק|מטבח
el aceite|השמן|אוכל
la manteca|החמאה (ארגנטינה)|אוכל
el huevo|הביצה|אוכל
el jamón|הנקניק / החזיר המעושן|אוכל
la pizza|הפיצה|אוכל
las facturas|המאפים המתוקים|אוכל
la medialuna|הקרואסון|אוכל
la torta|העוגה|אוכל
el helado|הגלידה|אוכל
la ensalada|הסלט|אוכל
la sopa|המרק|אוכל
el arroz|האורז|אוכל
los fideos|הפסטה|אוכל
la milanesa|המילאנסה (שניצל)|אוכל
el asado|האסאדו (מנגל)|אוכל
el choripán|כריך נקניק|אוכל
la empanada|האמפנדה|אוכל
la yerba|יֶרבָּה (למאטה)|אוכל
la cerveza|הבירה|אוכל
el vino|היין|אוכל
el jugo|המיץ|אוכל
la gaseosa|המשקה המוגז|אוכל
la remera|החולצה (טי שירט)|בגדים
el pantalón|המכנסיים|בגדים
la pollera|החצאית (ארגנטינה)|בגדים
el vestido|השמלה|בגדים
la campera|המעיל (ז'קט)|בגדים
el buzo|הסווטשירט|בגדים
las zapatillas|נעלי הספורט|בגדים
los zapatos|הנעליים|בגדים
las medias|הגרביים|בגדים
la bombacha|תחתונים (נשים)|בגדים
el calzoncillo|תחתונים (גברים)|בגדים
el gorro|הכובע|בגדים
la cartera|התיק (נשים)|בגדים
la mochila|התרמיל|בגדים
el paraguas|המטרייה|בגדים
la cabeza|הראש|גוף
el pelo|השיער|גוף
la cara|הפנים|גוף
el ojo|העין|גוף
la nariz|האף|גוף
la boca|הפה|גוף
el diente|השן|גוף
la oreja|האוזן|גוף
el cuello|הצוואר|גוף
el brazo|הזרוע|גוף
la mano|היד (כף יד)|גוף
el dedo|האצבע|גוף
la pierna|הרגל|גוף
el pie|כף הרגל|גוף
la panza|הבטן|גוף
la espalda|הגב|גוף
el corazón|הלב|גוף
la calle|הרחוב|עיר
la esquina|הפינה|עיר
la plaza|הכיכר / הגן הציבורי|עיר
el barrio|השכונה|עיר
el centro|מרכז העיר|עיר
el colectivo|האוטובוס (ארגנטינה)|עיר
el subte|הרכבת התחתית (בואנוס איירס)|עיר
el tren|הרכבת|עיר
el auto|המכונית|עיר
la bici|האופניים|עיר
el taxi|המונית|עיר
el kiosco|הקיוסק|עיר
el supermercado|הסופרמרקט|עיר
la farmacia|בית המרקחת|עיר
el banco|הבנק|עיר
el hospital|בית החולים|עיר
la escuela|בית הספר|עיר
la iglesia|הכנסייה|עיר
el parque|הפארק|עיר
la playa|החוף|טבע
el mar|הים|טבע
el río|הנהר|טבע
la montaña|ההר|טבע
el árbol|העץ|טבע
la flor|הפרח|טבע
el sol|השמש|מזג אוויר
la lluvia|הגשם|מזג אוויר
el viento|הרוח|מזג אוויר
la nube|הענן|מזג אוויר
hace calor|חם (מזג אוויר)|מזג אוויר
hace frío|קר (מזג אוויר)|מזג אוויר
está nublado|מעונן|מזג אוויר
llueve|יורד גשם|מזג אוויר`,
3:`
abrir|לפתוח|פעלים
cerrar|לסגור|פעלים
prender|להדליק|פעלים
apagar|לכבות|פעלים
empezar|להתחיל|פעלים
terminar|לסיים|פעלים
llegar|להגיע|פעלים
salir|לצאת|פעלים
entrar|להיכנס|פעלים
volver|לחזור|פעלים
quedarse|להישאר|פעלים
esperar|לחכות / לקוות|פעלים
buscar|לחפש|פעלים
encontrar|למצוא|פעלים
perder|לאבד / להפסיד|פעלים
ganar|לנצח / להרוויח|פעלים
pagar|לשלם|פעלים
comprar|לקנות|פעלים
vender|למכור|פעלים
llevar|לקחת / להביא (למקום אחר)|פעלים
traer|להביא (לכאן)|פעלים
mandar|לשלוח|פעלים
recibir|לקבל|פעלים
contestar|לענות|פעלים
preguntar|לשאול|פעלים
contar|לספר / לספור|פעלים
explicar|להסביר|פעלים
entender|להבין|פעלים
aprender|ללמוד (משהו)|פעלים
estudiar|ללמוד (בלימודים)|פעלים
enseñar|ללמד|פעלים
olvidar|לשכוח|פעלים
acordarse|לזכור|פעלים
pensar|לחשוב|פעלים
creer|להאמין / לחשוב ש...|פעלים
saber|לדעת|פעלים
conocer|להכיר|פעלים
sentir|להרגיש|פעלים
extrañar|להתגעגע|פעלים
querer|לרצות / לאהוב|פעלים
necesitar|להצטרך|פעלים
poder|להיות מסוגל (יכול)|פעלים
deber|להיות חייב|פעלים
tratar de|לנסות|פעלים
ayudar|לעזור|פעלים
cuidar|לשמור / לטפל|פעלים
cocinar|לבשל|פעלים
lavar|לשטוף|פעלים
limpiar|לנקות|פעלים
ordenar|לסדר|פעלים
cambiar|לשנות / להחליף|פעלים
usar|להשתמש|פעלים
probar|לטעום / לנסות|פעלים
elegir|לבחור|פעלים
decidir|להחליט|פעלים
viajar|לטייל / לנסוע|פעלים
manejar|לנהוג (ארגנטינה)|פעלים
caminar|ללכת ברגל|פעלים
correr|לרוץ|פעלים
nadar|לשחות|פעלים
bailar|לרקוד|פעלים
cantar|לשיר|פעלים
jugar|לשחק|פעלים
mirar|להסתכל / לצפות|פעלים
escuchar|להקשיב|פעלים
leer|לקרוא|פעלים
escribir|לכתוב|פעלים
llamar|להתקשר / לקרוא|פעלים
dormir|לישון|פעלים
despertarse|להתעורר|פעלים
levantarse|לקום|פעלים
acostarse|ללכת לישון|פעלים
ducharse|להתקלח|פעלים
vestirse|להתלבש|פעלים
sentarse|לשבת|פעלים
reírse|לצחוק|פעלים
llorar|לבכות|פעלים
enojarse|לכעוס|פעלים
preocuparse|לדאוג|פעלים
casarse|להתחתן|פעלים
mudarse|לעבור דירה|פעלים
alquilar|לשכור|פעלים
festejar|לחגוג|פעלים
invitar|להזמין|פעלים
compartir|לחלוק / לשתף|פעלים
prestar|להשאיל|פעלים
devolver|להחזיר|פעלים
romper|לשבור|פעלים
arreglar|לתקן|פעלים
caer|ליפול|פעלים
tirar|לזרוק / למשוך|פעלים
agarrar|לתפוס / לקחת (ארגנטינה)|פעלים
poner|לשים|פעלים
sacar|להוציא|פעלים
subir|לעלות|פעלים
bajar|לרדת|פעלים
alegre|עליז|רגשות
nervioso|לחוץ, עצבני|רגשות
enojado|כועס|רגשות
preocupado|מודאג|רגשות
aburrido|משועמם|רגשות
emocionado|נרגש|רגשות
tranquilo|רגוע|רגשות
orgulloso|גאה|רגשות
celoso|קנאי|רגשות
avergonzado|נבוך|רגשות
asustado|מפוחד|רגשות
sorprendido|מופתע|רגשות
enamorado|מאוהב|רגשות
harto|נמאס לו|רגשות
el miedo|הפחד|רגשות
la alegría|השמחה|רגשות
el amor|האהבה|רגשות
la vergüenza|הבושה|רגשות
largo|ארוך|תארים
corto|קצר|תארים
alto|גבוה|תארים
bajo|נמוך|תארים
gordo|שמן|תארים
flaco|רזה|תארים
lleno|מלא|תארים
vacío|ריק|תארים
limpio|נקי|תארים
sucio|מלוכלך|תארים
caro|יקר|תארים
barato|זול|תארים
rápido|מהיר|תארים
lento|איטי|תארים
fuerte|חזק|תארים
débil|חלש|תארים
joven|צעיר|תארים
lejos|רחוק|מקום
cerca|קרוב|מקום
acá|כאן|מקום
allá|שם|מקום
adentro|בפנים|מקום
afuera|בחוץ|מקום
arriba|למעלה|מקום
abajo|למטה|מקום
a la derecha|ימינה|מקום
a la izquierda|שמאלה|מקום
derecho|ישר|מקום
enfrente|ממול|מקום
al lado|ליד|מקום
pero|אבל|מילות קישור
porque|כי|מילות קישור
entonces|אז|מילות קישור
también|גם|מילות קישור
tampoco|גם לא|מילות קישור
si|אם|מילות קישור
cuando|כאשר|מילות קישור
mientras|בזמן ש|מילות קישור
aunque|למרות ש|מילות קישור
o sea|כלומר|מילות קישור
por eso|בגלל זה|מילות קישור`,
4:`
el trabajo|העבודה|עבודה
el laburo|העבודה (סלנג)|עבודה
laburar|לעבוד (סלנג)|עבודה
el jefe|הבוס|עבודה
el compañero de trabajo|עמית לעבודה|עבודה
la oficina|המשרד|עבודה
la reunión|הפגישה|עבודה
el sueldo|המשכורת|עבודה
el horario|שעות העבודה / לוח זמנים|עבודה
la entrevista|הראיון|עבודה
renunciar|להתפטר|עבודה
contratar|להעסיק|עבודה
el cliente|הלקוח|עבודה
la empresa|החברה (עסק)|עבודה
el médico|הרופא|מקצועות
la enfermera|האחות|מקצועות
el maestro|המורה|מקצועות
el abogado|עורך הדין|מקצועות
el ingeniero|המהנדס|מקצועות
el cocinero|הטבח|מקצועות
el mozo|המלצר (ארגנטינה)|מקצועות
el policía|השוטר|מקצועות
el vendedor|המוכר|מקצועות
el peluquero|הספר|מקצועות
el plomero|השרברב|מקצועות
el estudiante|הסטודנט|מקצועות
la facultad|האוניברסיטה (פקולטה)|לימודים
el examen|המבחן|לימודים
la tarea|שיעורי הבית / המשימה|לימודים
la clase|השיעור / הכיתה|לימודים
el cuaderno|המחברת|לימודים
la lapicera|העט (ארגנטינה)|לימודים
el lápiz|העיפרון|לימודים
el libro|הספר|לימודים
aprobar|לעבור (מבחן)|לימודים
desaprobar|להיכשל (במבחן)|לימודים
el dolor|הכאב|בריאות
me duele la cabeza|כואב לי הראש|בריאות
la fiebre|החום (מחלה)|בריאות
el resfrío|ההצטננות|בריאות
la tos|השיעול|בריאות
el remedio|התרופה|בריאות
el turno|התור (לרופא)|בריאות
la guardia|חדר המיון|בריאות
estar enfermo|להיות חולה|בריאות
sentirse mal|להרגיש לא טוב|בריאות
mejorarse|להחלים|בריאות
¡que te mejores!|החלמה מהירה!|בריאות
la alergia|האלרגיה|בריאות
lastimarse|להיפצע|בריאות
el estómago|הקיבה|בריאות
la garganta|הגרון|בריאות
descansar|לנוח|בריאות
el dentista|רופא השיניים|בריאות
la plata|הכסף (ארגנטינה)|קניות
el precio|המחיר|קניות
el vuelto|העודף|קניות
la tarjeta|הכרטיס (אשראי)|קניות
en efectivo|במזומן|קניות
la cuota|התשלום (בפריסה)|קניות
la oferta|המבצע|קניות
el descuento|ההנחה|קניות
la bolsa|השקית|קניות
el talle|המידה (בגדים)|קניות
¿cuánto sale?|כמה זה עולה?|קניות
probarse|למדוד (בגד)|קניות
la caja|הקופה|קניות
la cola|התור (בקופה)|קניות
el aeropuerto|שדה התעופה|טיולים
el pasaje|הכרטיס (טיסה/נסיעה)|טיולים
la valija|המזוודה|טיולים
el pasaporte|הדרכון|טיולים
el hotel|המלון|טיולים
la reserva|ההזמנה (מקום)|טיולים
el vuelo|הטיסה|טיולים
la estación|התחנה|טיולים
la parada|התחנה (אוטובוס)|טיולים
el mapa|המפה|טיולים
perderse|ללכת לאיבוד|טיולים
la ruta|הכביש המהיר|טיולים
el puerto|הנמל|טיולים
el celular|הטלפון הנייד|טכנולוגיה
el mensaje|ההודעה|טכנולוגיה
el audio|הודעה קולית|טכנולוגיה
mandar un audio|לשלוח הודעה קולית|טכנולוגיה
la compu|המחשב (סלנג)|טכנולוגיה
la contraseña|הסיסמה|טכנולוגיה
la batería|הסוללה|טכנולוגיה
el cargador|המטען|טכנולוגיה
la foto|התמונה|טכנולוגיה
el video|הסרטון|טכנולוגיה
la señal|הקליטה|טכנולוגיה
el wifi|הוויי-פיי|טכנולוגיה
la película|הסרט|פנאי
la serie|הסדרה|פנאי
el partido|המשחק (ספורט)|פנאי
el equipo|הקבוצה|פנאי
el gol|הגול|פנאי
la cancha|המגרש|פנאי
el hincha|האוהד|פנאי
la música|המוזיקה|פנאי
el tema|השיר / הנושא|פנאי
el recital|ההופעה|פנאי
el boliche|המועדון (לריקודים)|פנאי
la salida|היציאה (בילוי)|פנאי
el paseo|הטיול (קצר)|פנאי
el gimnasio|חדר הכושר|פנאי
el cine|הקולנוע|פנאי
el teatro|התיאטרון|פנאי
el juego|המשחק|פנאי
el chiste|הבדיחה|פנאי`,
5:`
che|היי / אחי (פנייה)|סלנג
boludo|טמבל / אחי (בין חברים)|סלנג
posta|באמת, ברצינות|סלנג
re|ממש, מאוד|סלנג
copado|מגניב, נחמד|סלנג
genial|מעולה|סלנג
bárbaro|מצוין|סלנג
mortal|מטורף (במובן טוב)|סלנג
un toque|קצת, רגע|סלנג
al toque|מייד|סלנג
de una|ברור, בטח|סלנג
ni idea|אין לי מושג|סלנג
qué sé yo|מה אני יודעת|סלנג
mal ahí|באסה|סלנג
qué garrón|איזו באסה|סלנג
qué bajón|איזה דיכאון|סלנג
estar al pedo|לא לעשות כלום, להשתעמם|סלנג
mina|בחורה (סלנג)|סלנג
pibe|בחור, נער|סלנג
piba|בחורה, נערה|סלנג
chabón|בחור (סלנג)|סלנג
guita|כסף (סלנג)|סלנג
mango|פסו, כסף (סלנג)|סלנג
quilombo|בלגן|סלנג
bondi|אוטובוס (סלנג)|סלנג
birra|בירה (סלנג)|סלנג
morfar|לאכול (סלנג)|סלנג
el morfi|האוכל (סלנג)|סלנג
chamuyar|לפלרטט, לדבר שטויות|סלנג
el chamuyo|דיבורים, פלירטוט|סלנג
bancar|לסבול / לתמוך|סלנג
te banco|אני איתך, תומכת בך|סלנג
no me la banco|אני לא סובלת את זה|סלנג
flashear|לדמיין, להזות|סלנג
cualquiera|שטויות, לא קשור|סלנג
fiaca|עצלנות|סלנג
tener fiaca|לא להתחשק לזוז|סלנג
la previa|הפרה-מסיבה|סלנג
el finde|סוף השבוע (סלנג)|סלנג
el depto|הדירה (קיצור)|סלנג
la facu|האוניברסיטה (סלנג)|סלנג
el súper|הסופר (קיצור)|סלנג
el cole|בית הספר (קיצור)|סלנג
tranqui|רגוע, בסדר|סלנג
dale|יאללה, בסדר|סלנג
obvio|ברור|סלנג
igual|בכל מקרה|סלנג
o sea|כלומר|סלנג
viste|נו, את יודעת (מילת מילוי)|סלנג
bueno|טוב (מילת מילוי)|סלנג
nada|כלום / אז ככה (מילת מילוי)|סלנג
es un embole|זה משעמם נורא|סלנג
estar en pedo|להיות שיכור|סלנג
hacer fiaca|להתבטל|סלנג
estar podrido|נמאס לו לגמרי|סלנג
ser un plomo|להיות חופר, משעמם|סלנג
me cae bien|הוא מוצא חן בעיניי|ביטויים
me cae mal|הוא לא מוצא חן בעיניי|ביטויים
me da igual|לא אכפת לי|ביטויים
me da vergüenza|אני מתביישת|ביטויים
tengo ganas de…|בא לי ל...|ביטויים
no tengo ganas|אין לי חשק|ביטויים
¿qué onda?|מה קורה?|ביטויים
¿todo bien?|הכול טוב?|ביטויים
¿en serio?|באמת?|ביטויים
¡qué bueno!|איזה יופי!|ביטויים
¡qué lástima!|חבל!|ביטויים
¡qué macana!|איזה באסה!|ביטויים
¡ni loca!|בחיים לא!|ביטויים
¡ojo!|זהירות!|ביטויים
¡aguante!|יחי! / תחזיק מעמד|ביטויים
¡mirá vos!|תראה תראה!|ביטויים
¿viste?|ראית? / נכון?|ביטויים
dar una mano|לתת יד, לעזור|ביטויים
estar en las nubes|לרחף בעננים|ביטויים
hacer la vista gorda|לעצום עין|ביטויים
tomar mate|לשתות מאטה|ביטויים
ponerse las pilas|להתעורר, להתחיל לעבוד ברצינות|ביטויים
tirar la toalla|להרים ידיים|ביטויים
costar un ojo de la cara|לעלות הון|ביטויים
no pasa nada|אין בעיה|ביטויים
vale la pena|שווה את זה|ביטויים
me encanta|אני מתה על זה|ביטויים
me parece que…|נראה לי ש...|ביטויים
tener razón|לצדוק|ביטויים
tener suerte|שיש מזל|ביטויים
tener sueño|להיות עייף|ביטויים
tener hambre|להיות רעב|ביטויים
tener sed|להיות צמא|ביטויים
tener prisa|למהר|ביטויים
tener miedo|לפחד|ביטויים
hacer falta|להיות נחוץ|ביטויים
darse cuenta|לשים לב, להבין|ביטויים
pasarla bien|לבלות טוב|ביטויים
la pasamos bárbaro|בילינו מעולה|ביטויים
estar de acuerdo|להסכים|ביטויים
ponerse contento|לשמוח|ביטויים
echar de menos|להתגעגע|ביטויים
a lo mejor|אולי|ביטויים
capaz que…|יכול להיות ש...|ביטויים
por las dudas|ליתר ביטחון|ביטויים
de vez en cuando|מדי פעם|ביטויים
al final|בסוף|ביטויים
sin embargo|עם זאת|מילות קישור
además|חוץ מזה|מילות קישור
en cambio|לעומת זאת|מילות קישור
por suerte|למזלי|מילות קישור
de hecho|למעשה|מילות קישור
por ejemplo|לדוגמה|מילות קישור
o sea que|כלומר ש|מילות קישור
así que|אז, לכן|מילות קישור
el mate|המאטה|תרבות
el termo|התרמוס|תרבות
la bombilla|הקש של המאטה|תרבות
el cebador|מי שמכין ומגיש את המאטה|תרבות
la ronda de mate|סבב המאטה|תרבות
el dulce de leche|דולסה דה לצ'ה|תרבות
el alfajor|האלפחור|תרבות
la parrilla|הגריל|תרבות
el asador|מי שצולה באסאדו|תרבות
el tango|הטנגו|תרבות
el fútbol|הכדורגל|תרבות
el truco|טרוקו (משחק קלפים)|תרבות
el porteño|תושב בואנוס איירס|תרבות
la cancha de Boca|המגרש של בוקה|תרבות
la humita|הומיטה (תבשיל תירס)|תרבות
el locro|לוקרו (תבשיל)|תרבות
la chocotorta|שוקוטורטה|תרבות
el fernet|פרנט (משקה)|תרבות
el colectivero|נהג האוטובוס|תרבות
la sobremesa|השיחה אחרי הארוחה|תרבות
el feriado|יום החג (חופש)|תרבות
el aguinaldo|משכורת י"ג|תרבות`,
6:`
la relación|מערכת היחסים|רגשות ויחסים
la pareja|בן/בת הזוג|רגשות ויחסים
salir con alguien|לצאת עם מישהו|רגשות ויחסים
el casamiento|החתונה|רגשות ויחסים
el compromiso|האירוסין / המחויבות|רגשות ויחסים
pelearse|לריב|רגשות ויחסים
amigarse|להשלים (אחרי ריב)|רגשות ויחסים
pedir perdón|לבקש סליחה|רגשות ויחסים
confiar|לסמוך|רגשות ויחסים
la confianza|האמון|רגשות ויחסים
el cariño|החיבה|רגשות ויחסים
abrazar|לחבק|רגשות ויחסים
el abrazo|החיבוק|רגשות ויחסים
el beso|הנשיקה|רגשות ויחסים
cariñoso|חם, מלא חיבה|רגשות ויחסים
mimar|לפנק|רגשות ויחסים
apoyar|לתמוך|רגשות ויחסים
la paciencia|הסבלנות|רגשות ויחסים
la culpa|האשמה|רגשות ויחסים
el consejo|העצה|רגשות ויחסים
la costumbre|המנהג|רגשות ויחסים
la opinión|הדעה|דעות
opinar|לחוות דעה|דעות
estar a favor|להיות בעד|דעות
estar en contra|להיות נגד|דעות
convencer|לשכנע|דעות
discutir|להתווכח / לדון|דעות
la discusión|הוויכוח|דעות
quejarse|להתלונן|דעות
la queja|התלונה|דעות
proponer|להציע|דעות
la propuesta|ההצעה|דעות
aceptar|לקבל, להסכים|דעות
rechazar|לדחות|דעות
suponer|להניח|דעות
dudar|לפקפק|דעות
la duda|הספק|דעות
seguro|בטוח|דעות
claramente|בבירור|דעות
sinceramente|בכנות|דעות
la verdad que…|האמת ש...|דעות
el gobierno|הממשלה|חברה
las elecciones|הבחירות|חברה
la inflación|האינפלציה|חברה
el dólar|הדולר|חברה
el impuesto|המס|חברה
la crisis|המשבר|חברה
el paro|השביתה|חברה
la marcha|ההפגנה, הצעדה|חברה
el barrio cerrado|שכונה סגורה|חברה
la noticia|הידיעה (חדשות)|חברה
el diario|העיתון|חברה
la radio|הרדיו|חברה
el medio ambiente|הסביבה|חברה
reciclar|למחזר|חברה
la naturaleza|הטבע|טבע
el bosque|היער|טבע
el campo|השדה / הכפר|טבע
el lago|האגם|טבע
la isla|האי|טבע
la arena|החול|טבע
la ola|הגל|טבע
la estrella|הכוכב|טבע
la luna|הירח|טבע
el cielo|השמיים|טבע
la tormenta|הסערה|מזג אוויר
el granizo|הברד|מזג אוויר
la niebla|הערפל|מזג אוויר
la humedad|הלחות|מזג אוויר
el pronóstico|התחזית|מזג אוויר
la ola de calor|גל החום|מזג אוויר
refrescar|להתקרר (מזג אוויר)|מזג אוויר
el invierno|החורף|מזג אוויר
el verano|הקיץ|מזג אוויר
la primavera|האביב|מזג אוויר
el otoño|הסתיו|מזג אוויר
lograr|להצליח, להשיג|פעלים מתקדמים
intentar|לנסות|פעלים מתקדמים
evitar|להימנע|פעלים מתקדמים
mejorar|לשפר|פעלים מתקדמים
empeorar|להחמיר|פעלים מתקדמים
crecer|לגדול|פעלים מתקדמים
cumplir|לקיים / למלא (גיל)|פעלים מתקדמים
cumplir años|לחגוג יום הולדת|פעלים מתקדמים
averiguar|לברר|פעלים מתקדמים
aprovechar|לנצל (הזדמנות)|פעלים מתקדמים
animarse|להעז|פעלים מתקדמים
atreverse|להעז|פעלים מתקדמים
acostumbrarse|להתרגל|פעלים מתקדמים
darse por vencido|להתייאש|פעלים מתקדמים
equivocarse|לטעות|פעלים מתקדמים
fijarse|לבדוק, לשים לב|פעלים מתקדמים
hacerse cargo|לקחת אחריות|פעלים מתקדמים
mantener|לשמור, לתחזק|פעלים מתקדמים
merecer|להיות ראוי|פעלים מתקדמים
ocurrir|לקרות|פעלים מתקדמים
parecerse|להיות דומה|פעלים מתקדמים
pedir|לבקש / להזמין (אוכל)|פעלים מתקדמים
quedar|להיפגש (לקבוע) / להישאר|פעלים מתקדמים
quedar en|לקבוע ש...|פעלים מתקדמים
resolver|לפתור|פעלים מתקדמים
sugerir|להציע|פעלים מתקדמים
superar|להתגבר|פעלים מתקדמים
tardar|להתעכב, לקחת זמן|פעלים מתקדמים
valer|להיות שווה|פעלים מתקדמים
la herencia|הירושה|משפחה
el antepasado|האב הקדמון|משפחה
el inmigrante|המהגר|משפחה
la raíz|השורש|משפחה
el apellido|שם המשפחה|משפחה
el casamiento por civil|נישואים אזרחיים|משפחה
el bautismo|הטבילה|משפחה
el velorio|ההלוויה (ערב האבל)|משפחה
el compromiso familiar|אירוע משפחתי|משפחה
la reunión familiar|מפגש משפחתי|משפחה
el asado del domingo|האסאדו של יום ראשון|משפחה
la nuera|הכלה (אשת הבן)|משפחה
el yerno|החתן (בעל הבת)|משפחה
los suegros|החמים (הורי בן הזוג)|משפחה
el ahijado|הבן הסנדקי|משפחה
el hermanastro|האח החורג|משפחה
el chusmerío|הרכילות|ביטויים
chusmear|לרכל, לחטט|ביטויים
hacerse el boludo|להעמיד פנים שלא יודעים|ביטויים
no da|זה לא מתאים, לא נעים|ביטויים
da para…|זה מתאים ל...|ביטויים
la tenés clara|את יודעת על מה את מדברת|ביטויים
le pifié|פספסתי, טעיתי|ביטויים
me colgué|שכחתי, נתקעתי|ביטויים
estoy hecha pelota|אני גמורה|ביטויים
es al pedo|זה מיותר|ביטויים
se me hizo tarde|נהיה לי מאוחר|ביטויים
me quedé dormida|נרדמתי (לא התעוררתי)|ביטויים
no me sale|זה לא יוצא לי|ביטויים
me tiene podrida|נמאס לי ממנו|ביטויים`
};
const VOCAB = (()=>{ const seen=new Set(), out=[]; for(const src of [VOCAB_RAW, VOCAB_MORE]) for(const [lv,txt] of Object.entries(src)) for(const line of txt.trim().split("\n")){ const [es,he,t]=line.split("|"); const k=es.trim().toLowerCase(); if(!es||seen.has(k)) continue; seen.add(k); out.push({id:"w:"+es.trim(), es:es.trim(), he:(he||"").trim(), t:(t||"").trim(), l:+lv, w:true}); } return out; })();

// ---------- In-game object names (id -> [spanish with article, hebrew]) ----------
const NAMES = {
 agua:["el agua","מים"], arroz:["el arroz","אורז"], manzana:["la manzana","תפוח"], banana:["la banana","בננה"], pan:["el pan","לחם"], leche:["la leche","חלב"],
 onigiri:["el onigiri","אוניגירי"], mochi:["el mochi","מוצ'י"], ramen:["el ramen","ראמן"], helado:["el helado","גלידה"], frutilla:["la frutilla","תות"], durazno:["el durazno","אפרסק"],
 galletitas:["las galletitas","עוגיות"], te:["el té","תה"], jugo:["el jugo","מיץ"], torta:["la torta","עוגה"], alfajor:["el alfajor","אלפחור"], empanada:["la empanada","אמפנדה"], dulcedeleche:["el dulce de leche","דולסה דה לצ'ה"],
 fideos:["los fideos","אטריות"], huevo:["el huevo","ביצה"], cerdo:["el cerdo","חזיר"], pollo:["el pollo","עוף"], verdeo:["la cebolla de verdeo","בצל ירוק"], choclo:["el choclo","תירס"], alga:["el alga","אצה"], hongos:["los hongos","פטריות"], tofu:["el tofu","טופו"], aji:["el ají","צ'ילי"],
 lampara:["la lámpara","מנורה"], alfombra:["la alfombra","שטיח"], planta:["la planta","צמח"], mesa:["la mesa","שולחן"], cama:["la cama","מיטה"], cuadro:["el cuadro","תמונה"], linterna:["el farolito","פנס יפני"], bonsai:["el bonsái","בונסאי"], almohadon:["el almohadón","כרית"], pecera:["la pecera","אקווריום"], tele:["la tele","טלוויזיה"],
 monio:["el moño","סרט לשיער"], flor:["la flor","פרח"], gorro:["el gorro","כובע צמר"], sombrero:["el sombrero","כובע קש"], hachimaki:["la vincha","סרט מצח"], corona:["la corona","כתר"], orejas:["las orejitas de gato","אוזני חתול"],
 bufanda:["la bufanda","צעיף"], mono:["el moñito","פפיון"], collar:["el collar","שרשרת"], anteojos:["los anteojos","משקפיים"], lentes:["los lentes de sol","משקפי שמש"],
 sillon:["el sillón","כורסה"], estante:["la estantería","מדף ספרים"], reloj:["el reloj","שעון"], florero:["el florero","אגרטל"], kotatsu:["el kotatsu","שולחן קוטאטסו"], banco:["el banco","ספסל"], cerezo:["el cerezo","עץ דובדבן"], farol:["el farol de piedra","פנס אבן"],
 sofa:["el sofá","ספה"], guitarra:["la guitarra","גיטרה"], tocadiscos:["el tocadiscos","פטיפון"], lamparapie:["la lámpara de pie","מנורה עומדת"], biombo:["el biombo","מחיצה יפנית"], futon:["el futón","פוטון"], ropero:["el ropero","ארון בגדים"], mesita:["la mesita de luz","שידת לילה"], espejo:["el espejo","מראה"], heladera:["la heladera","מקרר"], hornalla:["la cocina","כיריים ותנור"], pava:["la pava","קומקום"], mate:["el mate y el termo","מאטה ותרמוס"], banadera:["la bañadera","אמבטיה"], toalla:["la toalla","מגבת"], hamaca:["la hamaca","נדנדה"], parrilla:["la parrilla","גריל לאסאדו"], maceta:["la maceta con flores","עציץ עם פרחים"], fuente:["la fuente","מזרקה"], peluche:["el peluche","בובה רכה"],
 tomate:["el tomate","עגבנייה"], cebolla:["la cebolla","בצל"], aceite:["el aceite","שמן"], sal:["la sal","מלח"], harina:["la harina","קמח"], azucar:["el azúcar","סוכר"], panrallado:["el pan rallado","פירורי לחם"], carne:["la carne","בשר"], tapas:["las tapas de empanada","בצק לאמפנדות"], queso:["el queso crema","גבינת שמנת"], papa:["la papa","תפוח אדמה"], ensalada:["la ensalada","סלט"], panqueques:["los panqueques","פנקייקים (קרפים)"], milanesa:["la milanesa","שניצל"], chocotorta:["la chocotorta","שוקוטורטה"], piano:["el piano","פסנתר"], dosel:["la cama con dosel","מיטת אפריון"], onsen:["las aguas termales","מעיין חם"], telescopio:["el telescopio","טלסקופ"], karaoke:["la máquina de karaoke","מכונת קריוקי"],
 ladrillo:["el ladrillo","לבנה"], cemento:["la bolsa de cemento","שק מלט"], madera:["la tabla de madera","קרש עץ"], vidrio:["el vidrio","זכוכית"], teja:["la teja","רעף"], pintura:["la lata de pintura","פחית צבע"], baldosa:["la baldosa","אריח"],
 pelota:["la pelota","כדור"], caja:["la caja","קופסה"], globo:["el globo","בלון"], barrilete:["el barrilete","עפיפון"],
 cabeza:["la cabeza","ראש"], ojos:["los ojos","עיניים"], boca:["la boca","פה"], panza:["la panza","בטן"], pies:["los pies","רגליים"], manos:["las manos","ידיים"], cachetes:["los cachetes","לחיים"]
};
const COLOR_NAMES = {rojo:["rojo","roja","אדום"],azul:["azul","azul","כחול"],verde:["verde","verde","ירוק"],amarillo:["amarillo","amarilla","צהוב"],rosa:["rosa","rosa","ורוד"],violeta:["violeta","violeta","סגול"],naranja:["naranja","naranja","כתום"],blanco:["blanco","blanca","לבן"],negro:["negro","negra","שחור"]};
const TOY_GENDER = {pelota:"f", globo:"m", barrilete:"m"};
const NUM = ["","un","dos","tres"];
const PART_G = {cabeza:["la","sucia","מלוכלך"],ojos:["los","sucios","מלוכלכות"],boca:["la","sucia","מלוכלך"],panza:["la","sucia","מלוכלכת"],pies:["los","sucios","מלוכלכות"],manos:["las","sucias","מלוכלכות"],cachetes:["los","sucios","מלוכלכות"]};
const NUM_F = ["","una","dos","tres"];

const LANG_ES = {
  code:"es", name:"ספרדית (ארגנטינה)", tts:"es-AR",
  deck:DECK, vocab:VOCAB, stories:STORIES, chats:SCENES, names:NAMES, colors:COLOR_NAMES,
  noun:(id)=>NAMES[id]?NAMES[id][0]:id,
  indef:(id)=>{ const n=NAMES[id]?NAMES[id][0]:id, b=n.replace(/^(el|la|los|las) /,"");
    if(["agua","arroz","leche","te","jugo","dulcedeleche"].includes(id)) return b;
    if(/^los /.test(n)) return "unos "+b; if(/^las /.test(n)) return "unas "+b; if(/^la /.test(n)) return "una "+b; return "un "+b; },
  bare:(id)=>NAMES[id]?NAMES[id][0].replace(/^(el|la|los|las) /,""):id,
  he:(id)=>NAMES[id]?NAMES[id][1]:"",
  toy:(kind,color)=>{ const f=TOY_GENDER[kind]==="f"; return (f?"la ":"el ")+NAMES[kind][0].split(" ")[1]+" "+COLOR_NAMES[color][f?1:0]; },
  toyHe:(kind,color)=>"ה"+NAMES[kind][1]+" ה"+COLOR_NAMES[color][2],
  // pet requests by level (1..3)
  ask:{
    food:[(f)=>`¡Quiero ${f}!`, (f)=>`Tengo hambre. ¿Me das ${f}?`, (f)=>`Tengo un hambre bárbaro… ¿me traés ${f}, porfa?`],
    foodHe:[(f)=>`אני רוצה ${f}!`, (f)=>`אני רעב/ה. תתני לי ${f}?`, (f)=>`אני מת/ה מרעב... תביאי לי ${f}, בבקשה?`],
    // p = part id; agreement handled here
    wash:[(p)=>`¡Lavame ${NAMES[p][0]}!`, (p)=>`Tengo ${NAMES[p][0]} ${PART_G[p][1]}. ¿Me ayudás?`, (p)=>`Che, me ensucié ${NAMES[p][0]} jugando. ¿Me ${PART_G[p][0]} lavás?`],
    washHe:[(p)=>`תשטפי לי את ה${NAMES[p][1]}!`, (p)=>`ה${NAMES[p][1]} שלי ${PART_G[p][2]}. תעזרי לי?`, (p)=>`התלכלכתי ב${NAMES[p][1]} כשמשחקתי. תשטפי לי?`],
    play:[(t)=>`¡Quiero ${t}!`, (t)=>`¿Jugamos? Tirame ${t}.`, (t)=>`Estoy re aburrido… ¿me pasás ${t} para jugar?`],
    playHe:[(t)=>`אני רוצה את ${t}!`, (t)=>`נשחק? תזרקי לי את ${t}.`, (t)=>`ממש משעמם לי... תעבירי לי את ${t} כדי לשחק?`],
    sleep:[(a)=>`Tengo sueño. ${a}`, (a)=>`Estoy re cansado. ${a}`, (a)=>`No doy más, me muero de sueño… ${a}`]
  },
  sleepActs:[
    {id:"luz", ask:"¿Apagás la luz?", he:"תכבי את האור?", ok:"Apagar la luz", wrong:["Prender la luz","Abrir la ventana","Prender la tele"]},
    {id:"cortina", ask:"¿Cerrás la cortina?", he:"תסגרי את הווילון?", ok:"Cerrar la cortina", wrong:["Abrir la cortina","Abrir la puerta","Poner música fuerte"]},
    {id:"musica", ask:"¿Ponés música suave?", he:"תשימי מוזיקה רגועה?", ok:"Poner música suave", wrong:["Apagar la música","Prender la tele","Abrir la heladera"]},
    {id:"tele", ask:"¿Apagás la tele?", he:"תכבי את הטלוויזיה?", ok:"Apagar la tele", wrong:["Prender la tele","Prender la luz","Cerrar la puerta"]}
  ],
  partSing:{cabeza:true, boca:true, panza:true},
  reply:{ok:["¡Gracias!","¡Qué rico!","¡Sos lo más!","¡Me encanta!","¡Bárbaro!"], wrong:(x)=>`No, eso es ${x}…`, happy:"¡Estoy re feliz!", missed:"¡Te extrañé un montón!"},
  greet:["¡Hola! ¿Cómo andás?","¡Che, volviste!","¿Qué hacemos hoy?","¡Qué lindo día!"],
  // ramen orders
  ramen:{
    ings:["huevo","cerdo","pollo","verdeo","choclo","alga","hongos","tofu","aji"],
    fem:{},
    open:[["Hola, ¿me hacés un ramen con ","?"],["Buenas, quiero un ramen con ","."],["¡Che! Un ramen con ",", porfa."],["Hola, ¿me preparás un ramen con ","?"],["Para mí, un ramen con ",", por favor."]],
    phrase:(id,n)=>{ const nm={huevo:["huevo","huevos"],cerdo:["porción de cerdo","porciones de cerdo"],pollo:["porción de pollo","porciones de pollo"],verdeo:["de cebolla de verdeo"],choclo:["de choclo"],alga:["alga","algas"],hongos:["de hongos"],tofu:["de tofu"],aji:["de ají"]}[id];
      if(nm.length===1) return "un poco "+nm[0];
      const fem = id==="cerdo"||id==="pollo"; return (n===1?(fem?"una":"un"):NUM[n])+" "+nm[n>1?1:0]; },
    without:(id)=>"sin "+NAMES[id][0].replace(/^(el|la|los|las) /,""),
  }
};
// residents: personality for AI chat, favorite treats, house look
LANG_ES.people = {
  maki:{he:"מרטין", house:"h2", wall:["#e9f7d9","#d9efc4","#c9a27a","#b88a5a"], fav:["empanada","alfajor"], p:"Sos Martín, un maki de palta, porteño, divertido y medio cargador (bromista). Te encantan el fútbol, las series, viajar en moto y hacer chistes."},
  nigiri:{he:"גרסיאלה", house:"h1", wall:["#fff3c4","#ffe9a3","#e9c79a","#d8b080"], fav:["torta","galletitas"], p:"Sos Graciela, una nigiri de tamago, cálida y charlatana como una tía argentina. Te gustan las plantas, la pintura, las ofertas y saber cómo están todos."},
  usagi:{he:"סופי", house:"h4", wall:["#f3ecff","#e6dbff","#e9d5c0","#d6bfa6"], fav:["frutilla","helado"], p:"Sos Sofi, una conejita tímida y dulce que estudia música. Hablás suave y te gustan las flores y las series."},
  panda:{he:"טומאס", house:"h6", wall:["#eef6ee","#dcebdc","#c9b79a","#b4a080"], fav:["mochi","te"], p:"Sos Tomás, un panda tranquilo y sabio, profesor de yoga y fanático del mate. Das consejos con calma y humor."},
  kitsune:{he:"לוסיה", house:"h5", wall:["#fff0e3","#ffe0c8","#e9c79a","#d8b080"], fav:["dulcedeleche","durazno"], p:"Sos Lucía, una kitsune (zorrita) porteña, simpática, curiosa y un poco chusma. Te encanta contar chismes del barrio."},
  tanuki:{he:"דון טנוקי", house:"h3", wall:["#f6efe3","#eadfcb","#c9a27a","#b88a5a"], fav:["onigiri","ramen"], p:"Sos Don Tanuki, un abuelo de unos setenta años, narrador de cuentos, nostálgico y gracioso. Contás anécdotas realistas de tu juventud en el barrio (el trabajo, la familia, cómo eran las cosas antes)."}
};
LANG_ES.quest = {
  ask:[(f)=>`¿Me traés ${f}? Es para la merienda.`, (f)=>`Che, ¿tenés ${f}? Me muero de ganas.`, (f)=>`¿Me hacés un favor? Traeme ${f}, porfa.`],
  askHe:(f)=>`תביאי לי ${f}?`,
  thanks:["¡Gracias, sos una genia!","¡Qué divina! Gracias.","¡Me salvaste! Gracias."],
  hi:["¡Hola! ¡Qué bueno que viniste!","¡Pasá, pasá! Estás en tu casa.","¡Che, qué sorpresa! ¿Cómo andás?"],
  hiHe:["היי! איזה כיף שבאת!","היכנסי, היכנסי! תרגישי בבית.","איזו הפתעה! מה שלומך?"],
  visit:["¡Vine a visitarte!","Pasaba por acá y te quise saludar.","¡Qué linda casa tenés!"],
  visitHe:["באתי לבקר אותך!","עברתי פה ורציתי להגיד שלום.","איזה בית יפה יש לך!"],
  gift:"¡Un regalo! ¡Gracias!", fav:"¡Es mi favorito! ¡Te quiero!"
};
LANG_ES.homeRooms = {
  sala:["el living","הסלון",0], cocina:["la cocina","המטבח",120], dormitorio:["el dormitorio","חדר השינה",150], bano:["el baño","חדר האמבטיה",100], jardin:["el jardín","הגינה",120], altillo:["el altillo","עליית הגג",null], terraza:["la terraza","המרפסת על הגג",null], quincho:["el quincho","הקינצ'ו",null]
};

// ---- phone: messages from residents ----
LANG_ES.phone = {
  pedido:[
    {es:f=>`Hola, ¿cómo andás? ¿Me traés ${f} cuando puedas? Estoy en casa.`, he:f=>`היי, מה נשמע? תביאי לי ${f} כשתוכלי? אני בבית.`, hint:"תגידי שאת מביאה, למשל: Dale, ahora te llevo.", model:"¡Dale! Ahora te lo llevo."},
    {es:f=>`Che, se me terminó todo… ¿tenés ${f}? Te espero en casa.`, he:f=>`נגמר לי הכול... יש לך ${f}? אני מחכה בבית.`, hint:"תעני שיש לך ושאת באה.", model:"Sí, tengo. Ya voy para tu casa."},
    {es:f=>`¡Socorro! Vienen visitas y me falta ${f}. ¿Me salvás?`, he:f=>`הצילו! מגיעים אורחים וחסר לי ${f}. תצילי אותי?`, hint:"תרגיעי ותגידי שאת מביאה.", model:"Tranqui, yo te llevo. ¿A qué hora vienen?"},
    {es:f=>`Hola, linda. Estoy re cansada para ir al mercado. ¿Me traés ${f}, porfa?`, he:f=>`היי מותק. אני עייפה מדי ללכת לשוק. תביאי לי ${f}, בבקשה?`, hint:"תגידי שאין בעיה.", model:"No hay problema. Descansá, yo te lo llevo."}
  ],
  visita:[
    {es:"¿Venís a casa hoy? Hice una torta y la quiero compartir.", he:"את באה אליי היום? הכנתי עוגה ואני רוצה לחלוק אותה.", hint:"תגידי שאת באה (או שאת לא יכולה).", model:"¡Sí! Voy a la tarde. ¿Llevo algo?"},
    {es:"Estoy aburrido… ¿pasás un rato por casa a tomar unos mates?", he:"משעמם לי... את קופצת אליי קצת לשתות מאטה?", hint:"תעני להזמנה.", model:"Dale, en un rato paso."},
    {es:"¡Che! Tengo un chisme buenísimo. Vení a casa que te cuento.", he:"יש לי רכילות מעולה. בואי אליי ואספר לך.", hint:"תגידי שאת סקרנית ובאה.", model:"¡Contame! Ya voy para allá."},
    {es:"Hoy estoy solito en casa. ¿Me visitás?", he:"היום אני לבד בבית. תבואי לבקר?", hint:"תעני בחום.", model:"¡Claro! Ahora paso a verte."}
  ],
  pregunta:[
    {es:"¿Qué hiciste hoy?", he:"מה עשית היום?", hint:"ספרי משהו קצר על היום שלך (עבר: trabajé, comí, fui).", model:"Hoy trabajé un montón y después cociné algo rico."},
    {es:"¿Cuál es tu comida favorita?", he:"מה האוכל האהוב עלייך?", hint:"Me encanta… / Mi comida favorita es…", model:"Me encantan las empanadas de carne."},
    {es:"¿Qué vas a hacer el fin de semana?", he:"מה את עושה בסוף השבוע?", hint:"Voy a… + פועל", model:"Voy a descansar y ver a la familia."},
    {es:"¿Te gusta el mate? ¿Dulce o amargo?", he:"את אוהבת מאטה? מתוק או מר?", hint:"Me gusta… / No me gusta…", model:"Me gusta, pero dulce. Amargo no lo aguanto."},
    {es:"¿Tenés hermanos?", he:"יש לך אחים?", hint:"Sí, tengo… / No, soy hija única.", model:"Sí, tengo un hermano y una hermana."},
    {es:"¿Qué música te gusta?", he:"איזו מוזיקה את אוהבת?", hint:"Me gusta… / Escucho…", model:"Escucho de todo, pero me encanta el pop."},
    {es:"¿Cómo está tu novio? ¿Y la familia?", he:"מה שלום החבר שלך? והמשפחה?", hint:"Está bien / Están bien…", model:"Está re bien, gracias. La familia también."},
    {es:"¿A qué hora te levantaste hoy?", he:"באיזו שעה קמת היום?", hint:"Me levanté a las…", model:"Me levanté a las siete, re temprano."},
    {es:"¿Hace frío o calor donde estás?", he:"קר או חם איפה שאת?", hint:"Hace frío / Hace calor…", model:"Hace un calor bárbaro hoy."},
    {es:"¿Qué te gustaría aprender este año?", he:"מה היית רוצה ללמוד השנה?", hint:"Me gustaría aprender…", model:"Me gustaría hablar castellano re bien."},
    {es:"¿Cuál es tu lugar favorito de la isla?", he:"מה המקום האהוב עלייך באי?", hint:"Mi lugar favorito es…", model:"Mi lugar favorito es el estanque."},
    {es:"¿Qué comiste anoche?", he:"מה אכלת אתמול בלילה?", hint:"Anoche comí…", model:"Anoche comí pizza con mi novio."},
    {es:"¿Preferís el mar o la montaña?", he:"את מעדיפה ים או הרים?", hint:"Prefiero…, porque…", model:"Prefiero el mar, porque me encanta nadar."},
    {es:"¿Tenés alguna mascota, además de tu Sushimon?", he:"יש לך חיית מחמד, חוץ מהסושימון?", hint:"Sí, tengo… / No, no tengo…", model:"No, solamente tengo a mi Sushimon."}
  ],
  audio:[
    {es:"Che, mañana no puedo ir al ramen porque tengo que laburar. ¿Lo dejamos para el sábado?", he:"מחר אני לא יכול ללכת לראמן כי אני צריך לעבוד. נדחה לשבת?", q:"למה הוא לא יכול מחר?", opts:["הוא צריך לעבוד","הוא חולה","אין לו כסף"]},
    {es:"Hola, ¿viste mi bufanda azul? Creo que me la olvidé en tu casa.", he:"ראית את הצעיף הכחול שלי? נראה לי ששכחתי אותו אצלך.", q:"מה היא איבדה?", opts:["צעיף כחול","כובע אדום","משקפיים"]},
    {es:"¡Qué día! Llovió toda la tarde y me mojé entero. Ahora estoy tomando un té calentito.", he:"איזה יום! ירד גשם כל אחר הצהריים ונרטבתי לגמרי. עכשיו אני שותה תה חם.", q:"מה הוא עושה עכשיו?", opts:["שותה תה חם","הולך לישון","מבשל ארוחה"]},
    {es:"Escuchame una cosa: el sábado es el cumple de Tomás. ¿Le compramos algo entre todos?", he:"תקשיבי: בשבת יום ההולדת של טומאס. נקנה לו משהו כולנו ביחד?", q:"מה קורה בשבת?", opts:["יום ההולדת של טומאס","מסיבה בשוק","טיול ליער"]},
    {es:"Perdoná que no te contesté, estaba durmiendo la siesta. ¿Qué necesitabas?", he:"סליחה שלא עניתי, ישנתי צהריים. מה היית צריכה?", q:"למה היא לא ענתה?", opts:["היא ישנה צהריים","היא הייתה בעבודה","הטלפון נשבר"]},
    {es:"Fui al mercado y estaba todo carísimo. Al final compré solamente frutillas.", he:"הלכתי לשוק והכול היה יקר מאוד. בסוף קניתי רק תותים.", q:"מה הוא קנה בסוף?", opts:["רק תותים","הרבה ירקות","כלום"]},
    {es:"¿Te acordás de Kenji, el del ramen? Se va de vacaciones dos semanas a la playa.", he:"את זוכרת את קנג'י מהראמן? הוא נוסע לחופשה של שבועיים בים.", q:"לאן קנג'י נוסע?", opts:["לים, לשבועיים","להרים, לשבוע","לעיר, ליום אחד"]},
    {es:"Estoy haciendo empanadas para la noche. Si querés, vení a las ocho y comemos juntas.", he:"אני מכינה אמפנדות לערב. אם את רוצה, בואי בשמונה ונאכל ביחד.", q:"באיזו שעה להגיע?", opts:["בשמונה","בשש","בעשר"]},
    {es:"Mi hermano se mudó a Córdoba y lo extraño un montón. Por suerte hablamos todos los días.", he:"אחי עבר לקורדובה ואני מתגעגעת אליו המון. למזלנו אנחנו מדברים כל יום.", q:"מה קרה לאח שלה?", opts:["הוא עבר לגור בעיר אחרת","הוא התחתן","הוא חולה"]},
    {es:"No sabés lo que me pasó: perdí las llaves y tuve que esperar dos horas afuera.", he:"את לא יודעת מה קרה לי: איבדתי את המפתחות וחיכיתי שעתיים בחוץ.", q:"כמה זמן הוא חיכה בחוץ?", opts:["שעתיים","עשר דקות","כל הלילה"]},
    {es:"¿Sabés qué? Empecé a hacer yoga con Tomás. Me duele todo, pero está buenísimo.", he:"את יודעת מה? התחלתי לעשות יוגה עם טומאס. כואב לי הכול, אבל זה מעולה.", q:"מה היא התחילה לעשות?", opts:["יוגה","לבשל","לנגן בגיטרה"]},
    {es:"Che, la verdad que hoy no tengo ganas de nada. ¿Me mandás un mensajito lindo?", he:"האמת שהיום אין לי חשק לכלום. תשלחי לי הודעה חמודה?", q:"מה הוא מבקש?", opts:["הודעה חמודה","כסף","שתבואי לבשל"]}
  ],
  sign:"",
  newMsg:"הודעה חדשה מ"
};
// ---- talking to your Sushimon: command parser lexicon ----
LANG_ES.cmd = {
  // verb stems (normalized, no accents) -> action
  verbs:[
    [/\b(salta|saltar|salte|saltes|saltas|salto|saltá)\b/,"jump"], [/\b(baila|bailar|baile|bailes|bailas|bailecito)\b/,"dance"],
    [/\b(dormi|dormir|duerme|dormite|acostate|acuestate|a dormir|anda a la cama|a la cama)\b/,"sleep"], [/\b(sentate|sientate|sentarte|sentarse|senta)\b/,"sit"],
    [/\b(gira|girar|date (una )?vuelta|da (una )?vuelta|vueltita)\b/,"spin"], [/\b(saluda|saludar|saludame|hola)\b/,"wave"],
    [/\b(veni|ven|venir|vente|veni aca|aca)\b/,"come"], [/\b(comete|come|comer|comela|comelo)\b/,"eat"],
    [/\b(tira|tirar|tirala|tiralo|patea|patear|patearla|lanza|lanzala)\b/,"throw"],
    [/\b(traeme|trae|traer|traemela|traemelo|traela|traelo|alcanzame|pasame|dame)\b/,"bring"],
    [/\b(agarra|agarrar|agarrala|agarralo|toma|tomala|tomalo|busca|buscar|buscala|levanta|levantala)\b/,"take"],
    [/\b(pone|poner|ponela|ponelo|pon|ponla|deja|dejar|dejala|dejalo|lleva|llevar|llevala|llevalo|coloca|colocala|mete|metela|guarda|guardala)\b/,"put"],
    [/\b(anda|andate|ir|ve|vaya|corre|camina)\b/,"go"]
  ],
  pron:/\b(ponela|ponelo|dejala|dejalo|llevala|llevalo|traela|traelo|traemela|traemelo|agarrala|agarralo|tomala|tomalo|buscala|levantala|tirala|tiralo|comela|comelo|metela|guardala|colocala|lanzala|patearla)\b/,
  objs:{pelota:/\bpelot(a|ita)\b/, globo:/\bglob(o|ito)\b/, manzana:/\bmanzan(a|ita)\b/, banana:/\bbanan(a|ita)\b/, peluche:/\b(peluche|osito|muneco)\b/},
  targets:{mesa:/\bmes(a|ita)\b/, cama:/\bcam(a|ita)\b/, sillon:/\b(sillon|silla|sofa)\b/, planta:/\bplant(a|ita)\b/, caja:/\bcaj(a|ita)\b/, me:/\b(aca|a mi|me la|me lo|traeme|dame|pasame|alcanzame)\b/},
  preps:[[/\b(debajo|abajo|bajo)\b/,"under"],[/\b(encima|arriba|sobre)\b/,"on"],[/\b(adentro|dentro)\b/,"in"],[/\b(al lado|junto|cerca)\b/,"beside"],[/\b(detras|atras)\b/,"behind"],[/\b(adelante|delante|enfrente)\b/,"front"],[/\ben (la|el)\b/,"onin"]],
  colors:{rojo:/\broj(o|a)\b/, azul:/\bazul\b/, verde:/\bverde\b/, amarillo:/\bamarill(o|a)\b/},
  gender:{pelota:"f",globo:"m",manzana:"f",banana:"f",peluche:"m"},
  he:{pelota:"הכדור",globo:"הבלון",manzana:"התפוח",banana:"הבננה",peluche:"הבובה",mesa:"השולחן",cama:"המיטה",sillon:"הכורסה",planta:"הצמח",caja:"הקופסה"},
  heG:{pelota:"m",globo:"m",manzana:"m",banana:"f",peluche:"f"},
  heCol:{rojo:["האדום","האדומה"],azul:["הכחול","הכחולה"],verde:["הירוק","הירוקה"],amarillo:["הצהוב","הצהובה"]},
  hePrep:{under:"מתחת ל",on:"על ",in:"בתוך ",beside:"ליד ",behind:"מאחורי ",front:"מול "},
  esPrep:{under:"debajo de",on:"arriba de",in:"adentro de",beside:"al lado de",behind:"detrás de",front:"adelante de"},
  esTarget:{mesa:"la mesa",cama:"la cama",sillon:"el sillón",planta:"la planta",caja:"la caja"},
  acts:{jump:["Saltá","לקפוץ"],dance:["Bailá","לרקוד"],sleep:["Dormí","לישון"],sit:["Sentate","לשבת"],spin:["Date una vuelta","להסתובב"],wave:["Saludá","לנופף שלום"],come:["Vení","לבוא אלייך"]},
  done:{jump:"¡Mirá cómo salto!",dance:"¡A bailar!",sleep:"Zzz… buenas noches.",sit:"Listo, me senté.",spin:"¡Wiii, una vuelta!",wave:"¡Hola, hola!",come:"¡Acá estoy!"},
  confused:["¿Qué? No entendí…","Mmm… ¿cómo? Decímelo de nuevo.","No te entendí, perdón."],
  which:(o)=>`¿Cuál ${o}? Hay más de una.`, where:"¿Dónde la pongo?", polite:"¡Qué educada! Gracias por el «por favor».",
  wordBank:["Saltá","Bailá","Sentate","Dormí","Vení","Agarrá","Traeme","Poné","Tirá","Comete","la pelota","roja / azul","debajo de","arriba de","al lado de","adentro de","la mesa","la cama","el sillón","la caja"]
};

// ---- friendship tiers & multi-step story quests ----
LANG_ES.tiers = [
  {h:0, he:"מכירות", es:"conocidos", perk:""},
  {h:3, he:"חברים", es:"amigos", perk:"באים לבקר אותך בבית, ונפתחת המשימה האישית שלהם"},
  {h:6, he:"חברים טובים", es:"buenos amigos", perk:"מתנה קטנה בכל ביקור"},
  {h:9, he:"החברים הכי טובים", es:"mejores amigos", perk:"מתנה מיוחדת לבית"}
];
LANG_ES.bestGift = {maki:"tele", nigiri:"florero", usagi:"guitarra", panda:"bonsai", kitsune:"linterna", tanuki:"estante"};
LANG_ES.quests = [
  {id:"cumple", owner:"panda", from:"kitsune", req:0, es:"El cumple de Tomás", he:"יום ההולדת של טומאס",
   intro:{es:"¡Che! El sábado es el cumple de Tomás. ¿Me ayudás a organizarle una fiesta sorpresa?", he:"שבת יום ההולדת של טומאס. תעזרי לי לארגן לו מסיבת הפתעה?"},
   reward:{coins:40, pts:{panda:4,kitsune:2,nigiri:1}, furn:"cuadro", food:{torta:1}},
   steps:[
    {t:"listen", at:"kitsune", es:"Bueno, escuchá el plan: Graciela hace la torta, vos invitás a Martín y a Sofi, y yo decoro la casa. ¡Pero ni una palabra a Tomás!", he:"טוב, תקשיבי לתוכנית: גרסיאלה מכינה את העוגה, את מזמינה את מרטין וסופי, ואני מקשטת את הבית. אבל אף מילה לטומאס!", q:"מה התפקיד שלך?", opts:["להזמין את מרטין וסופי","לאפות את העוגה","לקשט את הבית"], goal:"ללכת ללוסיה ולשמוע את התוכנית"},
    {t:"bring", at:"nigiri", item:"dulcedeleche", es:"¡Ay, qué lindo! Yo hago la torta, pero me falta el dulce de leche. ¿Me traés?", he:"איזה מתוק! אני מכינה את העוגה, אבל חסר לי דולסה דה לצ'ה. תביאי לי?", goal:"להביא לגרסיאלה דולסה דה לצ'ה (יש בשוק)", after:{es:"¡Gracias, divina! La torta va a quedar espectacular.", he:"תודה, מהממת! העוגה תצא מדהימה."}},
    {t:"say", at:null, es:"Ahora mandales un mensaje a Martín y a Sofi para invitarlos.", he:"עכשיו שלחי הודעה למרטין וסופי כדי להזמין אותם.", prompt:"כתבי או אמרי להם: באים למסיבת ההפתעה של טומאס בשבת?", target:"¿Vienen a la fiesta sorpresa de Tomás el sábado?", keys:["fiesta","sabado"], tip:"לרבים בארגנטינה אומרים ustedes: ¿Vienen?", goal:"להזמין את מרטין וסופי בהודעה", after:{es:"¡Obvio! Ahí estamos. — Martín y Sofi", he:"ברור! נהיה שם. מרטין וסופי"}},
    {t:"choose", at:null, cost:20, es:"Falta el regalo. Tomás es fanático del mate, pero siempre se queja de que su termo pierde agua.", he:"חסרה מתנה. טומאס מת על מאטה, אבל תמיד מתלונן שהתרמוס שלו דולף.", q:"מה לקנות לו? (20 מטבעות)", opts:["un termo nuevo","una guitarra","un peluche"], goal:"לבחור מתנה לטומאס"},
    {t:"say", at:"panda", es:"¡Shhh! Ahí viene Tomás… ¡Ahora!", he:"ששש! הנה טומאס מגיע... עכשיו!", prompt:"צעקי לו: יום הולדת שמח, טומאס!", target:"¡Feliz cumpleaños, Tomás!", keys:["feliz","cumple"], goal:"ללכת לבית של טומאס להפתיע אותו", after:{es:"¡No lo puedo creer! ¡Un termo nuevo! Gracias, son lo más.", he:"אני לא מאמין! תרמוס חדש! תודה, אתם הכי טובים."}}
   ]},
  {id:"asado", owner:"maki", from:"maki", req:3, es:"El asado de Martín", he:"האסאדו של מרטין",
   intro:{es:"¡Che! El domingo hago un asado en casa. ¿Te prendés?", he:"ביום ראשון אני עושה אסאדו בבית. את בעניין?"},
   reward:{coins:35, pts:{maki:4,nigiri:1,panda:1}, furn:"parrilla"},
   steps:[
    {t:"listen", at:"maki", es:"Bueno, cada uno trae algo. Graciela trae la ensalada, Tomás trae la bebida y vos… ¿podés traer empanadas?", he:"טוב, כל אחד מביא משהו. גרסיאלה מביאה סלט, טומאס מביא שתייה ואת... תוכלי להביא אמפנדות?", q:"מה את צריכה להביא?", opts:["אמפנדות","סלט","שתייה"], goal:"ללכת למרטין ולשמוע מה להביא"},
    {t:"bring", at:"maki", item:"empanada", es:"¿Trajiste las empanadas? ¡Me muero de hambre!", he:"הבאת את האמפנדות? אני מת מרעב!", goal:"להביא למרטין אמפנדה (יש בשוק)"},
    {t:"listen", at:"maki", es:"La carne todavía no está. Tranqui, en un ratito comemos. Mientras tanto, ¿unos mates?", he:"הבשר עוד לא מוכן. רגוע, עוד מעט אוכלים. בינתיים, קצת מאטה?", q:"מה מרטין מציע בינתיים?", opts:["לשתות מאטה","ללכת הביתה","לאכול גלידה"], goal:"לחכות לבשר עם מרטין"},
    {t:"say", at:"maki", es:"En Argentina, cuando termina el asado, todos aplauden al asador. ¿Qué decimos?", he:"בארגנטינה, כשהאסאדו נגמר, כולם מוחאים כפיים לאסאדור. מה אומרים?", prompt:"אמרי: מחיאות כפיים לאסאדור!", target:"¡Un aplauso para el asador!", keys:["aplauso","asador"], goal:"לסיים את האסאדו כמו ארגנטינאית", after:{es:"¡Gracias, gracias! Sos una argentina más.", he:"תודה, תודה! את ארגנטינאית לכל דבר."}}
   ]},
  {id:"concierto", owner:"usagi", from:"usagi", req:3, es:"El concierto de Sofi", he:"הקונצרט של סופי",
   intro:{es:"Hola… mañana toco el piano en el templo y estoy re nerviosa. ¿Pasás por casa?", he:"היי... מחר אני מנגנת בפסנתר במקדש ואני ממש לחוצה. תקפצי אליי?"},
   reward:{coins:35, pts:{usagi:4,tanuki:1}, furn:"tocadiscos"},
   steps:[
    {t:"listen", at:"usagi", es:"Perdí mi partitura… Creo que la dejé en la casa de Don Tanuki cuando le fui a leer un cuento.", he:"איבדתי את התווים שלי... נראה לי ששכחתי אותם אצל דון טנוקי כשהלכתי להקריא לו סיפור.", q:"איפה היא חושבת שהשאירה את התווים?", opts:["אצל דון טנוקי","במקדש","בשוק"], goal:"ללכת לסופי"},
    {t:"listen", at:"tanuki", es:"¿Una partitura? Sí, acá está, arriba de la estantería. Decile a Sofi que va a salir todo bárbaro.", he:"תווים? כן, הנה הם, על המדף. תגידי לסופי שהכול יהיה מעולה.", q:"איפה היו התווים?", opts:["על המדף","מתחת למיטה","במטבח"], goal:"לחפש את התווים אצל דון טנוקי"},
    {t:"bring", at:"usagi", item:"frutilla", es:"¡Mi partitura! Gracias… Estoy tan nerviosa que no comí nada. ¿Tenés unas frutillas?", he:"התווים שלי! תודה... אני כל כך לחוצה שלא אכלתי כלום. יש לך תותים?", goal:"להחזיר לסופי את התווים ולהביא לה תות (יש בשוק)"},
    {t:"say", at:"usagi", es:"Bueno… ya me tengo que ir al templo.", he:"טוב... אני כבר צריכה ללכת למקדש.", prompt:"אחלי לה בהצלחה: בהצלחה! את תהיי מעולה.", target:"¡Mucha suerte! Vas a estar bárbara.", keys:["suerte"], goal:"לאחל לסופי בהצלחה", after:{es:"¡Gracias! Con amigas como vos, no tengo miedo.", he:"תודה! עם חברות כמוך, אני לא מפחדת."}}
   ]}
];

// ---- kitchen: Argentine recipes (vos imperatives) ----
LANG_ES.cook = {
  acts:{lavar:"🚿",cortar:"🔪",batir:"🥢",mezclar:"🥄",agregar:"➕",pasar:"👉",freir:"🍳",cocinar:"🔥",hornear:"♨️",enrollar:"🌯",rellenar:"🥟",mojar:"💧",poner:"⬇️",repetir:"🔁",guardar:"❄️"},
  actEs:{freir:"freír"},
  pantry:["tomate","cebolla","aceite","sal","huevo","leche","harina","dulcedeleche","carne","panrallado","tapas","queso","galletitas","azucar","papa","manzana"],
  nums:[1,2,3,5,6,10,20,30],
  recipes:[
    {id:"ensalada", es:"Ensalada criolla", he:"סלט קריולו", cost:0, dish:"ensalada", n:2, steps:[
      {es:"Lavá dos tomates.", he:"תשטפי שתי עגבניות.", act:"lavar", ing:{tomate:2}},
      {es:"Cortá los tomates en rodajas.", he:"תחתכי את העגבניות לפרוסות.", act:"cortar"},
      {es:"Cortá una cebolla.", he:"תחתכי בצל אחד.", act:"cortar", ing:{cebolla:1}},
      {es:"Agregá aceite y sal.", he:"תוסיפי שמן ומלח.", act:"agregar", ing:{aceite:1,sal:1}},
      {es:"Mezclá todo.", he:"תערבבי הכול.", act:"mezclar"}]},
    {id:"panqueques", es:"Panqueques con dulce de leche", he:"פנקייקים עם דולסה דה לצ'ה", cost:0, dish:"panqueques", n:2, steps:[
      {es:"Batí dos huevos.", he:"תטרפי שתי ביצים.", act:"batir", ing:{huevo:2}},
      {es:"Agregá una taza de leche.", he:"תוסיפי כוס חלב.", act:"agregar", ing:{leche:1}},
      {es:"Agregá una taza de harina.", he:"תוסיפי כוס קמח.", act:"agregar", ing:{harina:1}},
      {es:"Mezclá bien.", he:"תערבבי טוב.", act:"mezclar"},
      {es:"Cociná cada panqueque dos minutos en la sartén.", he:"תבשלי כל פנקייק שתי דקות במחבת.", act:"cocinar", num:2},
      {es:"Poné dulce de leche y enrollá.", he:"תשימי דולסה דה לצ'ה ותגלגלי.", act:"enrollar", ing:{dulcedeleche:1}}]},
    {id:"milanesas", es:"Milanesas", he:"מילאנסות (שניצל ארגנטינאי)", cost:40, dish:"milanesa", n:2, steps:[
      {es:"Batí un huevo con sal.", he:"תטרפי ביצה עם מלח.", act:"batir", ing:{huevo:1,sal:1}},
      {es:"Pasá la carne por el huevo.", he:"תעבירי את הבשר בביצה.", act:"pasar", ing:{carne:1}},
      {es:"Después pasala por el pan rallado.", he:"אחר כך תעבירי אותו בפירורי לחם.", act:"pasar", ing:{panrallado:1}},
      {es:"Freí las milanesas cinco minutos de cada lado.", he:"תטגני את המילאנסות חמש דקות מכל צד.", act:"freir", num:5}]},
    {id:"empanadas", es:"Empanadas de carne", he:"אמפנדות בשר", cost:60, dish:"empanada", n:3, steps:[
      {es:"Cortá dos cebollas.", he:"תחתכי שני בצלים.", act:"cortar", ing:{cebolla:2}},
      {es:"Freí la cebolla con la carne.", he:"תטגני את הבצל עם הבשר.", act:"freir", ing:{carne:1}},
      {es:"Agregá un huevo duro picado.", he:"תוסיפי ביצה קשה קצוצה.", act:"agregar", ing:{huevo:1}},
      {es:"Rellená seis tapas.", he:"תמלאי שישה עיגולי בצק.", act:"rellenar", ing:{tapas:6}},
      {es:"Horneá veinte minutos.", he:"תאפי עשרים דקות.", act:"hornear", num:20}]},
    {id:"chocotorta", es:"Chocotorta", he:"שוקוטורטה", cost:80, dish:"chocotorta", n:2, steps:[
      {es:"Mezclá el dulce de leche con el queso crema.", he:"תערבבי את הדולסה דה לצ'ה עם גבינת השמנת.", act:"mezclar", ing:{dulcedeleche:1,queso:1}},
      {es:"Mojá las galletitas en leche.", he:"תטבלי את העוגיות בחלב.", act:"mojar", ing:{galletitas:1,leche:1}},
      {es:"Poné una capa de galletitas y una capa de crema.", he:"תשימי שכבה של עוגיות ושכבה של קרם.", act:"poner"},
      {es:"Repetí tres veces.", he:"תחזרי על זה שלוש פעמים.", act:"repetir", num:3},
      {es:"Guardá la torta en la heladera toda la noche.", he:"תשמרי את העוגה במקרר כל הלילה.", act:"guardar"}]}
  ]
};
LANG_ES.paint = {
  walls:[["rosa","ורוד","#ffe9ef","#ffd9e3"],["celeste","תכלת","#e6f4ff","#cfe8fb"],["verde menta","ירוק מנטה","#e6fbf3","#cff3e3"],["amarillo","צהוב","#fff6d6","#ffecb0"],["lila","לילך","#f3ecff","#e6dbff"],["durazno","אפרסק","#fff0e3","#ffe0c8"],["blanco","לבן","#fbfbfb","#efefef"],["verde","ירוק","#eef6e6","#dcebcf"],["gris","אפור","#eceff3","#dde2e8"]],
  floors:[["madera clara","עץ בהיר","#e9c79a","#d8b080"],["madera oscura","עץ כהה","#a87452","#8e5f40"],["tatami","טטאמי","#dfe3b5","#c9cf95"],["baldosas","אריחים","#f4f0e6","#e0d8c8"],["alfombra azul","שטיח כחול","#c4d6f2","#a9c1e8"],["alfombra rosa","שטיח ורוד","#f7cfdc","#efb6c9"],["mármol","שיש","#f2f2f2","#dcdcdc"]],
  wallPrice:30, floorPrice:40,
  wallSay:c=>`Pintamos la pared de ${c}.`, floorSay:c=>`¡Qué lindo el piso de ${c}!`
};

// ---- listening: Radio Che & the mate circle ----
LANG_ES.radio = [
  {id:"clima", es:"El clima", he:"מזג האוויר", lines:[["loc","¡Buen día, isla! Acá Radio Che, son las ocho y cuarto.","בוקר טוב, אי! כאן רדיו צ'ה, השעה שמונה ורבע."],["loc","Hoy arranca nublado, pero a la tarde sale el sol.","היום מתחיל מעונן, אבל אחר הצהריים יוצאת השמש."],["loc","La máxima va a ser de veinticuatro grados.","הטמפרטורה המקסימלית תהיה עשרים וארבע מעלות."],["loc","Eso sí: a la noche refresca, así que llevate un abrigo.","אבל בלילה מתקרר, אז קחי מעיל."]],
   qs:[{q:"מה יקרה אחר הצהריים?",opts:["השמש תצא","ירד גשם","ירד שלג"]},{q:"מה ממליצים לקחת בלילה?",opts:["מעיל","מטרייה","משקפי שמש"]}]},
  {id:"noticias", es:"Noticias del barrio", he:"חדשות השכונה", lines:[["loc","Atención, vecinos: el mercado de Michi cierra temprano hoy, a las seis.","שימו לב, שכנים: השוק של מיצ'י נסגר היום מוקדם, בשש."],["loc","Mañana hay feria de mochis en la casa de té, con descuentos.","מחר יש יריד מוצ'י בבית התה, עם הנחות."],["loc","Y Kenji avisa que el ramen de cerdo está agotado hasta el lunes.","וקנג'י מודיע שראמן החזיר אזל עד יום שני."]],
   qs:[{q:"מתי השוק נסגר היום?",opts:["בשש","בשמונה","בצהריים"]},{q:"מה אזל אצל קנג'י?",opts:["ראמן חזיר","ראמן עוף","תה"]}]},
  {id:"llamado", es:"Llama un oyente", he:"מאזין מתקשר", lines:[["loc","Tenemos un llamado. Hola, ¿quién habla?","יש לנו שיחה. הלו, מי מדבר?"],["rana","Hola, soy Pepe, la rana del estanque.","שלום, אני פפה, הצפרדע מהבריכה."],["loc","¡Pepe! ¿Qué nos querés contar?","פפה! מה אתה רוצה לספר לנו?"],["rana","Nada, que ayer pesqué un pez enorme y nadie me cree.","כלום, שאתמול דגתי דג ענק ואף אחד לא מאמין לי."],["loc","¡Ja! Te creemos, Pepe, te creemos.","חה! אנחנו מאמינים לך, פפה."]],
   qs:[{q:"מי מתקשר?",opts:["פפה הצפרדע","טומאס הפנדה","מיצ'י החתולה"]},{q:"מה הוא מספר?",opts:["שדג דג ענק","שאיבד מפתחות","שיש לו יום הולדת"]}]},
  {id:"horoscopo", es:"El horóscopo", he:"ההורוסקופ", lines:[["loc","Y ahora, el horóscopo de la semana.","ועכשיו, ההורוסקופ השבועי."],["loc","Si sos de Leo, esta semana vas a tener mucha energía. ¡Aprovechala!","אם את מזל אריה, השבוע יהיה לך הרבה כוח. תנצלי את זה!"],["loc","Para los de Piscis: ojo con la plata, no gasten de más.","למזל דגים: זהירות עם הכסף, אל תבזבזו יותר מדי."],["loc","Y Tauro… comé algo rico, que te lo merecés.","ושור... תאכלי משהו טעים, מגיע לך."]],
   qs:[{q:"מה ממליצים למזל דגים?",opts:["לא לבזבז כסף","לנוח הרבה","לאכול משהו טעים"]},{q:"למי יהיה הרבה כוח השבוע?",opts:["אריה","שור","דגים"]}]},
  {id:"receta", es:"Cocina en un minuto", he:"מטבח בדקה", lines:[["loc","Hoy en «Cocina en un minuto»: tostadas con dulce de leche.","היום ב'מטבח בדקה': טוסטים עם דולסה דה לצ'ה."],["loc","Tostá dos rebanadas de pan.","תקלי שתי פרוסות לחם."],["loc","Untalas con dulce de leche, bien generoso.","תמרחי עליהן דולסה דה לצ'ה, בנדיבות."],["loc","Y si querés, arriba poné unas rodajas de banana. ¡Listo!","ואם בא לך, למעלה תשימי פרוסות בננה. מוכן!"]],
   qs:[{q:"כמה פרוסות לחם?",opts:["שתיים","אחת","ארבע"]},{q:"מה אפשר לשים למעלה?",opts:["פרוסות בננה","גבינה","תותים"]}]},
  {id:"futbol", es:"El partido", he:"המשחק", lines:[["loc","¡Gol, gol, goool! ¡Gol de Martín, el maki de palta!","גול! גול של מרטין, המאקי אבוקדו!"],["loc","Faltando cinco minutos, el equipo del barrio gana dos a uno.","חמש דקות לסיום, קבוצת השכונה מנצחת שתיים-אחת."],["loc","La hinchada está como loca. ¡Qué partido, señores!","האוהדים משתוללים. איזה משחק, רבותיי!"]],
   qs:[{q:"מי הבקיע?",opts:["מרטין","טומאס","קנג'י"]},{q:"מה התוצאה?",opts:["2–1 לשכונה","1–1","3–0"]}]},
  {id:"publicidad", es:"Publicidad", he:"פרסומת", lines:[["loc","¿Tenés frío? ¿Te aburrís en casa?","קר לך? משעמם לך בבית?"],["loc","Vení a la casa de té de Doña Mochi.","בואי לבית התה של דוניה מוצ'י."],["loc","Té calentito, mochis recién hechos y la mejor charla de la isla.","תה חם, מוצ'י טריים והשיחה הכי טובה באי."],["loc","Abierto todos los días, de diez a diez.","פתוח כל יום, מעשר עד עשר."]],
   qs:[{q:"מה מפרסמים?",opts:["את בית התה","את השוק","את בריכת הקוי"]},{q:"מתי פתוח?",opts:["כל יום מעשר עד עשר","רק בסוף השבוע","רק בערב"]}]},
  {id:"transito", es:"El tránsito", he:"מצב התנועה", lines:[["loc","Aviso para los que viajan: el colectivo del puerto viene con demora.","הודעה לנוסעים: האוטובוס של הנמל מתעכב."],["loc","Hay mucho tráfico en el puente, así que salgan con tiempo.","יש הרבה תנועה על הגשר, אז צאו מוקדם."],["loc","Si pueden, vayan caminando, que el día está hermoso.","אם אפשר, לכו ברגל, היום יפהפה."]],
   qs:[{q:"מה קורה לאוטובוס של הנמל?",opts:["הוא מתעכב","הוא לא נוסע היום","הוא בחינם"]},{q:"מה ממליצים?",opts:["ללכת ברגל","לנסוע במונית","להישאר בבית"]}]},
  {id:"dedicatoria", es:"Un tema dedicado", he:"שיר מוקדש", lines:[["loc","Este tema va dedicado a Sofi, que hoy toca en el templo.","השיר הזה מוקדש לסופי, שמנגנת היום במקדש."],["loc","Se lo manda Lucía, con mucho cariño.","שולחת לה לוסיה, באהבה רבה."],["loc","¡Suerte, Sofi! Te vamos a estar escuchando.","בהצלחה, סופי! נקשיב לך."]],
   qs:[{q:"למי מוקדש השיר?",opts:["לסופי","ללוסיה","לגרסיאלה"]},{q:"מי שלחה את ההקדשה?",opts:["לוסיה","סופי","גרסיאלה"]}]},
  {id:"consejos", es:"Los consejos de Graciela", he:"העצות של גרסיאלה", lines:[["loc","Llegó la sección «Los consejos de Graciela».","הגיע הזמן לפינה 'העצות של גרסיאלה'."],["nigiri","Una oyente me pregunta: ¿qué hago si no puedo dormir?","מאזינה שואלת אותי: מה לעשות אם אני לא מצליחה להירדם?"],["nigiri","Mirá, querida: un té de manzanilla, nada de celular, y a la cama temprano.","תקשיבי, יקירה: תה קמומיל, בלי טלפון, ולמיטה מוקדם."],["nigiri","¡Y nada de café después de las cinco!","ובלי קפה אחרי חמש!"]],
   qs:[{q:"על מה המאזינה שאלה?",opts:["מה לעשות כשלא נרדמים","איך לאפות עוגה","איפה קונים תה"]},{q:"מה לא לשתות אחרי חמש?",opts:["קפה","תה","חלב"]}]}
];
LANG_ES.ronda = [
  {id:"primera", es:"La primera ronda", he:"הסבב הראשון", lines:[["panda","Bienvenida a la ronda. ¿Sabés cómo funciona el mate?","ברוכה הבאה לסבב. את יודעת איך עובד המאטה?"],["panda","Yo soy el cebador: preparo el mate y se lo paso a cada uno.","אני ה'סבאדור': מכין את המאטה ומעביר לכל אחד."],["panda","Vos lo tomás todo, hasta que hace ruidito, y me lo devolvés.","את שותה הכול, עד שהוא משמיע רעש, ומחזירה לי."],["nigiri","Y ojo: no se dice «gracias» hasta que no querés más.","ושימי לב: לא אומרים 'תודה' עד שלא רוצים יותר."],["maki","¡Claro! Si decís «gracias», se termina tu ronda.","ברור! אם אומרים 'תודה', הסבב שלך נגמר."]],
   qs:[{q:"מה עושה ה'סבאדור'?",opts:["מכין את המאטה ומעביר לכולם","שותה ראשון","מביא עוגיות"]},{q:"מה קורה כשאומרים 'גרסיאס'?",opts:["לא מקבלים יותר מאטה","מקבלים עוד אחד","צריך לשלם"]}],
   ask:{who:"panda", es:"Bueno, ¿querés un mate? ¿Dulce o amargo?", he:"טוב, את רוצה מאטה? מתוק או מר?", hint:"Sí, quiero… / Dulce, por favor", model:"¡Sí! Uno dulce, por favor."}},
  {id:"chismes", es:"Chismes del barrio", he:"רכילות שכונתית", lines:[["kitsune","¿Se enteraron? Pepe y Michi salieron a cenar el sábado.","שמעתם? פפה ומיצ'י יצאו לארוחת ערב בשבת."],["maki","¡No te puedo creer! ¿Pepe, la rana?","אני לא מאמין! פפה, הצפרדע?"],["kitsune","Sí, sí. Los vi en el ramen de Kenji, re acaramelados.","כן, כן. ראיתי אותם בראמן של קנג'י, ממש מאוהבים."],["nigiri","Ay, Lucía, ¡vos te enterás de todo!","אוי, לוסיה, את יודעת הכול!"],["kitsune","¿Y qué querés? Si vivo en el medio del barrio.","ומה את רוצה? אני גרה באמצע השכונה."]],
   qs:[{q:"מי יצאו לארוחה?",opts:["פפה ומיצ'י","מרטין וסופי","טומאס וגרסיאלה"]},{q:"איפה לוסיה ראתה אותם?",opts:["בראמן של קנג'י","בשוק","במקדש"]}],
   ask:{who:"kitsune", es:"¿Y vos? ¿Cómo conociste a tu novio?", he:"ואת? איך הכרת את החבר שלך?", hint:"Lo conocí en… / Nos conocimos…", model:"Nos conocimos en una fiesta de unos amigos."}},
  {id:"partido", es:"El partido de ayer", he:"המשחק של אתמול", lines:[["maki","¿Vieron el partido de ayer? ¡Un desastre!","ראיתם את המשחק אתמול? אסון!"],["panda","Tranquilo, Martín. Perdimos uno a cero, no es el fin del mundo.","רגוע, מרטין. הפסדנו אחת-אפס, זה לא סוף העולם."],["maki","¡Pero el árbitro no vio el penal! ¡Era clarísimo!","אבל השופט לא ראה את הפנדל! זה היה ברור לגמרי!"],["tanuki","En mis tiempos, los árbitros veían todo, ¿eh?","בזמני, השופטים ראו הכול, אה?"],["maki","Sí, abuelo, y la pelota era de madera…","כן, סבא, והכדור היה מעץ..."]],
   qs:[{q:"מה הייתה התוצאה?",opts:["הפסידו 1–0","ניצחו 2–1","תיקו"]},{q:"על מה מרטין כועס?",opts:["השופט לא ראה פנדל","ירד גשם","הכדור נקרע"]}],
   ask:{who:"maki", es:"¿Y a vos te gusta el fútbol? ¿De qué equipo sos?", he:"ואת אוהבת כדורגל? בעד איזו קבוצה את?", hint:"Me gusta… / No me gusta mucho… / Soy de…", model:"No mucho, pero mi novio es de Boca."}},
  {id:"finde", es:"Planes para el finde", he:"תוכניות לסוף השבוע", lines:[["nigiri","¿Qué hacen este fin de semana?","מה אתם עושים בסוף השבוע?"],["usagi","Yo tengo ensayo el sábado a la mañana, pero el domingo estoy libre.","יש לי חזרה בשבת בבוקר, אבל ביום ראשון אני פנויה."],["panda","¿Y si vamos a la playa el domingo? Llevamos el mate y unas facturas.","ומה אם נלך לים ביום ראשון? ניקח מאטה ומאפים."],["usagi","¡Dale! Pero si llueve, nos quedamos en casa viendo una peli.","יאללה! אבל אם יורד גשם, נשארים בבית ורואים סרט."]],
   qs:[{q:"מתי יש לסופי חזרה?",opts:["שבת בבוקר","ראשון בערב","שישי"]},{q:"מה עושים אם יורד גשם?",opts:["נשארים בבית ורואים סרט","הולכים לים בכל זאת","הולכים לשוק"]}],
   ask:{who:"nigiri", es:"¿Venís con nosotros a la playa el domingo?", he:"את באה איתנו לים ביום ראשון?", hint:"Sí, voy… / No puedo porque…", model:"¡Sí, me encantaría! Llevo unas galletitas."}},
  {id:"cartas", es:"Recuerdos del abuelo", he:"זיכרונות של סבא", lines:[["tanuki","Cuando yo era chico, no había celulares.","כשהייתי קטן, לא היו טלפונים ניידים."],["tanuki","Para hablar con mi novia, le escribía cartas, y tardaban una semana en llegar.","כדי לדבר עם החברה שלי, כתבתי לה מכתבים, והם לקחו שבוע להגיע."],["kitsune","¡Una semana! Yo me muero si no me contestan en cinco minutos.","שבוע! אני מתה אם לא עונים לי תוך חמש דקות."],["tanuki","Y bueno, por eso cada carta era un tesoro, querida.","נו, בגלל זה כל מכתב היה אוצר, יקירה."]],
   qs:[{q:"איך הוא דיבר עם החברה שלו?",opts:["כתב לה מכתבים","בטלפון","בהודעות"]},{q:"כמה זמן לקח למכתב להגיע?",opts:["שבוע","יום","חודש"]}],
   ask:{who:"tanuki", es:"Y vos, ¿alguna vez escribiste una carta de amor?", he:"ואת, כתבת פעם מכתב אהבה?", hint:"Sí, una vez… / No, nunca…", model:"Sí, una vez le escribí una carta a mi novio."}},
  {id:"empanadas", es:"¿Qué pedimos?", he:"מה מזמינים?", lines:[["maki","Che, tengo un hambre… ¿pedimos algo?","אני מת מרעב... נזמין משהו?"],["nigiri","¿Pizza o empanadas?","פיצה או אמפנדות?"],["panda","Empanadas, pero de carne y de jamón y queso.","אמפנדות, אבל של בשר ושל חזיר וגבינה."],["maki","Dale, pido una docena. ¿Alguien quiere de humita?","יאללה, אני מזמין תריסר. מישהו רוצה של תירס?"],["nigiri","¡Yo! Dos de humita para mí.","אני! שתיים של תירס בשבילי."]],
   qs:[{q:"מה מזמינים?",opts:["אמפנדות","פיצה","ראמן"]},{q:"כמה אמפנדות מרטין מזמין?",opts:["תריסר (12)","שש","עשרים"]}],
   ask:{who:"maki", es:"¿Y vos de qué querés las empanadas?", he:"ואת, מאיזה סוג את רוצה אמפנדות?", hint:"Quiero de… (carne / jamón y queso / humita)", model:"Para mí, dos de carne y una de humita."}}
];
// ---- garden ----
LANG_ES.garden = {
  crops:{ tomate:{grow:4,seed:5,yield:3,sell:3,pl:"los tomates"}, frutilla:{grow:6,seed:8,yield:4,sell:4,pl:"las frutillas"}, cebolla:{grow:5,seed:5,yield:3,sell:3,pl:"las cebollas"}, papa:{grow:8,seed:6,yield:4,sell:3,pl:"las papas"}, choclo:{grow:10,seed:8,yield:3,sell:5,pl:"los choclos"}, aji:{grow:7,seed:7,yield:4,sell:4,pl:"los ajíes"} },
  window:24, thirsty:8, dry:20,
  acts:{plantar:"🌱",regar:"💧",yuyos:"🌿",cosechar:"🧺",sacar:"🗑"},
  actEs:{plantar:"plantar",regar:"regar",yuyos:"sacar los yuyos",cosechar:"cosechar",sacar:"sacar la planta"},
  say:{
    empty:["La tierra está lista. ¿Qué plantamos?","התלם מוכן. מה נשתול?"],
    thirsty:(pl)=>[`¡${pl[0].toUpperCase()+pl.slice(1)} tienen sed! Regalos.`,"הצמחים צמאים! תשקי אותם."],
    weeds:["Hay yuyos alrededor. Sacá los yuyos.","יש עשבים שוטים מסביב. תוציאי אותם."],
    growing:(pl,h)=>[`${pl[0].toUpperCase()+pl.slice(1)} están creciendo. Faltan ${h} horas.`,`הם גדלים. נשארו ${h} שעות.`],
    ripe:(pl,h)=>[`¡Ya están maduros! Cosechá ${pl} en las próximas ${h} horas.`,`הם בשלים! תקטפי אותם ב-${h} השעות הקרובות.`],
    dead:["Uy… se secaron porque nadie los regó. Sacá la planta.","אוי... הם התייבשו כי אף אחד לא השקה. תוציאי את הצמח."],
    rotten:(pl)=>[`¡Qué lástima! ${pl[0].toUpperCase()+pl.slice(1)} se pudrieron. Sacá la planta.`,"חבל! הם נרקבו. תוציאי את הצמח."],
    wrong:["¡No, eso no! Escuchá otra vez.","לא, לא זה! תקשיבי שוב."]
  }
};
// ---- contractor: Don Ramón ----
LANG_ES.matsPl = {ladrillo:"ladrillos", cemento:"bolsas de cemento", madera:"tablas de madera", vidrio:"vidrios", teja:"tejas", pintura:"latas de pintura", baldosa:"baldosas"};
LANG_ES.mats = {ladrillo:2, cemento:15, madera:4, vidrio:10, teja:3, pintura:12, baldosa:3};
LANG_ES.obras = [
  {id:"altillo", es:"el altillo", he:"עליית הגג", hours:6, scene:"home",
   ask:"Para el altillo necesito cuarenta ladrillos, dos bolsas de cemento y diez tablas de madera.", askHe:"לעליית הגג אני צריך ארבעים לבנים, שני שקי מלט ועשרה קרשי עץ.", need:{ladrillo:40,cemento:2,madera:10}},
  {id:"terraza", es:"la terraza", he:"המרפסת על הגג", hours:8, scene:"garden",
   ask:"Para la terraza necesito treinta baldosas, tres bolsas de cemento y cuatro vidrios para la baranda.", askHe:"למרפסת אני צריך שלושים אריחים, שלושה שקי מלט וארבע זכוכיות למעקה.", need:{baldosa:30,cemento:3,vidrio:4}},
  {id:"quincho", es:"el quincho", he:"הקינצ'ו (פינת אסאדו מקורה)", hours:10, scene:"garden",
   ask:"Para el quincho necesito cincuenta ladrillos, veinte tejas, tres latas de pintura y seis tablas de madera.", askHe:"לקינצ'ו אני צריך חמישים לבנים, עשרים רעפים, שלוש פחיות צבע ושישה קרשי עץ.", need:{ladrillo:50,teja:20,pintura:3,madera:6}}
];
LANG_ES.ramon = {
  hi:["¡Buenas! Soy Ramón, el albañil. ¿Qué construimos?","שלום! אני רמון, הקבלן. מה בונים?"],
  missing:(m)=>`Me faltan ${m}.`, extra:(m)=>`Sobran ${m}.`,
  ok:(h)=>`¡Perfecto, está todo! Empiezo ya. Vuelvo en ${h} horas.`,
  working:(h)=>`Estoy trabajando… Faltan ${h} horas. ¡Paciencia!`,
  paint:"¡Terminé! ¿De qué color pintamos las paredes?",
  done:"¡Listo! Quedó hermoso. ¡Que lo disfrutes!"
};
// ---- songs (original couplets) ----
LANG_ES.songs = [
  {es:"La luna sale en el barrio", lines:[["La luna sale en el barrio,","הירח עולה בשכונה,"],["y yo te espero en el balcón;","ואני מחכה לך במרפסת;"],["tomamos mate despacito,","שותים מאטה לאט לאט,"],["y me late el corazón.","והלב שלי דופק."]]},
  {es:"Domingo de asado", lines:[["Un domingo de asado,","יום ראשון של אסאדו,"],["con la familia y el sol,","עם המשפחה והשמש,"],["mi abuela canta un tango,","סבתא שלי שרה טנגו,"],["¡qué lindo que es el amor!","כמה יפה האהבה!"]]},
  {es:"Llueve sobre la isla", lines:[["Llueve sobre la isla,","יורד גשם על האי,"],["los peces bailan en el mar;","הדגים רוקדים בים;"],["yo me quedo en casita,","אני נשארת בבית,"],["con un té para tomar.","עם תה לשתות."]]},
  {es:"¿Bailamos?", lines:[["Che, ¿bailamos un ratito?","היי, נרקוד קצת?"],["La música está genial;","המוזיקה מעולה;"],["un pasito para adelante,","צעד קטן קדימה,"],["y otro pasito para atrás.","ועוד צעד אחורה."]]},
  {es:"Buenas noches, Sushimon", lines:[["Mi Sushimon tiene hambre,","לסושימון שלי יש רעב,"],["le doy arroz y un mochi;","אני נותנת לו אורז ומוצ'י;"],["después se duerme tranquilo,","אחר כך הוא נרדם רגוע,"],["y le digo: buenas noches.","ואני אומרת לו: לילה טוב."]]},
  {es:"Por el bosque", lines:[["Caminando por el bosque,","הולכת ביער,"],["escucho un pájaro cantar;","שומעת ציפור שרה;"],["el viento me dice hola,","הרוח אומרת לי שלום,"],["y me invita a pasear.","ומזמינה אותי לטייל."]]}
];
LANG_ES.host = {
  arrive:"¡Gracias por invitarme! ¿Qué preparaste?", arriveHe:"תודה שהזמנת אותי! מה הכנת?",
  hint:(d)=>`Preparé ${d}.`, fav:"¡No te puedo creer, es mi comida favorita!", yum:"¡Mmm, qué rico! Te salió bárbaro.",
  bye:"¡Gracias por todo! La próxima vez te invito yo.", byeHe:"תודה על הכול! בפעם הבאה אני מזמין/ה."
};
LANG_ES.stars = {intro:"¡Qué noche tan linda! Mirá: la luna, las estrellas… ¿Pedimos un deseo?", introHe:"איזה לילה יפה! תראי: הירח, הכוכבים... נבקש משאלה?", hint:"Quiero… / Ojalá…", model:"Quiero hablar castellano con la familia de mi novio."};
const LANGS = {es: LANG_ES};
