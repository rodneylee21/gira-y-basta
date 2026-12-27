// Jugadores de prueba, para practicar sin gente.
(function (root) {
  const W = {
    'Nombre': 'Ana Bruno Carla Diego Elena Fabián Gloria Hugo Inés Javier Laura Mario Nora Óscar Pablo Rosa Sara Tomás Úrsula Vicente Andrés Alberto Alicia Beatriz Camila Carlos Cecilia Daniel Diana Emilio Esteban Felipe Fernanda Gabriel Gustavo Héctor Isabel José Juana Laura Leonardo Marta Miguel Natalia Olga Patricia Ricardo Raquel Sergio Silvia Teresa Valeria Víctor Lucas María Pedro Sofía',
    'Apellido': 'Álvarez Blanco Castro Díaz Espinoza Flores García Hernández Ibáñez Jiménez López Martínez Navarro Ortiz Pérez Ramírez Sánchez Torres Urrutia Vargas Gómez Rojas Mendoza',
    'País o ciudad': 'Argentina Brasil Chile Dinamarca Ecuador Francia Guatemala Honduras Italia Japón Lima México Nicaragua Oslo Perú Roma Santiago Tokio Uruguay Venezuela Bogotá Panamá Colombia',
    'Animal': 'Araña Ballena Caballo Delfín Elefante Foca Gato Hiena Iguana Jirafa León Mono Nutria Oso Perro Ratón Sapo Tigre Urraca Vaca Abeja Águila Búho Búfalo Camello Cebra Cocodrilo Dromedario Erizo Flamenco Gallina Gorila Hormiga Hipopótamo Jabalí Lobo Lagarto Mosca Mapache Oveja Pato Pulpo Rana Serpiente Tortuga Tiburón Víbora Burro Conejo Loro',
    'Fruta o comida': 'Arroz Banana Cereza Durazno Ensalada Fresa Guayaba Helado Jamón Limón Mango Naranja Oliva Pera Sandía Tomate Uva Vainilla Piña Manzana Lasaña',
    'Cosa': 'Anillo Botella Cama Dado Escoba Foco Guitarra Hilo Imán Jarra Lápiz Mesa Navaja Olla Plato Reloj Silla Taza Uniforme Vaso Libro Puerta',
    'Color': 'Azul Blanco Celeste Dorado Esmeralda Fucsia Gris Índigo Lila Morado Naranja Ocre Plateado Rojo Salmón Turquesa Verde',
    'Profesión': 'Abogado Bombero Cocinero Dentista Enfermera Florista Guardia Herrero Ingeniero Jardinero Locutor Médico Notario Obrero Piloto Reportero Sastre Taxista Veterinario',
    'Prenda de ropa': 'Abrigo Blusa Camisa Delantal Falda Gorra Jersey Leggings Medias Overol Pantalón Sombrero Traje Uniforme Vestido',
    'Deporte': 'Atletismo Béisbol Ciclismo Esgrima Fútbol Golf Hockey Judo Lucha Natación Polo Rugby Surf Tenis Voleibol',
    'Capital del mundo': 'Atenas Berlín Caracas Dublín Estocolmo Guatemala Helsinki Jerusalén Lima Madrid Nairobi Oslo París Roma Santiago Tokio Viena',
    'Marca': 'Adidas Bimbo Colgate Disney Ford Gucci Honda Ikea Jeep Lego Mazda Nike Omega Pepsi Rolex Samsung Toyota Visa'
  };
  const plan = new WeakMap();
  function bots(room) {
    const act = room.players.filter(p => p.bot); if (!act.length || plan.get(room) === room.gen) return; plan.set(room, room.gen);
    const gen = room.gen, at = (ms, f) => { const t = setTimeout(() => { if (room.gen === gen && !room.dead) f(); }, ms); t.unref?.(); };
    if (room.phase === 'ready' && room.P(room.turn)?.bot) at(1800, () => room.spin());
    if (room.sv && ['buzz', 'splay', 'steal'].includes(room.phase)) {
      const V = room.sv, solo = u => { const t = room.live().filter(p => room.unitOf(p) === u); return t.length && t.every(p => p.bot) ? t : null; }, any = a => a[Math.floor(Math.random() * a.length)];
      if (room.phase === 'buzz') { const t = V.units.map(solo).filter(Boolean); if (t.length) at(6000 + Math.random() * 6000, () => room.buzz(any(any(t)))); return; }
      const t = solo(V.units[room.phase === 'steal' ? V.to : V.k]); if (t) at(2500 + Math.random() * 3000, () => { const left = V.ans.filter(a => !a.open); room.say(any(t), Math.random() < .62 && left.length ? any(left).t.split('/')[0] : any(['Un elefante', 'La luna', 'Un robot', 'Pantuflas mágicas'])); }); return;
    }
    if (room.phase !== 'play') return;
    if (room.mode === 'rain') return room.rain.units.forEach(u => {
      const team = room.live().filter(p => room.unitOf(p) === u); if (!team.length || team.some(p => !p.bot) || !room.playing(u)) return;
      (W[room.rain.cat] || '').split(' ').filter(w => Engine_fits(w, u.letter)).forEach((w, i) => at(3500 + i * 4000 + Math.random() * 3000, () => room.word(team[i % team.length], w)));
    });
    if (room.mode === 'rosco') return room.ros.units.forEach(u => {
      const team = room.live().filter(p => room.unitOf(p) === u); if (!team.length || team.some(p => !p.bot) || !room.playing(u)) return;
      const step = () => { if (u.done) return; const r = Math.random(), i = u.cur; room.rosco(team[Math.floor(Math.random() * team.length)], r < .2 ? { i, pass: true } : { i, text: r < .85 ? u.qs[i].answer.split('/')[0] : 'No sé' }); at(2500 + Math.random() * 3500, step); };
      at(3000, step);
    });
    act.forEach(p => {
      const T = room.total, r = Math.random;
      if (room.mode === 'trivia') return at(T * (.15 + r() * .6), () => room.submit(p, { choice: r() < .6 ? room.q.correct : Math.floor(r() * 4) }));
      const word = c => { const l = (W[c.name] || '').split(' ').filter(w => Engine_fits(w, room.letter)); return r() < .8 && l.length ? l[Math.floor(r() * l.length)] : ''; };
      if (room.mode === 'quick') return at(T * (.25 + r() * .6), () => { const w = word(room.cats[0]); if (w) room.submit(p, { ans: { [room.cats[0].id]: w } }); });
      room.cats.forEach((c, i) => at(T * ((i + .5 + r()) / (room.cats.length + 1)) * .95, () => room.draft(p, { [c.id]: word(c) })));
    });
  }
  const Engine_fits = (...a) => (typeof module !== 'undefined' ? require('./engine.js') : root.Engine).fits(...a);
  if (typeof module !== 'undefined') module.exports = { bots }; else root.bots = bots;
})(this);
