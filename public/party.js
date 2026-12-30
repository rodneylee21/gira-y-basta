// "¿Cuánto me conoces?": nivel|pregunta con {n} en lugar del nombre|opciones. "Dibuja y adivina": palabras por nivel.
(function (root) {
  const ABOUT = `
1|¿Qué desayuno prefiere {n}?|Bolón o tigrillo|Pan con café|Fruta y yogur|Nada, solo sale corriendo
1|¿Cuál es el plan favorito de {n} para un sábado?|Fiesta con amigos|Películas en casa|Salir a comer|Dormir todo el día
1|¿Qué tipo de comida elegiría {n} hoy?|Pizza|Encebollado|Hamburguesa|Parrillada
1|¿A dónde se iría {n} de vacaciones?|A la playa|A la montaña|A otro país|Se queda en casa
1|¿Qué mascota preferiría {n}?|Perro|Gato|Una rara, como iguana|Ninguna
1|¿Qué música pone {n} para bailar?|Reguetón|Salsa o merengue|Cumbia|No baila
1|¿Qué bebida elige {n} con más gusto?|Café|Cola bien helada|Jugo natural|Agua
1|¿Qué hace {n} apenas se despierta?|Ver el celular|Ir al baño|Dormir cinco minutos más|Tomar café
1|¿Qué postre escogería {n}?|Helado|Torta de chocolate|Fruta|Ninguno, prefiere lo salado
1|¿Qué momento del día le gusta más a {n}?|La mañana|La tarde|La noche|La madrugada
1|¿Qué película escogería {n}?|Comedia|Terror|Acción|Romántica
1|¿Qué tarea de la casa odia más {n}?|Lavar los platos|Planchar|Limpiar el baño|Cocinar
1|¿Qué prefiere {n} cuando hace frío?|Chocolate caliente|Una cobija y dormir|Sopa caliente|Salir igual
1|¿Qué clima prefiere {n}?|Mucho sol|Frío|Lluvia|Ni frío ni calor
1|¿Qué red social usa más {n}?|TikTok|Instagram|Facebook|WhatsApp
1|¿Qué haría {n} con una tarde libre?|Dormir|Ver series|Hacer deporte|Salir de compras
1|¿Qué fiesta del año disfruta más {n}?|Navidad|Año Nuevo|Carnaval|Su cumpleaños
1|¿Cómo le gusta el huevo a {n}?|Frito|Revuelto|Cocinado|No le gusta
1|¿Qué fruta escogería {n}?|Mango|Fresas|Sandía|Guineo
1|¿Qué juego prefiere {n} en familia?|Cartas|Bingo|Juegos de mesa|Videojuegos
2|¿Qué haría {n} primero si gana la lotería?|Comprar una casa|Viajar por el mundo|Ayudar a su familia|Guardarlo sin contarle a nadie
2|¿Qué superpoder escogería {n}?|Volar|Ser invisible|Leer la mente|Viajar en el tiempo
2|¿Qué le molesta más a {n}?|La impuntualidad|La mentira|El ruido|Que toquen su comida
2|¿A qué le tiene más miedo {n}?|A las cucarachas|A las alturas|A la oscuridad|A hablar en público
2|¿Qué haría {n} si se encuentra 100 dólares en la calle?|Buscar al dueño|Guardarlos|Invitar a todos a comer|Gastarlos ese mismo día
2|¿Qué talento le gustaría tener a {n}?|Cantar|Bailar|Cocinar como chef|Tocar un instrumento
2|¿Cómo reacciona {n} cuando se enoja?|Se queda en silencio|Grita|Se va|Se ríe de los nervios
2|¿Qué regalo haría más feliz a {n}?|Dinero|Un viaje|Ropa o zapatos|Algo hecho a mano
2|¿Qué trabajo haría {n} por diversión?|Actuar|Dar la vuelta al mundo como guía|Tener un restaurante|Cuidar animales
2|¿Qué canta {n} en un karaoke?|Una para llorar|Una para bailar|Una antigua|No suelta ni una nota
2|¿Cuánto se demora {n} en arreglarse para salir?|Menos de 10 minutos|Media hora|Una hora|Más de una hora
2|¿Qué hace {n} cuando llega a una fiesta?|Busca la comida|Se pone a bailar|Saluda a todos|Busca dónde sentarse
2|¿Qué se llevaría {n} a una isla desierta?|El celular|Comida|Un cuchillo|A su mejor amistad
2|¿Quién fue {n} en el colegio?|Quien hacía reír a todos|Quien sacaba buenas notas|Quien pasaba en silencio|Quien siempre estaba en problemas
2|¿Qué hace {n} cuando no quiere salir?|Dice la verdad|Inventa que tiene malestar|No contesta|Va igual, sin ganas
2|¿Qué revisa {n} primero en un restaurante?|Los precios|Las fotos|Las bebidas|Pide lo mismo de siempre
2|¿Qué opina {n} de las sorpresas?|Le encantan|Las odia|Siempre las descubre|Solo si hay regalo
2|¿Cómo es {n} manejando el dinero?|Ahorra todo|Gasta todo|Equilibra bien|No sabe en qué se le va
2|¿Qué haría {n} si se va la luz toda la noche?|Contar historias de miedo|Dormir|Desesperarse|Salir a la calle
2|¿Qué época le gustaría visitar a {n}?|La de los dinosaurios|El imperio inca|Los años 80|El futuro
3|¿Qué valora más {n} en una amistad?|La lealtad|La sinceridad|El sentido del humor|Que siempre esté presente
3|¿Qué consejo le daría {n} a su yo de niño o niña?|Estudia más|Diviértete más|No tengas miedo|Ahorra desde ya
3|¿Qué le cuesta más a {n}?|Pedir ayuda|Pedir perdón|Decir que no|Levantarse temprano
3|¿Qué es el éxito para {n}?|Tener libertad|Tener una familia unida|Tener mucho dinero|Hacer lo que le gusta
3|¿Qué hace {n} cuando está triste?|Llora a solas|Lo habla con alguien|Come|Hace como si nada
3|¿Qué defecto reconoce {n} que tiene?|Terquedad|Impaciencia|Desorden|Dejar todo para después
3|¿En qué piensa {n} antes de dormir?|En lo que hará mañana|En lo que dijo hace años|En comida|En nada, cae al instante
3|¿Qué haría {n} si pudiera borrar algo?|Un día vergonzoso|Una relación|Una deuda|Nada, todo enseña
3|¿Qué prefiere {n} saber del futuro?|Cómo le irá en el amor|Cuánto dinero tendrá|Cómo estará su familia|Prefiere no saber nada
3|¿Cómo toma decisiones importantes {n}?|Con el corazón|Con la cabeza|Preguntando a todos|A última hora
3|¿Qué le daría más vergüenza a {n}?|Que lean sus mensajes|Caerse en público|Olvidar un nombre|Cantar ante mucha gente
3|¿Qué haría {n} si le quedaran 24 horas en la Tierra?|Estar con su familia|Comer de todo|Hacer una locura|Decir lo que nunca dijo
3|¿Qué le ilusiona más a {n} este año?|Viajar|Cambiar de trabajo o estudios|Mejorar su salud|Pasar más tiempo con los suyos
3|¿Qué secreto guardaría peor {n}?|Una fiesta sorpresa|Un chisme|Un embarazo ajeno|Es una tumba, guarda todos
3|¿Qué extraña más {n} de su infancia?|Jugar en la calle|La comida de la abuela|No tener responsabilidades|A sus amistades de antes
3|¿Cómo quisiera {n} que le recuerden?|Por su alegría|Por su bondad|Por sus logros|Por sus locuras
3|¿Qué haría {n} si descubre que le mintieron?|Preguntar de frente|Alejarse en silencio|Perdonar pronto|Hacerse el loco y esperar
3|¿A qué lugar volvería {n} sin pensarlo?|A la casa de su infancia|A un viaje inolvidable|A su colegio|A ninguno, mira hacia adelante
3|¿Qué le da más paz a {n}?|El mar|El silencio|La música|Un abrazo
3|¿Qué parte de su vida cambiaría {n} hoy?|El trabajo o estudio|El lugar donde vive|Su rutina|Nada`;
  // Dibuja y adivina: tema:palabras, por nivel. Solo palabras de una o dos sílabas y fáciles de dibujar; con / van otras formas que también valen.
  const WORDS = {
    1: `Animales:Gato,Perro,Pez,Pato,Vaca,Oso,Mono,León,Ratón,Chancho/Cerdo/Puerco,Burro,Toro,Pollo,Gallo,Loro,Rana/Sapo,Pavo,Chivo
Comida:Pan,Pizza,Queso,Huevo,Torta/Pastel,Sopa,Taco,Carne,Arroz,Papa
Frutas y verduras:Uva/Uvas,Piña,Coco,Pera,Mango,Limón,Mora,Fresa/Frutilla,Ají,Col/Repollo
El cielo:Sol,Luna,Nube,Rayo,Lluvia,Noche
El cuerpo:Mano,Ojo,Boca,Pie,Diente/Muela,Pelo/Cabello,Dedo,Brazo,Pierna,Lengua,Nariz,Uña,Barba,Hueso
La casa:Casa,Mesa,Silla,Cama,Puerta,Llave,Foco/Bombillo,Vela,Techo,Cuadro
La cocina:Vaso,Taza,Plato,Olla,Jarra,Sartén,Horno,Copa
Ropa:Gorra,Bota/Botas,Media/Medias,Guante/Guantes,Falda,Blusa,Lentes/Gafas,Bolso/Cartera
Juguetes:Globo,Yoyo,Dado,Trompo,Balón/Pelota,Robot,Bloques/Legos
Transporte:Carro/Auto,Bus/Autobús,Barco,Moto,Avión,Tren,Taxi,Nave/Nave espacial
Naturaleza:Flor,Árbol,Hoja,Río,Mar,Fuego,Piedra,Palma/Palmera,Cactus,Rosa
La escuela:Lápiz,Libro,Regla,Mapa,Crayón`,
    2: `Animales salvajes:Tigre,Lobo,Zorro,Cebra,Cisne,Ciervo/Venado,Rata,Puma,Búho,Cuervo
Bichos:Mosca,Grillo,Pulga,Piojo,Larva
El mar:Pulpo,Delfín,Foca,Concha,Ancla,Ola,Red,Perla,Faro,Buzo,Orca,Muelle
Paisajes:Volcán,Isla,Playa,Monte/Montaña,Cueva,Nieve,Lago,Bosque,Hongo
Bebidas y dulces:Café,Té,Jugo,Leche,Hielo,Miel,Flan,Dona
Personas:Rey,Reina,Bebé,Novia,Ladrón,Monja,Juez,Chef/Cocinero,Preso,Ninja,Mago
Música:Piano,Tambor,Flauta,Arpa,Violín,Radio,Disco,Nota/Nota musical
Deportes:Fútbol,Tenis,Surf,Golf,Yoga,Gol,Cancha,Arco,Pesas/Pesa,Judo,Remo,Casco
Herramientas:Pala,Balde,Hacha,Clavo,Sierra/Serrucho,Brocha,Pico,Llanta,Cuerda/Soga,Rueda,Imán,Tabla
Lugares:Cine,Parque,Granja,Banco,Circo,Puente,Torre,Cárcel,Hotel,Tienda,Choza,Carpa
Del Ecuador:Bolón,Choclo/Maíz,Chifle/Chifles,Yuca,Maní,Poncho,Chiva,Cóndor,Cuy,Llama
El baño:Jabón,Peine/Peinilla,Ducha,Papel/Papel higiénico,Agua
Tecnología:Tele/Televisor/Televisión,Cable,Pila/Batería,Foto,Reloj,Botón,Dron`,
    3: `Cuentos y monstruos:Dragón,Duende,Hada,Bruja,Momia,Monstruo,Genio,Diablo,Ángel,Zombi
Fiestas:Baile,Boda/Matrimonio,Disfraz,Gorro,Banda,Premio,Brindis,Bingo,Carta
Acciones:Beso,Salto,Siesta,Llanto,Risa,Choque,Grito,Pesca,Golpe,Robo
Emociones:Miedo,Amor,Hambre,Sueño,Rabia/Enojo,Susto
Clima:Viento,Frío,Calor,Trueno,Sombra
La calle:Poste,Bache/Hueco,Farol,Kiosco,Fila/Cola,Multa
Cosas curiosas:Bomba,Sobre,Cofre,Trampa,Jaula,Trono,Nudo,Caja,Flecha,Cruz,Nido,Tumba`
  };
  // El impostor: tema:palabras, por nivel
  const SECRETS = {
    1: `Comida:Pizza,Helado,Hamburguesa,Arroz,Sopa,Pan,Chocolate,Queso,Huevo,Ensalada
Animales:Perro,Gato,Vaca,León,Elefante,Mono,Caballo,Pato,Tiburón,Conejo
Lugares:Playa,Escuela,Hospital,Cine,Parque,Supermercado,Iglesia,Aeropuerto,Estadio,Piscina
Cosas de la casa:Cama,Televisor/Tele,Refrigerador/Refri,Espejo,Escoba,Licuadora,Ducha,Sillón/Sofá,Ventana,Plancha
Profesiones:Doctor/Médico,Profesor,Policía,Bombero,Cocinero/Chef,Futbolista,Cantante,Payaso,Peluquero,Taxista`,
    2: `Comida ecuatoriana:Encebollado,Bolón,Ceviche,Fritada,Hornado,Humita,Llapingacho,Cuy,Fanesca,Guatita
Lugares del Ecuador:Quito,Guayaquil,Cuenca,Galápagos,Montañita,Baños,Mitad del Mundo,Otavalo,Cotopaxi,Salinas
Fiestas:Navidad,Carnaval,Año Nuevo,Cumpleaños,Matrimonio/Boda,Bautizo,Quinceañera/Quince años,Día de la Madre,Graduación,Halloween
Deportes:Fútbol,Tenis,Natación,Ciclismo,Boxeo,Baloncesto/Básquet,Vóley/Ecuavóley,Surf,Karate,Golf
Transporte:Bus,Avión,Moto,Bicicleta,Tren,Barco,Taxi,Helicóptero,Teleférico,Patineta
Cosas personales:Celular,Billetera,Perfume,Mochila,Llaves,Reloj,Gafas/Lentes,Zapatos,Peinilla/Peine,Cepillo de dientes`,
    3: `Momentos:Primera cita,Entrevista de trabajo,Mudanza,Apagón,Temblor/Terremoto,Velorio,Examen,Resaca/Chuchaqui,Reunión de padres,Viaje en bus
Sentimientos:Celos,Vergüenza,Miedo,Nostalgia,Envidia,Aburrimiento,Orgullo,Nervios,Amor,Enojo/Ira
Personajes:Drácula,Papá Noel,La Llorona,El Chavo,Cenicienta,Superman,Cleopatra,Simón Bolívar,Pinocho,Sherlock Holmes
Cosas de la vida:Deudas,Chisme,Siesta,Dieta,Herencia,Secreto,Promesa,Sueño,Suerte,Vacaciones
Naturaleza:Volcán,Arcoíris,Eclipse,Desierto,Cascada,Selva,Tormenta,Isla,Luna,Neblina`
  };
  const DEFAULT_SECRETS = Object.entries(SECRETS).flatMap(([lv, s]) => s.split('\n').flatMap(l => { const [cat, w] = l.split(':'); return w.split(',').map(word => ({ word, cat, lv: +lv })); })).map((x, i) => ({ id: 's' + (i + 1), ...x }));
  const DEFAULT_ABOUT = ABOUT.trim().split('\n').map((l, i) => { const [lv, text, ...options] = l.split('|'); return { id: 'k' + (i + 1), text, options, lv: +lv }; });
  const DEFAULT_DRAWS = Object.entries(WORDS).flatMap(([lv, s]) => s.split('\n').flatMap(l => { const [cat, w] = l.split(':'); return w.split(',').map(word => ({ word, cat, lv: +lv })); })).map((x, i) => ({ id: 'w' + (i + 1), ...x }));
  if (typeof module !== 'undefined') module.exports = { DEFAULT_ABOUT, DEFAULT_DRAWS, DEFAULT_SECRETS }; else Object.assign(root, { DEFAULT_ABOUT, DEFAULT_DRAWS, DEFAULT_SECRETS });
})(this);
