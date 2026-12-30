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
  const HINTS = { Comida: 'Rico,Lo como seguido,Se comparte,Mejor calientito,Engorda,Lo venden en todas partes,Mi abuela lo prepara', Animales: 'Tiene ojos bonitos,Come mucho,A los niños les gusta,Vive en grupo,Lo vi en la tele,Corre', Lugares: 'Hay mucha gente,Fui el mes pasado,Hay que hacer fila,Mejor con amigos,Es grande,Hace ruido', 'Comida ecuatoriana': 'Bien nuestro,Con ají,Para el domingo,Cura el chuchaqui,Me da hambre,Típico', 'Lugares del Ecuador': 'Quiero volver,Lindas fotos,Llegan turistas,Fui en bus,Se come rico', Fiestas: 'Hay música,Todos se reúnen,Se gasta mucho,Me pongo feliz,Hay comida' };
  // Dibujos sencillos para los jugadores de prueba: [color, x, y, x, y, ...]
  const ring = (c, x, y, a, b = a, n = 24) => [c, ...Array.from({ length: n + 1 }, (_, i) => [x + a * Math.cos(i * 2 * Math.PI / n), y + b * Math.sin(i * 2 * Math.PI / n)]).flat().map(Math.round)];
  const DOODLES = {
    Casa: [[0, 300, 650, 300, 350, 700, 350, 700, 650, 300, 650], [1, 260, 350, 500, 150, 740, 350], [5, 450, 650, 450, 480, 550, 480, 550, 650], [2, 340, 420, 410, 420, 410, 490, 340, 490, 340, 420]],
    Sol: [ring(4, 500, 375, 120), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [4, ...[150, 230].flatMap(d => [Math.round(500 + d * Math.cos(a)), Math.round(375 + d * Math.sin(a))])]; })],
    Pez: [ring(2, 460, 375, 200, 110), [2, 650, 375, 790, 270, 790, 480, 650, 375], ring(0, 350, 345, 14, 14, 8)],
    'Árbol': [[5, 460, 680, 460, 450], [5, 540, 680, 540, 450], ring(3, 500, 300, 190, 160), ring(1, 430, 280, 18, 18, 8), ring(1, 560, 330, 18, 18, 8)],
    Estrella: [[4, 500, 120, 570, 310, 770, 315, 612, 440, 668, 635, 500, 520, 332, 635, 388, 440, 230, 315, 430, 310, 500, 120]],
    'Corazón': [[1, 500, 620, 300, 420, 270, 300, 340, 210, 440, 220, 500, 300, 560, 220, 660, 210, 730, 300, 700, 420, 500, 620]],
    Globo: [ring(1, 500, 270, 130, 160), [0, 500, 430, 480, 520, 520, 600, 490, 700]]
  };
  function bots(room) {
    const act = room.players.filter(p => p.bot); if (!act.length || plan.get(room) === room.gen) return; plan.set(room, room.gen);
    const gen = room.gen, at = (ms, f) => { const t = setTimeout(() => { if (room.gen === gen && !room.dead) f(); }, ms); t.unref?.(); };
    if (room.phase === 'ready' && room.P(room.turn)?.bot) at(1800, () => room.spin());
    if (room.sv && ['buzz', 'splay', 'steal'].includes(room.phase)) {
      const V = room.sv, solo = u => { const t = room.live().filter(p => room.unitOf(p) === u); return t.length && t.every(p => p.bot) ? t : null; }, any = a => a[Math.floor(Math.random() * a.length)];
      if (room.phase === 'buzz') { const t = V.units.map(solo).filter(Boolean); if (t.length) at(6000 + Math.random() * 6000, () => room.buzz(any(any(t)))); return; }
      const t = solo(V.units[room.phase === 'steal' ? V.to : V.k]); if (t) at(2500 + Math.random() * 3000, () => { const left = V.ans.filter(a => !a.open); room.say(any(t), Math.random() < .62 && left.length ? any(left).t.split('/')[0] : any(['Un elefante', 'La luna', 'Un robot', 'Pantuflas mágicas'])); }); return;
    }
    const N = room.ne; if (N) {
      const r = Math.random, real = N.n ?? 40, w = act.find(p => p.id === N.who);
      if (room.phase === 'nask' && w) at(3000, () => room.askNear(w, '¿Cuántas lagartijas hago en 30 segundos?')); if (room.phase === 'nreal' && w) at(6000, () => room.near(w, 5 + Math.floor(r() * 30)));
      if (room.phase === 'nplay') act.forEach(p => at(3000 + r() * 9000, () => room.near(p, N.unit === 'año' ? Math.min(2026, real + Math.round((r() - .5) * 60)) : Math.max(1, Math.round(real * (.5 + r()))))));
      if (room.phase === 'nbet') act.forEach(p => at(2000 + r() * 6000, () => { const l = Object.values(N.says); room.bet(p, l[Math.floor(r() * l.length)]); })); return;
    }
    const J = room.jo; if (J) {
      const L = ['un cuy con corbata', 'mi suegra en patines', 'tres guineos y una excusa', 'bailar cumbia sin zapatos', 'el tío que nadie invitó', 'una olla de fanesca vencida', 'llorar en el bus', 'un chisme de 1998', 'dormir con el ventilador apagado', 'pelear con una gallina', 'pedir la yapa en el banco', 'un encebollado sin pescado'];
      if (room.phase === 'jwrite') act.forEach(p => at(4000 + Math.random() * 9000, () => { const l = L.filter(x => !Object.values(J.says).includes(x)); room.joke(p, l[Math.floor(Math.random() * l.length)] || 'no sé, pero con ají'); }));
      if (room.phase === 'jvote') act.forEach(p => at(2500 + Math.random() * 6000, () => { const o = J.opts.map((x, i) => i).filter(i => !J.opts[i].by.includes(p.id)); room.laugh(p, o[Math.floor(Math.random() * o.length)]); })); return;
    }
    const Z = room.la; if (Z) { if (room.phase === 'tplay') act.forEach(p => at(700 + Math.random() * 3800, () => room.dash(p, Math.random() < .78 ? Z.q.correct : Math.floor(Math.random() * 4)))); return; }
    const F = room.fo; if (F) {
      if (room.phase === 'fguess') act.filter(p => p.id !== F.by).forEach(p => { const T = room.total, r = Math.random; at(T * (.1 + r() * .3), () => room.spot(p, ['Una papa', 'Una nube', 'Mi tío', 'Un zapato'][Math.floor(r() * 4)])); if (r() < .65) at(T * (.5 + r() * .4), () => room.spot(p, F.word.split('/')[0])); }); return;
    }
    const M = room.li; if (M) {
      const any = a => a[Math.floor(Math.random() * a.length)];
      if (room.phase === 'lwrite') act.forEach((p, i) => at(4000 + Math.random() * 9000, () => { const used = Object.values(M.lies), l = M.fakes.filter(f => !used.some(u => u.toLowerCase() === f.toLowerCase())); room.lie(p, l.length ? any(l) : any(['Nadie lo sabe', 'Algo muy raro', 'Un secreto']) + ' ' + (i + 1)); }));
      if (room.phase === 'lvote') act.forEach(p => at(3000 + Math.random() * 7000, () => { const o = M.opts.map((x, i) => i).filter(i => !M.opts[i].by.includes(p.id)), ok = M.opts.findIndex(x => x.ok); room.believe(p, Math.random() < .3 ? ok : any(o)); })); return;
    }
    const G = room.sp; if (G) {
      const any = a => a[Math.floor(Math.random() * a.length)];
      if (G.art && room.phase === 'spin') { const w = any({ Construcciones: ['Casa'], Naturaleza: ['Sol', 'Árbol'], 'Bichos y mar': ['Pez'], Juguetes: ['Globo'] }[G.cat] || ['']); if (w) G.word = w; return; }
      if (room.phase === 'idraw') return act.filter(p => room.inSpy(p)).forEach(p => { // sin dibujo conocido, hace garabatos
        const r = Math.random, dx = r() * 80 - 40, dy = r() * 60 - 30, wild = () => { const x = 250 + r() * 500, y = 200 + r() * 350, a = r() * 6, b = .3 + r() * .5; return [Math.floor(r() * 7), ...Array.from({ length: 16 }, (_, i) => [x + Math.cos(a + b * i) * i * 12, y + Math.sin(a + b * i) * i * 9]).flat()]; };
        const two = G.half > 1; if (two) { at(room.total * (.6 + r() * .3), () => room.sketched(p)); if (p.id !== G.who || !DOODLES[G.word]) return; at(900, () => room.ink(p, { o: 'clear' })); } // el impostor copia lo que vio
        const L = (two || p.id !== G.who) && DOODLES[G.word] || [wild(), wild(), wild()]; let t = 1000 + r() * 2000; L.forEach(([c, ...q]) => { at(t += 900 + r() * 900, () => room.ink(p, { p: q.map((v, i) => v + (i % 2 ? dy : dx) + r() * 14 - 7), c, w: 1, n: true })); });
      });
      if (room.phase === 'iclue' && room.P(room.speaker())?.bot) { const l = (HINTS[G.cat] || 'Me gusta,Es conocido,Lo he visto,Me recuerda a mi familia,Depende del día,Hay de varios tipos').split(',').filter(x => !G.clues.some(y => y.text === x)); at(2500 + Math.random() * 3000, () => room.clue(room.P(room.speaker()), any(l.length ? l : ['Difícil de explicar ' + G.k]))); }
      if (room.phase === 'ivote') act.filter(p => room.inSpy(p)).forEach(p => at(4000 + Math.random() * 9000, () => room.accuse(p, p.id !== G.who && Math.random() < .4 ? G.who : any(G.order.filter(i => i !== p.id)))));
      if (room.phase === 'ilast' && room.P(G.who)?.bot) at(5000, () => room.unmask(room.P(G.who), Math.random() < .35 ? G.word.split('/')[0] : 'Ni idea')); return;
    }
    const D = room.dr, drawer = D && room.P(D.who)?.bot;
    if (drawer && room.phase === 'spin') { const k = room.getContent().draws.filter(x => DOODLES[x.word]), q = k[Math.floor(Math.random() * k.length)]; if (q) { D.word = q.word; D.cat = q.cat; } return; }
    if (room.phase !== 'play') return;
    if (D) {
      const T = room.total, r = Math.random, g = room.guessers(), human = D.team !== null && g.some(p => !p.bot);
      if (drawer && DOODLES[D.word]) { let t = 1500; DOODLES[D.word].forEach(([c, ...p]) => { for (let i = 0; i < p.length; i += 4) { const q = p.slice(Math.max(0, i - 2), i + 4), n = !i; at(t += 160, () => { const x = room.ink(room.P(D.who), { p: q, c, w: 1, n }); if (x) room.conns?.forEach(k => k.send(x)); }); } t += 500; }); }
      g.filter(p => p.bot).forEach(p => { at(T * (.15 + r() * .3), () => room.guess(p, ['Un sombrero', 'Una papa', 'Un ovni', 'Un perro volador'][Math.floor(r() * 4)])); if (r() < (human ? .4 : .75)) at(T * (human ? .75 + r() * .2 : .4 + r() * .45), () => room.guess(p, D.word.split('/')[0])); }); return;
    }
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
      if (room.mode === 'know') return at(T * (.15 + r() * .5), () => room.submit(p, { choice: Math.floor(r() * room.q.options.length) }));
      if (room.mode === 'trivia') return at(T * (.15 + r() * .6), () => room.submit(p, { choice: r() < .6 ? room.q.correct : Math.floor(r() * 4) }));
      const word = c => { const l = (W[c.name] || '').split(' ').filter(w => Engine_fits(w, room.letter)); return r() < .8 && l.length ? l[Math.floor(r() * l.length)] : ''; };
      if (room.mode === 'quick') return at(T * (.25 + r() * .6), () => { const w = word(room.cats[0]); if (w) room.submit(p, { ans: { [room.cats[0].id]: w } }); });
      room.cats.forEach((c, i) => at(T * ((i + .5 + r()) / (room.cats.length + 1)) * .95, () => room.draft(p, { [c.id]: word(c) })));
    });
  }
  const Engine_fits = (...a) => (typeof module !== 'undefined' ? require('./engine.js') : root.Engine).fits(...a);
  if (typeof module !== 'undefined') module.exports = { bots }; else root.bots = bots;
})(this);
