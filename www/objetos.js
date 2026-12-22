// Things around the rooms that teach when you tap them: songs, clock, numbers, calendar, globe, pictures and more.
{
// names of the chords and notes in words (the songs are in musica.js)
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
LANG_ES.musica={vinyl:["¿Qué disco ponemos?","איזה תקליט נשים?"],guitar:["Yo canto y vos tocás. ¿Dale?","אני שר ואת מנגנת. יאללה?"],bandoneon:["¡El bandoneón es el alma del tango!","הבנדוניאון הוא הנשמה של הטנגו!"],piano:["Escuchá las notas y repetilas.","הקשיבי לתווים וחזרי עליהם."],credit:"המנגינות והמילים הן של שירים מסורתיים, ששייכים לכולם. הנגינה היא בצלילים מוקלטים של גיטרה, בנדוניאון וקונטרבס, מתוך ספריית הצלילים החופשית FluidR3 של Frank Wen.",bravo:["¡Bravo! ¡Otra, otra!","בראבו! עוד אחד, עוד אחד!"]};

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
