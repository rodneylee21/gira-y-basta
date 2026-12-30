// Contenido inicial. El administrador lo cambia desde la web.
(function (root) {
  const P = typeof module !== 'undefined' ? require('./party.js') : root;
  const X = typeof module !== 'undefined' ? require('./extra.js') : root.EXTRA, rows = t => t.trim().split('\n').map(l => l.split('|'));
  const M = typeof module !== 'undefined' ? require('./more.js') : root.MORE;
  // Lo nuevo va después de lo que ya había, con identificadores que siguen la cuenta.
  const plus = (old, k, news) => [...old, ...news.map((x, i) => ({ id: k + (old.length + i + 1), ...x }))];
  const byTheme = t => { let th; return t.trim().split('\n').flatMap(l => { if (l[0] === '#') { th = l.slice(1); return []; } const i = l.indexOf('|'); return [l.slice(0, i) + '|' + th + l.slice(i)]; }); };
  const clues = typeof module !== 'undefined' ? [...require('./clues.js').DEFAULT_CLUES] : [...root.DEFAULT_CLUES];
  [...rows(X.CLUES), ...rows(M.CLUES)].forEach(([lv, text, answer]) => clues.push({ id: 'p' + (clues.length + 1), text, answer, lv: +lv }));
  const Q = `
Geografía|¿Cuál es la capital de Australia?|Canberra|Sídney|Melbourne|Perth
Geografía|¿Cuál es el océano más grande?|Pacífico|Atlántico|Índico|Ártico
Geografía|¿En qué país está Machu Picchu?|Perú|Bolivia|Ecuador|México
Geografía|¿Qué país tiene forma de bota?|Italia|Grecia|Portugal|Croacia
Geografía|¿Cuál es el país más grande del mundo por superficie?|Rusia|Canadá|China|Brasil
Geografía|¿En qué continente está Egipto?|África|Asia|Europa|Oceanía
Ciencia|¿Qué planeta es conocido como el planeta rojo?|Marte|Venus|Júpiter|Mercurio
Ciencia|¿Cuál es el símbolo químico del oro?|Au|Or|Ag|Go
Ciencia|¿Cuántos huesos tiene normalmente un adulto?|206|186|226|306
Ciencia|¿Qué gas absorben las plantas en la fotosíntesis?|Dióxido de carbono|Oxígeno|Nitrógeno|Helio
Ciencia|¿Cuál es el planeta más grande del sistema solar?|Júpiter|Saturno|Neptuno|Tierra
Ciencia|¿A cuántos grados Celsius hierve el agua al nivel del mar?|100|90|120|80
Deportes|¿Cuántos jugadores por equipo hay en la cancha en fútbol?|11|10|9|12
Deportes|¿Cada cuántos años se juega el Mundial de fútbol masculino?|4|2|3|5
Deportes|¿En qué deporte se usa el término "home run"?|Béisbol|Tenis|Baloncesto|Golf
Deportes|¿Cuántos puntos vale un tiro libre en baloncesto?|1|2|3|4
Deportes|¿Cuántos anillos tiene el símbolo olímpico?|5|4|6|7
Deportes|¿En qué deporte destacó Muhammad Ali?|Boxeo|Atletismo|Judo|Natación
Cine y TV|¿Cómo se llama el vaquero de Toy Story?|Woody|Buzz|Andy|Rex
Cine y TV|¿Qué tipo de pez es Nemo?|Pez payaso|Pez globo|Pez espada|Tiburón
Cine y TV|¿De qué color es Shrek?|Verde|Azul|Morado|Amarillo
Cine y TV|¿Quién dirigió Titanic, de 1997?|James Cameron|Steven Spielberg|George Lucas|Ridley Scott
Cine y TV|¿En qué vecindad famosa vive el personaje de Don Ramón?|La del Chavo|La del 23|La de Cantinflas|La de La Familia Peluche
Cine y TV|¿Cómo se llama la ciudad de Los Simpson?|Springfield|Quahog|South Park|Bikini Bottom
Música|¿Cuántas cuerdas tiene una guitarra clásica?|6|4|5|8
Música|¿Quién canta "La camisa negra"?|Juanes|Maluma|Carlos Vives|J Balvin
Música|¿De qué país es originario el tango, junto con Uruguay?|Argentina|Chile|España|Cuba
Música|¿Cómo se conoce a Michael Jackson?|El rey del pop|El rey del rock|El rey del soul|El rey del mambo
Música|¿De qué país es Shakira?|Colombia|México|Venezuela|Panamá
Música|¿Qué instrumento tiene teclas blancas y negras?|Piano|Violín|Trompeta|Arpa
Comida|¿Cuál es el ingrediente principal del guacamole?|Aguacate|Tomate|Pepino|Limón
Comida|¿De qué país es originario el sushi que hoy conocemos?|Japón|Tailandia|Corea|Vietnam
Comida|¿Con qué se hace tradicionalmente el hummus?|Garbanzos|Lentejas|Arroz|Papas
Comida|¿De qué fruta sale el vino?|Uva|Manzana|Cereza|Ciruela
Comida|¿Qué fruto seco se usa en el mazapán clásico español?|Almendra|Nuez|Avellana|Pistacho
Comida|¿Qué país es famoso por la pizza napolitana?|Italia|Francia|Grecia|España
Animales|¿Cuál es el animal terrestre más rápido?|Guepardo|León|Caballo|Avestruz
Animales|¿Cuántas patas tiene una araña?|8|6|10|12
Animales|¿Cuál es el animal más grande del mundo?|Ballena azul|Elefante africano|Tiburón ballena|Jirafa
Animales|¿Cuál de estos animales es un mamífero?|Delfín|Tiburón|Pulpo|Pingüino
Animales|¿Cuántos corazones tiene un pulpo?|3|1|2|4
Animales|¿Qué come principalmente el panda gigante?|Bambú|Peces|Miel|Eucalipto
Historia|¿En qué año llegó el ser humano a la Luna?|1969|1959|1972|1981
Historia|¿En qué año llegó Colón a América?|1492|1592|1482|1510
Historia|¿Qué civilización construyó las pirámides de Guiza?|Egipcia|Romana|Maya|Griega
Historia|¿Quién pintó la Mona Lisa?|Leonardo da Vinci|Miguel Ángel|Picasso|Van Gogh
Historia|¿En qué año cayó el Muro de Berlín?|1989|1979|1991|1985
Historia|¿Qué imperio tenía su capital en Cusco?|Inca|Azteca|Maya|Romano`;
  // Preguntas nuevas, con su nivel al inicio (1 fácil, 2 medio, 3 difícil). LV lleva los niveles de las de arriba.
  const LV = '211111122111111112111211121111112121111121211122', N = `
2|Geografía|¿Cuál es el río más largo de Sudamérica?|Amazonas|Orinoco|Paraná|Magdalena
2|Geografía|¿Cuál es la capital de Canadá?|Ottawa|Toronto|Montreal|Vancouver
3|Geografía|¿Cuál es la capital de Kazajistán?|Astaná|Almatý|Taskent|Biskek
3|Geografía|¿Qué país tiene más husos horarios, contando sus territorios?|Francia|Rusia|Estados Unidos|Reino Unido
3|Geografía|¿Cuál es el lago más profundo del mundo?|Baikal|Tanganica|Victoria|Titicaca
3|Geografía|¿Cuál es el país más pequeño de África continental?|Gambia|Lesoto|Togo|Yibuti
2|Ciencia|¿Qué órgano produce la insulina?|Páncreas|Hígado|Riñón|Bazo
2|Ciencia|¿Quién formuló la teoría de la relatividad?|Albert Einstein|Isaac Newton|Galileo Galilei|Charles Darwin
3|Ciencia|¿Qué elemento químico tiene el símbolo W?|Wolframio|Circonio|Vanadio|Titanio
3|Ciencia|¿Cuál es el hueso más pequeño del cuerpo humano?|Estribo|Martillo|Yunque|Falange
3|Ciencia|¿Qué planeta gira casi acostado sobre su eje?|Urano|Neptuno|Saturno|Marte
3|Ciencia|¿Cuál es el número atómico del carbono?|6|12|8|14
2|Deportes|¿Cuántos jugadores por equipo hay en la cancha en voleibol de sala?|6|5|7|9
2|Deportes|¿Qué selección ganó el Mundial masculino de 2022?|Argentina|Francia|Brasil|Croacia
3|Deportes|¿Qué país ganó el primer Mundial de fútbol, en 1930?|Uruguay|Argentina|Brasil|Italia
3|Deportes|¿En qué ciudad fueron los primeros Juegos Olímpicos modernos?|Atenas|París|Londres|Roma
3|Deportes|¿Quién marcó el gol de España en la final del Mundial 2010?|Andrés Iniesta|David Villa|Xavi Hernández|Fernando Torres
3|Deportes|¿Cuántos metros se corren después de los 42 kilómetros en un maratón?|195|100|250|400
2|Cine y TV|¿Quién interpreta a Jack Sparrow?|Johnny Depp|Orlando Bloom|Brad Pitt|Tom Cruise
2|Cine y TV|¿En qué película aparece el personaje Jack Dawson?|Titanic|Avatar|Gladiador|Matrix
3|Cine y TV|¿Qué película ganó el Óscar a mejor película en la gala de 2020?|Parásitos|1917|Joker|El irlandés
3|Cine y TV|¿Quién dirigió El laberinto del fauno?|Guillermo del Toro|Alfonso Cuarón|Alejandro González Iñárritu|Pedro Almodóvar
3|Cine y TV|¿Quién dirigió Psicosis, de 1960?|Alfred Hitchcock|Stanley Kubrick|Orson Welles|Billy Wilder
3|Cine y TV|¿En qué año se estrenó la primera película de Star Wars?|1977|1975|1980|1983
2|Música|¿Cuántas líneas tiene un pentagrama?|5|4|6|7
2|Música|¿De qué ciudad eran los Beatles?|Liverpool|Londres|Mánchester|Dublín
3|Música|¿Quién compuso Las cuatro estaciones?|Vivaldi|Mozart|Bach|Beethoven
3|Música|¿Cuántas teclas tiene un piano estándar?|88|76|92|84
3|Música|¿Quién compuso la ópera Carmen?|Georges Bizet|Giuseppe Verdi|Giacomo Puccini|Gioachino Rossini
3|Música|¿A qué familia de instrumentos pertenece el saxofón?|Viento madera|Viento metal|Cuerda|Percusión
2|Comida|¿Con qué se hace el tofu?|Soya|Arroz|Leche de vaca|Trigo
2|Comida|¿Qué hierba es la base del pesto genovés?|Albahaca|Perejil|Cilantro|Menta
3|Comida|¿Qué especia se obtiene de los estigmas de una flor?|Azafrán|Cúrcuma|Canela|Comino
3|Comida|¿Con leche de qué animal se hace el queso roquefort?|Oveja|Vaca|Cabra|Búfala
3|Comida|¿De qué país es originario el goulash?|Hungría|Polonia|Austria|Grecia
3|Comida|¿De qué planta sale el tequila?|Agave|Caña de azúcar|Maíz|Cebada
2|Animales|¿Cuál es el ave más grande del mundo?|Avestruz|Emú|Cóndor andino|Albatros
2|Animales|¿Cuál es el único mamífero que vuela batiendo alas?|Murciélago|Ardilla voladora|Lémur|Zarigüeya
3|Animales|¿Cuál de estos mamíferos pone huevos?|Ornitorrinco|Koala|Canguro|Armadillo
3|Animales|¿En cuántas cavidades se divide el estómago de una vaca?|4|2|3|5
3|Animales|¿Qué animal tiene huellas dactilares muy parecidas a las humanas?|Koala|Panda|Perezoso|Mapache
3|Animales|¿A qué grupo pertenece el caballito de mar?|Peces|Reptiles|Moluscos|Crustáceos
2|Historia|¿Quién fue el primer presidente de Estados Unidos?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
2|Historia|¿En qué año empezó la Segunda Guerra Mundial?|1939|1914|1941|1945
3|Historia|¿En qué año empezó la Revolución francesa?|1789|1776|1804|1812
3|Historia|¿Quién fue el primer emperador romano?|Augusto|Julio César|Nerón|Trajano
3|Historia|¿En qué año cayó Constantinopla ante los otomanos?|1453|1492|1204|1517
3|Historia|¿Qué tratado de 1919 impuso las condiciones de paz a Alemania?|Versalles|Tordesillas|Utrecht|Westfalia`;
  // Nombre, sale en el clásico, sale en la ruleta, nivel
  const cats = [
    ['Nombre', 1, 1, 1], ['Apellido', 1, 1, 2], ['País o ciudad', 1, 1, 1], ['Animal', 1, 1, 1], ['Fruta o comida', 1, 1, 1], ['Cosa', 1, 1, 1],
    ['Color', 1, 1, 1], ['Profesión', 1, 1, 2], ['Marca', 1, 1, 2], ['Película o serie', 1, 1, 2], ['Famoso', 1, 1, 2], ['Parte del cuerpo', 1, 0, 3],
    ['Prenda de ropa', 1, 1, 2], ['Instrumento musical', 1, 0, 3], ['Capital del mundo', 1, 1, 3], ['Deporte', 1, 1, 3], ['Personaje histórico', 1, 1, 3], ['Título de canción', 1, 1, 3]
  ];
  const DEFAULT_CONTENT = { v: 10,
    letters: 'ABCDEFGHIJLMNOPRSTUV'.split(''),
    categories: [...cats, ...X.CATEGORIES, ...M.CATEGORIES].map(([name, c, r, lv], i) => ({ id: 'c' + (i + 1), name, classic: !!c, quick: !!r, lv })),
    questions: [...Q.trim().split('\n').map((l, i) => LV[i] + '|' + l), ...N.trim().split('\n'), ...X.QUESTIONS.trim().split('\n'), ...byTheme(M.QUESTIONS)].map((l, i) => {
      const [lv, theme, text, ...options] = l.split('|');
      return { id: 'q' + (i + 1), theme, text, options, lv: +lv }; // options[0] es la correcta
    }),
    clues,
    surveys: plus(typeof module !== 'undefined' ? require('./surveys.js').DEFAULT_SURVEYS : root.DEFAULT_SURVEYS, 'e', rows(M.SURVEYS).map(([lv, text, ...a]) => ({ text, lv: +lv, answers: a.map(x => { const k = x.lastIndexOf(':'); return { t: x.slice(0, k), p: +x.slice(k + 1) }; }) }))),
    about: plus(P.DEFAULT_ABOUT, 'k', rows(M.ABOUT).map(([lv, text, ...options]) => ({ text, options, lv: +lv }))),
    draws: P.DEFAULT_DRAWS,
    secrets: plus(P.DEFAULT_SECRETS, 's', Object.entries(M.SECRETS).flatMap(([lv, s]) => s.split('\n').flatMap(l => { const [cat, w] = l.split(':'); return w.split(',').map(word => ({ word, cat, lv: +lv })); }))),
    lies: plus(typeof module !== 'undefined' ? require('./lies.js').DEFAULT_LIES : root.DEFAULT_LIES, 'm', rows(M.LIES).map(([lv, theme, text, answer, f]) => ({ theme, text, answer, fakes: f.split(';'), lv: +lv }))),
    traps: typeof module !== 'undefined' ? require('./traps.js').DEFAULT_TRAPS : root.DEFAULT_TRAPS,
    phrases: typeof module !== 'undefined' ? require('./phrases.js').DEFAULT_PHRASES : root.DEFAULT_PHRASES,
    nums: typeof module !== 'undefined' ? require('./nums.js').DEFAULT_NUMS : root.DEFAULT_NUMS,
    settings: { nearTime: 25, ptsNear: 100, jokeTime: 50, jokeVote: 25, ptsJoke: 50, lastTime: 6, ptsLast: 200, photoTime: 40, ptsPhoto: 100, lieTime: 45, lieVote: 25, ptsLie: 100, spyTime: 30, voteTime: 75, ptsSpy: 100, knowTime: 20, ptsKnow: 100, drawTime: 70, ptsDraw: 100, surveyTime: 20, ptsSurvey: 1, rainTime: 30, ptsRain: 20, roscoTime: 60, roscoLetters: 10, classicCount: 6, ptsRosco: 50, classicTime: 90, graceTime: 5, quickTime: 15, triviaTime: 15, reviewTime: 15,
      ptsUnique: 100, ptsRepeat: 50, ptsFirst: 50, ptsTrivia: 100, ptsSpeed: 100, jokers: true }
  };
  // Contenido guardado con una versión anterior: se conserva y se le suma solo lo que se agregó después.
  const SIZES = { 1: [12, 48, 100], 2: [18, 96, 220], 3: [39, 299, 382], 4: [39, 299, 382], 5: [39, 299, 382], 6: [39, 299, 382], 7: [39, 299, 382], 8: [71, 528, 502], 9: [71, 528, 502], 10: [71, 528, 502] }; // cuántas categorías, preguntas y pistas traía cada versión
  // La versión 12 cambió las palabras de fábrica para dibujar por otras cortas; las que agregó el administrador se quedan.
  const upgrade = c => { if (!c || typeof c !== 'object' || c.v >= 12) return c; const u = older(c), mine = (Array.isArray(c.draws) ? c.draws : []).filter(x => !/^d\d+$/.test(x?.id)), has = new Set(mine.map(x => x.word)); return { ...u, v: 12, draws: [...mine, ...DEFAULT_CONTENT.draws.filter(x => !has.has(x.word))] }; };
  const older = c => {
    if (c.v >= 11) return c;
    const D = DEFAULT_CONTENT, [nc, nq, np] = SIZES[c.v] || SIZES[1], arr = x => Array.isArray(x) ? x : [], add = (mine, all, old, k) => {
      const lv = new Map(all.map(x => [x[k], x.lv])), has = new Set(arr(mine).map(x => x[k]));
      return [...arr(mine).map(x => ({ lv: lv.get(x[k]) || 2, ...x })), ...all.slice(old).filter(x => !has.has(x[k]))];
    };
    const n = arr(c.categories).filter(x => x.classic).length;
    const more = (k, old, key) => Array.isArray(c[k]) ? add(c[k], D[k], c.v >= 8 ? Infinity : old, key) : D[k];
    return { ...c, v: 11, nums: D.nums, traps: Array.isArray(c.traps) ? c.traps : D.traps, phrases: Array.isArray(c.phrases) ? c.phrases : D.phrases, surveys: more('surveys', 60, 'text'), about: more('about', 60, 'text'), secrets: more('secrets', 160, 'word'), lies: more('lies', 65, 'text'), settings: c.v ? c.settings : { ...c.settings, classicCount: Math.max(6, n) }, categories: add(c.categories, D.categories, nc, 'name'),
      questions: add(c.questions, D.questions, nq, 'text'), clues: Array.isArray(c.clues) ? add(c.clues, D.clues, np, 'text') : D.clues };
  };
  if (typeof module !== 'undefined') module.exports = { DEFAULT_CONTENT, upgrade };
  else Object.assign(root, { DEFAULT_CONTENT, upgradeContent: upgrade });
})(this);
