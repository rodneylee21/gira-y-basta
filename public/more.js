// Tercera tanda de contenido. Se agrega siempre al final de cada lista, para no cambiar los identificadores de lo anterior.
(function (root) {
  // #Tema, y debajo: nivel|pregunta|correcta|tres incorrectas
  const QUESTIONS = `
#Geografía del Ecuador
1|¿En qué región del Ecuador está Guayaquil?|Costa|Sierra|Amazonía|Región Insular
1|¿En qué región del Ecuador está Quito?|Sierra|Costa|Amazonía|Región Insular
1|¿Cómo se llama la región de la selva ecuatoriana?|Amazonía|Sierra|Costa|Región Insular
1|¿Qué país está al sur y al este del Ecuador?|Perú|Colombia|Bolivia|Chile
1|¿Qué cordillera atraviesa el Ecuador?|Los Andes|Los Alpes|Los Pirineos|El Himalaya
1|¿Qué ciudad es la capital del Azuay?|Cuenca|Loja|Azogues|Riobamba
2|¿Cuál es la capital de Imbabura?|Ibarra|Otavalo|Cotacachi|Tulcán
2|¿Cuál es la capital del Carchi?|Tulcán|Ibarra|Cayambe|San Gabriel
2|¿Cuál es la capital de Los Ríos?|Babahoyo|Quevedo|Vinces|Ventanas
2|¿Cuál es la capital de la provincia de Bolívar?|Guaranda|San Miguel|Chimbo|Riobamba
2|¿Cuál es la capital de Cotopaxi?|Latacunga|Pujilí|Salcedo|La Maná
2|¿En qué provincia está Montañita?|Santa Elena|Manabí|Guayas|El Oro
2|¿En qué provincia está Otavalo?|Imbabura|Pichincha|Carchi|Cotopaxi
2|¿Cuál es la isla más grande de Galápagos?|Isabela|Santa Cruz|San Cristóbal|Floreana
2|¿Qué ciudad es conocida como la Sultana de los Andes?|Riobamba|Ambato|Loja|Latacunga
2|¿En qué provincia está Baños de Agua Santa?|Tungurahua|Pastaza|Chimborazo|Cotopaxi
2|¿Qué laguna está dentro del cráter de un volcán, en Cotopaxi?|Quilotoa|San Pablo|Yahuarcocha|Toreadora
2|¿Cuál es el segundo volcán más alto del Ecuador?|Cotopaxi|Cayambe|Antisana|Tungurahua
3|¿Cuál es la capital de Galápagos?|Puerto Baquerizo Moreno|Puerto Ayora|Puerto Villamil|Puerto Bolívar
3|¿En qué isla de Galápagos está Puerto Ayora?|Santa Cruz|San Cristóbal|Isabela|Floreana
3|¿Qué puente une Bahía de Caráquez con San Vicente?|Los Caras|Rafael Mendoza Avilés|De la Unidad Nacional|Las Américas
3|¿Cuál es la capital de Zamora Chinchipe?|Zamora|Yantzaza|Macas|Zumba
#Naturaleza del Ecuador
1|¿De qué color son las patas del piquero más famoso de Galápagos?|Azules|Verdes|Moradas|Negras
1|¿Qué animal gigante llega cada año a las costas de Manabí a tener sus crías?|Ballena jorobada|Tiburón blanco|Orca|Manatí
1|¿Qué animales duermen tranquilos en las bancas de los puertos de Galápagos?|Lobos marinos|Pingüinos|Cocodrilos|Delfines
1|¿Qué flor exporta el Ecuador a todo el mundo?|Rosa|Tulipán|Lavanda|Loto
1|¿Qué reptil de Galápagos nada en el mar para comer algas?|Iguana marina|Tortuga gigante|Serpiente coral|Caimán
2|¿Cómo se llama la gran cascada cercana a Baños de Agua Santa?|Pailón del Diablo|San Rafael|Peguche|Salto del Tequendama
2|¿Qué parque nacional lleno de lagunas está cerca de Cuenca?|El Cajas|Machalilla|Yasuní|Sangay
2|¿En qué región está el Parque Nacional Yasuní?|Amazonía|Costa|Sierra|Región Insular
2|¿Qué ave diminuta tiene más de 130 especies en el Ecuador?|Colibrí|Canario|Gorrión|Golondrina
2|¿Qué oso vive en los Andes ecuatorianos?|Oso de anteojos|Oso pardo|Oso polar|Oso panda
2|¿Por qué actividad es famoso Mindo en todo el mundo?|Observar aves|Esquiar|Correr autos|Bucear con tiburones
2|¿Qué corriente fría influye en el clima de la Costa y de Galápagos?|Humboldt|Del Golfo|Labrador|Kuroshio
2|¿Qué árbol del bosque seco tiene un tronco verdoso y abultado?|Ceibo|Pino|Eucalipto|Ciprés
3|¿Qué nevado es atravesado por la línea ecuatorial?|Cayambe|Chimborazo|Cotopaxi|Altar
3|¿En qué provincia florecen los guayacanes de Mangahurco?|Loja|El Oro|Manabí|Azuay
3|¿De qué árbol de la zona de Loja se obtenía la quinina contra la malaria?|Cascarilla|Balsa|Caoba|Palo santo
#Comida ecuatoriana
1|¿De qué se hacen los chifles?|Plátano|Yuca|Papa|Camote
1|¿De qué se hace la humita?|Choclo|Papa|Yuca|Arroz
1|¿Cuál es el ingrediente principal del llapingacho?|Papa|Yuca|Zanahoria|Verde
1|¿Qué dulce parece helado, se sirve en cono y no se derrite?|Espumilla|Quimbolito|Higo con queso|Alfajor
1|¿Con qué grano se prepara la bebida llamada morocho?|Maíz|Trigo|Cebada|Quinua
1|¿Qué grano cocido acompaña a la fritada y al hornado?|Mote|Lenteja|Garbanzo|Arveja
2|¿De qué ciudad son famosos los helados de paila?|Ibarra|Guayaquil|Loja|Machala
2|¿De qué ciudad son famosos los bizcochos con queso de hoja?|Cayambe|Cuenca|Riobamba|Manta
2|¿De qué ciudad son famosas las allullas y las chugchucaras?|Latacunga|Loja|Tulcán|Portoviejo
2|¿Qué lleva el encocado además de pescado o mariscos?|Coco|Maní|Queso|Aguacate
2|¿De qué provincia es típica la sal prieta?|Manabí|Carchi|Loja|Pastaza
2|¿De qué se hace la masa del corviche?|Plátano verde y maní|Papa y queso|Yuca y huevo|Harina de trigo
2|¿Con cuántos granos se dice que se prepara la fanesca?|12|5|7|20
2|¿Qué bebida amazónica se prepara con hojas y da energía?|Guayusa|Colada morada|Rompope|Canelazo
2|¿Qué bebida caliente de la Sierra lleva canela y suele llevar aguardiente?|Canelazo|Chicha|Avena|Horchata
3|¿Qué lleva el yahuarlocro que lo hace especial?|Sangre de borrego|Sangre de drago|Remolacha|Vino tinto
3|¿De qué ciudad de El Oro es famoso el tigrillo?|Zaruma|Machala|Huaquillas|Pasaje
3|¿En qué hoja se envuelve el quimbolito?|Achira|Plátano|Maíz|Col
3|¿De qué región es típico el ayampaco?|Amazonía|Costa|Sierra norte|Galápagos
#Habla ecuatoriana
1|¿Qué es estar "chuchaqui"?|Tener resaca|Estar enamorado|Tener hambre|Estar perdido
1|¿Cuándo se dice "¡arrarray!"?|Cuando algo quema|Cuando hace frío|Cuando algo huele rico|Cuando alguien gana
1|¿Cuándo se dice "¡atatay!"?|Cuando algo da asco|Cuando algo gusta|Cuando duele la cabeza|Cuando llega visita
1|¿Qué significa estar "chiro"?|No tener dinero|Estar guapo|Estar bravo|Tener sueño
1|¿Qué es una "farra"?|Una fiesta|Una pelea|Una tarea|Una siesta
1|¿Qué es la "yapa"?|Un poquito más, de regalo|Una deuda|Un tipo de pan|Una mala noticia
1|¿Qué es una "chompa"?|Una chaqueta|Un zapato|Una mochila|Una gorra
1|¿Qué es una "minga"?|Un trabajo en comunidad|Un baile de pareja|Una sopa|Un juego de cartas
2|¿Qué es una "biela"?|Una cerveza|Una moto|Una novia|Una cama
2|¿Qué significa "camellar"?|Trabajar|Caminar por la arena|Dormir|Mentir
2|¿Qué es la "caleta"?|La casa|La cárcel|La billetera|La escuela
2|¿Qué son los "cachos" que alguien cuenta?|Chistes|Secretos|Monedas|Cuentos de terror
2|¿A quién se le dice "chapa"?|A un policía|A un profesor|A un chofer|A un panadero
2|¿Qué es la "jama"?|La comida|La ropa|La lluvia|La plata
2|¿Quién es un "guambra"?|Un joven|Un anciano|Un extranjero|Un jefe
2|¿Qué es tener "ñeque"?|Tener fuerza o coraje|Tener gripe|Tener suerte|Tener novia
3|¿Qué significa "shungo" en quichua?|Corazón|Camino|Lluvia|Cabeza
3|¿Qué significa "yaku" en quichua?|Agua|Fuego|Tierra|Viento
3|¿Qué significa "inti" en quichua?|Sol|Luna|Estrella|Montaña
3|¿Qué significa "mashi" en quichua?|Amigo o compañero|Enemigo|Abuelo|Cocinero
3|¿Qué significa "wasi" en quichua?|Casa|Perro|Comida|Papa
#Historia del Ecuador
1|¿De qué país se independizó el Ecuador en el siglo XIX?|España|Portugal|Inglaterra|Francia
1|¿Qué volcán da nombre a la batalla del 24 de mayo de 1822?|Pichincha|Cotopaxi|Tungurahua|Cayambe
2|¿De qué gran país formó parte el Ecuador antes de 1830?|Gran Colombia|Virreinato del Brasil|Confederación Argentina|Alto Perú
2|¿Quién fue la heroína quiteña conocida como la Libertadora del Libertador?|Manuela Sáenz|Manuela Cañizares|Matilde Hidalgo|Dolores Cacuango
2|¿Qué joven héroe cuencano peleó herido en la Batalla de Pichincha?|Abdón Calderón|Antonio Ante|Vicente Rocafuerte|José Joaquín de Olmedo
2|¿Contra qué hermano peleó Atahualpa por el Imperio inca?|Huáscar|Manco Inca|Pachacútec|Rumiñahui
2|¿Qué general inca se dice que escondió el tesoro de Atahualpa?|Rumiñahui|Calicuchima|Huáscar|Quizquiz
2|¿Qué presidente ecuatoriano murió en un accidente de avión en 1981?|Jaime Roldós|León Febres Cordero|Osvaldo Hurtado|Galo Plaza
2|¿En qué provincia estuvo el epicentro del terremoto de abril de 2016?|Manabí|Guayas|Loja|Pichincha
3|¿En qué año nació el Ecuador como república?|1830|1809|1822|1845
3|¿En qué año llegó a Quito el ferrocarril desde Guayaquil?|1908|1875|1895|1930
3|¿Quién fundó el periódico Primicias de la Cultura de Quito?|Eugenio Espejo|Juan Montalvo|Juan León Mera|Simón Rodríguez
3|¿Qué presidente fue asesinado en Quito en 1875?|Gabriel García Moreno|Eloy Alfaro|Vicente Rocafuerte|José María Urbina
3|¿Quién fue cinco veces presidente del Ecuador?|José María Velasco Ibarra|Galo Plaza|Sixto Durán Ballén|Isidro Ayora
3|¿Qué mujer ocupó la presidencia por unos días en 1997?|Rosalía Arteaga|Manuela Espejo|Nela Martínez|Tránsito Amaguaña
3|¿En qué ciudad firmaron la paz Ecuador y Perú en 1998?|Brasilia|Lima|Quito|Washington
3|¿Qué presidente abolió la esclavitud en el Ecuador, en 1851?|José María Urbina|Juan José Flores|Eloy Alfaro|Vicente Rocafuerte
3|¿Qué concha valía casi como moneda para los pueblos antiguos de la Costa?|Spondylus|Concha prieta|Ostra perlera|Caracol pala
#Cultura del Ecuador
1|¿Qué hay en la cima del Panecillo, en Quito?|Una Virgen alada|Un faro|Un cóndor gigante|Un castillo
1|¿Qué animales viven sueltos en un famoso parque del centro de Guayaquil?|Iguanas|Monos|Venados|Pavos reales
1|¿Qué piden las "viudas" del 31 de diciembre?|Monedas|Comida|Flores|Abrazos
1|¿A quién se celebra en el Inti Raymi?|Al sol|A la luna|Al mar|A la lluvia
1|¿Quién cantaba "Nuestro juramento"?|Julio Jaramillo|Segundo Rosero|Juan Fernando Velasco|Gerardo Morán
2|¿Qué instrumento andino está hecho de varios tubos y se sopla?|Rondador|Marimba|Bandolín|Bombo
2|¿Qué instrumento es símbolo de la música afro de Esmeraldas?|Marimba|Rondador|Arpa|Violín
2|¿En qué ciudad se baila la Diablada en enero?|Píllaro|Manta|Zamora|Quevedo
2|¿Qué ciudad de Manabí es famosa por tejer sombreros de paja toquilla?|Montecristi|Chone|Bahía de Caráquez|Pedernales
2|¿Qué iglesia de Quito es famosa por su interior cubierto de oro?|La Compañía de Jesús|La Catedral|San Blas|Santo Domingo
2|¿Qué barrio de Guayaquil tiene casas de colores y una larga escalinata?|Las Peñas|Urdesa|La Alborada|El Guasmo
2|¿Qué ciudad de Imbabura es famosa por sus artículos de cuero?|Cotacachi|Ibarra|Atuntaqui|Pimampiro
3|¿Qué pueblo del Azuay es famoso por sus joyas de filigrana?|Chordeleg|Girón|Paute|Santa Isabel
3|¿Por qué arte es famoso San Antonio de Ibarra?|Tallado en madera|Cerámica|Tejido de sombreros|Vidrio soplado
3|¿Quién escribió la novela Cumandá?|Juan León Mera|Jorge Icaza|Juan Montalvo|Pablo Palacio
3|¿Quién escribió Las cruces sobre el agua?|Joaquín Gallegos Lara|Jorge Icaza|José de la Cuadra|Alfredo Pareja Diezcanseco
3|¿De qué poeta guayaquileño es la letra de "El alma en los labios"?|Medardo Ángel Silva|José Joaquín de Olmedo|Jorge Carrera Andrade|César Dávila Andrade
#Deporte ecuatoriano
1|¿De qué ciudad es el Barcelona Sporting Club?|Guayaquil|Quito|Manta|Cuenca
1|¿Cuál es el color tradicional de Emelec?|Azul|Amarillo|Rojo|Verde
1|¿Cuántos jugadores tiene cada equipo de ecuavóley?|3|2|6|5
1|¿Cómo se le dice con cariño a la selección ecuatoriana de fútbol?|La Tri|La Roja|La Albiceleste|La Vinotinto
2|¿Quién es el máximo goleador histórico de la selección ecuatoriana?|Enner Valencia|Agustín Delgado|Alberto Spencer|Felipe Caicedo
2|¿Qué equipos juegan el Clásico del Astillero?|Barcelona y Emelec|Liga y El Nacional|Aucas y Liga|Deportivo Cuenca y Barcelona
2|¿Qué gran vuelta ganó Richard Carapaz en 2019?|Giro de Italia|Tour de Francia|Vuelta a España|Vuelta a Colombia
2|¿Cómo apodan a Richard Carapaz?|La Locomotora del Carchi|El Cóndor de los Andes|El Rayo de Tulcán|La Bala del Norte
2|¿En qué disciplina ganó sus medallas Jefferson Pérez?|Marcha|Maratón|Salto largo|Ciclismo
2|¿En qué club inglés brilló Antonio Valencia?|Manchester United|Chelsea|Arsenal|Liverpool
2|¿Qué club inglés fichó a Moisés Caicedo en 2023?|Chelsea|Arsenal|Manchester City|Tottenham
2|¿Hasta qué ronda llegó Ecuador en el Mundial de 2006?|Octavos de final|Cuartos de final|Semifinal|Fase de grupos
3|¿En qué Juegos Olímpicos ganó el oro Jefferson Pérez?|Atlanta 1996|Barcelona 1992|Sídney 2000|Pekín 2008
3|¿Quién marcó el primer gol del Ecuador en un Mundial?|Agustín Delgado|Édison Méndez|Carlos Tenorio|Iván Kaviedes
3|¿Qué técnico clasificó al Ecuador a su primer Mundial?|Hernán Darío Gómez|Luis Fernando Suárez|Reinaldo Rueda|Gustavo Alfaro
3|¿Qué club ecuatoriano ganó la Copa Sudamericana en 2019?|Independiente del Valle|Barcelona|Emelec|Aucas
3|¿Qué marchista ecuatoriano ganó el oro en París 2024?|Daniel Pintado|David Hurtado|Andrés Chocho|Jefferson Pérez
3|¿Qué logró el ecuatoriano Iván Vallejo?|Subir las 14 montañas de más de 8000 metros|Cruzar a nado el Atlántico|Dar la vuelta al mundo en bicicleta|Ganar el Rally Dakar
#Dichos y refranes
1|Completa: "Más vale pájaro en mano..."|que ciento volando|que gato en casa|que dos en el nido|que canción en el aire
1|Completa: "Camarón que se duerme..."|se lo lleva la corriente|amanece en ceviche|sueña con el mar|pierde su silla
1|Completa: "Ojos que no ven..."|corazón que no siente|pies que tropiezan|gafas que hacen falta|boca que no habla
1|Completa: "Perro que ladra..."|no muerde|no duerme|tiene hambre|asusta al gato
1|Completa: "Al que madruga..."|Dios lo ayuda|le da sueño|le sobra el día|nadie lo espera
2|Completa: "En casa de herrero..."|cuchillo de palo|mucho hierro|puerta segura|martillo de oro
2|Completa: "El que mucho abarca..."|poco aprieta|todo lo tiene|más abraza|pronto se cansa
2|Completa: "Cría cuervos..."|y te sacarán los ojos|y tendrás plumas|y volarán lejos|y te cantarán
2|Completa: "Cuando el río suena..."|piedras trae|va a llover|hay pescado|agua sobra
2|Completa: "Del dicho al hecho..."|hay mucho trecho|hay un paso|va mi primo|todo es cierto
3|Completa: "A falta de pan..."|buenas son tortas|no hay desayuno|se come arroz|llora el panadero
3|Completa: "El que a buen árbol se arrima..."|buena sombra le cobija|buenos frutos recoge|nunca se moja|pronto se duerme
3|Completa: "En tierra de ciegos..."|el tuerto es rey|nadie se mira|todos tropiezan|la luz sobra
3|Completa: "No por mucho madrugar..."|amanece más temprano|se gana más dinero|se llega primero|se duerme mejor
#Adivinanzas
1|Oro parece, plata no es. ¿Qué es?|El plátano|El limón|La moneda|El maíz
1|Tiene agujas y no sabe coser. ¿Qué es?|El reloj|El erizo|El pino|El sastre
1|Vuela sin alas y llora sin ojos. ¿Qué es?|La nube|El avión|El viento|La cometa
1|Mientras más le quitas, más grande se hace. ¿Qué es?|Un hoyo|Una deuda|Un globo|Una bola de nieve
1|Sube y nunca baja. ¿Qué es?|La edad|El ascensor|El humo|El sol
2|Mientras más seca, más se moja. ¿Qué es?|La toalla|La esponja nueva|La arena|La lengua
2|Tiene dientes y no come, tiene cabeza y no es hombre. ¿Qué es?|El ajo|El peine|El tenedor|La sierra
2|Tiene ciudades sin casas y ríos sin agua. ¿Qué es?|Un mapa|Un sueño|Un desierto|Un cuento
2|Tiene cuello, pero no tiene cabeza. ¿Qué es?|La botella|La jirafa|La silla|El zapato
2|Es tuyo, pero los demás lo usan más que tú. ¿Qué es?|Tu nombre|Tu teléfono|Tu dinero|Tu cama
3|Si lo nombras, se rompe. ¿Qué es?|El silencio|El vidrio|El secreto|El hielo
3|Pasa por el agua y no se moja. ¿Qué es?|La sombra|El pez|El barco|La piedra
3|Siempre está por venir y nunca llega. ¿Qué es?|El mañana|El bus|El cartero|El invierno
#Cuerpo humano
1|¿Cuántos sentidos se enseñan tradicionalmente en la escuela?|5|4|6|8
1|¿Con qué órganos respiramos?|Pulmones|Riñones|Intestinos|Hígado
1|¿Cuántos dedos en total tiene normalmente una persona en manos y pies?|20|10|18|24
1|¿Dónde está el cerebro?|En la cabeza|En el pecho|En la espalda|En el cuello
2|¿Cuál es el hueso más largo del cuerpo?|Fémur|Tibia|Húmero|Radio
2|¿Qué órganos filtran la sangre y producen la orina?|Riñones|Pulmones|Bazo|Páncreas
2|¿En qué parte del cuerpo está la rótula?|Rodilla|Codo|Hombro|Tobillo
2|¿Cómo se llama la parte de color del ojo?|Iris|Pupila|Retina|Córnea
2|¿Cuántos dientes de leche tiene normalmente un niño?|20|28|32|16
3|¿Cuántos pares de costillas tiene normalmente una persona?|12|10|14|8
3|¿Cuántas vértebras tiene normalmente el cuello?|7|5|9|12
3|¿Qué parte del encéfalo ayuda al equilibrio?|Cerebelo|Hipotálamo|Bulbo olfatorio|Hipófisis
3|¿Qué glándula con forma de mariposa está en el cuello?|Tiroides|Páncreas|Timo|Suprarrenal
#América Latina
1|¿Cuál es la capital del Perú?|Lima|Cusco|Arequipa|Trujillo
1|¿Cuál es la capital de Chile?|Santiago|Valparaíso|Concepción|Antofagasta
1|¿De qué país son los tacos al pastor?|México|Argentina|Chile|Cuba
1|¿En qué ciudad está el Cristo Redentor?|Río de Janeiro|São Paulo|Lima|Buenos Aires
2|¿Qué océanos une el Canal de Panamá?|Atlántico y Pacífico|Pacífico e Índico|Atlántico e Índico|Ártico y Pacífico
2|¿Cuál es la montaña más alta de América?|Aconcagua|Chimborazo|Huascarán|Denali
2|¿Qué lago comparten Perú y Bolivia?|Titicaca|Nicaragua|Maracaibo|Poopó
2|¿Cuál es la capital de Costa Rica?|San José|San Juan|Managua|San Salvador
2|¿En qué país está el Salto Ángel, la cascada más alta del mundo?|Venezuela|Brasil|Colombia|Guyana
2|¿Qué bebida se toma con bombilla en Argentina y Uruguay?|Mate|Pisco|Tereré con ron|Chicha
3|¿Cuál es la capital de Honduras?|Tegucigalpa|San Pedro Sula|Managua|Belmopán
3|¿Cuál es la moneda del Paraguay?|Guaraní|Peso|Sol|Boliviano
3|¿En qué país está el salar de Uyuni?|Bolivia|Chile|Argentina|Perú
3|¿A qué país pertenece la Isla de Pascua?|Chile|Perú|Ecuador|Francia
3|¿Qué poeta chilena ganó el Nobel de Literatura en 1945?|Gabriela Mistral|Isabel Allende|Violeta Parra|Alfonsina Storni
#Geografía
1|¿En qué país está la Gran Muralla?|China|Japón|India|Mongolia
2|¿Cuál es la capital de Egipto?|El Cairo|Alejandría|Luxor|Casablanca
2|¿Qué río pasa por Londres?|Támesis|Sena|Danubio|Rin
3|¿Cuál es la capital de Marruecos?|Rabat|Casablanca|Marrakech|Fez
#Ciencia
1|¿Qué estrella da luz y calor a la Tierra?|El Sol|Sirio|La Polar|Alfa Centauri
2|¿Cuál es el metal líquido a temperatura ambiente que tenían los termómetros?|Mercurio|Plomo|Aluminio|Estaño
2|¿Qué instrumento mide los terremotos?|Sismógrafo|Barómetro|Altímetro|Termómetro
3|¿A qué velocidad aproximada viaja la luz en el vacío?|300 000 km por segundo|30 000 km por segundo|3000 km por segundo|3 millones de km por segundo
#Cine y TV
1|¿Qué comen los minions con más ganas?|Bananas|Queso|Pizza|Zanahorias
1|¿De qué color son los Pitufos?|Azul|Verde|Rojo|Amarillo
2|¿Quién es el papá de Simba en El rey león?|Mufasa|Scar|Rafiki|Zazu
2|En El Chavo del 8, ¿a quién llaman la Bruja del 71?|Doña Clotilde|Doña Florinda|La Chilindrina|Doña Nieves
3|¿Quién creó y actuó a El Chavo del 8?|Roberto Gómez Bolaños|Ramón Valdés|Carlos Villagrán|Mario Moreno
#Música
1|¿Qué instrumento tocan los guitarristas?|Guitarra|Batería|Flauta|Trompeta
1|¿De qué país es el reguetonero Daddy Yankee?|Puerto Rico|Cuba|Panamá|Colombia
2|¿Quién canta "Waka Waka", la canción del Mundial 2010?|Shakira|Jennifer Lopez|Beyoncé|Thalía
2|¿Quién canta "El rey", el clásico mexicano que él mismo compuso?|José Alfredo Jiménez|Juan Gabriel|Luis Miguel|Marco Antonio Solís
3|¿De qué país es originario el instrumento llamado bandoneón, clave del tango?|Alemania|Argentina|Italia|España
#Animales
1|¿Qué animal es el rey de la selva, según los cuentos?|León|Tigre|Elefante|Gorila
2|¿Cuál es el animal terrestre más pesado?|Elefante africano|Rinoceronte|Hipopótamo|Jirafa
2|¿Cómo se llama el sonido que hace el lobo?|Aullido|Rugido|Relincho|Mugido
3|¿Cuánto dura aproximadamente el embarazo de una elefanta?|22 meses|9 meses|12 meses|36 meses
#Deportes
1|¿Con qué parte del cuerpo no puede tocar el balón un jugador de campo en fútbol?|La mano|La cabeza|El pecho|La rodilla
2|¿Cuántos hoyos tiene un campo de golf completo?|18|9|12|21
2|¿Cada cuántos años son los Juegos Olímpicos de verano?|4|2|3|5
3|¿Cuánto mide de alto el aro de baloncesto profesional, aproximadamente?|3,05 metros|2,50 metros|2,80 metros|3,50 metros
#Comida
1|¿De qué color es por dentro una sandía madura?|Rojo|Verde|Azul|Morado
2|¿De qué país es originario el croissant tal como lo conocemos hoy?|Francia|Italia|Bélgica|España
2|¿Qué ingrediente hace que el pan crezca?|Levadura|Sal|Aceite|Azúcar glas
3|¿Qué fruta tiene sus "semillas" por fuera?|Fresa|Kiwi|Mora|Uva
#Historia
1|¿Qué pueblo construyó Machu Picchu?|Incas|Mayas|Aztecas|Romanos
2|¿Qué invento de Gutenberg cambió la forma de hacer libros?|La imprenta|El papel|El lápiz|La máquina de escribir
2|¿Qué líder luchó contra el apartheid en Sudáfrica y fue presidente?|Nelson Mandela|Desmond Tutu|Kofi Annan|Barack Obama
3|¿En qué ciudad fue asesinado John F. Kennedy?|Dallas|Washington|Nueva York|Chicago
#Tecnología
1|¿Qué aplicación tiene un ícono verde con un teléfono dentro de un globo?|WhatsApp|Instagram|TikTok|Netflix
2|¿Qué empresa creó el sistema de búsquedas más usado del mundo?|Google|Apple|IBM|Nokia
3|¿Cuántos megabytes tiene un gigabyte en el sistema decimal?|1000|100|512|10 000
#Arte y libros
1|¿Cuántos eran los cochinitos del cuento del lobo?|3|2|4|7
2|¿Quién escribió El principito?|Antoine de Saint-Exupéry|Julio Verne|Hans Christian Andersen|Victor Hugo
3|¿Quién escribió La casa de los espíritus?|Isabel Allende|Laura Esquivel|Gabriela Mistral|Elena Poniatowska
#Cultura general
1|¿Cuántos meses tienen 31 días?|7|6|5|8
2|¿Cuántos segundos tiene una hora?|3600|600|1200|6000
3|¿Cómo se llama el miedo a las arañas?|Aracnofobia|Entomofobia|Claustrofobia|Acrofobia`;
  // nivel|pista|respuesta/otras formas
  const CLUES = `
1|Picante que no falta en la mesa ecuatoriana|Ají
1|Bebida ecuatoriana de hojuelas con naranjilla y panela|Avena
2|Color de la camiseta de Emelec|Azul
3|Capital de la provincia del Cañar|Azogues
2|Último inca que gobernó, capturado en Cajamarca|Atahualpa
3|Cultivo textil blanco y suave con el que se hacen camisetas|Algodón
1|Bola de verde majado con queso o chicharrón|Bolón
1|Pan seco y alargado, famoso en Cayambe|Bizcocho
2|Capital de Los Ríos|Babahoyo
2|Madera ecuatoriana muy liviana usada en aeromodelismo|Balsa
2|Equipo de fútbol amarillo de Guayaquil|Barcelona
3|Ciudad costera de Manabí: ... de Caráquez|Bahía
1|Fiesta ecuatoriana de febrero con agua y espuma|Carnaval
1|Mariscos con limón, cebolla y tomate, servidos fríos|Ceviche
2|Resaca, en Ecuador|Chuchaqui
2|Ciclista del Carchi que ganó oro olímpico, de apellido...|Carapaz
2|Fruto con que se hace el chocolate fino ecuatoriano|Cacao
3|Ciudad de Imbabura famosa por el cuero|Cotacachi
1|Científico inglés que visitó Galápagos, de apellido...|Darwin
1|Día de la semana en que se descansa y se almuerza en familia|Domingo
2|Fiesta de disfraces rojos con cuernos que se baila en Píllaro|Diablada
2|Fiesta de noviembre en la que se toma colada morada: día de los...|Difuntos
3|Ritmo andino lento, como el de "Vasija de barro"|Danzante
3|Delantero histórico de la selección ecuatoriana: Agustín...|Delgado
1|Masa rellena de queso que se fríe y se infla: de viento|Empanada
1|Provincia verde del norte, tierra de la marimba|Esmeraldas
2|Equipo azul de Guayaquil|Emelec
2|Dulce rosado de guayaba que parece helado|Espumilla
2|Vóley de tres jugadores, inventado en Ecuador|Ecuavóley
3|Precursor de la Independencia y médico quiteño, de apellido...|Espejo
1|Trozos de cerdo cocinados en su propia grasa, con mote|Fritada
1|Transporte sobre rieles que llegó a Quito en 1908|Ferrocarril
2|Fruta roja que en Ecuador muchos llaman frutilla|Fresa
2|Isla de Galápagos famosa por su barril de correo|Floreana
2|Fiesta, dicho en ecuatoriano|Farra
3|Técnica de joyería con hilos finos, típica de Chordeleg|Filigrana
1|Así llaman en Ecuador a la banana|Guineo
1|Panza de res con salsa de maní|Guatita
1|Bebé o niño, en la Sierra|Guagua
2|Fruta verde de pulpa blanca como algodón y pepas negras|Guaba
2|Capital de la provincia de Bolívar|Guaranda
3|Hoja amazónica que se toma en infusión para tener energía|Guayusa
1|Cama de tela o red que se cuelga entre dos palos|Hamaca
1|Cerdo entero asado al horno, plato serrano|Hornado
1|Fruta que se come con queso y miel de panela|Higo
2|Hermano y rival de Atahualpa|Huáscar
2|Corriente marina fría del Pacífico sur|Humboldt
3|Novela de Jorge Icaza|Huasipungo
1|Pueblo que construyó Machu Picchu y llegó hasta Ecuador|Incas/Inca
1|Isla más grande de Galápagos|Isabela
2|El español, el inglés o el quichua, por ejemplo|Idioma
2|Provincia de Otavalo y Cotacachi|Imbabura
2|Fiesta andina del sol: ... Raymi|Inti
3|Nevados gemelos entre Cotopaxi y Pichincha|Ilinizas
1|Fruta exprimida lista para beber|Jugo
2|Séptimo mes del año|Julio
2|Comida, en jerga ecuatoriana|Jama
2|Pantalón de mezclilla|Jean
3|Flor blanca muy perfumada que se usa en té|Jazmín
3|Planta de cuya semilla se saca un aceite para la piel|Jojoba
1|Animal andino que da lana y escupe|Llama
1|Tortilla de papa rellena de queso|Llapingacho
1|Agua que cae del cielo|Lluvia
2|Equipo blanco de Quito que ganó la Libertadores|Liga
2|Desnudo, en quichua ecuatoriano|Llucho
3|Escritor guayaquileño Joaquín Gallegos...|Lara
1|Playa de Santa Elena famosa por el surf y la fiesta|Montañita
1|Maíz pelado y cocido|Mote
1|Ciudad puerto de Manabí famosa por el atún|Manta
2|Instrumento de tablillas de madera de Esmeraldas|Marimba
2|Trabajo comunitario andino|Minga
3|Ciudad de los sombreros de paja toquilla|Montecristi
1|Fruta ácida anaranjada con la que se hace jugo verde|Naranjilla
1|Persona hijo de tu hijo|Nieto
2|Provincia amazónica cuya capital es Tena|Napo
2|Heroína olímpica de pesas: ... Dajomes|Neisi
2|Montaña cubierta de nieve|Nevado
3|Músico que compuso el Himno Nacional del Ecuador, de apellido...|Neumane
1|Región amazónica, como le dicen muchos ecuatorianos|Oriente
1|Número que sigue al siete|Ocho
2|Provincia bananera cuya capital es Machala: El...|Oro
2|Flor exótica de la que Ecuador tiene miles de especies|Orquídea
2|Poeta de la Independencia guayaquileña, de apellido...|Olmedo
3|Roca negra y brillante de origen volcánico|Obsidiana
1|Tubérculo principal del locro|Papa
1|Dulce de caña en bloque|Panela
1|Ave de patas azules|Piquero
2|Cerro de Quito con una Virgen alada|Panecillo
2|Género musical melancólico de Julio Jaramillo|Pasillo
3|Ciudad de la Diablada|Píllaro
1|Flor con espinas que Ecuador exporta|Rosa
1|Comida ligera entre el desayuno y el almuerzo|Refrigerio
2|Instrumento andino de tubos|Rondador
2|General inca que escondió el tesoro|Rumiñahui
2|Presidente ecuatoriano que murió en un avionazo, de apellido...|Roldós
3|Presidente guayaquileño del siglo XIX, Vicente...|Rocafuerte
1|Región de montañas del Ecuador|Sierra
1|Balneario muy visitado de Santa Elena|Salinas
1|Pollo o chivo guisado con arroz amarillo|Seco
2|Pueblo amazónico famoso por su historia guerrera|Shuar
2|Heroína compañera de Bolívar, de apellido...|Sáenz
3|Volcán siempre activo de Morona Santiago|Sangay
1|Sobrenombre de la selección ecuatoriana: la...|Tri
1|Hermano de tu papá|Tío
1|Verde majado con huevo y queso, desayuno de Zaruma|Tigrillo
2|Paja con la que se tejen los sombreros finos|Toquilla
2|Volcán que vigila Baños|Tungurahua
3|Vehículo colgado de cables que sube al Pichincha|Teleférico
1|Fruta de la que se comen doce en Año Nuevo|Uva
2|El que llega después de todos|Último
2|Barrio tradicional y comercial del norte de Guayaquil|Urdesa
3|Presidente que abolió la esclavitud, de apellido...|Urbina
3|Salar inmenso de Bolivia|Uyuni
3|Organización mundial que protege el patrimonio|Unesco
1|Plátano sin madurar|Verde
1|Personaje de luto que pide monedas el 31 de diciembre|Viuda
2|Goleador histórico de la Tri, de apellido...|Valencia
2|Sopa manabita con maní, pescado y verduras|Viche
2|Pueblo longevo de Loja: valle de...|Vilcabamba
3|Montañista ecuatoriano que subió los 14 ochomiles, de apellido...|Vallejo`;
  // Nombre, sale en el clásico, sale en la ruleta, nivel
  const CATEGORIES = [
    ['Comida de la Costa', 0, 1, 2], ['Comida de la Sierra', 0, 1, 2], ['Fruta del Ecuador', 0, 1, 1], ['Playa o balneario', 0, 1, 2], ['Cantón o provincia', 1, 1, 2], ['Palabra bien ecuatoriana', 0, 1, 2], ['Futbolista ecuatoriano', 0, 1, 3], ['Marca ecuatoriana', 0, 1, 3],
    ['Algo que venden en la calle', 0, 1, 1], ['Cosa de la tienda de barrio', 0, 1, 1], ['Algo que ves en Quito', 0, 1, 2], ['Algo que ves en Guayaquil', 0, 1, 2], ['Cosa de una fiesta de pueblo', 0, 1, 1], ['Animal del Ecuador', 0, 1, 2], ['Apellido ecuatoriano', 0, 1, 1], ['Cantante ecuatoriano', 0, 1, 3],
    ['Postre o dulce', 1, 1, 1], ['Cosa del baño', 0, 1, 1], ['Herramienta', 1, 1, 2], ['Algo frío', 0, 1, 1], ['Algo que huele feo', 0, 1, 1], ['Superhéroe o villano', 1, 1, 2], ['Novela o programa de TV', 1, 1, 2], ['Algo de color rojo', 0, 1, 1],
    ['Regalo de cumpleaños', 0, 1, 1], ['Algo redondo', 0, 1, 1], ['Apodo o sobrenombre', 1, 1, 2], ['Palabra de amor', 0, 1, 2], ['Motivo de pelea', 0, 1, 3], ['Algo que haces a escondidas', 0, 1, 3], ['Algo que vuela', 0, 1, 1], ['Algo que hay en un hospital', 0, 1, 2]
  ];
  const SURVEYS = `
1|Un plato que se come con chuchaqui en el Ecuador|Encebollado/encebollado de pescado:46|Ceviche:20|Caldo de salchicha/caldo de manguera/caldo:13|Guatita:9|Yaguarlocro/yahuarlocro:7|Bolón/tigrillo:5
1|Algo que se vende en un semáforo del Ecuador|Agua/cola/bebidas:27|Frutas/fruta/mandarinas:22|Caramelos/chicles/dulces:20|Limpian el vidrio/limpiar parabrisas/limpiaparabrisas:14|Flores/rosas:9|Cargadores/accesorios de celular/accesorios:8
1|Una fruta que hay en toda casa ecuatoriana|Guineo/banano/plátano:41|Naranja/naranjas:18|Manzana:14|Papaya:11|Limón:9|Piña:7
1|Algo que se hace el 31 de diciembre en el Ecuador|Quemar el año viejo/monigote/año viejo:42|Comer las uvas/uvas/doce uvas:20|Salir con maletas/maleta/dar la vuelta con la maleta:14|Las viudas/viudas/disfrazarse de viuda:11|Camaretas/petardos/fuegos artificiales:8|Abrazarse/abrazos:5
1|Algo que un ecuatoriano le pone a casi toda la comida|Ají/aji/picante:38|Arroz:26|Limón:12|Sal/salsa de tomate/mayonesa:10|Chifles/canguil:8|Cebolla encurtida/encurtido/curtido:6
2|Algo que discuten un quiteño y un guayaquileño|El fútbol/fútbol/equipos:32|Cuál ciudad es mejor/la ciudad/ciudad:23|La comida/encebollado/comida:18|El acento/forma de hablar/hablar:13|El clima/el frío/el calor:9|La política/política:5
2|Algo que compras en el mercado de Otavalo|Ropa/sacos/ponchos:36|Artesanías/recuerdos:22|Bolsos/carteras/mochilas:15|Joyas/collares/pulseras/manillas:12|Tapices/cobijas/mantas:9|Hamacas/hamaca:6
2|Algo que se hace en las fiestas de Quito|Jugar cuarenta/cuarenta/cartas:28|Subirse a la chiva/chiva/chivas:26|Bailar/conciertos/verbenas:19|Tomar canelazo/canelazo/tomar:14|Coches de madera/carreras de coches:8|Desfile/desfiles:5
2|Un lugar al que va un ecuatoriano en feriado|La playa/playa/Salinas/Montañita/Atacames:48|Baños/Baños de Agua Santa:22|La casa de la familia/familia/visitar a la familia:12|Cuenca:8|Mindo/la montaña:6|Se queda en casa/casa:4
2|Algo que un ecuatoriano lleva cuando viaja a otro país|Comida/comida típica:30|Chifles/chifle:22|Chocolate/café:18|Queso:12|Ají:10|Sombrero de paja/artesanías/sombrero:8
2|Una palabra que solo un ecuatoriano entiende|Achachay:25|Ñaño/ñaña:23|Chuchaqui:21|Guambra/guagua:14|Chiro:10|Yapa:7
2|Algo que grita la gente en un partido de la selección|Gol:32|Sí se puede/si se puede:27|Ecuador/vamos Ecuador/dale Ecuador:20|Insultos al árbitro/árbitro/malas palabras:13|Pásala/patea/centro:8
3|Algo que nunca falta en una fiesta de pueblo en el Ecuador|La banda/banda de pueblo/música:29|Juegos pirotécnicos/castillo/fuegos artificiales/vaca loca:24|Comida/fritada/hornado:18|Licor/trago/canelazo/cerveza:14|La reina/reina/elección de reina:9|Misa/procesión/el santo:6
3|Una razón por la que un ecuatoriano madruga|Trabajar/trabajo:38|Estudiar/escuela/colegio/clases:22|Evitar el tráfico/tráfico:14|Un trámite/hacer fila/trámites/cita médica:11|Viajar/viaje:9|Ir al mercado/mercado/hacer ejercicio:6
3|Algo que preguntan siempre en una reunión familiar|Para cuándo los hijos/hijos/bebé:27|Y la novia/novio/para cuándo el novio/novia:26|Cuándo te casas/matrimonio/boda:20|Ya comiste/comer:11|Cómo va el trabajo/trabajo/cuánto ganas:10|Estás más gordo/peso/gordito:6
1|Algo que encuentras en una refrigeradora|Leche:24|Huevos/huevo:22|Agua/cola/jugo:20|Queso:14|Verduras/frutas/legumbres:12|Sobras/comida de ayer/sobras de comida:8
1|Algo que la gente hace en el baño además de lo obvio|Ver el celular/celular/tiktok:46|Cantar:18|Pensar:13|Leer:10|Llorar/esconderse:7|Hablar por teléfono/hablar solo:6
1|Un sabor de helado|Chocolate:34|Vainilla:20|Mora:14|Ron con pasas/ron pasas:12|Fresa/frutilla:12|Coco:8
1|Algo que haces antes de dormir|Ver el celular/celular:36|Cepillarse los dientes/lavarse los dientes/dientes:24|Rezar/orar:14|Ver televisión/tele/series:12|Ponerse la pijama/pijama:8|Poner la alarma/alarma:6
1|Algo que pierden los niños en la escuela|Lápiz/esfero/lápices:30|Chompa/saco/suéter:26|Borrador/borradores:16|Lonchera/tomatodo/termo:12|Cuadernos/cuaderno/libros:9|Dientes/diente/plata:7
2|Algo que la gente hace cuando está nerviosa|Comerse las uñas/uñas/morderse las uñas:35|Mover la pierna/pierna/moverse:19|Sudar:16|Reírse/risa:12|Hablar mucho/hablar rápido/tartamudear:10|Ir al baño/comer:8
2|Un motivo para terminar con alguien|Infidelidad/engaño/cachos/me fue infiel:42|Celos/celoso:18|Mentiras/mentir:14|Ya no hay amor/se acabó el amor/aburrimiento:12|La suegra/suegra/la familia:8|Dinero/tacaño/no trabaja:6
2|Algo que tu mamá sabe sin preguntarte|Que mientes/mentira/cuando mientes:31|Que estás triste/triste/cómo te sientes:24|Que tienes hambre/hambre:15|Que estás enamorado/novio/novia/enamorado:13|Que estás enfermo/enfermo:10|Que gastaste la plata/dinero/plata:7
2|Algo que se hace en un viaje largo en carro|Dormir:28|Escuchar música/cantar/música:26|Comer:18|Conversar/hablar:12|Pelear/preguntar si ya llegamos/ya llegamos:9|Parar al baño/baño:7
2|Un ruido que molesta por la noche|Perros/ladridos/perro:27|Ronquidos/roncar/ronquido:25|Música del vecino/vecinos/música:21|Mosquitos/mosquito/mosco:13|Carros/alarma/motos:9|Gotera/grifo/llave de agua:5
2|Algo que la gente compra y nunca usa|Máquina de ejercicios/caminadora/bicicleta estática:32|Ropa/zapatos:24|Libros/libro:16|Aparatos de cocina/electrodomésticos:12|Membresía del gimnasio/gimnasio:9|Maquillaje/cremas:7
3|Algo que dice la gente cuando debe plata|Mañana te pago/mañana/la próxima semana:35|No tengo/estoy chiro/no hay:24|Ya te deposito/ya te transfiero/transferencia:16|Se me olvidó/me olvidé:11|No contesta/se esconde:8|Todavía no me pagan/no me han pagado:6
3|Algo que haces cuando no quieres saludar a alguien|Ver el celular/fingir una llamada/celular:40|Cambiar de vereda/cruzar la calle/irse por otro lado:22|Hacerse el loco/hacerse el que no vio/no ver:18|Esconderse:10|Caminar rápido/apurarse:6|Ponerse gafas/audífonos:4
3|Algo que uno descubre cuando se casa|Que ronca/ronquidos/ronca:27|Sus mañas/malas costumbres/mañas:21|Que es desordenado/desorden:17|Su mal genio/mal humor/carácter:15|La suegra/la familia:11|Que no cocina/no sabe cocinar:9
3|Algo que la gente hace en una reunión virtual|Apagar la cámara/cámara apagada:29|Otra cosa/trabajar en otra cosa/ver el celular:24|Estar en pijama/pijama:18|Comer:12|Dormir:10|Hablar con el micrófono apagado/micrófono/estás en mute:7`;
  const ABOUT = `
1|¿Qué pediría {n} en un puesto de la playa?|Ceviche|Pescado frito|Encocado|Solo una cola helada
1|¿Con qué acompaña {n} el encebollado?|Chifles|Pan|Canguil|No come encebollado
1|¿Qué prefiere {n} para un feriado?|Playa|Baños|Galápagos|Quedarse durmiendo
1|¿Qué ponen a {n} de tarea en una reunión familiar?|Cocinar|Poner la música|Cuidar a los niños|Lavar los platos
1|¿Qué hace {n} con el ají?|Le pone a todo|Solo un poquito|Lo ve de lejos|Depende del plato
1|¿Qué haría {n} en Carnaval?|Mojar a todos|Esconderse en casa|Irse a la playa|Mirar desde el balcón
1|¿Qué helado escoge {n}?|Chocolate|Mora|Ron con pasas|Coco
1|¿Cómo se despierta {n}?|De buen humor|Sin hablarle a nadie|Con cinco alarmas|Antes que el gallo
1|¿Qué lleva siempre {n} en el bolso o bolsillo?|Cargador|Caramelos|Papel higiénico|Solo el celular
2|¿Qué personaje sería {n} en una novela?|El bueno|El villano|El chismoso|El millonario
2|¿Qué hace {n} cuando le cuentan un chisme?|Lo guarda|Lo cuenta enseguida|Pide más detalles|Dice que no le interesa, pero escucha
2|¿Cuánto tarda {n} en contestar un mensaje?|Segundos|Una hora|Un día|Lo ve y se olvida
2|¿Qué haría {n} si gana Ecuador el Mundial?|Llorar|Salir a la calle|Faltar al trabajo|Seguir durmiendo
2|¿Qué compra {n} aunque no lo necesite?|Ropa|Comida|Cosas para la casa|Tecnología
2|¿Qué puesto ocuparía {n} en un equipo de fútbol?|Delantero|Arquero|Director técnico|Hinchada
2|¿Qué hace {n} en un temblor?|Corre primero|Se queda quieto|Agarra a la mascota|Ni se da cuenta
2|¿Qué clase de chofer es {n}?|Tranquilo|Apurado|Pelea con todos|Prefiere que lo lleven
2|¿Qué plato le queda mejor a {n}?|Arroz con huevo|Un seco o guiso|Parrillada|Pedir a domicilio
2|¿Qué haría {n} por un año entero sin trabajar?|Viajar|Estudiar algo|Dormir|Poner un negocio
3|¿Qué negocio pondría {n}?|Un restaurante|Una tienda|Algo por internet|Ninguno, qué estrés
3|¿Qué hace {n} después de una pelea?|Pide perdón primero|Espera que le hablen|Hace como si nada|Manda un mensaje largo
3|¿Qué le diría {n} a su jefe si pudiera?|Gracias|Quiero un aumento|Renuncio|Nada, mejor callar
3|¿Qué le cuesta más decir a {n}?|Te quiero|Perdón|No|Necesito ayuda
3|¿En qué gastaría {n} sus últimos 20 dólares?|Comida|Un regalo|Pasajes para ver a alguien|Los guardaría`;
  const WORDS = {
    1: 'Papa,Camarón,Piña,Pan,Queso,Taza,Cuchara,Olla,Gorra,Guantes,Botas,Peine/Peinilla,Cepillo de dientes,Jabón,Oso,León,Mono,Vaca,Chancho/Cerdo/Puerco,Gallina,Abeja,Hormiga,Rana/Sapo,Loro,Búho,Bandera,Canoa,Fogón,Papas fritas,Sandía,Coco,Palmera,Colibrí,Iguana',
    2: 'Bolón,Humita,Guagua de pan,Colada morada,Canguil/Palomitas,Chifles,Espumilla,Poncho,Marimba,Rondador,Piquero de patas azules,Ballena jorobada,Lobo marino en una banca,Virgen del Panecillo,Teleférico,Cotopaxi,Sombrero de paja,Banda de pueblo,Chiva,Ecuavóley,Mercado,Vendedor ambulante,Ciclista,Arquero de fútbol,Árbitro,Quinceañera,Bautizo,Cajero automático,Panadero,Veterinario,Policía,Taxi,Patineta,Tatuaje,Espejo,Sombra,Espantapájaros,Dragón,Unicornio,Extraterrestre',
    3: 'Chuchaqui/Resaca,Minga,Diablada de Píllaro,Mama Negra,Viuda del 31 de diciembre,Vaca loca,Comer doce uvas,Salir con maletas en Año Nuevo,Vuelta en chiva,Nariz del Diablo,Pailón del Diablo,Línea ecuatorial,Solitario George,Balsa manteña,Erupción,Feriado,Clásico del Astillero,Estar chiro,Suegra,Celos,Nostalgia,Insomnio,Dieta,Karaoke,Amigo secreto,Llegar tarde,Pedir la yapa'
  };
  const SECRETS = {
    1: 'Comida ecuatoriana:Seco de pollo,Empanada de viento,Locro,Mote,Tigrillo,Chifles,Colada morada,Canguil\nCosas de la escuela:Cuaderno,Recreo,Uniforme,Pizarra,Regla,Lápiz,Lonchera,Director\nFrutas:Guineo,Piña,Sandía,Papaya,Naranjilla,Mango,Maracuyá,Coco\nRopa:Camiseta,Pantalón,Vestido,Gorra,Media,Bufanda,Corbata,Guante,Botas,Terno de baño\nJuguetes:Cometa,Trompo,Pelota,Muñeca,Yoyo,Carrito,Oso de peluche,Resbaladera,Columpio,Globo',
    2: 'Lugares del Ecuador:Mindo,Atacames,Quilotoa,Ambato,Loja,El Panecillo,Malecón 2000,El Cajas\nAnimales del Ecuador:Cóndor,Piquero de patas azules,Tortuga gigante,Lobo marino,Llama,Colibrí,Iguana,Oso de anteojos\nFiestas del Ecuador:Mama Negra,Inti Raymi,Fiestas de Quito,Año viejo,Diablada de Píllaro,Día de los Difuntos,Fiesta de las Flores,Carnaval de Guaranda\nMúsica:Salsa,Pasillo,Reguetón,Cumbia,Rock,Bachata,Karaoke,Concierto\nInstrumentos:Guitarra,Tambor,Flauta,Piano,Violín,Trompeta,Maracas,Acordeón,Arpa,Micrófono\nHerramientas:Martillo,Serrucho,Escalera,Destornillador,Pala,Brocha,Tijeras,Machete,Balde,Linterna\nBichos y mar:Araña,Mariposa,Caracol,Pulpo,Cangrejo,Medusa,Hormiga,Abeja,Ballena,Estrella de mar',
    3: 'Ecuatorianos famosos:Julio Jaramillo,Jefferson Pérez,Richard Carapaz,Enner Valencia,Eloy Alfaro,Manuela Sáenz,Oswaldo Guayasamín,Antonio Valencia\nCosas de ecuatorianos:Pedir la yapa,Estar chiro,La minga,El chuchaqui,Jugar cuarenta,El ecuavóley,La siesta en la hamaca,El feriado\nSituaciones incómodas:Olvidar un nombre,Quedarse sin batería,Tropezar en público,Saludar a un desconocido,Mancharse la camisa,Quedarse encerrado,Llegar tarde,Perder el bus\nSeres fantásticos:Dragón,Sirena,Fantasma,Robot,Bruja,Unicornio,Vampiro,Momia,Duende,Extraterrestre\nConstrucciones:Castillo,Faro,Puente,Molino,Pirámide,Iglú,Carpa de circo,Torre Eiffel,Rascacielos,Cabaña'
  };
  // nivel|tema|frase con ___|verdad/otras formas|mentiras de relleno
  const LIES = `
1|Ecuador|El sombrero que el mundo llama Panamá en realidad es de ___|Ecuador|Cuba;Costa Rica;Colombia
1|Ecuador|En el Ecuador, el 31 de diciembre algunos hombres se disfrazan de ___ para pedir monedas|Viudas/viuda|Policías;Gallinas;Reyes magos
1|Ecuador|La espumilla parece helado, pero está hecha con clara de huevo y ___|Guayaba/pulpa de guayaba|Queso rallado;Yogur de coco;Harina de yuca
1|Ecuador|En Galápagos, el cormorán es un ave que perdió la capacidad de ___|Volar|Cantar;Nadar;Poner huevos
1|Ecuador|En Guayaquil hay un parque del centro lleno de ___|Iguanas|Monos;Loros verdes;Armadillos
2|Ecuador|La Virgen del Panecillo, en Quito, está hecha de miles de piezas de ___|Aluminio|Vidrio;Madera de balsa;Mármol
2|Ecuador|Baltazar Ushca se hizo famoso por bajar del Chimborazo cargando bloques de ___|Hielo|Sal;Mármol;Azufre
2|Ecuador|El cementerio de Tulcán es famoso por sus figuras hechas de ___|Ciprés/árboles/arbustos|Sal;Pan;Vidrio reciclado
2|Ecuador|En Galápagos existe un barril antiguo que todavía se usa como ___|Buzón/correo/oficina de correos|Baño;Campana;Trampa para piratas
2|Ecuador|En la Mama Negra, el personaje principal es un hombre vestido de ___|Mujer|Diablo;Cóndor;Torero
2|Ecuador|El tren que baja la Nariz del Diablo avanza en ___|Zigzag|Espiral;Reversa todo el tiempo;Saltos
3|Ecuador|El Pájaro Brujo de Galápagos macho es de color ___|Rojo|Negro total;Celeste;Plateado
3|Ecuador|El escritor Herman Melville escribió sobre Galápagos en un libro llamado Las ___|Encantadas|Olvidadas;Tortugas del diablo;Islas de humo
3|Ecuador|La antigua cultura Valdivia hizo algunas de las primeras ___ de América|Cerámicas/vasijas/ollas|Camas;Flautas de oro;Ruedas de piedra
3|Ecuador|La cultura La Tolita sabía trabajar un metal muy difícil, el ___|Platino|Titanio;Acero;Uranio
3|Ecuador|En 1736 llegó a tierras del Ecuador una misión francesa para medir ___|La forma de la Tierra/la Tierra/el meridiano|La altura de los habitantes;La sombra del sol en Quito;La fuerza de los volcanes
1|Animales|Según algunos estudios, las vacas se estresan menos cuando están con sus ___|Mejores amigas/amigas/amigos|Dueños;Juguetes;Abuelas
1|Animales|El corazón del camarón está en la zona de la ___|Cabeza|Cola;Pata izquierda;Barriga
1|Animales|Los perezosos bajan del árbol más o menos una vez por semana para ___|Hacer popó/ir al baño/hacer caca/defecar|Bañarse;Buscar pareja;Dormir al sol
2|Animales|Un grupo de cuervos se llama en inglés «murder», que significa ___|Asesinato/homicidio|Tormenta;Funeral;Reunión de brujas
2|Animales|Los gatos no pueden saborear lo ___|Dulce|Salado;Picante;Frío
2|Animales|Las abejas pueden aprender a reconocer ___ humanas|Caras/rostros|Canciones;Mentiras;Palabras
1|Comida|Los aztecas usaban los granos de cacao como ___|Dinero/moneda/monedas|Pintura de guerra;Pegamento;Perfume
2|Comida|La miel bien guardada casi nunca se ___|Daña/pudre/vence/caduca/echa a perder|Endulza;Congela;Derrite
2|Comida|La piña tarda en crecer cerca de ___|Dos años/2 años/año y medio|Diez días;Veinte años;Una luna llena
3|Comida|Según un estudio británico, el alimento más robado del mundo es ___|El queso/queso|El chocolate;El aguacate;El pan
1|Mundo curioso|En Japón hay una isla famosa porque está llena de ___|Conejos/gatos|Pingüinos;Robots;Espejos
2|Mundo curioso|En Dinamarca, a quien cumple 25 años sin casarse le tiran encima ___|Canela|Harina de pescado;Confeti mojado;Cerveza
2|Inventos|El plástico de burbujas se inventó primero como ___|Papel tapiz|Traje de astronauta;Colchón de perros;Cortina de baño
2|Historia loca|En la Inglaterra de antes de los despertadores había gente que trabajaba ___|Despertando a otros/despertando gente/tocando ventanas|Contando ovejas;Vendiendo sueños;Apagando la luna
2|Espacio y cuerpo|Un día en Venus dura más que un ___ en Venus|Año|Invierno;Eclipse;Siglo
3|Espacio y cuerpo|Los astronautas dicen que el espacio huele a ___|Carne quemada/metal quemado/metal caliente/parrillada|Lavanda;Menta fría;Pan mojado`;
  const MORE = { QUESTIONS, CLUES, CATEGORIES, SURVEYS, ABOUT, WORDS, SECRETS, LIES };
  if (typeof module !== 'undefined') module.exports = MORE; else root.MORE = MORE;
})(this);
