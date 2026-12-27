// Banco ampliado. Preguntas: nivel|tema|pregunta|correcta|tres incorrectas. Pistas del Rosco: nivel|pista|respuesta.
(function (root) {
  const QUESTIONS = `
1|Ecuador|¿Cuál es la capital del Ecuador?|Quito|Guayaquil|Cuenca|Ambato
1|Ecuador|¿Qué moneda se usa hoy en el Ecuador?|Dólar|Sucre|Peso|Sol
1|Ecuador|¿Cuáles son los colores de la bandera del Ecuador?|Amarillo, azul y rojo|Rojo, blanco y rojo|Verde, blanco y rojo|Celeste y blanco
1|Ecuador|¿Qué islas del Ecuador son famosas por sus tortugas gigantes?|Galápagos|Canarias|Malvinas|Baleares
1|Ecuador|¿Cuántas regiones naturales tiene el Ecuador?|4|3|5|2
1|Ecuador|¿Qué ciudad es conocida como la Perla del Pacífico?|Guayaquil|Manta|Esmeraldas|Salinas
1|Ecuador|¿Qué ave aparece en el escudo del Ecuador?|Cóndor|Águila|Halcón|Colibrí
1|Ecuador|¿Qué sopa lleva pescado, yuca y cebolla encurtida?|Encebollado|Locro|Fanesca|Sancocho
1|Ecuador|¿Qué animal se asa y se sirve como plato típico de la Sierra?|Cuy|Llama|Venado|Tortuga
1|Ecuador|¿Con qué país limita el Ecuador al norte?|Colombia|Perú|Brasil|Venezuela
1|Ecuador|¿Qué océano baña la Costa ecuatoriana?|Pacífico|Atlántico|Índico|Ártico
1|Ecuador|¿Qué bebida se toma en el Día de los Difuntos?|Colada morada|Canelazo|Morocho|Chicha de jora
1|Ecuador|¿Qué se come junto con la colada morada?|Guagua de pan|Bolón|Humita|Empanada de viento
1|Ecuador|¿Qué fruta es famosa por ser gran producto de exportación del Ecuador?|Banano|Manzana|Durazno|Cereza
1|Ecuador|¿Qué se quema en la medianoche del 31 de diciembre?|El año viejo|El árbol de Navidad|La colada|Una bandera
1|Ecuador|En el Ecuador, ¿qué significa "ñaño"?|Hermano|Vecino|Abuelo|Jefe
1|Ecuador|¿Qué dice un serrano cuando tiene mucho frío?|¡Achachay!|¡Arrarray!|¡Atatay!|¡Ayayay!
1|Ecuador|¿Qué es el canguil?|Palomitas de maíz|Un tipo de queso|Una fruta|Un baile
1|Ecuador|En la Sierra, ¿a quién se le dice "guagua"?|A un niño pequeño|A un perro|A un policía|A un turista
1|Ecuador|¿Qué línea imaginaria le da nombre al país?|Línea ecuatorial|Trópico de Cáncer|Meridiano de Greenwich|Trópico de Capricornio
1|Ecuador|¿Con qué se prepara el bolón?|Plátano verde|Papa|Arroz|Trigo
1|Ecuador|¿Cuál es el ingrediente principal del locro serrano?|Papa|Yuca|Plátano|Arroz
2|Ecuador|¿Cuál es el volcán más alto del Ecuador?|Chimborazo|Cotopaxi|Cayambe|Antisana
2|Ecuador|¿Cuántas provincias tiene el Ecuador?|24|22|20|26
2|Ecuador|¿Qué fecha se recuerda como el Primer Grito de Independencia?|10 de agosto de 1809|24 de mayo de 1822|9 de octubre de 1820|3 de noviembre de 1820
2|Ecuador|¿Qué batalla se celebra el 24 de mayo?|Pichincha|Ayacucho|Junín|Tarqui
2|Ecuador|¿Quién comandó las tropas patriotas en la Batalla de Pichincha?|Antonio José de Sucre|José de San Martín|Eloy Alfaro|Juan José Flores
2|Ecuador|¿Qué ciudad es conocida como la Atenas del Ecuador?|Cuenca|Loja|Riobamba|Ibarra
2|Ecuador|¿Cuál es la capital de Manabí?|Portoviejo|Manta|Chone|Jipijapa
2|Ecuador|¿Cuál es la capital de El Oro?|Machala|Santa Rosa|Huaquillas|Pasaje
2|Ecuador|¿Cuál es la capital de Tungurahua?|Ambato|Baños|Latacunga|Riobamba
2|Ecuador|¿En qué ciudad se celebra la Fiesta de la Fruta y de las Flores?|Ambato|Quito|Cuenca|Tulcán
2|Ecuador|¿En qué ciudad se celebra la Mama Negra?|Latacunga|Ibarra|Loja|Machala
2|Ecuador|¿De qué país es originario el famoso sombrero "Panamá"?|Ecuador|Panamá|Colombia|Cuba
2|Ecuador|¿Qué ciudad es famosa por su mercado indígena de artesanías?|Otavalo|Salinas|Machala|Milagro
2|Ecuador|¿Quién ganó la primera medalla de oro olímpica del Ecuador?|Jefferson Pérez|Richard Carapaz|Neisi Dajomes|Andrés Gómez
2|Ecuador|¿En qué deporte destaca Richard Carapaz?|Ciclismo|Marcha|Tenis|Natación
2|Ecuador|¿En qué año jugó Ecuador su primer Mundial masculino de fútbol?|2002|1998|2006|1994
2|Ecuador|¿Qué club ecuatoriano ganó la Copa Libertadores en 2008?|Liga de Quito|Barcelona|Emelec|El Nacional
2|Ecuador|¿Qué científico visitó las Galápagos en 1835?|Charles Darwin|Isaac Newton|Louis Pasteur|Albert Einstein
2|Ecuador|¿En qué año adoptó el Ecuador el dólar?|2000|1995|2005|1990
2|Ecuador|¿Qué moneda tenía el Ecuador antes del dólar?|Sucre|Peso|Sol|Bolívar
2|Ecuador|¿Qué ciudad es conocida como la Capital Musical del Ecuador?|Loja|Ibarra|Manta|Ambato
2|Ecuador|¿Qué río pasa junto a Guayaquil?|Guayas|Napo|Pastaza|Esmeraldas
2|Ecuador|¿Qué día se celebra la fundación española de Quito?|6 de diciembre|9 de octubre|3 de noviembre|25 de julio
2|Ecuador|¿Qué día se celebra la independencia de Guayaquil?|9 de octubre|10 de agosto|6 de diciembre|24 de mayo
2|Ecuador|¿Qué juego de cartas es tradicional en las fiestas de Quito?|Cuarenta|Póker|Canasta|Bridge
2|Ecuador|¿Qué plato con muchos granos se come en Semana Santa?|Fanesca|Encebollado|Guatita|Seco de chivo
2|Ecuador|¿Qué animal era el famoso Solitario George?|Una tortuga gigante|Un cóndor|Un lobo marino|Una iguana
2|Ecuador|¿Qué volcán está junto a la ciudad de Baños de Agua Santa?|Tungurahua|Cotopaxi|Sangay|Imbabura
2|Ecuador|¿Con qué se hace principalmente la guatita?|Panza de res|Pollo|Pescado|Camarón
3|Ecuador|¿Quién fue el primer presidente del Ecuador?|Juan José Flores|Vicente Rocafuerte|Eloy Alfaro|Gabriel García Moreno
3|Ecuador|¿Quién escribió Huasipungo?|Jorge Icaza|Juan Montalvo|Pablo Palacio|José de la Cuadra
3|Ecuador|¿Quién pintó la serie La edad de la ira?|Oswaldo Guayasamín|Eduardo Kingman|Camilo Egas|Oswaldo Viteri
3|Ecuador|¿Quién escribió la letra del Himno Nacional del Ecuador?|Juan León Mera|José Joaquín de Olmedo|Juan Montalvo|Antonio Neumane
3|Ecuador|¿Quién compuso la música del Himno Nacional del Ecuador?|Antonio Neumane|Juan León Mera|Julio Jaramillo|Luis Humberto Salgado
3|Ecuador|¿A qué cantante llaman el Ruiseñor de América?|Julio Jaramillo|Olimpo Cárdenas|Daniel Santos|Lucho Gatica
3|Ecuador|¿Quién lideró la Revolución Liberal de 1895?|Eloy Alfaro|José María Velasco Ibarra|Gabriel García Moreno|Vicente Rocafuerte
3|Ecuador|¿Cuál es la capital de Morona Santiago?|Macas|Puyo|Tena|Zamora
3|Ecuador|¿Cuál es la capital de Pastaza?|Puyo|Macas|Tena|Nueva Loja
3|Ecuador|¿Cuál es la capital de Sucumbíos?|Nueva Loja|Puyo|Tena|Macas
3|Ecuador|¿En qué año declaró la Unesco a Quito Patrimonio de la Humanidad?|1978|1999|1988|2004
3|Ecuador|¿En qué provincia está la Nariz del Diablo?|Chimborazo|Cotopaxi|Tungurahua|Loja
3|Ecuador|¿Qué cultura antigua es famosa por sus "venus" de cerámica?|Valdivia|Inca|Panzaleo|Cañari
3|Ecuador|¿Cuál es el complejo inca más importante del Ecuador?|Ingapirca|Cochasquí|Agua Blanca|Tulipe
3|Ecuador|¿Qué ecuatoriano es el máximo goleador histórico de la Copa Libertadores?|Alberto Spencer|Agustín Delgado|Álex Aguinaga|Enner Valencia
3|Ecuador|¿Quién ganó oro en levantamiento de pesas en Tokio 2020?|Neisi Dajomes|Tamara Salazar|Angie Palacios|Alexandra Escobar
3|Ecuador|¿Cuál de estas provincias se creó en 2007?|Santa Elena|Orellana|Sucumbíos|Galápagos
3|Ecuador|¿Qué tenista ecuatoriano ganó Roland Garros en 1990?|Andrés Gómez|Pancho Segura|Nicolás Lapentti|Giovanni Lapentti
3|Ecuador|¿Quién escribió Las catilinarias?|Juan Montalvo|Jorge Icaza|Juan León Mera|Medardo Ángel Silva
3|Ecuador|¿Qué conquistador español salió de Quito y llegó al río Amazonas en 1542?|Francisco de Orellana|Hernán Cortés|Diego de Almagro|Pedro de Valdivia
1|Geografía|¿Cuál es la capital de Francia?|París|Lyon|Roma|Madrid
1|Geografía|¿Cuál es la capital de Colombia?|Bogotá|Medellín|Cali|Cartagena
1|Geografía|¿En qué continente está China?|Asia|Europa|África|Oceanía
1|Geografía|¿Qué idioma se habla principalmente en Brasil?|Portugués|Español|Francés|Inglés
2|Geografía|¿Cuál es la capital de Turquía?|Ankara|Estambul|Esmirna|Antalya
2|Geografía|¿Cuál es el desierto cálido más grande del mundo?|Sahara|Atacama|Gobi|Kalahari
2|Geografía|¿En qué país está el Taj Mahal?|India|Pakistán|Irán|Egipto
2|Geografía|¿Cuál es el país más pequeño del mundo?|Ciudad del Vaticano|Mónaco|San Marino|Malta
3|Geografía|¿Cuál es la capital de Mongolia?|Ulán Bator|Astaná|Biskek|Katmandú
3|Geografía|¿Qué estrecho separa Asia de América?|Bering|Gibraltar|Magallanes|Ormuz
3|Geografía|¿Cuál es la capital de Nueva Zelanda?|Wellington|Auckland|Christchurch|Hamilton
3|Geografía|¿Qué país tiene más islas en el mundo?|Suecia|Indonesia|Filipinas|Grecia
1|Ciencia|¿Cuántos planetas tiene el sistema solar?|8|7|9|10
1|Ciencia|¿De qué está hecha el agua?|Hidrógeno y oxígeno|Oxígeno y carbono|Hidrógeno y helio|Nitrógeno y oxígeno
1|Ciencia|¿Cuál es el órgano más grande del cuerpo humano?|La piel|El hígado|El cerebro|El pulmón
1|Ciencia|¿Qué usan las plantas para tomar agua del suelo?|Las raíces|Las hojas|Las flores|Los frutos
2|Ciencia|¿Cuál es el símbolo químico del hierro?|Fe|Hi|Ir|Fr
2|Ciencia|¿Qué vitamina produce la piel con ayuda del sol?|Vitamina D|Vitamina C|Vitamina A|Vitamina B12
2|Ciencia|¿Cuántos dientes tiene normalmente un adulto, con las muelas del juicio?|32|28|30|36
2|Ciencia|¿Cuál es el planeta más caliente del sistema solar?|Venus|Mercurio|Marte|Júpiter
3|Ciencia|¿Cuántos cromosomas tiene normalmente una célula humana?|46|23|48|44
3|Ciencia|¿Qué parte de la célula produce la mayor parte de su energía?|Mitocondria|Ribosoma|Núcleo|Vacuola
3|Ciencia|¿Qué científica ganó premios Nobel de Física y de Química?|Marie Curie|Rosalind Franklin|Ada Lovelace|Lise Meitner
3|Ciencia|¿Cuál es el gas más abundante en la atmósfera de la Tierra?|Nitrógeno|Oxígeno|Dióxido de carbono|Argón
1|Deportes|¿En qué deporte se usa una raqueta y una pelota amarilla?|Tenis|Hockey|Golf|Voleibol
1|Deportes|¿Cuánto dura un partido de fútbol sin tiempo añadido?|90 minutos|80 minutos|100 minutos|60 minutos
1|Deportes|¿De qué país es Lionel Messi?|Argentina|Uruguay|España|Brasil
1|Deportes|¿Qué tarjeta expulsa a un jugador en fútbol?|Roja|Amarilla|Verde|Azul
2|Deportes|¿Cuántos jugadores por equipo hay en la cancha en baloncesto?|5|6|7|11
2|Deportes|¿Qué país ha ganado más Mundiales masculinos de fútbol?|Brasil|Alemania|Italia|Argentina
2|Deportes|¿De qué país es Usain Bolt?|Jamaica|Bahamas|Estados Unidos|Trinidad y Tobago
2|Deportes|¿En qué ciudad fueron los Juegos Olímpicos de 2016?|Río de Janeiro|Londres|Tokio|Pekín
3|Deportes|¿Quién es el máximo goleador histórico de los Mundiales masculinos hasta 2022?|Miroslav Klose|Ronaldo Nazário|Gerd Müller|Pelé
3|Deportes|¿En qué superficie se juega Wimbledon?|Césped|Arcilla|Cemento|Alfombra
3|Deportes|¿Cuántas medallas de oro olímpicas ganó Michael Phelps?|23|18|28|20
3|Deportes|¿En qué país nació el baloncesto?|Estados Unidos|Canadá|Inglaterra|Australia
1|Cine y TV|¿Cómo se llama el ratón más famoso de Disney?|Mickey|Jerry|Stuart|Remy
1|Cine y TV|¿Quién vive en una piña debajo del mar?|Bob Esponja|Nemo|Patricio|Ariel
1|Cine y TV|¿Qué princesa perdió un zapato de cristal?|Cenicienta|Bella|Blancanieves|Jasmín
1|Cine y TV|¿Cómo se llama la hermana de Elsa en Frozen?|Anna|Moana|Mérida|Aurora
2|Cine y TV|¿Cuál es el nombre real de Batman?|Bruce Wayne|Clark Kent|Peter Parker|Tony Stark
2|Cine y TV|¿En qué país se inspira la película Coco?|México|Colombia|España|Perú
2|Cine y TV|¿Cómo se llama el colegio de magia de Harry Potter?|Hogwarts|Durmstrang|Narnia|Azkaban
2|Cine y TV|¿Quién interpretó a Forrest Gump?|Tom Hanks|Tom Cruise|Robin Williams|Kevin Costner
3|Cine y TV|¿Quién dirigió El padrino?|Francis Ford Coppola|Martin Scorsese|Brian De Palma|Sergio Leone
3|Cine y TV|¿En qué ciudad ocurre principalmente la serie Breaking Bad?|Albuquerque|Phoenix|El Paso|Las Vegas
3|Cine y TV|¿Qué actor hizo de Joker en la película de 2008?|Heath Ledger|Joaquin Phoenix|Jack Nicholson|Jared Leto
3|Cine y TV|¿Cuál fue el primer largometraje animado de Disney?|Blancanieves y los siete enanitos|Pinocho|Bambi|Dumbo
1|Música|¿De dónde es Bad Bunny?|Puerto Rico|Colombia|México|Panamá
1|Música|¿Qué instrumento se toca golpeándolo?|Tambor|Violín|Flauta|Arpa
1|Música|¿Quién canta "Despacito" junto a Daddy Yankee?|Luis Fonsi|Maluma|Enrique Iglesias|Ricky Martin
1|Música|¿De qué país son los mariachis?|México|Argentina|España|Chile
2|Música|¿De qué país es Karol G?|Colombia|Venezuela|República Dominicana|Argentina
2|Música|¿Quién fue el vocalista de Queen?|Freddie Mercury|David Bowie|Mick Jagger|Elton John
2|Música|¿Quién canta "Vivir mi vida"?|Marc Anthony|Romeo Santos|Juan Luis Guerra|Chayanne
2|Música|¿De qué país es originaria la bachata?|República Dominicana|Cuba|Puerto Rico|Venezuela
3|Música|¿Qué compositor siguió creando música pese a quedarse sordo?|Beethoven|Mozart|Chopin|Vivaldi
3|Música|¿De qué país era la cantante Celia Cruz?|Cuba|Puerto Rico|Panamá|Colombia
3|Música|¿Quién compuso El lago de los cisnes?|Chaikovski|Stravinski|Mozart|Verdi
3|Música|¿Cuántas cuerdas tiene normalmente un charango?|10|6|8|12
1|Comida|¿De qué se hace el queso?|Leche|Huevo|Harina|Aceite
1|Comida|¿De qué fruto se hace el chocolate?|Cacao|Café|Coco|Maní
1|Comida|¿Qué cereal es la base de las tortillas mexicanas tradicionales?|Maíz|Arroz|Avena|Cebada
1|Comida|¿Qué producen las abejas?|Miel|Leche|Azúcar|Mantequilla
2|Comida|¿De qué país es típica la paella?|España|Italia|Portugal|Francia
2|Comida|¿Qué fruto se convierte en pasa al secarse?|Uva|Ciruela|Higo|Mora
2|Comida|¿De qué país es típica la arepa, junto con Venezuela?|Colombia|Chile|Bolivia|Argentina
2|Comida|¿De qué tubérculo se hacen los ñoquis más conocidos?|Papa|Yuca|Camote|Rábano
3|Comida|¿De qué país es típico el kimchi?|Corea|Japón|China|Tailandia
3|Comida|¿Qué especia es la más usada para dar color amarillo al curry?|Cúrcuma|Canela|Clavo|Nuez moscada
3|Comida|¿De qué está hecho principalmente el tahini?|Sésamo|Almendra|Garbanzo|Girasol
3|Comida|¿Qué pescado se usa tradicionalmente en la salsa Worcestershire?|Anchoa|Atún|Salmón|Bacalao
1|Animales|¿Qué animal dice "muu"?|Vaca|Oveja|Pato|Caballo
1|Animales|¿Cuál es el animal más alto del mundo?|Jirafa|Elefante|Camello|Avestruz
1|Animales|¿En qué se convierte un renacuajo?|Rana|Pez|Lagartija|Tortuga
1|Animales|¿Qué animal lleva a su cría en una bolsa?|Canguro|Mono|Oso|Delfín
2|Animales|¿Cuántas patas tiene un insecto?|6|8|4|10
2|Animales|¿Cómo se llama la cría del caballo?|Potro|Ternero|Cordero|Cachorro
2|Animales|¿Qué animal cambia de color para comunicarse y camuflarse?|Camaleón|Cocodrilo|Tortuga|Serpiente coral
2|Animales|¿Cuál es el felino más grande del mundo?|Tigre|León|Jaguar|Puma
3|Animales|¿Cuál es el ave capaz de volar hacia atrás?|Colibrí|Halcón|Golondrina|Loro
3|Animales|¿Cómo se llama un grupo de peces?|Cardumen|Manada|Rebaño|Enjambre
3|Animales|¿Qué animal es el pariente más cercano del ser humano, junto con el bonobo?|Chimpancé|Gorila|Orangután|Gibón
3|Animales|¿De qué se alimenta casi únicamente el koala?|Hojas de eucalipto|Bambú|Insectos|Frutas
1|Historia|¿Quién fue Cleopatra?|Una reina de Egipto|Una diosa griega|Una emperatriz romana|Una princesa inca
1|Historia|¿Qué barco se hundió en 1912 tras chocar con un iceberg?|Titanic|La Pinta|Santa María|Mayflower
1|Historia|¿En qué continente nacieron los Juegos Olímpicos antiguos?|Europa|Asia|África|América
1|Historia|¿De qué país era Napoleón emperador?|Francia|España|Italia|Rusia
2|Historia|¿Quién fue el Libertador de varios países de Sudamérica?|Simón Bolívar|Hernán Cortés|Cristóbal Colón|Francisco Pizarro
2|Historia|¿Quién conquistó el Imperio inca?|Francisco Pizarro|Hernán Cortés|Pedro de Alvarado|Vasco Núñez de Balboa
2|Historia|¿En qué año terminó la Segunda Guerra Mundial?|1945|1939|1918|1950
2|Historia|¿Quién fue el primer hombre en pisar la Luna?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|Michael Collins
3|Historia|¿Quién fue el último inca ejecutado por Pizarro en Cajamarca?|Atahualpa|Huáscar|Huayna Cápac|Pachacútec
3|Historia|¿En qué año empezó la Primera Guerra Mundial?|1914|1912|1918|1939
3|Historia|¿Quién fue la primera persona en viajar al espacio?|Yuri Gagarin|Neil Armstrong|Valentina Tereshkova|Alan Shepard
3|Historia|¿Qué ciudad fue destruida por el Vesubio en el año 79?|Pompeya|Atenas|Cartago|Troya
1|Arte y libros|¿Quién escribió Don Quijote de la Mancha?|Miguel de Cervantes|Lope de Vega|Federico García Lorca|Pablo Neruda
1|Arte y libros|¿A qué muñeco de madera le crece la nariz?|Pinocho|Pulgarcito|Peter Pan|Gepetto
1|Arte y libros|¿Qué colores mezclas para obtener verde?|Azul y amarillo|Rojo y azul|Rojo y amarillo|Blanco y negro
1|Arte y libros|¿Quién visitó a su abuelita y se encontró con un lobo?|Caperucita Roja|Ricitos de Oro|Gretel|Alicia
2|Arte y libros|¿Quién escribió Cien años de soledad?|Gabriel García Márquez|Mario Vargas Llosa|Julio Cortázar|Isabel Allende
2|Arte y libros|¿Quién pintó La noche estrellada?|Vincent van Gogh|Claude Monet|Pablo Picasso|Salvador Dalí
2|Arte y libros|¿Quién escribió Romeo y Julieta?|William Shakespeare|Charles Dickens|Oscar Wilde|Jane Austen
2|Arte y libros|¿De qué país era la pintora Frida Kahlo?|México|España|Cuba|Chile
3|Arte y libros|¿Quién escribió Rayuela?|Julio Cortázar|Jorge Luis Borges|Ernesto Sabato|Juan Rulfo
3|Arte y libros|¿Quién pintó La persistencia de la memoria, con relojes blandos?|Salvador Dalí|Joan Miró|René Magritte|Max Ernst
3|Arte y libros|¿Quién escribió Pedro Páramo?|Juan Rulfo|Carlos Fuentes|Octavio Paz|Mariano Azuela
3|Arte y libros|¿En qué museo está la Mona Lisa?|Louvre|Prado|Uffizi|British Museum
1|Tecnología|¿Qué significa el símbolo @ en un correo?|Arroba|Numeral|Asterisco|Guion
1|Tecnología|¿Qué empresa hace el iPhone?|Apple|Samsung|Google|Microsoft
1|Tecnología|¿Con qué se mueve el puntero en una computadora de escritorio?|Mouse|Parlante|Impresora|Monitor
1|Tecnología|¿Qué usas para conectarte a internet sin cables en casa?|Wifi|Bluetooth|GPS|Radio FM
2|Tecnología|¿Quién fundó Microsoft junto a Paul Allen?|Bill Gates|Steve Jobs|Mark Zuckerberg|Elon Musk
2|Tecnología|¿Cuántos bits tiene un byte?|8|4|16|10
2|Tecnología|¿Qué red social creó Mark Zuckerberg?|Facebook|Twitter|TikTok|Snapchat
2|Tecnología|¿Qué significan las siglas PDF en español?|Formato de documento portátil|Programa de dibujo fácil|Página digital fija|Proceso de datos final
3|Tecnología|¿Quién propuso la World Wide Web en 1989?|Tim Berners-Lee|Bill Gates|Alan Turing|Steve Wozniak
3|Tecnología|¿Qué sistema usa solo unos y ceros?|Binario|Decimal|Hexadecimal|Romano
3|Tecnología|¿A quién se considera autora del primer programa de computadora?|Ada Lovelace|Grace Hopper|Marie Curie|Hedy Lamarr
3|Tecnología|¿En qué año presentó Apple el primer iPhone?|2007|2005|2009|2001
1|Cultura general|¿Cuántos días tiene un año bisiesto?|366|365|364|367
1|Cultura general|¿Cuántos lados tiene un hexágono?|6|5|7|8
1|Cultura general|¿Cuántos minutos tiene una hora?|60|100|50|90
1|Cultura general|¿Qué color de semáforo indica detenerse?|Rojo|Verde|Amarillo|Azul
2|Cultura general|¿Cuántos años tiene un siglo?|100|10|1000|50
2|Cultura general|¿Qué número representa la X en números romanos?|10|5|50|100
2|Cultura general|¿Cuántas casillas tiene un tablero de ajedrez?|64|36|81|100
2|Cultura general|¿Cuál es el idioma con más hablantes nativos?|Chino mandarín|Inglés|Español|Hindi
3|Cultura general|¿Qué número representa la D en números romanos?|500|100|1000|50
3|Cultura general|¿Cuántos países son miembros de la ONU?|193|175|201|210
3|Cultura general|¿Qué estudia un entomólogo?|Los insectos|Las palabras|Los fósiles|Los volcanes
3|Cultura general|¿En qué ciudad está la sede principal de la ONU?|Nueva York|Ginebra|Washington|París`;
  const CLUES = `
1|Grano blanco que acompaña muchas comidas|Arroz
1|Fruto verde y cremoso del guacamole|Aguacate
1|Parte de la cara con la que comes|Boca
1|Prenda para abrigarse el cuello|Bufanda
1|Mueble donde se duerme|Cama
1|Animal que salta y tiene orejas largas|Conejo
1|Parte de la mano con uña|Dedo
1|Golosina que puede dañar las muelas|Dulce
1|Objeto que sirve para subir a lo alto, con peldaños|Escalera
1|Lugar donde los niños aprenden a leer|Escuela
1|Lo que nace de una planta y huele bien|Flor
1|Reunión con música, comida y baile|Fiesta
1|Ave que pone huevos en el corral|Gallina
1|Prenda para la cabeza con visera|Gorra
1|Hijo de tus mismos padres|Hermano
1|Parte verde de los árboles que cae al suelo|Hoja
1|Llenar un globo de aire|Inflar
1|Idioma que se habla en Estados Unidos|Inglés
1|Bebida dulce que se saca de la fruta|Jugo
1|Lo que haces con una pelota o con tus juguetes|Jugar
1|Bebida blanca que da la vaca|Leche
1|Objeto con páginas para leer|Libro
1|Parte del cuerpo con cinco dedos para agarrar|Mano
1|Fruta tropical anaranjada con una semilla grande|Mango
1|Lo contrario del día|Noche
1|Palabra que usas para negar algo|No
1|Parte de la cara con la que ves|Ojo
1|Recipiente grande para cocinar sopa|Olla
1|Alimento que se hornea con harina y se come en el desayuno|Pan
1|Ave que nada en lagunas y dice cuac|Pato
1|Lo que te dan envuelto en tu cumpleaños|Regalo
1|Animal verde que salta y croa|Rana
1|Comida líquida que se toma con cuchara|Sopa
1|Lo que haces para subir los pies del suelo de golpe|Saltar
1|Aparato para hablar con alguien a distancia|Teléfono
1|Recipiente con asa para tomar café|Taza
1|Número con el que empiezas a contar|Uno
1|Emplear una cosa para algo|Usar
1|Objeto de cera que se enciende en un pastel|Vela
1|Color de las hojas de los árboles|Verde
1|Moneda que se usa en el Ecuador|Dólar
1|Fruta amarilla y larga; en el Ecuador también le dicen guineo|Banano/Banana
1|Ave enorme que está en el escudo del Ecuador|Cóndor
1|Islas ecuatorianas con tortugas gigantes|Galápagos
1|País cuya capital es Quito|Ecuador
1|Roedor asado, plato típico de la Sierra ecuatoriana|Cuy
1|Sopa ecuatoriana de papa con queso|Locro
1|Sopa ecuatoriana de pescado con yuca y cebolla|Encebollado
1|Envuelto dulce o salado de choclo molido que se cocina en su hoja|Humita
1|Ciudad ecuatoriana conocida como la Perla del Pacífico|Guayaquil
2|Persona que defiende a otras en un juicio|Abogado
2|Capital del Paraguay|Asunción
2|Persona que baila profesionalmente en un teatro|Bailarín/Bailarina
2|Barco pequeño que se mueve con remos|Bote
2|Lugar donde se entierra a los muertos|Cementerio
2|Persona que prepara la comida en un restaurante|Cocinero/Chef
2|Lo que haces de noche en la cama|Dormir
2|Persona que investiga crímenes, como Sherlock Holmes|Detective
2|Animal con púas que se hace bolita|Erizo
2|Objeto en el que te ves reflejado|Espejo
2|Reunión de papá, mamá, hijos y abuelos|Familia
2|Imagen que tomas con la cámara o el celular|Foto/Fotografía
2|Lo que se grita cuando el balón entra al arco|Gol
2|Mono grande y fuerte que se golpea el pecho|Gorila
2|Mamífero grande que vive en ríos de África|Hipopótamo
2|Lugar donde se hospedan los turistas|Hotel
2|Aparato que pasa los documentos al papel|Impresora
2|Símbolo de las aplicaciones en la pantalla del celular|Icono/Ícono
2|Embutido de cerdo que se pone en el sándwich|Jamón
2|Persona que cuida las plantas|Jardinero
2|Aparato que lava la ropa|Lavadora
2|Persona que se lleva lo ajeno|Ladrón
2|Aparato para calentar la comida en segundos|Microondas
2|Persona que cura a los enfermos|Médico
2|Papel donde el profesor pone tu calificación|Nota
2|Lo que haces en una piscina para moverte|Nadar
2|Movimiento del mar que surfean los deportistas|Ola
2|Planta aromática que se pone en la pizza|Orégano
2|Persona que hace el pan|Panadero
2|Lugar donde nadas en vacaciones|Piscina
2|Coincidencia de sonidos al final de dos versos|Rima
2|Aparato que mantiene fría la comida|Refrigerador/Refrigeradora
2|Lugar donde compras comida con un carrito|Supermercado
2|Persona que pelea en una guerra|Soldado
2|Postre redondo con velas de cumpleaños|Torta/Tarta
2|Persona que visita otros países de vacaciones|Turista
2|Lo que hacen dos piezas cuando las pegas|Unir
2|Emergencia médica que se atiende de inmediato|Urgencia
2|Días de descanso de la escuela|Vacaciones
2|Persona que vive al lado de tu casa|Vecino
2|Volcán más alto del Ecuador|Chimborazo
2|Ciudad ecuatoriana famosa por su mercado de artesanías|Otavalo
2|Ciudad de la Fiesta de la Fruta y de las Flores|Ambato
2|Ciudad de la Mama Negra|Latacunga
2|Ciudad ecuatoriana conocida como la Capital Musical|Loja
2|Plato de Semana Santa con doce granos|Fanesca
2|Moneda del Ecuador antes del dólar|Sucre
2|Capital de la provincia de El Oro|Machala
2|Capital de Manabí|Portoviejo
2|Ciudad conocida como la Atenas del Ecuador|Cuenca
2|Juego de cartas típico de las fiestas de Quito|Cuarenta
2|Volcán nevado con forma de cono perfecto, entre Quito y Latacunga|Cotopaxi
2|Batalla que se celebra el 24 de mayo|Pichincha
2|Ciudad de Tungurahua famosa por sus cascadas y aguas termales|Baños
2|Capital de Imbabura, la Ciudad Blanca|Ibarra
2|Capital de Chimborazo, la Sultana de los Andes|Riobamba
2|Capital del Carchi, en la frontera con Colombia|Tulcán
3|Miedo a los espacios abiertos o a las multitudes|Agorafobia
3|Persona que estudia los astros|Astrónomo
3|Iglesia de gran importancia, como la del Voto Nacional en Quito|Basílica
3|Persona que estudia los seres vivos|Biólogo
3|Conjunto de estrellas que forman una figura|Constelación
3|Persona que estudia los delitos|Criminólogo
3|Falta grave de agua en el cuerpo|Deshidratación
3|Documento que dice la enfermedad del paciente|Diagnóstico
3|Ciencia que estudia los insectos|Entomología
3|Frase escrita sobre una tumba|Epitafio
3|Persona que busca la sabiduría, como Platón|Filósofo
3|Proceso por el que las plantas fabrican su alimento con luz|Fotosíntesis
3|Fuerza que nos atrae hacia el suelo|Gravedad
3|Ciencia que estudia las rocas y la Tierra|Geología
3|Figura de seis lados|Hexágono
3|Sueño largo de algunos animales en invierno|Hibernación
3|Defensa del cuerpo contra las enfermedades|Inmunidad
3|Llegada de personas a vivir a otro país|Inmigración
3|Especialista en leyes|Jurista
3|Piedra verde muy apreciada en China|Jade
3|Lengua antigua de los romanos|Latín
3|Viaja a unos 300 000 kilómetros por segundo|Luz
3|Animal prehistórico parecido a un elefante peludo|Mamut
3|Persona que toca, compone o estudia la música|Músico
3|Miedo o tristeza por estar lejos de casa o del pasado|Nostalgia
3|Persona que escribe novelas|Novelista
3|Capital de Kenia|Nairobi
3|Instrumento musical pequeño de viento, con forma ovalada y agujeros|Ocarina
3|Monumento alto y puntiagudo de piedra, típico de Egipto|Obelisco
3|Tela pintada donde dibujaban los egipcios|Papiro
3|Ser que vive a costa de otro|Parásito
3|Capacidad de superar la adversidad|Resiliencia
3|Lugar donde se guardan reliquias|Relicario
3|Poema de catorce versos|Soneto
3|Trastorno de caminar dormido|Sonambulismo
3|Aparato que transmite por escrito a distancia con código morse|Telégrafo
3|Ciencia o estudio de Dios y las religiones|Teología
3|Médico especialista en las vías urinarias|Urólogo
3|Metal radiactivo que se usa en centrales nucleares|Uranio
3|Persona que no come ningún producto de origen animal|Vegano
3|Médico de los animales|Veterinario
3|Primer presidente del Ecuador, de apellido...|Flores
3|Autor de Huasipungo, de apellido...|Icaza
3|Pintor ecuatoriano de La edad de la ira, de apellido...|Guayasamín
3|Líder de la Revolución Liberal del Ecuador, de apellido...|Alfaro
3|Cantante ecuatoriano conocido como el Ruiseñor de América, de apellido...|Jaramillo
3|Complejo arqueológico inca de la provincia del Cañar|Ingapirca
3|Capital de Morona Santiago|Macas
3|Capital de Pastaza|Puyo
3|Capital de Napo|Tena
3|Cultura antigua ecuatoriana famosa por sus venus de cerámica|Valdivia
3|Conquistador que navegó el Amazonas en 1542, de apellido...|Orellana
3|Goleador ecuatoriano histórico de la Copa Libertadores, de apellido...|Spencer
3|Provincia ecuatoriana cuya capital es Azogues|Cañar
3|Autor de la letra del Himno Nacional del Ecuador, de apellido...|Mera`;
  // Nombre, sale en el clásico, sale en la ruleta, nivel
  const CATEGORIES = [
    ['País', 1, 1, 1], ['Bebida', 1, 1, 1], ['Verbo', 1, 1, 1], ['Cosa de la cocina', 1, 1, 1], ['Cosa de la escuela', 1, 1, 1], ['Juguete o juego', 1, 1, 1], ['Algo que llevas a la playa', 0, 1, 1],
    ['Lugar del Ecuador', 1, 1, 2], ['Plato típico ecuatoriano', 0, 1, 2], ['Cantante o grupo', 1, 1, 2], ['Personaje de película', 1, 1, 2], ['Flor o planta', 1, 1, 2], ['Medio de transporte', 1, 1, 2], ['Adjetivo', 1, 1, 2], ['Algo que da miedo', 0, 1, 2],
    ['Equipo de fútbol', 1, 1, 3], ['Ecuatoriano famoso', 0, 1, 3], ['Ave o insecto', 1, 1, 3], ['Excusa para llegar tarde', 0, 1, 3], ['Palabra en inglés', 1, 1, 3], ['Libro o escritor', 0, 1, 3]
  ];
  const EXTRA = { QUESTIONS, CLUES, CATEGORIES };
  if (typeof module !== 'undefined') module.exports = EXTRA; else root.EXTRA = EXTRA;
})(this);
