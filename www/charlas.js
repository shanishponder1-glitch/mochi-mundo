// Variety: radio programmes, TV shows, mate circles, stories, chat topics and scenes, each tagged with vocabulary topics (t).
// The game picks the ones that share most words with today's set and were not heard lately. In qs, the first option is the right one.
{
const L=LANG_ES;
const T={clima:["מזג אוויר"],noticias:["קניות","עיר"],llamado:["חיות","טבע"],horoscopo:["רגשות"],receta:["אוכל","מטבח"],futbol:["פנאי","תרבות"],publicidad:["אוכל"],transito:["עיר"],dedicatoria:["פנאי"],consejos:["בריאות"],
  primera:["תרבות"],chismes:["רגשות ויחסים"],partido:["פנאי","תרבות"],finde:["פנאי","זמן"],cartas:["רגשות ויחסים","זמן"],empanadas:["אוכל"]};
for(const x of [...L.radio,...L.ronda]) x.t=T[x.id]||[];
const prog=(id,es,he,t,lines,qs)=>({id,es,he,t,lines,qs:qs.map(([q,...opts])=>({q,opts}))});

L.radio.push(
  prog("mudanza","La mudanza","המעבר דירה",["בית","מספרים"],[
    ["loc","Hoy hablamos de mudanzas. Hola, Lucía, ¿es verdad que te mudaste?","היום מדברים על מעבר דירה. היי לוסיה, נכון שעברת דירה?"],
    ["kitsune","¡Sí! Me mudé el martes. Subí doce cajas por la escalera, porque el ascensor no andaba.","כן! עברתי ביום שלישי. סחבתי שתים עשרה קופסאות במדרגות, כי המעלית לא עבדה."],
    ["loc","¡Doce! ¿Y ya ordenaste todo?","שתים עשרה! וכבר סידרת הכול?"],
    ["kitsune","No, todavía no encuentro la almohada ni la llave del baño.","לא, אני עדיין לא מוצאת את הכרית ואת המפתח של השירותים."]],
    [["למה היא עלתה במדרגות?","המעלית לא עבדה","היא אוהבת ספורט","היא גרה בקומה הראשונה"],["מה היא עוד לא מצאה?","את הכרית","את הטלוויזיה","את החתול"]]),
  prog("perdido","Se busca un perro","מחפשים כלב",["חיות","עיר","צבעים"],[
    ["loc","Atención: en la plaza se perdió un perro chico y negro.","שימו לב: בכיכר הלך לאיבוד כלב קטן ושחור."],
    ["loc","Se llama Tango, tiene las orejas largas y un collar rojo.","קוראים לו טנגו, יש לו אוזניים ארוכות וקולר אדום."],
    ["loc","Si lo ven, no corran, porque se asusta.","אם אתם רואים אותו, אל תרוצו, כי הוא נבהל."],
    ["loc","Llamen a la radio, que su dueño lo está esperando.","תתקשרו לרדיו, הבעלים שלו מחכה לו."]],
    [["איך הכלב נראה?","קטן ושחור","גדול ולבן","חום עם זנב קצר"],["מה לא כדאי לעשות?","לרוץ","להתקשר","לחכות"]]),
  prog("entrevista","Una entrevista de trabajo","ראיון עבודה",["עבודה","מקצועות","רגשות"],[
    ["loc","Hoy nos acompaña Sofi, que ayer tuvo una entrevista de trabajo.","היום איתנו סופי, שאתמול היה לה ראיון עבודה."],
    ["usagi","Sí. Estaba muy nerviosa y llegué media hora antes.","כן. הייתי מאוד לחוצה והגעתי חצי שעה קודם."],
    ["loc","¿Y qué te preguntaron?","ומה שאלו אותך?"],
    ["usagi","Me preguntaron si me gusta trabajar en equipo. Les dije que sí, y empiezo el lunes.","שאלו אם אני אוהבת לעבוד בצוות. אמרתי שכן, ואני מתחילה ביום שני."],
    ["loc","¡Felicitaciones, Sofi!","מזל טוב, סופי!"]],
    [["איך סופי הרגישה?","לחוצה","כועסת","משועממת"],["מה קרה בסוף?","היא מתחילה ביום שני","לא קיבלו אותה","היא ויתרה"]]),
  prog("viajar","Viajar con poca plata","לטייל עם מעט כסף",["טיולים","קניות"],[
    ["loc","¿Querés viajar y no tenés mucha plata? Escuchá estos consejos.","רוצה לטייל ואין לך הרבה כסף? תקשיבי לעצות האלה."],
    ["loc","Primero, comprá el pasaje con tiempo, porque después sale más caro.","קודם כול, תקני את הכרטיס מראש, כי אחר כך הוא יקר יותר."],
    ["loc","Segundo, llevá una valija chica. Casi nadie usa todo lo que lleva.","שנית, קחי מזוודה קטנה. כמעט אף אחד לא משתמש בכל מה שהוא לוקח."],
    ["loc","Y tercero, preguntale a la gente del lugar dónde come.","ושלישית, תשאלי את המקומיים איפה הם אוכלים."]],
    [["מתי כדאי לקנות כרטיס?","מראש","ברגע האחרון","בשדה התעופה"],["איזו מזוודה כדאי לקחת?","קטנה","גדולה","שתי מזוודות"]]),
  prog("medico","La doctora contesta","הרופאה עונה",["בריאות","גוף"],[
    ["loc","Hoy, la doctora contesta. Tomás pregunta qué hacer con el dolor de espalda.","היום הרופאה עונה. טומאס שואל מה עושים עם כאב גב."],
    ["mochiAbuela","Primero, no te quedes todo el día en la silla. Caminá un poco cada hora.","קודם כול, אל תישאר כל היום בכיסא. תלך קצת כל שעה."],
    ["mochiAbuela","Fijate también en la almohada: no tiene que ser muy alta.","תבדוק גם את הכרית: היא לא צריכה להיות גבוהה מדי."],
    ["mochiAbuela","Y si en una semana te sigue doliendo, pedí un turno con tu médico.","ואם אחרי שבוע עדיין כואב, תקבע תור אצל הרופא שלך."]],
    [["מה כואב לטומאס?","הגב","הראש","הבטן"],["מה לעשות אם עדיין כואב אחרי שבוע?","לקבוע תור לרופא","לקנות כרית גבוהה","לשבת יותר"]]),
  prog("celu","Un día sin celular","יום בלי טלפון",["טכנולוגיה","זמן"],[
    ["loc","Le pedimos a Martín que pase un día sin celular. ¿Cómo te fue?","ביקשנו ממרטין להעביר יום בלי טלפון. איך היה?"],
    ["maki","Al principio, horrible. Lo busqué en el bolsillo veinte veces.","בהתחלה, נורא. חיפשתי אותו בכיס עשרים פעם."],
    ["loc","¿Y después?","ואחר כך?"],
    ["maki","Después leí un libro entero y dormí bárbaro. Pero hoy tenía ochenta mensajes.","אחר כך קראתי ספר שלם וישנתי מעולה. אבל היום חיכו לי שמונים הודעות."]],
    [["איך היה בהתחלה?","נורא","קל","משעמם אבל נחמד"],["כמה הודעות חיכו לו?","שמונים","שמונה","עשרים"]]),
  prog("vecinos","El vecino del tercero","השכן מקומה שלוש",["בית","דעות","אנשים"],[
    ["loc","Llama una vecina que no puede dormir. ¿Qué pasa?","מתקשרת שכנה שלא מצליחה לישון. מה קורה?"],
    ["neko","El vecino del tercero toca la batería todas las noches. ¡A las once!","השכן מקומה שלוש מנגן בתופים כל לילה. באחת עשרה!"],
    ["loc","¿Y hablaste con él?","ודיברת איתו?"],
    ["neko","Sí, y me invitó a cantar en su banda. Ahora no sé si quejarme o ensayar.","כן, והוא הזמין אותי לשיר בלהקה שלו. עכשיו אני לא יודעת אם להתלונן או לעשות חזרות."]],
    [["מה השכן עושה בלילה?","מנגן בתופים","מבשל","רואה טלוויזיה"],["מה הוא הציע לה?","לשיר בלהקה שלו","לעבור דירה","לקנות את התופים"]]),
  prog("reciclar","La isla recicla","האי ממחזר",["חברה","טבע"],[
    ["loc","Desde el lunes, la isla empieza a reciclar.","מיום שני האי מתחיל למחזר."],
    ["loc","Las botellas van en la bolsa verde, y el papel, en la azul.","הבקבוקים הולכים לשקית הירוקה, והנייר לכחולה."],
    ["loc","La basura común se saca los martes y los jueves a la noche.","את האשפה הרגילה מוציאים בימי שלישי וחמישי בלילה."],
    ["loc","Es fácil, y la playa va a estar más limpia.","זה קל, והחוף יהיה נקי יותר."]],
    [["לאן הולכים הבקבוקים?","לשקית הירוקה","לשקית הכחולה","לים"],["מתי מוציאים את האשפה הרגילה?","שלישי וחמישי בלילה","שני בבוקר","כל יום"]]),
  prog("ropa","¿Qué me pongo?","מה ללבוש?",["בגדים","צבעים"],[
    ["loc","Llegó la sección de moda. Lucía, tengo un casamiento. ¿Qué me pongo?","הגענו לפינת האופנה. לוסיה, יש לי חתונה. מה ללבוש?"],
    ["kitsune","Un traje azul y zapatos negros. Y por favor, sin zapatillas.","חליפה כחולה ונעליים שחורות. ובבקשה, בלי נעלי ספורט."],
    ["loc","¿Y si hace frío?","ואם יהיה קר?"],
    ["kitsune","Llevá una bufanda linda. Pero sacate ese gorro, que parece del pijama.","קח צעיף יפה. אבל תוריד את הכובע הזה, הוא נראה כמו של הפיג'מה."]],
    [["לאן הוא הולך?","לחתונה","לים","לעבודה"],["מה אסור לו לנעול?","נעלי ספורט","נעליים שחורות","מגפיים"]]),
  prog("idiomas","Aprender un idioma","ללמוד שפה",["לימודים","פעלים"],[
    ["loc","¿Cómo se aprende un idioma? Nos cuenta Don Tanuki.","איך לומדים שפה? דון טנוקי מספר לנו."],
    ["tanuki","Yo aprendí italiano escuchando a mis vecinos. Al principio no entendía nada.","אני למדתי איטלקית מהקשבה לשכנים שלי. בהתחלה לא הבנתי כלום."],
    ["tanuki","Un día entendí una palabra, después dos, y un año más tarde, los chistes.","יום אחד הבנתי מילה, אחר כך שתיים, ושנה אחרי זה, את הבדיחות."],
    ["tanuki","El secreto es hablar aunque te equivoques.","הסוד הוא לדבר גם אם את טועה."]],
    [["איך הוא למד איטלקית?","הקשיב לשכנים","בבית ספר","מספר"],["מה הסוד?","לדבר גם כשטועים","ללמוד דקדוק","לנסוע לאיטליה"]]),
  prog("ruidos","Adiviná el lugar","נחשי את המקום",["עיר","טבע","מקום"],[
    ["loc","Jugamos a «Adiviná el lugar». Primera pista: hay mucha gente y todos esperan.","משחקים 'נחשי את המקום'. רמז ראשון: יש הרבה אנשים וכולם מחכים."],
    ["loc","Segunda pista: hay valijas por todos lados.","רמז שני: יש מזוודות בכל מקום."],
    ["loc","Tercera pista: algunos lloran y otros se abrazan.","רמז שלישי: חלק בוכים ואחרים מתחבקים."],
    ["loc","¿Ya sabés? La respuesta, después de la música.","כבר יודעת? התשובה, אחרי המוזיקה."]],
    [["איזה מקום זה?","שדה תעופה","ספרייה","סופרמרקט"],["מה יש בכל מקום?","מזוודות","ספרים","כלבים"]]),
  prog("estrellas","El cielo de esta noche","השמיים הלילה",["טבע","זמן"],[
    ["loc","Esta noche, miren el cielo: hay luna llena.","הלילה תסתכלו לשמיים: יש ירח מלא."],
    ["loc","A eso de las diez, se va a ver muy grande sobre el mar.","בסביבות עשר יראו אותו גדול מאוד מעל הים."],
    ["loc","Apaguen las luces de casa y salgan al balcón.","כבו את האורות בבית וצאו למרפסת."],
    ["loc","Si está nublado, no pasa nada: mañana también se ve.","אם מעונן, לא נורא: רואים אותו גם מחר."]],
    [["מה יראו הלילה?","ירח מלא","סופה","קשת"],["מה כדאי לכבות?","את האורות","את הטלפון","את הרדיו"]]),
  prog("regalo","Un regalo difícil","מתנה קשה",["חגים","קניות","משפחה"],[
    ["loc","Llama Pepe. Pepe, ¿en qué te ayudamos?","פפה מתקשר. פפה, במה נעזור לך?"],
    ["rana","Mañana es el cumpleaños de mi hermana y no sé qué regalarle.","מחר יום ההולדת של אחותי ואני לא יודע מה לתת לה."],
    ["loc","¿Qué le gusta?","מה היא אוהבת?"],
    ["rana","Le gusta leer, pero ya tiene todos los libros.","היא אוהבת לקרוא, אבל כבר יש לה את כל הספרים."],
    ["loc","Entonces regalale una lámpara linda para leer de noche.","אז תן לה מנורה יפה לקריאה בלילה."]],
    [["למי המתנה?","לאחותו","לאמא שלו","לחבר"],["מה מציעים לו לקנות?","מנורה","ספר","שעון"]]),
  prog("dormilon","Llegué tarde","איחרתי",["זמן","עבודה","סלנג"],[
    ["loc","Pregunta del día: ¿cuál fue tu peor excusa para llegar tarde?","שאלת היום: מה היה התירוץ הכי גרוע שלך לאיחור?"],
    ["maki","Una vez dije que se había roto el bondi. Pero mi jefe viajaba en el mismo.","פעם אמרתי שהאוטובוס התקלקל. אבל הבוס שלי נסע באותו אחד."],
    ["loc","¡No! ¿Y qué te dijo?","לא! ומה הוא אמר לך?"],
    ["maki","Nada. Me dio un reloj para mi cumpleaños.","כלום. הוא נתן לי שעון ליום ההולדת."]],
    [["מה היה התירוץ?","האוטובוס התקלקל","הוא היה חולה","לא היה חשמל"],["מה הבוס נתן לו?","שעון","מכתב פיטורים","אופניים"]])
);

L.tv=[
  prog("tv_novela","Telenovela: El secreto de Rosa","טלנובלה: הסוד של רוזה",["רגשות ויחסים","רגשות","משפחה"],[
    ["kitsune","¡Decime la verdad, Ricardo! ¿Quién es Rosa?","תגיד לי את האמת, ריקרדו! מי זו רוזה?"],
    ["maki","No es lo que pensás, mi amor.","זה לא מה שאת חושבת, אהובתי."],
    ["kitsune","¡Encontré una foto y una carta en tu campera!","מצאתי תמונה ומכתב במעיל שלך!"],
    ["maki","Rosa es… ¡mi hermana! Hace veinte años que la busco.","רוזה היא... אחותי! אני מחפש אותה עשרים שנה."],
    ["kitsune","¡¿Tu hermana?! Perdoname, Ricardo. Abrazame.","אחותך?! סלח לי, ריקרדו. חבק אותי."]],
    [["מי זו רוזה?","אחותו של ריקרדו","החברה שלו","השכנה"],["איפה היא מצאה את התמונה?","במעיל","במגירה","מתחת למיטה"]]),
  prog("tv_docu","Documental: El carpincho","סרט טבע: הקפיברה",["חיות","טבע"],[
    ["tanuki","A la orilla del río vive un animal muy tranquilo: el carpincho.","על גדת הנהר חי בעל חיים רגוע מאוד: הקפיברה."],
    ["tanuki","Pasa muchas horas en el agua, porque no le gusta el calor.","היא מבלה שעות רבות במים, כי היא לא אוהבת חום."],
    ["tanuki","Come pasto, vive en grupo y casi nunca se pelea.","היא אוכלת עשב, חיה בקבוצה וכמעט אף פעם לא רבה."],
    ["tanuki","A veces, un pájaro descansa arriba de su cabeza.","לפעמים ציפור נחה לה על הראש."]],
    [["למה הקפיברה במים?","היא לא אוהבת חום","היא מחפשת דגים","היא מפחדת"],["מה נח לה לפעמים על הראש?","ציפור","דג","חתול"]]),
  prog("tv_quiz","El juego de las preguntas","שעשועון השאלות",["מספרים","טבע","לימודים"],[
    ["loc","Sofi, por cien monedas: ¿cuántas patas tiene una araña?","סופי, על מאה מטבעות: כמה רגליים יש לעכביש?"],
    ["usagi","Mmm… ¿seis? No, no. ¡Ocho!","הממ... שש? לא, לא. שמונה!"],
    ["loc","¡Correcto! Y ahora, por mil: ¿cuál es el planeta más grande?","נכון! ועכשיו, על אלף: מה כוכב הלכת הכי גדול?"],
    ["usagi","Estoy segura: es Júpiter.","אני בטוחה: צדק."],
    ["loc","¡Sí! ¡Ganaste mil monedas!","כן! זכית באלף מטבעות!"]],
    [["כמה רגליים יש לעכביש?","שמונה","שש","עשר"],["מה כוכב הלכת הכי גדול?","צדק","מאדים","הירח"]]),
  prog("tv_casa","Tu casa nueva","הבית החדש שלך",["בית","צבעים","תארים"],[
    ["nigiri","Esta cocina es vieja, oscura y muy chica.","המטבח הזה ישן, חשוך וקטן מאוד."],
    ["nigiri","Primero sacamos la pared. ¡Mirá cuánta luz!","קודם מורידים את הקיר. תראו כמה אור!"],
    ["nigiri","Pintamos todo de blanco y ponemos una mesa larga al lado de la ventana.","צובעים הכול בלבן ושמים שולחן ארוך ליד החלון."],
    ["nigiri","¿El resultado? La familia no quiere salir de la cocina.","התוצאה? המשפחה לא רוצה לצאת מהמטבח."]],
    [["מה הורידו?","את הקיר","את החלון","את הדלת"],["באיזה צבע צבעו?","לבן","כחול","צהוב"]]),
  prog("tv_policial","El caso de la bici robada","תעלומת האופניים",["עיר","פעלים","מקצועות"],[
    ["tanuki","Alguien se llevó la bici del panadero. ¿Dónde estabas anoche, Pepe?","מישהו לקח את האופניים של האופה. איפה היית אתמול בלילה, פפה?"],
    ["rana","¡En mi casa! Estaba durmiendo.","בבית שלי! ישנתי."],
    ["tanuki","Entonces, ¿por qué tenés los zapatos mojados?","אז למה הנעליים שלך רטובות?"],
    ["rana","Soy una rana, inspector.","אני צפרדע, המפקח."],
    ["tanuki","Buen punto. Que pase el siguiente.","נקודה טובה. שיבוא הבא."]],
    [["מה נעלם?","אופניים","לחם","נעליים"],["איפה פפה אומר שהיה?","בבית","במאפייה","בבריכה"]]),
  prog("tv_viaje","Mochila al hombro: Bariloche","תרמיל על הגב: ברילוצ'ה",["טיולים","טבע","מזג אוויר"],[
    ["usagi","¡Hola desde Bariloche, en el sur de la Argentina!","שלום מברילוצ'ה, בדרום ארגנטינה!"],
    ["usagi","Acá hay un lago enorme, montañas y un viento que te vuela el gorro.","יש פה אגם ענק, הרים ורוח שמעיפה את הכובע."],
    ["usagi","En invierno la gente viene a la nieve, y en verano, a caminar por el bosque.","בחורף באים בשביל השלג, ובקיץ, כדי ללכת ביער."],
    ["usagi","Y en el centro venden el mejor chocolate del país.","ובמרכז העיר מוכרים את השוקולד הכי טוב במדינה."]],
    [["מתי באים ללכת ביער?","בקיץ","בחורף","בסתיו"],["מה מוכרים במרכז?","שוקולד","כובעים","דגים"]]),
  prog("tv_oficina","Comedia: La oficina","קומדיה: המשרד",["עבודה","טכנולוגיה"],[
    ["panda","Buen día. ¿Quién apagó la computadora del jefe?","בוקר טוב. מי כיבה את המחשב של הבוס?"],
    ["maki","Yo no fui. Yo solo enchufé la pava.","זה לא אני. אני רק חיברתי את הקומקום לחשמל."],
    ["panda","¿En el enchufe de la computadora?","לשקע של המחשב?"],
    ["maki","Es que el mate no puede esperar.","מה לעשות, המאטה לא יכול לחכות."],
    ["panda","La reunión tampoco. ¡Vamos!","גם הישיבה לא. קדימה!"]],
    [["מה מרטין חיבר לחשמל?","קומקום","טלפון","מדפסת"],["לאן צריך ללכת?","לישיבה","הביתה","לארוחת צהריים"]]),
  prog("tv_gimnasia","Gimnasia con Tomás","התעמלות עם טומאס",["גוף","בריאות"],[
    ["panda","Buen día. Parate derecha y respirá.","בוקר טוב. תעמדי ישר ותנשמי."],
    ["panda","Levantá los brazos, despacio. Ahora bajalos.","תרימי את הידיים, לאט. עכשיו תורידי אותן."],
    ["panda","Mové el cuello a la derecha… y a la izquierda.","תזיזי את הצוואר ימינה... ושמאלה."],
    ["panda","Muy bien. Ahora tocate los pies. Si no llegás, no importa.","טוב מאוד. עכשיו תיגעי בכפות הרגליים. אם את לא מגיעה, לא נורא."]],
    [["מה מרימים?","את הידיים","את הרגליים","את הכיסא"],["במה צריך לגעת בסוף?","בכפות הרגליים","באף","בגב"]]),
  prog("tv_noticiero","El noticiero de la noche","חדשות הערב",["חברה","מזג אוויר"],[
    ["loc","Buenas noches. Mañana hay paro de colectivos, desde las seis de la mañana.","ערב טוב. מחר יש שביתת אוטובוסים, משש בבוקר."],
    ["loc","Las escuelas abren igual, pero una hora más tarde.","בתי הספר נפתחים בכל זאת, אבל שעה מאוחר יותר."],
    ["loc","Además, sigue la ola de calor: tomen mucha agua.","חוץ מזה, גל החום נמשך: שתו הרבה מים."],
    ["loc","Y una buena noticia: el sábado abre la biblioteca nueva.","וחדשה טובה: בשבת נפתחת הספרייה החדשה."]],
    [["מה יש מחר?","שביתת אוטובוסים","בחירות","סופה"],["מה נפתח בשבת?","ספרייה","בית ספר","בית קולנוע"]]),
  prog("tv_reality","Cita a ciegas","דייט עיוור",["רגשות ויחסים","פנאי","רגשות"],[
    ["neko","Hola. Contame, ¿qué hacés en tu tiempo libre?","היי. ספר לי, מה אתה עושה בזמן הפנוי?"],
    ["rana","Me gusta nadar, y los domingos voy al cine. ¿Y a vos?","אני אוהב לשחות, ובימי ראשון אני הולך לקולנוע. ואת?"],
    ["neko","A mí me encanta el cine, pero odio el agua.","אני מתה על קולנוע, אבל שונאת מים."],
    ["rana","Bueno, podemos empezar por el cine.","טוב, אפשר להתחיל בקולנוע."],
    ["neko","Me caés bien, rana.","אתה מוצא חן בעיניי, צפרדע."]],
    [["מה היא שונאת?","מים","קולנוע","ימי ראשון"],["איפה הם יתחילו?","בקולנוע","בבריכה","במסעדה"]])
];

const ronda=(id,es,he,t,lines,qs,who,ask)=>({...prog(id,es,he,t,lines,qs),ask:{who,es:ask[0],he:ask[1],hint:ask[2],model:ask[3]}});
L.ronda.push(
  ronda("series","¿Qué serie miramos?","איזו סדרה רואים?",["פנאי"],[
    ["usagi","Terminé la serie y ahora no sé qué hacer con mi vida.","סיימתי את הסדרה ועכשיו אני לא יודעת מה לעשות עם החיים שלי."],
    ["maki","Mirá una de terror.","תראי משהו של אימה."],
    ["usagi","¡Ni loca! Después no duermo.","בשום אופן לא! אחר כך אני לא ישנה."],
    ["panda","Hay una comedia nueva. Los capítulos duran veinte minutos.","יש קומדיה חדשה. הפרקים נמשכים עשרים דקות."]],
    [["למה סופי לא רוצה אימה?","היא לא תישן אחר כך","זה ארוך מדי","היא כבר ראתה"],["כמה זמן נמשך פרק בקומדיה?","עשרים דקות","שעה","שעתיים"]],
    "usagi",["¿Y vos qué estás mirando ahora?","ומה את רואה עכשיו?","Estoy mirando… / Me gustan las…","Estoy mirando una serie de policías."]),
  ronda("miedos","¿A qué le tenés miedo?","ממה את מפחדת?",["רגשות","חיות"],[
    ["kitsune","Ayer vi una araña en el baño y salí corriendo.","אתמול ראיתי עכביש באמבטיה וברחתי בריצה."],
    ["panda","Pobre araña.","מסכן העכביש."],
    ["kitsune","¿Pobre araña? ¡Pobre yo! ¿A vos nada te da miedo?","מסכן העכביש? מסכנה אני! אותך שום דבר לא מפחיד?"],
    ["panda","Sí: el dentista.","דווקא כן: רופא השיניים."]],
    [["איפה היה העכביש?","באמבטיה","במטבח","במיטה"],["ממה טומאס מפחד?","מרופא שיניים","מעכבישים","מהחושך"]],
    "kitsune",["¿Y a vos qué te da miedo?","ומה מפחיד אותך?","Me da miedo… / Me dan miedo…","Me dan miedo las cucarachas."]),
  ronda("ofertas","Todo en oferta","הכול במבצע",["קניות","בגדים"],[
    ["nigiri","Miren las zapatillas que me compré. ¡A mitad de precio!","תראו איזה נעלי ספורט קניתי. בחצי מחיר!"],
    ["maki","Son lindas, pero ¿no te quedan grandes?","הן יפות, אבל הן לא גדולות עלייך?"],
    ["nigiri","Un poco. No había mi talle.","קצת. לא הייתה המידה שלי."],
    ["tanuki","Lo barato sale caro, querida.","הזול יוצא יקר, יקירה."]],
    [["מה גרסיאלה קנתה?","נעלי ספורט","תיק","שמלה"],["מה הבעיה?","הן גדולות עליה","הן יקרות","הן קרועות"]],
    "nigiri",["¿Y vos qué fue lo último que te compraste?","ומה הדבר האחרון שקנית לעצמך?","Me compré…","Me compré un pantalón negro."]),
  ronda("mascotas","¿Perro o gato?","כלב או חתול?",["חיות"],[
    ["usagi","Quiero adoptar un animal, pero no sé si perro o gato.","אני רוצה לאמץ חיה, אבל לא יודעת אם כלב או חתול."],
    ["maki","Perro. Te espera en la puerta cuando volvés.","כלב. הוא מחכה לך בדלת כשאת חוזרת."],
    ["kitsune","Gato. No hay que sacarlo a pasear cuando llueve.","חתול. לא צריך להוציא אותו לטיול כשיורד גשם."],
    ["usagi","¿Y un pez?","ודג?"]],
    [["למה לוסיה בעד חתול?","לא צריך להוציא אותו בגשם","הוא מחכה בדלת","הוא זול"],["מה סופי מציעה בסוף?","דג","ציפור","ארנב"]],
    "usagi",["¿Vos qué elegís, perro o gato? ¿Por qué?","מה את בוחרת, כלב או חתול? למה?","Elijo… porque…","Elijo perro, porque es muy cariñoso."]),
  ronda("trabajo","El peor trabajo","העבודה הכי גרועה",["עבודה","מקצועות"],[
    ["tanuki","Mi primer trabajo fue en una panadería. Entraba a las cuatro de la mañana.","העבודה הראשונה שלי הייתה במאפייה. הייתי מתחיל בארבע בבוקר."],
    ["maki","¿A las cuatro? ¡Qué garrón!","בארבע? איזה סיוט!"],
    ["tanuki","Sí, pero volvía a casa con pan caliente.","כן, אבל הייתי חוזר הביתה עם לחם חם."],
    ["panda","Yo una vez trabajé un solo día en una oficina. Me dormí en la reunión.","אני עבדתי פעם יום אחד בלבד במשרד. נרדמתי בישיבה."]],
    [["באיזו שעה דון טנוקי התחיל?","בארבע בבוקר","בשמונה","בחצות"],["מה קרה לטומאס?","נרדם בישיבה","איחר","שכח את המפתח"]],
    "tanuki",["¿Y vos de qué trabajás? ¿Te gusta?","ובמה את עובדת? את אוהבת את זה?","Trabajo en… / Trabajo de…","Trabajo en una oficina y me gusta bastante."]),
  ronda("lluvia","Un día de lluvia","יום גשום",["מזג אוויר","בית"],[
    ["panda","Me encanta cuando llueve. No hay que hacer nada.","אני מת על גשם. לא צריך לעשות כלום."],
    ["kitsune","A mí me aburre. Me quedo mirando por la ventana.","אותי זה משעמם. אני נשארת להסתכל מהחלון."],
    ["nigiri","Yo aprovecho y ordeno el placard.","אני מנצלת את זה ומסדרת את הארון."],
    ["panda","¿Ves? Por eso prefiero dormir.","את רואה? בגלל זה אני מעדיף לישון."]],
    [["מה גרסיאלה עושה בגשם?","מסדרת את הארון","ישנה","מבשלת"],["מה טומאס מעדיף?","לישון","לצאת","לקרוא"]],
    "panda",["¿Y vos qué hacés cuando llueve?","ומה את עושה כשיורד גשם?","Cuando llueve, me quedo… / leo… / miro…","Me quedo en casa y leo un libro."]),
  ronda("sueno","Si tuviera un año libre","אם הייתה לי שנה חופשית",["טיולים","לימודים"],[
    ["usagi","Imaginen: un año sin trabajar. ¿Qué hacen?","תדמיינו: שנה בלי עבודה. מה עושים?"],
    ["maki","Viajo por toda América en moto.","מטייל בכל אמריקה על אופנוע."],
    ["nigiri","Yo estudio pintura. Siempre quise pintar.","אני לומדת ציור. תמיד רציתי לצייר."],
    ["tanuki","Yo ya estoy jubilado. Hace diez años que tengo el año libre.","אני כבר בפנסיה. כבר עשר שנים שיש לי שנה חופשית."]],
    [["איך מרטין רוצה לטייל?","על אופנוע","במטוס","ברגל"],["מה גרסיאלה רוצה ללמוד?","ציור","בישול","מוזיקה"]],
    "usagi",["¿Y vos qué harías con un año libre?","ומה את היית עושה עם שנה חופשית?","Viajaría… / Estudiaría… / Voy a…","Viajaría a la Argentina y estudiaría castellano."]),
  ronda("compu","No anda el wifi","הוויי-פיי לא עובד",["טכנולוגיה"],[
    ["tanuki","Che, ayúdenme. El celular dice que no hay señal.","תעזרו לי. הטלפון אומר שאין קליטה."],
    ["kitsune","A ver… Don Tanuki, está en modo avión.","בוא נראה... דון טנוקי, הוא במצב טיסה."],
    ["tanuki","¡Pero si yo no viajo a ningún lado!","אבל אני לא טס לשום מקום!"],
    ["kitsune","Listo, ya anda. Tiene cuarenta mensajes de su nieta.","זהו, עובד. יש לך ארבעים הודעות מהנכדה שלך."]],
    [["מה הייתה הבעיה?","הטלפון היה במצב טיסה","הסוללה נגמרה","הוא נשבר"],["מי שלח הודעות?","הנכדה","הבת","הבנק"]],
    "kitsune",["¿Y vos cuántas horas por día usás el celu?","וכמה שעות ביום את בטלפון?","Lo uso… horas / Demasiado","Lo uso unas tres horas por día."])
);

// chat topics: [id, vocabulary topics, Spanish, Hebrew, first line, its Hebrew]
L.temas=[
  ["finde",["פנאי","זמן"],"planes para el fin de semana","תוכניות לסוף השבוע","¡Hola! ¿Qué tenés ganas de hacer este fin de semana?","היי! מה בא לך לעשות בסוף השבוע?"],
  ["viajes",["טיולים"],"viajes","טיולים","¡Hola! Estoy pensando en viajar. ¿Cuál fue el último viaje que hiciste?","היי! אני חושב/ת על טיול. מה הטיול האחרון שעשית?"],
  ["series",["פנאי"],"series y películas","סדרות וסרטים","¡Hola! Busco una serie para esta noche. ¿Me recomendás alguna?","היי! אני מחפש/ת סדרה להערב. יש לך המלצה?"],
  ["musica",["פנאי","תרבות"],"música y recitales","מוזיקה והופעות","¡Hola! ¿Qué música escuchaste hoy?","היי! איזו מוזיקה שמעת היום?"],
  ["laburo",["עבודה","מקצועות"],"el trabajo","עבודה","Che, contame, ¿cómo te fue hoy en el trabajo?","ספרי לי, איך היה לך היום בעבודה?"],
  ["animales",["חיות"],"animales y mascotas","חיות","¡Hola! Hoy vi un perro hermoso en la plaza. ¿Te gustan los animales?","היי! היום ראיתי כלב מקסים בכיכר. את אוהבת חיות?"],
  ["casa",["בית"],"la casa y los muebles","הבית והרהיטים","¡Hola! Estoy cambiando los muebles de lugar. ¿Cómo es tu casa?","היי! אני מזיז/ה רהיטים. איך הבית שלך?"],
  ["ropa",["בגדים","צבעים"],"ropa","בגדים","¡Hola! No sé qué ponerme hoy. ¿Vos qué tenés puesto?","היי! אני לא יודע/ת מה ללבוש היום. מה את לובשת?"],
  ["compras",["קניות"],"compras y precios","קניות ומחירים","¡Hola! Vengo de comprar y gasté un montón. ¿Qué fue lo último que te compraste?","היי! חזרתי מקניות ובזבזתי המון. מה הדבר האחרון שקנית?"],
  ["clima",["מזג אוויר"],"el clima y las estaciones","מזג אוויר ועונות","¡Hola! ¿Cómo está el tiempo por allá? ¿Hace frío o calor?","היי! מה מזג האוויר אצלך? קר או חם?"],
  ["salud",["בריאות","גוף"],"cómo te sentís","איך את מרגישה","¡Hola! Hoy me duele un poco la espalda. ¿Vos cómo te sentís?","היי! היום כואב לי קצת הגב. איך את מרגישה?"],
  ["ciudad",["עיר","מקום"],"tu ciudad y tu barrio","העיר והשכונה שלך","¡Hola! Quiero conocer tu ciudad. ¿Cómo es tu barrio?","היי! אני רוצה להכיר את העיר שלך. איך השכונה שלך?"],
  ["naturaleza",["טבע"],"el mar, la montaña y la naturaleza","ים, הרים וטבע","¡Hola! Fui a caminar al lado del mar. ¿Preferís la playa o la montaña?","היי! הלכתי לטייל ליד הים. את מעדיפה חוף או הרים?"],
  ["celu",["טכנולוגיה"],"el celular y las redes","הטלפון והרשתות","¡Hola! Se me rompió el celular. ¿Vos podés vivir sin el tuyo?","היי! הטלפון שלי נשבר. את יכולה לחיות בלי שלך?"],
  ["estudios",["לימודים"],"estudiar y aprender cosas nuevas","ללמוד דברים חדשים","¡Hola! Quiero aprender algo nuevo. ¿Qué te gustaría aprender a vos?","היי! אני רוצה ללמוד משהו חדש. מה את היית רוצה ללמוד?"],
  ["rutina",["זמן","פעלים"],"la rutina de todos los días","השגרה היומית","¡Hola! Hoy me levanté temprano. ¿A qué hora te levantás vos?","היי! היום קמתי מוקדם. באיזו שעה את קמה?"],
  ["animo",["רגשות","מצבים"],"cómo estás de ánimo","מצב רוח","¡Hola! Hoy me desperté de buen humor. ¿Y vos, cómo estás de ánimo?","היי! התעוררתי היום במצב רוח טוב. ומה מצב הרוח שלך?"],
  ["amigos",["אנשים","רגשות ויחסים"],"los amigos","חברים","¡Hola! Me llamó una amiga de la escuela. ¿Cómo es tu mejor amiga?","היי! התקשרה אליי חברה מבית הספר. איך החברה הכי טובה שלך?"],
  ["fiestas",["חגים"],"cumpleaños y fiestas","ימי הולדת וחגים","¡Hola! ¿Cuándo es tu cumpleaños? ¿Cómo te gusta festejarlo?","היי! מתי יום ההולדת שלך? איך את אוהבת לחגוג אותו?"],
  ["comida",["אוכל","מטבח"],"comidas del mundo y restaurantes","אוכל מהעולם ומסעדות","¡Hola! Quiero probar un restaurante nuevo. ¿Qué comida te gusta más?","היי! אני רוצה לנסות מסעדה חדשה. איזה אוכל את הכי אוהבת?"],
  ["deporte",["פנאי","גוף"],"deportes","ספורט","¡Hola! Salí a correr y no puedo más. ¿Vos hacés algún deporte?","היי! יצאתי לרוץ ואין לי כוח. את עושה איזה ספורט?"],
  ["infancia",["זמן","אנשים"],"cuando eras chica","כשהיית קטנה","¡Hola! Encontré una foto vieja. ¿Cómo eras cuando eras chica?","היי! מצאתי תמונה ישנה. איך היית כשהיית קטנה?"],
  ["suenos",["פעלים מתקדמים","דעות"],"planes y sueños para el futuro","חלומות ותוכניות לעתיד","¡Hola! Estuve pensando en el futuro. ¿Qué te gustaría hacer este año?","היי! חשבתי על העתיד. מה היית רוצה לעשות השנה?"],
  ["noticias",["חברה","דעות"],"las noticias","החדשות","¡Hola! Recién escuché las noticias en la radio. ¿Vos leés el diario?","היי! בדיוק שמעתי חדשות ברדיו. את קוראת עיתון?"],
  ["familia",["משפחה"],"los hermanos y los primos","אחים ובני דודים","¡Hola! Hoy me visitó mi primo. ¿Vos tenés hermanos?","היי! היום בן דוד שלי ביקר אותי. יש לך אחים?"],
  ["slang",["סלנג","ביטויים"],"palabras y dichos argentinos","מילים וביטויים ארגנטינאיים","¡Che! ¿Qué palabra argentina te parece la más graciosa?","תגידי! איזו מילה ארגנטינאית הכי מצחיקה בעינייך?"]
].map(([id,t,es,he,o,oh])=>({id,t,es,he,o:[o,oh]}));

// more situations for the free chat, before the family ones. o = first line on the phone
const [cena,abu,asa,libre]=L.chats;
cena.o=["¡Hola, querida! Pasá, sentate. ¿Cómo estuvo tu semana?","שלום יקירה! היכנסי, שבי. איך היה השבוע שלך?"];
abu.o=["¡Hola, nena! ¿Me escuchás bien? ¿Cómo estás?","שלום ילדה! את שומעת אותי טוב? מה שלומך?"];
asa.o=["¡Che, cuñada! Estoy organizando el domingo. ¿A qué hora podés venir?","היי גיסה! אני מארגן את יום ראשון. באיזו שעה את יכולה לבוא?"];
L.chats=[libre,
  {id:"tienda",he:"קונים בגדים",who:"Caro, la vendedora",p:"Sos Caro, vendedora de una tienda de ropa en Buenos Aires, simpática y paciente. La clienta busca ropa. Le preguntás qué busca, el talle, el color, y le ofrecés probarse.",o:["¡Hola! Bienvenida. ¿Buscás algo en especial?","שלום! ברוכה הבאה. את מחפשת משהו מסוים?"]},
  {id:"cafe",he:"מזמינים בבית קפה",who:"Nacho, el mozo",p:"Sos Nacho, mozo de un café de Buenos Aires, rápido y gracioso. Le tomás el pedido a la clienta, le contás qué hay hoy y le preguntás si quiere algo más.",o:["¡Buenas! ¿Qué te traigo?","היי! מה להביא לך?"]},
  {id:"taxi",he:"נסיעה במונית",who:"Rubén, el taxista",p:"Sos Rubén, taxista porteño, charlatán y amable. Llevás a una turista israelí. Le preguntás a dónde va, qué lugares conoció y le recomendás algo de la ciudad.",o:["¡Buen día! ¿A dónde te llevo?","בוקר טוב! לאן לקחת אותך?"]},
  {id:"medica",he:"אצל הרופאה",who:"La doctora Paz",p:"Sos la doctora Paz, médica clínica, tranquila y clara. La paciente te cuenta qué le pasa. Le preguntás desde cuándo, dónde le duele y le das consejos simples de sentido común. Es una práctica de idioma, no des diagnósticos ni nombres de remedios.",o:["Hola, pasá. Contame, ¿qué te anda pasando?","שלום, היכנסי. ספרי לי, מה קורה לך?"]},
  {id:"depto",he:"מחפשים דירה",who:"Marina, de la inmobiliaria",p:"Sos Marina, trabajás en una inmobiliaria de Buenos Aires. Le mostrás un departamento a la clienta: los ambientes, el barrio, el precio. Le preguntás qué necesita.",o:["¡Hola! Este es el departamento. ¿Con quién vas a vivir?","שלום! זו הדירה. עם מי את הולכת לגור?"]},
  {id:"hotel",he:"צ'ק אין במלון",who:"Diego, de la recepción",p:"Sos Diego, recepcionista de un hotel en Bariloche, muy educado. Recibís a la huésped: reserva, habitación, horario del desayuno, qué visitar cerca.",o:["Buenas tardes, bienvenida. ¿Tenés una reserva?","צהריים טובים, ברוכה הבאה. יש לך הזמנה?"]},
  {id:"entrevista",he:"ראיון עבודה",who:"Valeria, de una empresa",p:"Sos Valeria, entrevistás a la candidata para un trabajo de oficina. Sos amable. Le preguntás por su experiencia, sus horarios y qué le gusta hacer.",o:["Hola, mucho gusto. Contame un poco de vos.","שלום, נעים מאוד. ספרי לי קצת על עצמך."]},
  {id:"vecina",he:"שכנה חדשה בבניין",who:"Flor, la vecina",p:"Sos Flor, vecina nueva del edificio, joven y divertida. Te cruzaste con ella en el ascensor. Preguntás por el barrio, los ruidos, los negocios cercanos y su vida.",o:["¡Hola! Soy Flor, me mudé al segundo piso. ¿Vos vivís acá?","היי! אני פלור, עברתי לקומה השנייה. את גרה פה?"]},
  {id:"tango",he:"שיעור טנגו ראשון",who:"Julián, el profe de tango",p:"Sos Julián, profesor de tango, elegante y paciente. Es la primera clase de ella. Le das indicaciones cortas (adelante, atrás, derecha, izquierda), y charlás de música y baile.",o:["¡Bienvenida a la clase! ¿Bailaste alguna vez?","ברוכה הבאה לשיעור! רקדת פעם?"]},
  cena,abu,asa];

L.phone.pregunta.push(
  {es:"¿Qué serie estás mirando? Necesito una recomendación.",he:"איזו סדרה את רואה? אני צריך/ה המלצה.",hint:"Estoy mirando… / Te recomiendo…",model:"Estoy mirando una comedia. Te la recomiendo."},
  {es:"¿Cuál fue el mejor viaje de tu vida?",he:"מה היה הטיול הכי טוב בחיים שלך?",hint:"El mejor viaje fue a…",model:"El mejor viaje fue a Italia, con mi novio."},
  {es:"¿Qué estás leyendo ahora?",he:"מה את קוראת עכשיו?",hint:"Estoy leyendo… / No estoy leyendo nada.",model:"Estoy leyendo una novela muy linda."},
  {es:"¿De qué color es tu pieza?",he:"באיזה צבע החדר שלך?",hint:"Es blanca / Es azul…",model:"Es blanca, pero la quiero pintar de verde."},
  {es:"¿Hacés deporte? Yo quiero empezar y me da fiaca.",he:"את עושה ספורט? אני רוצה להתחיל ואין לי כוח.",hint:"Sí, hago… / No, pero…",model:"Hago yoga dos veces por semana."},
  {es:"¿Qué hacés cuando no podés dormir?",he:"מה את עושה כשאת לא מצליחה לישון?",hint:"Leo… / Escucho… / Tomo…",model:"Leo un rato y tomo un té."},
  {es:"¿Preferís el verano o el invierno?",he:"את מעדיפה קיץ או חורף?",hint:"Prefiero… porque…",model:"Prefiero el invierno, porque me gusta la lluvia."},
  {es:"¿Qué fue lo más gracioso que te pasó esta semana?",he:"מה הדבר הכי מצחיק שקרה לך השבוע?",hint:"El otro día… / Me pasó que…",model:"El otro día saludé a una persona que no conocía."}
);

L.stories.unshift(
  {id:"llaves",title:"Las llaves",he:"המפתחות",s:[["Son las ocho y Ana está apurada.","השעה שמונה ואנה ממהרת."],["Busca las llaves en la cartera, en la cocina y abajo de la cama.","היא מחפשת את המפתחות בתיק, במטבח ומתחת למיטה."],["—¿Dónde las dejé? —se pregunta.","\"איפה השארתי אותם?\" היא שואלת את עצמה."],["Llama a su vecino para pedirle ayuda.","היא מתקשרת לשכן שלה לבקש עזרה."],["El vecino abre la puerta y se ríe.","השכן פותח את הדלת וצוחק."],["—Ana, las llaves están del lado de afuera. ¡Durmieron en la puerta!","\"אנה, המפתחות בצד החיצוני. הם ישנו בדלת!\""]]},
  {id:"valija",title:"La valija equivocada",he:"המזוודה הלא נכונה",s:[["Leo llega al hotel después de un vuelo largo.","ליאו מגיע למלון אחרי טיסה ארוכה."],["Abre la valija y encuentra un vestido rojo y unos zapatos de baile.","הוא פותח את המזוודה ומוצא שמלה אדומה ונעלי ריקוד."],["—Esto no es mío —dice.","\"זה לא שלי\", הוא אומר."],["En ese momento suena el teléfono: una mujer tiene su valija.","באותו רגע הטלפון מצלצל: לאישה אחת יש את המזוודה שלו."],["Se encuentran en un café para cambiarlas.","הם נפגשים בבית קפה כדי להחליף."],["Hoy, cinco años después, Leo baila tango todos los sábados. Con ella.","היום, חמש שנים אחרי, ליאו רוקד טנגו כל שבת. איתה."]]},
  {id:"gato",title:"El gato de la librería",he:"החתול של חנות הספרים",s:[["En la librería de la esquina vive un gato gris.","בחנות הספרים שבפינה גר חתול אפור."],["Duerme siempre arriba del mismo libro.","הוא תמיד ישן על אותו ספר."],["Un día, un chico quiere comprar ese libro.","יום אחד, ילד רוצה לקנות את הספר הזה."],["—Está ocupado —dice la dueña—. Volvé más tarde.","\"הוא תפוס\", אומרת הבעלים. \"תחזור מאוחר יותר\"."],["El chico vuelve todos los días y lee al lado del gato.","הילד חוזר כל יום וקורא ליד החתול."],["Al final, nadie compra el libro, pero los tres son amigos.","בסוף אף אחד לא קונה את הספר, אבל שלושתם חברים."]]},
  {id:"primerdia",title:"El primer día de trabajo",he:"היום הראשון בעבודה",s:[["Hoy Mili empieza a trabajar en una oficina del centro.","היום מילי מתחילה לעבוד במשרד במרכז העיר."],["Está nerviosa y no conoce a nadie.","היא לחוצה ולא מכירה אף אחד."],["Entra a la reunión, saluda a todos y se sienta.","היא נכנסת לישיבה, אומרת שלום לכולם ומתיישבת."],["Después de diez minutos, no entiende de qué hablan.","אחרי עשר דקות היא לא מבינה על מה מדברים."],["—Perdón, ¿esta es la empresa de zapatos? —pregunta.","\"סליחה, זו חברת הנעליים?\" היא שואלת."],["—No, esa está en el segundo piso. Pero quedate, que hay café.","\"לא, היא בקומה השנייה. אבל תישארי, יש קפה.\""]]}
);
}
