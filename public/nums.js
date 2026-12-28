// "¡Casi, casi!": nivel|pregunta|cifra|unidad. Con la unidad "año", la cifra se escribe sin punto de miles.
(function (root) {
  const T = `
1|¿Cuántas provincias tiene el Ecuador?|24|provincias
1|¿Cuántas provincias tiene la Amazonía ecuatoriana?|6|provincias
1|¿Cuántos dígitos tiene la cédula ecuatoriana?|10|dígitos
1|¿Cuántas cartas se usan para jugar Cuarenta?|40|cartas
1|¿Cuántos huesos tiene el cuerpo de un adulto?|206|huesos
1|¿Cuántos dientes tiene un adulto, con las muelas del juicio?|32|dientes
1|¿Cuántos dientes de leche tiene un niño?|20|dientes
1|¿Cuántas teclas tiene un piano?|88|teclas
1|¿Cuántas casillas tiene un tablero de ajedrez?|64|casillas
1|¿Cuántas piezas hay al empezar una partida de ajedrez?|32|piezas
1|¿Cuántas fichas tiene un dominó clásico?|28|fichas
1|¿Cuántos puntos suman todas las caras de un dado?|21|puntos
1|¿Cuántas cartas tiene una baraja inglesa, sin comodines?|52|cartas
1|¿Cuántos segundos tiene una hora?|3600|segundos
1|¿Cuántos minutos tiene un día?|1440|minutos
1|¿Cuántas horas tiene una semana?|168|horas
1|¿Cuántos días tiene un año bisiesto?|366|días
1|¿Cuántas estrellas tiene la bandera de Estados Unidos?|50|estrellas
1|¿Cuántas franjas tiene la bandera de Estados Unidos?|13|franjas
1|¿Cuántos libros tiene la saga de Harry Potter?|7|libros
1|¿Cuántos corazones tiene un pulpo?|3|corazones
1|¿Cuántas patas tiene un cangrejo, contando las pinzas?|10|patas
1|¿Cuántas letras tiene el abecedario en español?|27|letras
1|¿Cuánto suman todos los números del 1 al 10?|55|
1|¿Cuántos países tiene América del Sur?|12|países
1|¿Cuántas selecciones jugaron el Mundial 2026?|48|selecciones
1|¿Cuántos mundiales de fútbol ha ganado Brasil?|5|mundiales
1|¿Cuántos días tarda en nacer un pollito desde que ponen el huevo?|21|días
1|¿En qué año salió la primera película de Toy Story?|1995|año
1|¿En qué año salió la primera película de Shrek?|2001|año
1|¿En qué año llegó Colón a América?|1492|año
1|¿En qué año se estrenó Frozen en el cine?|2013|año
1|¿Cuántos centímetros tiene el alto de un arco de fútbol?|244|centímetros
1|¿Cuántos hoyos tiene un campo de golf completo?|18|hoyos
1|¿Cuántas cuerdas suman tres guitarras clásicas?|18|cuerdas
2|¿Cuántos metros mide el Chimborazo?|6263|metros
2|¿Cuántos metros mide el Cotopaxi?|5897|metros
2|¿A cuántos metros sobre el nivel del mar está Quito?|2850|metros
2|¿En qué año fue la Batalla de Pichincha?|1822|año
2|¿En qué año nació el Ecuador como república?|1830|año
2|¿En qué año se independizó Guayaquil?|1820|año
2|¿En qué año fue el Primer Grito de Independencia en Quito?|1809|año
2|¿En qué año adoptó el dólar el Ecuador?|2000|año
2|¿En qué año jugó Ecuador su primer Mundial de fútbol?|2002|año
2|¿Cuántos mundiales ha jugado Ecuador, contando el de 2026?|5|mundiales
2|¿En qué año ganó Liga de Quito la Copa Libertadores?|2008|año
2|¿En qué año ganó Jefferson Pérez el oro olímpico?|1996|año
2|¿En qué año ganó Richard Carapaz el Giro de Italia?|2019|año
2|¿En qué año fue el terremoto de Manabí?|2016|año
2|¿Cuántos escalones tiene el cerro Santa Ana, en Guayaquil?|444|escalones
2|¿Cuántos metros mide La Perla, la rueda de Guayaquil?|57|metros
2|¿Cuántas estaciones tiene el Metro de Quito?|15|estaciones
2|¿En qué año abrió al público el Metro de Quito?|2023|año
2|¿En qué año se fundó Barcelona Sporting Club?|1925|año
2|¿En qué año se fundó Emelec?|1929|año
2|¿Cuántos metros mide el Everest?|8849|metros
2|¿Cuántos metros mide la torre Eiffel?|330|metros
2|¿Cuántos metros mide el Burj Khalifa, el edificio más alto del mundo?|828|metros
2|¿Cuántos metros mide el Cristo Redentor de Río, sin su base?|30|metros
2|¿Cuántos metros se corren en una maratón?|42195|metros
2|¿A cuántos centímetros del piso está el aro de baloncesto?|305|centímetros
2|¿Cuántos centímetros de ancho tiene un arco de fútbol?|732|centímetros
2|¿Cuántos partidos tuvo el Mundial 2026?|104|partidos
2|¿Cuál es el puntaje más alto posible en una línea de bolos?|300|puntos
2|¿En qué año se hundió el Titanic?|1912|año
2|¿En qué año llegó el ser humano a la Luna?|1969|año
2|¿En qué año cayó el Muro de Berlín?|1989|año
2|¿En qué año terminó la Segunda Guerra Mundial?|1945|año
2|¿En qué año nació Facebook?|2004|año
2|¿En qué año nació YouTube?|2005|año
2|¿En qué año nació WhatsApp?|2009|año
2|¿En qué año salió el primer iPhone?|2007|año
2|¿En qué año murió Michael Jackson?|2009|año
2|¿En qué año salió la canción "Despacito"?|2017|año
2|¿En qué año salió la película Titanic?|1997|año
2|¿En qué año se estrenó Los Simpson como serie?|1989|año
2|¿Cuántos países son miembros de la ONU?|193|países
2|¿Cuántos países tiene África?|54|países
2|¿Cuántos meses dura el embarazo de una elefanta?|22|meses
2|¿Cuántos segundos tiene un día?|86400|segundos
2|¿Cuántas horas tiene un año de 365 días?|8760|horas
2|¿Cuántos años tenía la reina Isabel II cuando murió?|96|años
2|¿Cuántos elementos tiene la tabla periódica?|118|elementos
2|¿Cuántas letras tiene la palabra "esternocleidomastoideo"?|22|letras
3|¿Cuántos metros mide el Cayambe?|5790|metros
3|¿Cuántos metros mide el Tungurahua?|5023|metros
3|¿En qué año se fundó Quito?|1534|año
3|¿En qué año se fundó Cuenca?|1557|año
3|¿En qué año llegó Charles Darwin a Galápagos?|1835|año
3|¿En qué año murió el Solitario George, la tortuga de Galápagos?|2012|año
3|¿En qué año declaró la UNESCO a Quito Patrimonio de la Humanidad?|1978|año
3|¿En qué año declaró la UNESCO a Cuenca Patrimonio de la Humanidad?|1999|año
3|¿En qué año murió Julio Jaramillo?|1978|año
3|¿En qué año nació Oswaldo Guayasamín?|1919|año
3|¿En qué año murió Eloy Alfaro?|1912|año
3|¿En qué año votó Matilde Hidalgo, la primera mujer en hacerlo en el Ecuador?|1924|año
3|¿En qué año se abolió la esclavitud en el Ecuador?|1851|año
3|¿En qué año empezó a usarse el sucre como moneda?|1884|año
3|¿A cuántos sucres se cambió cada dólar en la dolarización?|25000|sucres
3|¿En qué año fue la guerra del Cenepa?|1995|año
3|¿En qué año firmaron la paz Ecuador y Perú?|1998|año
3|¿Cuántos metros mide el monumento de la Mitad del Mundo?|30|metros
3|¿A cuántos kilómetros está la Luna, en promedio?|384400|kilómetros
3|¿Cuántos kilómetros recorre la luz en un segundo?|299792|kilómetros
3|¿Cuántos kilómetros mide la vuelta a la Tierra por la línea ecuatorial?|40075|kilómetros
3|¿Cuántos kilómetros mide la Luna de lado a lado?|3474|kilómetros
3|¿Cuántos días terrestres dura un año en Marte?|687|días
3|¿Cuántos días terrestres dura un año en Mercurio?|88|días
3|¿Cuántos metros medía de largo el Titanic?|269|metros
3|¿Cuántos centímetros medía Robert Wadlow, el hombre más alto de la historia?|272|centímetros
3|¿A qué edad murió Jeanne Calment, la persona que más ha vivido?|122|años
3|¿En qué año se creó la Coca-Cola?|1886|año
3|¿En qué año salió a la venta la primera Barbie?|1959|año
3|¿En qué año empezó la Revolución Francesa?|1789|año
3|¿En qué año se inauguró el canal de Panamá?|1914|año
3|¿En qué año salió el disco "Thriller" de Michael Jackson?|1982|año
3|¿En qué año apareció Mickey Mouse en "Steamboat Willie"?|1928|año
3|¿Cuánto suman todos los números del 1 al 100?|5050|
3|¿Cuántas cuerdas tiene un arpa de concierto?|47|cuerdas
3|¿Cuántos husos horarios tiene Rusia?|11|husos
3|¿Cuántos libros tiene la Biblia católica?|73|libros`;
  const DEFAULT_NUMS = T.trim().split('\n').map((l, i) => { const [lv, text, n, unit] = l.split('|'); return { id: 'n' + (i + 1), text, n: +n, unit, lv: +lv }; });
  if (typeof module !== 'undefined') module.exports = { DEFAULT_NUMS }; else root.DEFAULT_NUMS = DEFAULT_NUMS;
})(this);
