// Mentiroso: nivel|tema|frase con ___|verdad/otras formas aceptadas|mentiras de relleno separadas por ;
(function (root) {
  const T = `
1|Animales|Un pulpo tiene ___ corazones|3/tres|2;5;9
1|Animales|El popó del wombat, un animal australiano, tiene forma de ___|Cubo/cubos/cuadrado|Estrella;Espiral;Moneda
1|Animales|Los flamencos nacen de color ___|Gris/grises|Amarillo;Negro;Celeste
1|Animales|Debajo del pelo, la piel del oso polar es de color ___|Negro/negra|Rosado;Gris;Azul
1|Animales|Las nutrias marinas a veces duermen ___|Tomadas de la mano/agarradas de la mano/cogidas de la mano|Colgadas de las algas por la cola;Con un ojo abierto;Encima de tortugas
1|Animales|Las mariposas sienten el sabor de las cosas con ___|Las patas/patas|Las alas;Los ojos;La barriga
1|Animales|En los caballitos de mar, quien queda en embarazo es ___|El macho/macho/el papá|La abuela del grupo;La hembra más joven;Cualquiera de los dos, por turnos
1|Animales|La sangre del pulpo es de color ___|Azul|Verde;Amarillo;Transparente
1|Animales|Lo que guarda el camello en su joroba es ___|Grasa|Agua salada;Aire caliente;Leche
1|Mundo curioso|El animal nacional de Escocia es ___|El unicornio/unicornio|La oveja negra;El dragón;El zorro azul
1|Mundo curioso|En Singapur está restringida la venta de ___|Chicle/chicles|Globos;Papas fritas;Relojes de cuerda
1|Mundo curioso|En La Paz, Bolivia, el reloj del Congreso gira ___|Al revés/hacia atrás/a la izquierda|Solo de noche;Cuando suena el himno;Con agua del Titicaca
1|Comida|Antes de ser naranjas, muchas zanahorias eran de color ___|Morado/moradas/violeta|Azul;Rosado;Gris
1|Comida|En tumbas egipcias se han encontrado vasijas muy antiguas llenas de ___|Miel|Salsa de tomate;Queso derretido;Vino con chocolate
1|Inventos|Cuando nació en 1889, la empresa Nintendo fabricaba ___|Cartas/naipes/barajas|Sombrillas;Muñecas de porcelana;Zapatos
1|Inventos|El nombre LEGO viene de dos palabras danesas que significan ___|Juega bien/jugar bien|Bloque fuerte;Arma y desarma;Niño feliz
1|Ecuador|En el Ecuador, si alguien anda «llucho» es porque está ___|Desnudo/sin ropa|Enamorado;Sin dinero;Despeinado
1|Ecuador|En el Ecuador, decirle «shunsho» a alguien es decirle ___|Tonto/bobo|Rápido;Millonario;Chismoso
1|Ecuador|En la Sierra, «muchar» significa ___|Besar/dar besos|Masticar fuerte;Correr;Pedir rebaja
1|Ecuador|A una persona «omota» le dicen así porque es ___|Bajita/pequeña/de baja estatura/chiquita|Muy callada;Peluda;Comelona
2|Palabras raras|El miedo a los payasos se llama ___|Coulrofobia|Payasofobia;Bozofobia;Clownemia
2|Palabras raras|El miedo a quedarse sin celular se llama ___|Nomofobia|Celufobia;Telefonitis;Desconexofobia
2|Palabras raras|El olor a tierra mojada después de la lluvia se llama ___|Petricor|Lluvina;Humedencia;Terrosol
2|Palabras raras|La puntita dura de los cordones de los zapatos se llama ___|Herrete|Cordonete;Puntera;Agujín
2|Palabras raras|El ruido que hace la barriga con hambre se llama ___|Borborigmo|Gastrofonía;Tripitumbo;Estomurmullo
2|Palabras raras|La media luna blanca de las uñas se llama ___|Lúnula|Uñeta;Semiluna;Queratina
2|Animales|Para comer, algunas estrellas de mar sacan de su cuerpo ___|El estómago/estómago|Una lengua de un metro;Dientes de repuesto;Una red pegajosa
2|Animales|Los tiburones existen en la Tierra desde antes que ___|Los árboles/árboles|El mar;La Luna;Los volcanes
2|Animales|El koala tiene, muy parecidas a las humanas, ___|Las huellas digitales/huellas dactilares/huellas|Las pestañas;Las muelas;Las rodillas
2|Animales|Una cucaracha puede vivir varios días sin ___|Cabeza/la cabeza|Sombra;Corazón;Moverse
2|Animales|Aunque no parezca, un caracol puede tener miles de ___|Dientes|Ojos;Pelos;Patas diminutas
2|Mundo curioso|En Suiza está prohibido tener como mascota un solo ___|Cuy/conejillo de indias/cobayo|Pato;Gato negro;Caracol
2|Mundo curioso|Bután mide su progreso con un índice de ___|Felicidad|Sonrisas por hora;Montañas limpias;Abrazos
2|Historia loca|En 1932, el ejército de Australia se enfrentó a ___|Los emús/emús/emúes/emú|Los canguros;Los conejos;Las medusas
2|Historia loca|En 1518, en Estrasburgo, cientos de personas no podían parar de ___|Bailar|Reír;Estornudar;Cantar
2|Historia loca|Los antiguos romanos limpiaban la ropa con ___|Orina/pipí|Leche de burra;Arena caliente;Jugo de limón
2|Historia loca|En la década de 1830, en Estados Unidos se vendió como medicina ___|El kétchup/salsa de tomate/kétchup|La mostaza;El humo de cigarro;El jabón
2|Historia loca|En la Holanda del siglo XVII hubo una locura por comprar carísimos ___|Tulipanes|Zuecos de madera;Quesos redondos;Gatos
2|Inventos|La primera cámara web se usó para vigilar ___|Una cafetera/cafetera|A un perro;La puerta de un banco;Una impresora
2|Inventos|El microondas se inventó después de que a un ingeniero se le derritió en el bolsillo ___|Un chocolate/chocolate/un dulce|Una vela;Un helado;Un queso
2|Inventos|La plastilina Play-Doh nació como un producto para ___|Limpiar papel tapiz/limpiar paredes/limpiar|Tapar goteras;Pegar zapatos;Hacer pan falso
2|Espacio y cuerpo|En Marte, el sol se pone con un brillo de color ___|Azul|Verde;Morado;Blanco
2|Espacio y cuerpo|En el espacio, los astronautas suelen ___ unos centímetros|Crecer|Encogerse;Torcerse;Hincharse de los pies
2|Espacio y cuerpo|El hueso más pequeño del cuerpo está en ___|El oído/oído/oreja|El dedo meñique del pie;La nariz;La muñeca
2|Ecuador|La cima del Chimborazo es el punto de la Tierra más alejado del ___|Centro de la Tierra/centro del planeta/centro|Polo Sur;Nivel del Atlántico;Desierto del Sahara
2|Ecuador|En 2008, Ecuador fue el primer país en poner en su Constitución los derechos de ___|La naturaleza/naturaleza/Pachamama|Los volcanes;Las abuelas;Los perros
2|Ecuador|«Chulla» viene del quichua y significa ___|Uno solo/único/impar/solo|Elegante;Quiteño;Peinado
2|Ecuador|Galápagos es el único lugar al norte de la línea ecuatorial donde viven libres ___|Los pingüinos/pingüinos|Los osos hormigueros;Los cocodrilos azules;Las focas de nieve
3|Palabras raras|El miedo a las palabras largas se llama ___|Hipopotomonstrosesquipedaliofobia|Megalopalabrofobia;Extensolinguofobia;Silabofobia
3|Palabras raras|El miedo al número 13 se llama ___|Triscaidecafobia|Trecefobia;Numeronefastia;Docemasunofobia
3|Palabras raras|Estirarse y bostezar al despertar se llama ___|Pandiculación|Bostecimiento;Matutinación;Elongitis
3|Palabras raras|El espacio liso entre las dos cejas se llama ___|Glabela/entrecejo|Interceja;Frontina;Cejuela
3|Historia loca|La guerra más corta de la historia, en 1896, fue entre el Reino Unido y ___|Zanzíbar|Mónaco;Islandia;Fiyi
3|Historia loca|Entre 1912 y 1948, los Juegos Olímpicos dieron medallas por ___|Arte/obras de arte/pintura/música|Comer rápido;Volar cometas;Cortar leña
3|Historia loca|Se cuenta que una vez a Napoleón lo persiguió una multitud de ___|Conejos|Gansos;Monjas furiosas;Acreedores
3|Mundo curioso|El único país cuya bandera no tiene cuatro lados es ___|Nepal|Bután;Suazilandia;Maldivas
3|Mundo curioso|En verano, por el calor, la Torre Eiffel puede ___|Crecer varios centímetros/crecer/hacerse más alta|Cambiar de color;Sonar como campana;Perder tornillos
3|Inventos|El primer producto vendido con código de barras, en 1974, fue un paquete de ___|Chicles/chicle|Pañales;Cigarrillos;Pilas
3|Comida|Para la botánica, el guineo es una ___|Baya|Hierba;Vaina;Raíz aérea
3|Espacio y cuerpo|Saturno es tan poco denso que, si hubiera un mar gigante, podría ___|Flotar|Evaporarse;Disolverse;Rebotar
3|Ecuador|En la Amazonía ecuatoriana se hallaron rastros de más de 5000 años de ___|Cacao/chocolate|Café;Ají en polvo;Chicle
3|Ecuador|En 1924, la ecuatoriana Matilde Hidalgo fue la primera mujer de Latinoamérica en ___ en una elección nacional|Votar|Hacer trampa;Contar los votos;Cantar
3|Ecuador|En 1978, Quito fue declarada Patrimonio de la Humanidad junto con la ciudad de ___|Cracovia|Praga;Cusco;Toledo
3|Ecuador|Ecuador es uno de los mayores exportadores de una madera muy liviana llamada ___|Balsa|Plumilla;Corcho andino;Airosa
3|Ecuador|«Mishqui» es una palabra quichua que significa ___|Dulce|Gato;Neblina;Travieso`;
  const DEFAULT_LIES = T.trim().split('\n').map((l, i) => { const [lv, theme, text, answer, f] = l.split('|'); return { id: 'm' + (i + 1), theme, text, answer, fakes: f.split(';'), lv: +lv }; });
  if (typeof module !== 'undefined') module.exports = { DEFAULT_LIES }; else root.DEFAULT_LIES = DEFAULT_LIES;
})(this);
