// Pistas iniciales del Rosco: "pista|respuesta/otra respuesta aceptada". La letra sale de la respuesta.
(function (root) {
  const T = `
Insecto que hace miel|Abeja
Mueble donde se guarda la ropa|Armario
País cuya capital es Buenos Aires|Argentina
Vehículo con alas que transporta pasajeros|Avión
Adorno que se pone en el dedo|Anillo
Vehículo de dos ruedas y pedales|Bicicleta
País más grande de Sudamérica|Brasil
Mamífero más grande del mar|Ballena
Lugar donde se guarda y presta el dinero|Banco
Persona que apaga incendios|Bombero
Animal con jorobas que cruza el desierto|Camello
Objeto que sirve para abrir y cerrar puertas con llave|Cerradura
Bebida caliente que se hace con granos tostados|Café
Lugar donde se ven películas en pantalla grande|Cine
Órgano que bombea la sangre|Corazón
Cubo con puntos que se lanza en juegos de mesa|Dado
Profesional que cuida los dientes|Dentista
Animal prehistórico que se extinguió|Dinosaurio
Lugar árido con mucha arena|Desierto
Último mes del año|Diciembre
Animal con trompa|Elefante
Utensilio para barrer|Escoba
Primer mes del año|Enero
Astro que brilla de noche en el cielo|Estrella
País cuya capital es Madrid|España
Lugar donde se fabrican productos|Fábrica
Deporte en el que Messi es famoso|Fútbol
País de la Torre Eiffel|Francia
Lo que sirve para encender una vela y viene en cajita|Fósforo
Ave rosada de patas largas|Flamenco
Animal doméstico que maúlla|Gato
Instrumento de cuerdas muy usado en el rock|Guitarra
Ave que canta al amanecer|Gallo
Lo que se pone en las manos para el frío|Guantes
País de Atenas y del Partenón|Grecia
Agua congelada|Hielo
Postre frío que se sirve en cono|Helado
Insecto pequeño que vive en colonias y carga hojas|Hormiga
Lugar donde atienden a los enfermos|Hospital
Alimento que ponen las gallinas|Huevo
Lugar donde se celebra la misa|Iglesia
Porción de tierra rodeada de agua|Isla
País con forma de bota|Italia
Reptil verde que parece un dragón pequeño|Iguana
Estación más fría del año|Invierno
Animal de cuello muy largo|Jirafa
Producto para lavarse las manos|Jabón
País del sushi y del anime|Japón
Terreno donde se cultivan flores|Jardín
Día que viene después del miércoles|Jueves
Se usa para escribir y se puede borrar|Lápiz
Rey de la selva|León
Satélite natural de la Tierra|Luna
Fruta amarilla y muy ácida|Limón
Capital del Perú|Lima
Animal que come plátanos y trepa árboles|Mono
Mueble con patas donde se come|Mesa
País de los tacos y los mariachis|México
Dibujo que muestra países o calles|Mapa
Insecto pequeño que pica y zumba de noche|Mosquito/Mosco
Celebración del 25 de diciembre|Navidad
Parte de la cara que sirve para oler|Nariz
Masa blanca o gris que flota en el cielo|Nube
Color que resulta de mezclar rojo y amarillo|Naranja
Lugar donde las aves ponen sus huevos|Nido
Animal grande que hiberna y come miel|Oso
Parte del cuerpo que sirve para oír|Oreja/Oído
Metal amarillo muy valioso|Oro
Animal que nos da lana|Oveja
Color entre marrón y amarillo, como la tierra|Ocre
Animal conocido como el mejor amigo del hombre|Perro
Ave que no vuela y vive en el hielo|Pingüino
Lo que se abre cuando llueve|Paraguas
Comida italiana redonda con queso|Pizza
Lugar con arena junto al mar|Playa
Aparato que marca la hora|Reloj
Animal que persigue el gato|Ratón
Flor con espinas|Rosa
Máquina que imita acciones humanas|Robot
Corriente de agua que llega al mar|Río
Estrella que nos da luz y calor|Sol
Mueble para sentarse|Silla
Reptil sin patas|Serpiente
Fruta grande, verde por fuera y roja por dentro|Sandía
Prenda que se pone en la cabeza para cubrirse del sol|Sombrero
Animal lento que lleva caparazón|Tortuga
Felino grande con rayas|Tigre
Vehículo que va sobre rieles|Tren
Instrumento de percusión que se toca con baquetas|Tambor
Aparato en el que se ven programas y series|Televisión/Televisor/Tele
Fruta con la que se hace el vino|Uva
Vestimenta igual que usan los alumnos de una escuela|Uniforme
Lo que crece en la punta de los dedos|Uña
Centro de estudios superiores|Universidad
País cuya capital es Montevideo|Uruguay
Animal que nos da leche|Vaca
Abertura en la pared por donde entra luz|Ventana
Montaña que expulsa lava|Volcán
Recipiente para beber agua|Vaso
Estación más calurosa del año|Verano`;
  const MEDIUM = `
Persona que viaja al espacio|Astronauta
Capital de Grecia|Atenas
Profesional que diseña edificios|Arquitecto
Capital de Alemania|Berlín
Instrumento que siempre señala el norte|Brújula
Pelo que crece sobre el labio|Bigote
Astro que deja una cola brillante|Cometa
País cuya capital es Bogotá|Colombia
Persona que trabaja la madera|Carpintero
País cuya capital es Copenhague|Dinamarca
Piedra preciosa muy dura, usada en anillos|Diamante
Mamífero marino inteligente y juguetón|Delfín
País de los faraones|Egipto
Conjunto de todos los huesos del cuerpo|Esqueleto
Fenómeno en que la Luna tapa al Sol|Eclipse
Lugar donde se compran medicinas|Farmacia
Aparición que asusta en las casas embrujadas|Fantasma
Torre con luz que guía a los barcos|Faro
Ciencia que estudia países, ríos y montañas|Geografía
Combustible de muchos autos|Gasolina
La Vía Láctea es una|Galaxia
Pieza de metal que protege el casco del caballo|Herradura
Roedor pequeño que corre en una rueda|Hámster
Tormenta tropical muy fuerte que tiene un ojo|Huracán
Objeto que atrae el hierro|Imán
País cuya capital es Dublín|Irlanda
Animal de seis patas, como la mosca|Insecto
Felino manchado más grande de América|Jaguar
Persona que monta a caballo|Jinete
Arte marcial japonés olímpico en el que se derriba al rival|Judo
Capital del Reino Unido|Londres
Roca fundida que sale de un volcán|Lava
Se usan sobre la nariz para ver mejor|Lentes
Planeta más cercano al Sol|Mercurio
Cuerpo envuelto en vendas en el antiguo Egipto|Momia
Lugar donde se exhiben obras de arte|Museo
Río más famoso de Egipto|Nilo
Persona que queda en una isla tras hundirse su barco|Náufrago
Planeta más lejano del Sol|Neptuno
Gas del aire que necesitamos para respirar|Oxígeno
Grupo de músicos dirigido con batuta|Orquesta
Estación en que caen las hojas|Otoño
Tumba triangular de los faraones|Pirámide
Capital de Francia|París
Animal marino con ocho brazos|Pulpo
Ciudad del Coliseo|Roma
Órgano que filtra la sangre y produce orina|Riñón
Animal grande con cuerno en la nariz|Rinoceronte
Planeta famoso por sus anillos|Saturno
Aparato que gira alrededor de la Tierra y transmite señales|Satélite
Nave que viaja bajo el agua|Submarino
Pez temido por sus dientes, protagonista de una película de Spielberg|Tiburón
Aparato para observar las estrellas|Telescopio
Instrumento que mide la temperatura|Termómetro
Conjunto de todo lo que existe: galaxias, estrellas y planetas|Universo
Séptimo planeta desde el Sol|Urano
Caballo de fantasía con un cuerno|Unicornio
Ciudad italiana de los canales y las góndolas|Venecia
Instrumento de cuatro cuerdas que se toca con arco sobre el hombro|Violín
Personaje que bebe sangre y duerme en un ataúd|Vampiro`;
  const HARD = `
Práctica antigua que buscaba convertir metales en oro|Alquimia
Construcción romana para transportar agua|Acueducto
Animal que vive en el agua y en la tierra, como la rana|Anfibio
Cuchillo que usa el cirujano|Bisturí
Capital de Hungría|Budapest
Libro que cuenta la vida de una persona|Biografía
Persona que hace mapas|Cartógrafo
Astrónomo que propuso que la Tierra gira alrededor del Sol|Copérnico
Sustancia que da el color verde a las plantas|Clorofila
Médico especialista en la piel|Dermatólogo
Sistema en que el pueblo elige a sus gobernantes|Democracia
Conde de la novela de Bram Stoker|Drácula
Montaña más alta del mundo sobre el nivel del mar|Everest
Que dura muy poco tiempo|Efímero
Estudio del origen de las palabras|Etimología
Resto de un ser vivo antiguo conservado en la roca|Fósil
Hueso más largo del cuerpo|Fémur
Afición de coleccionar sellos postales|Filatelia
Gran masa de hielo que se mueve lentamente sobre la tierra|Glaciar
Cuadro de Picasso sobre un bombardeo|Guernica
Estudio de los antepasados de una familia|Genealogía
Capital de Finlandia|Helsinki
Proteína de la sangre que transporta el oxígeno|Hemoglobina
Figura literaria que consiste en exagerar|Hipérbole
País cuya capital es Reikiavik|Islandia
Dificultad para dormir|Insomnio
Gran bloque de hielo que flota en el mar|Iceberg
Organización por niveles de mando|Jerarquía
Dios romano equivalente a Zeus|Júpiter
Signo de la escritura del antiguo Egipto|Jeroglífico
Lugar donde estaba encerrado el Minotauro|Laberinto
Capital de Portugal|Lisboa
Ciencia que estudia el lenguaje|Lingüística
Transformación de oruga en mariposa|Metamorfosis
Forma de gobierno encabezada por un rey o una reina|Monarquía
Navegante que da nombre al estrecho del sur de Chile|Magallanes
Persona que no vive en un lugar fijo|Nómada
País cuya capital es Oslo|Noruega
Célula del sistema nervioso|Neurona
Médico especialista en los ojos|Oftalmólogo/Oculista
Ciencia que estudia las aves|Ornitología
Poema de Homero sobre un largo viaje de regreso|Odisea
Científico que estudia los fósiles|Paleontólogo
Antibiótico descubierto por Alexander Fleming|Penicilina
Palabra que se lee igual al derecho y al revés|Palíndromo
Movimiento artístico de Leonardo y Miguel Ángel|Renacimiento
Pintor neerlandés de La ronda de noche|Rembrandt
País cuya capital es Bucarest|Rumania
Aparato que registra los terremotos|Sismógrafo
Filósofo griego, maestro de Platón|Sócrates
Palabra que significa lo mismo que otra|Sinónimo
Hueso de la pierna, junto al peroné|Tibia
Faraón cuya tumba descubrió Howard Carter en 1922|Tutankamón/Tutankhamon
Bioma muy frío y sin árboles|Tundra
Sociedad ideal que no existe; título de un libro de Tomás Moro|Utopía
Nombre latino del héroe de la Odisea|Ulises
País cuya capital es Kiev|Ucrania
Sustancia que entrena al cuerpo contra una enfermedad|Vacuna
Cada hueso de la columna|Vértebra
Palacio francés de Luis XIV|Versalles`;
  const DEFAULT_CLUES = [T, MEDIUM, HARD].flatMap((t, k) => t.trim().split('\n').map(l => { const [text, answer] = l.split('|'); return { text, answer, lv: k + 1 }; })).map((q, i) => ({ id: 'p' + (i + 1), ...q }));
  if (typeof module !== 'undefined') module.exports = { DEFAULT_CLUES }; else root.DEFAULT_CLUES = DEFAULT_CLUES;
})(this);
