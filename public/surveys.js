// Encuestas de "100 personas dicen": nivel|pregunta|respuesta/otras formas de decirlo:puntos|...
// Los puntos son estimados para el juego; no vienen de una encuesta real.
(function (root) {
  const T = `
1|Algo que una mamá latina siempre dice|Ya vas a ver/vas a ver cuando lleguemos:28|Porque yo lo digo/porque soy tu madre/porque sí:24|Ponte un suéter/abrígate/ponte chompa:18|Te lo dije:14|No soy tu empleada/no soy tu sirvienta:9|Come todo/cómetelo todo:7
1|Algo que nunca falta en una fiesta familiar latina|Comida:28|Música/parlante:24|Tío borracho/borracho/tío bailando:18|Cerveza/trago/alcohol/licor:15|Baile/bailar:9|Pelea/discusión/chisme:6
1|Algo con lo que una abuelita cura todo|Agua de hierbas/té/agüita/manzanilla:32|Vaporub/vicks/mentol:28|Caldo de pollo/sopa/caldo:18|Limón con miel/miel/limón:12|Rezando/oración/rezo:6|Alcohol:4
1|Algo que se come en una parrillada|Carne/res:36|Chorizo/salchicha:26|Pollo:16|Papas/papa:10|Ensalada:7|Choclo/maíz/elote:5
1|Algo que llevas a la playa|Toalla:27|Protector solar/bloqueador/bronceador:24|Traje de baño/terno de baño/bikini:20|Comida/sánduches/snacks:13|Gafas/lentes de sol:9|Pelota:7
1|Un ritual de Año Nuevo|Comer doce uvas/uvas:32|Quemar el año viejo/monigote/quemar muñeco:26|Salir con maletas/maleta/dar la vuelta con maletas:18|Ropa interior amarilla/calzón amarillo/ropa amarilla:14|Abrazos/abrazarse:6|Lentejas/dinero en el bolsillo:4
1|Lo primero que haces al despertar|Ver el celular/celular/revisar el teléfono:38|Ir al baño/baño/orinar:24|Lavarse los dientes/cepillarse/dientes:13|Apagar la alarma/alarma:11|Tomar café/café/desayunar:8|Rezar/orar:6
1|Algo que se pide prestado al vecino|Azúcar:29|Sal:18|Dinero/plata:16|Herramientas/martillo/taladro:14|Escalera:12|Wifi/clave del wifi/internet:11
1|Una comida típica del Ecuador|Encebollado:30|Ceviche:20|Hornado:15|Bolón:12|Fritada:10|Guatita:7|Locro:6
1|Una excusa para llegar tarde|El tráfico/tráfico/trancón:38|Me quedé dormido/dormido/no sonó la alarma:26|Se dañó el carro/carro/se ponchó la llanta:13|El bus/no pasaba el bus/transporte:12|Estaba lloviendo/lluvia:7|Tuve una emergencia/emergencia/enfermo:4
1|Algo que se rompe y hace que mamá se enoje|Un plato/platos:27|Un vaso/vasos:24|Un florero/jarrón/adorno:20|El televisor/tele:14|La ventana/vidrio:10|El celular/teléfono:5
1|Un lugar donde siempre hay que hacer fila|El banco/banco:35|El supermercado/caja del supermercado:21|El hospital/médico/centro de salud/seguro:18|El baño/baño de mujeres:11|El cine:8|El aeropuerto:7
1|Algo que la gente se olvida al salir de casa|Las llaves/llaves:36|El celular/teléfono:26|La billetera/cartera/dinero:18|El paraguas:9|Los lentes/gafas:6|Apagar la luz/luz/la cocina:5
1|Un animal que la gente tiene de mascota|Perro:44|Gato:31|Loro/pájaro/canario:9|Pez/peces:7|Conejo:5|Tortuga/hámster:4
1|Algo que haces cuando se va la luz|Prender velas/velas/vela:34|Usar la linterna/linterna del celular:22|Dormir/acostarse:16|Quejarse/gritar se fue la luz:11|Llamar a la empresa eléctrica/preguntar al vecino/ver si los vecinos tienen luz:9|Conversar/hablar/contar historias:8
1|Algo que los niños piden en Navidad|Juguetes/muñecas/carritos:34|Bicicleta/bici:22|Celular/teléfono/tablet:18|Videojuegos/consola/playstation/nintendo:14|Pelota/balón:7|Ropa/zapatos:5
1|Un color de carro muy común|Blanco:28|Negro:23|Rojo:18|Gris/plomo/plateado:18|Azul:13
1|Algo que se le echa a un hot dog|Salsa de tomate/kétchup:34|Mayonesa:23|Mostaza:21|Papas/papitas:11|Cebolla:7|Queso:4
1|Un ingrediente que no falta en la cocina latina|Ajo:25|Cebolla:24|Arroz:20|Sal:13|Tomate:10|Cilantro/culantro:8
1|Algo que hace la gente en un velorio|Llorar:34|Rezar/orar:23|Tomar café/café:16|Contar chistes/chistes:11|Chismear/chisme/conversar:9|Dormirse/dormir:7
1|Algo que hacen los papás los domingos|Ver fútbol/fútbol/ver el partido:30|Dormir/descansar/hacer siesta:25|Asado/parrillada/cocinar:17|Lavar el carro/carro:13|Salir con la familia/pasear:9|Ir a misa/misa/iglesia:6
1|Algo que se celebra con torta|Cumpleaños:52|Boda/matrimonio:21|Quinceañera/quince años:13|Bautizo:8|Graduación/grado:6
1|Algo que guardan las mamás en la lata de galletas|Hilos/hilo/cosas de costura/costura:48|Agujas/aguja:20|Botones:15|Galletas:9|Dinero/monedas/plata:8
1|Una bolsa o envase que se reutiliza en toda casa latina|Funda del supermercado/funda plástica/bolsa plástica/fundas:38|Envase de helado/tarrina de helado/tarro de helado:27|Frasco de café/frasco de mermelada/frasco:15|Botella de cola/botella:12|Tarrina de mantequilla/mantequilla:8
2|Una frase típica cuando mamá saca la chancla|Ven acá/ven para acá:30|Vas a ver/ya vas a ver:24|No corras/no te corras:20|Te voy a dar razones para llorar/ahora sí vas a llorar:15|Cuento hasta tres/uno dos tres/a la una:11
2|Algo que hace un ecuatoriano cuando tiene chuchaqui|Comer encebollado/encebollado:42|Tomar agua/agua:18|Dormir:16|Tomar otra cerveza/cerveza:10|Tomar pastilla/pastilla/suero:8|Prometer no volver a tomar/no tomo más:6
2|Un lugar turístico del Ecuador|Galápagos:32|Montañita/playa:18|Mitad del Mundo:17|Baños:15|Centro histórico de Quito/Quito:10|Cotopaxi/volcán:8
2|Algo que una suegra critica|La comida/cómo cocinas/cocinar:32|La limpieza/casa sucia/limpiar:25|La ropa/cómo se viste:16|Cómo crías a los hijos/crianza/los nietos:14|El trabajo/que no trabaja/dinero:8|El peso/la gordura:5
2|Un motivo por el que pelean las parejas|Celos:30|Dinero/plata:24|El celular/redes sociales/mensajes:18|La familia/suegra/suegros:12|Los hijos/niños:9|Limpieza/quehaceres/lavar los platos:7
2|Algo que se vende en los buses|Caramelos/chicles/dulces/chocolates:39|Agua/colas/bebidas:18|Comida/empanadas/habas/chifles:17|Audífonos/cargadores/cables:12|Esferos/plumas/lápices:8|Pomadas/cremas/medicinas:6
2|Un cantante latino famoso|Bad Bunny:23|Shakira:21|Marc Anthony:14|Luis Miguel:13|Karol G:11|Daddy Yankee:10|Julio Jaramillo:8
2|Una telenovela famosa|Betty la fea/yo soy Betty la fea:35|María la del barrio:20|Marimar:14|Pasión de gavilanes/gavilanes:13|Rubí:10|La usurpadora/usurpadora:8
2|Algo que haces cuando llega visita inesperada|Limpiar rápido/limpiar/recoger/ordenar:36|Ofrecer café/café/ofrecer comida:22|Esconderse/no abrir/hacerse el que no está:19|Cambiarse de ropa/vestirse:13|Ir a la tienda/comprar cola/comprar pan:10
2|Un personaje del Chavo del 8|El Chavo/Chavo:25|Don Ramón:20|Quico/Kiko:18|La Chilindrina/Chilindrina:14|Doña Florinda/Florinda:9|Profesor Jirafales/Jirafales:8|Señor Barriga/Barriga:6
2|Algo que se hace en Carnaval en el Ecuador|Mojar/jugar con agua/tirar agua:36|Echar espuma/espuma/cariocas:27|Ir a la playa/playa/viajar:15|Echar harina/harina/polvo/pintura:12|Bailar/fiesta:6|Comer mote pata/fritada:4
2|Algo que revisa la gente antes de comprar una fruta|Que esté madura/madurez/blanda:33|El color/color:22|El precio/precio:18|Que no esté golpeada/golpes/podrida:16|El olor/olor/olerla:11
2|Un trabajo donde hay que madrugar|Panadero/panadería:28|Profesor/maestro:18|Chofer/conductor/busero:17|Agricultor/campesino:15|Médico/enfermera/doctor:12|Vendedor del mercado/mercado:10
2|Algo que se pierde siempre en la casa|Las medias/medias/calcetines:27|El control remoto/control:26|Las llaves/llaves:20|Las tapas de los envases/tapas/tarrinas:12|Las tijeras/tijera:8|El cargador/cargador:7
2|Una razón para no contestar el teléfono|Le debo dinero/deudas/cobradores/me van a cobrar:29|Número desconocido/no conozco el número:25|Estoy ocupado/ocupado/trabajando:18|Está dormido/dormir:12|No quiero hablar/me cae mal/flojera:9|Estoy manejando/manejando:7
2|Un juego de la infancia|Escondidas/las escondidas:27|Rayuela:17|Fútbol/pelota:16|Cogidas/las cogidas/chapadas:14|Canicas/bolas/bolichas:11|Trompo:8|Saltar la soga/soga/cuerda:7
2|Algo que haces en el tráfico|Escuchar música/música/radio/cantar:32|Pitar/tocar la bocina:22|Ver el celular/celular:18|Insultar/gritar/enojarse:14|Comer/comprar algo:8|Maquillarse/peinarse:6
2|Un superhéroe|Superman:25|Batman:23|Spiderman/hombre araña:22|El Chapulín Colorado/chapulín:12|Iron Man:10|Hulk:8
2|Algo que se hace en Semana Santa|Comer fanesca/fanesca:32|Ir a la iglesia/misa/iglesia/rezar:24|Viajar/ir a la playa/playa:18|Procesión/procesiones:13|Ver películas de Jesús/películas/ver películas:8|No comer carne/comer pescado/pescado:5
2|Algo que un latino extraña cuando vive en otro país|La comida/comida:36|La familia/familia/mamá:31|Los amigos/amigos:12|Las fiestas/fiestas/música:9|El clima/clima:7|El idioma/hablar español:5
2|Algo que se compra en la tienda de la esquina|Pan:28|Cola/gaseosa/refresco:20|Leche:15|Huevos:13|Snacks/papitas/chifles/dulces:10|Cerveza:8|Recargas/saldo:6
3|Una cosa que dices cuando no recuerdas el nombre de alguien|Amigo/amiga:27|Mijo/mija/mi hijo:20|Mi amor/amor/corazón:16|Loco/ñaño/brother/pana:15|Hola qué tal/hola/cómo estás:12|Vecino/vecina/veci:10
3|Algo que la gente finge|Estar enfermo/enfermedad:25|Estar dormido/dormir:20|Estar feliz/felicidad/que está bien:18|Tener dinero/ser rico/dinero:15|Estar ocupado/ocupado/trabajar:12|Amor/que te quiere:10
3|Algo que no se debe hablar en una cena familiar|Política:33|Religión:20|Dinero/herencia/deudas:16|El ex/exnovio/exparejas/novios:14|Fútbol:10|El peso/engordaste:7
3|Un regalo que nadie quiere recibir|Medias/calcetines:29|Ropa interior/calzoncillos:18|Una taza/taza/jarro:14|Un adorno/adorno/porcelana:13|Perfume barato/perfume/jabón/colonia:10|Ropa fea/ropa que no queda/ropa:9|Nada:7
3|Algo que hace la gente en una primera cita|Conversar/hablar/conocerse:25|Comer/cenar/ir a un restaurante:23|Ir al cine/cine:17|Ponerse nervioso/nervios:13|Mentir/exagerar:12|Besarse/beso:10
3|Una cosa que la gente hace a escondidas|Comer/comer dulces:24|Llamar al ex/ver al ex/hablar con el ex:19|Revisar el celular de la pareja/revisar el celular/espiar:18|Fumar:16|Comprar/gastar dinero:12|Llorar:11
3|Algo por lo que un vecino se queja|Música alta/música/ruido/bulla:42|El perro/perro/ladridos:19|La basura/basura:14|Parqueo/el carro/garaje/estacionar:13|Fiestas/fiesta:7|Goteras/agua/humedad:5
3|Algo que un taxista siempre cuenta|El tráfico/tráfico:24|Política/el gobierno/presidente:23|Su vida/su familia/sus hijos:18|Que está peligroso/delincuencia/robos/asaltos:17|El clima/calor/lluvia:10|Fútbol:8
3|Algo que se pone caro en Navidad|Los juguetes/juguetes:26|El pavo/pavo/comida/chancho:24|La ropa/ropa:19|Los pasajes/pasajes/vuelos/viajes:14|Los adornos/adornos/árbol/luces:10|El taxi/taxi/transporte:7
3|Una mala costumbre en la mesa|Usar el celular/celular:29|Hablar con la boca llena/boca llena/boca abierta:26|Eructar:16|Poner los codos/codos:12|No esperar a los demás/empezar antes:9|Comer con la mano/con las manos:8
3|Algo que un jefe nunca debería decir|Estás despedido/despedido:28|No hay aumento/no hay dinero/no hay pago/no hay sueldo:23|Quédate más tarde/horas extra/te quedas hasta tarde:19|Trabaja el domingo/fin de semana/ven el sábado:13|No sirves/inútil/eres malo:10|Somos una familia/familia:7
3|Algo que dices para terminar una llamada|Te llamo luego/luego te llamo/después te llamo:29|Tengo que irme/me tengo que ir/ya me voy:21|Se corta la señal/no te escucho/se va la señal:17|Chao/adiós/bendiciones:14|Se me acaba la batería/batería:11|Me están llamando/tengo otra llamada:8
3|Una parte del cuerpo que duele con la edad|Espalda/cintura:33|Rodillas/rodilla:30|Huesos/articulaciones:13|Pies/pie:9|Cabeza:8|Cuello/hombros:7
3|Algo que uno se lleva de un hotel|Jabón/jabones:30|Shampoo/champú:26|Toalla/toallas:21|Esferos/pluma/esfero:9|Café/azúcar/té:8|Pantuflas/zapatillas:6
3|Una promesa de Año Nuevo que nadie cumple|Hacer dieta/bajar de peso/adelgazar:35|Ir al gimnasio/hacer ejercicio/gimnasio:27|Ahorrar/ahorrar dinero:16|Dejar de fumar/dejar de tomar/no tomar:11|Aprender inglés/inglés/estudiar:7|Llegar temprano/ser puntual:4`;
  const DEFAULT_SURVEYS = T.trim().split('\n').map((l, i) => { const [lv, text, ...a] = l.split('|'); return { id: 'e' + (i + 1), text, lv: +lv, answers: a.map(x => { const k = x.lastIndexOf(':'); return { t: x.slice(0, k), p: +x.slice(k + 1) }; }) }; });
  if (typeof module !== 'undefined') module.exports = { DEFAULT_SURVEYS }; else root.DEFAULT_SURVEYS = DEFAULT_SURVEYS;
})(this);
