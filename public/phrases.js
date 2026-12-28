// "Completa la frase": nivel|frase con ___. {n} es el nombre de alguien de la sala.
(function (root) {
  const T = `
1|Lo peor que puede decir una suegra es: ___
1|Mi abuelita cura todo con ___
1|Llegué tarde porque ___
1|En la lata de galletas de mi mamá encontré ___
1|Si los perros hablaran, lo primero que dirían es: ___
1|El nuevo sabor de helado que nadie pidió: ___
1|Lo que de verdad piensa el gato cuando lo cargan: ___
1|Abrí la refrigeradora a medianoche y encontré ___
1|El peor regalo de cumpleaños del mundo es ___
1|Mi mamá me lanzó la chancla porque ___
1|Papá Noel no vino este año porque ___
1|El profesor se quedó mudo cuando el niño dijo: ___
1|La peor canción para dormir a un bebé se llama ___
1|Si fuera presidente por un día, prohibiría ___
1|El superpoder más inútil del mundo es ___
1|Nunca le prestes a tu vecino ___
1|El extraterrestre llegó a la Tierra y lo primero que pidió fue ___
1|Mi mascota ideal sería un cruce entre un cuy y ___
1|En mi mochila siempre llevo ___ por si acaso
1|El secreto del encebollado perfecto es ponerle ___
1|El monigote de este año debería ser de ___
1|En la playa se me perdió ___
1|La excusa más tonta para no lavar los platos: ___
1|Lo que nunca debes decir en un velorio: ___
1|El dinosaurio se extinguió porque ___
1|Si {n} fuera un animal, sería ___
1|Si {n} fuera un plato de comida, sería ___
1|El superpoder secreto de {n} es ___
1|{n} se despertó gritando porque soñó con ___
1|Lo primero que haría {n} con un millón de dólares: ___
1|{n} ya no puede entrar al zoológico desde que ___
1|El apodo que le falta a {n} es ___
1|En la billetera de {n} seguro hay ___
1|{n} salió en las noticias por ___
1|Si {n} tuviera un restaurante, se llamaría ___
2|Lo que dice un ecuatoriano cinco minutos antes de llegar dos horas tarde: ___
2|El vendedor del bus se subió a ofrecer ___
2|El chuchaqui se cura con ___
2|En el mercado me dieron de yapa ___
2|La próxima fiesta de pueblo tendrá como atracción principal ___
2|El cuento que siempre repite el taxista: ___
2|Lo que un quiteño piensa de Guayaquil, pero no lo dice: ___
2|Lo que un guayaquileño lleva a Quito por si acaso: ___
2|Los turistas creen que en el Ecuador todos ___
2|El nuevo deporte nacional del Ecuador es ___
2|La tortuga más vieja de Galápagos por fin confesó que ___
2|Se fue la luz y aproveché para ___
2|El título de la próxima telenovela: "Amor, traición y ___"
2|La primera cita iba bien hasta que ___
2|El novio salió corriendo de la boda porque ___
2|El cura detuvo la misa cuando alguien gritó: ___
2|Lo peor que puede sonar en tu celular en plena reunión: ___
2|El letrero más raro que he visto en una tienda decía: "Hoy no se fía ___"
2|Mi currículum dice que soy experto en ___, pero es mentira
2|El doctor me miró, suspiró y me recetó ___
2|En mi otra vida seguramente fui ___
2|El nuevo libro de autoayuda se titula "Cómo ser feliz sin ___"
2|Lo que nunca debes googlear a las tres de la mañana: ___
2|El tío borracho de la fiesta siempre termina ___
2|El grupo de WhatsApp de la familia debería llamarse ___
2|La app que nadie necesita pero todos descargarían: ___
2|Me echaron del karaoke por ___
2|La NASA encontró en Marte ___
2|El fantasma de mi casa se queja de ___
2|Me tomé un canelazo de más y terminé ___
2|Mi horóscopo de hoy dice: cuídate de ___
2|La multa más absurda: diez dólares por ___
2|El peor consejo que me han dado es ___
2|{n} borró el historial de su celular porque había buscado ___
2|Lo que {n} dice cuando pierde en un juego: ___
2|{n} se hizo un tatuaje que dice: "___"
2|La verdadera razón por la que {n} llega tarde: ___
2|Lo que {n} hace cuando cree que nadie está mirando: ___
2|Si hicieran una película sobre la vida de {n}, se llamaría ___
2|El talento oculto de {n}: ___
2|{n} fundó una nueva religión que adora a ___
2|{n} perdió su primer trabajo por ___
2|En la maleta de {n} la policía encontró ___
2|El perfume de {n} huele a ___
2|El mensaje que {n} mandó por error al grupo de la familia: ___
2|{n} lloró viendo ___
2|El próximo invento de {n} será ___
2|En cinco años, todo el mundo conocerá a {n} por ___
2|La frase que {n} repite todos los días: ___
2|El refrán inventado por {n}: "Más vale tarde que ___"
2|{n} tiene prohibido tocar ___ en casa ajena
3|El matrimonio es como un volcán: ___
3|El amor es ciego, pero los vecinos ___
3|Más vale solo que ___
3|Camarón que se duerme ___
3|Dime qué comes y te diré ___
3|La lección más importante que me dejó mi ex: ___
3|Mi declaración de amor más romántica: "Eres como ___"
3|En la entrevista de trabajo me preguntaron mi peor defecto y dije: ___
3|El político prometió que, si gana, todos tendrán ___
3|El museo más aburrido del mundo exhibe ___
3|El undécimo mandamiento debería ser: no ___
3|La última frase de un hombre antes de que su esposa deje de hablarle: ___
3|Lo que dirá mi estatua cuando me muera: "Aquí yace alguien que ___"
3|El psicólogo colgó la llamada cuando le conté que ___
3|La letra pequeña del contrato de matrimonio dice: ___
3|La canción de despecho que falta escribir se llama ___
3|Si las paredes de esta casa hablaran, contarían ___
3|El noticiero abrió con esta noticia: "Ecuatoriano logra ___"
3|La Inteligencia Artificial se rindió cuando le pidieron ___
3|El epitafio de {n} dirá: "___"
3|La biografía de {n} empieza así: "Todo salió mal cuando ___"
3|Si {n} fuera presidente, su primera ley sería ___
3|El discurso de {n} al ganar el Óscar: "Se lo dedico a ___"
3|El consejo de amor de {n}: ___
3|Lo que {n} jamás va a admitir en público: ___
3|La cadena perpetua de {n} fue por ___
3|El eslogan de {n} para conseguir pareja: "___"
3|Los científicos estudian a {n} para entender ___
3|La última voluntad de {n}: descansar para siempre junto a ___`;
  const DEFAULT_PHRASES = T.trim().split('\n').map((l, i) => ({ id: 'j' + (i + 1), text: l.slice(2), lv: +l[0] }));
  if (typeof module !== 'undefined') module.exports = { DEFAULT_PHRASES }; else root.DEFAULT_PHRASES = DEFAULT_PHRASES;
})(this);
