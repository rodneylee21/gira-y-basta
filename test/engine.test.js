const t = require('node:test'), A = require('node:assert'); const { Room, Hub, cleanContent, fits } = require('../public/engine.js'), { DEFAULT_CONTENT } = require('../public/content.js');
const make = (mode, n = 3) => { const c = cleanContent(DEFAULT_CONTENT); c.settings.jokers = false; const r = new Room('TEST', () => c, () => {}); for (let i = 0; i < n; i++) r.addPlayer('J' + i, i); r.configure({ mode, rounds: 2, late: false }); A.equal(r.start(), undefined); r.spin(); r.play(); return r; };
t('letras, tildes, artículos y ñ', () => { A.ok(fits('Árbol', 'A')); A.ok(fits('El Oso', 'O')); A.ok(fits('ñandú', 'Ñ')); A.ok(!fits('ñandú', 'N')); A.ok(!fits('Perro', 'G')); A.ok(!fits('A', 'A')); });
t('basta clásico: única, repetida, voto y anfitrión', () => {
  const r = make('classic'), [a, b, c] = r.players, L = r.letter, all = w => Object.fromEntries(r.cats.map(x => [x.id, L + w]));
  r.submit(a, { ans: { [r.cats[0].id]: L + 'uno' } }); A.equal(r.phase, 'play');
  r.draft(b, all('uno')); r.draft(c, all('dos')); r.submit(a, { ans: all('uno') }); A.equal(r.phase, 'grace'); r.endPlay(); r.toReview();
  A.deepEqual(r.rows(r.cats[0]).map(x => x.pts), [50, 50, 100]);
  r.vote(a, c.id); A.equal(r.rows(r.cats[0])[2].pts, 100); r.vote(b, c.id); A.equal(r.rows(r.cats[0])[2].pts, 0); r.vote(c, c.id);
  r.judge(c.id); A.equal(r.rows(r.cats[0])[2].pts, 100);
  while (r.phase === 'review') r.nextReview(); A.deepEqual(r.players.map(p => p.score), [300, 300, 600]); r.destroy();
});
t('trivia: no filtra la respuesta y puntúa', () => {
  const r = make('trivia'), [a, b, c] = r.players; A.equal(r.view(a.id, true).q.correct, undefined);
  r.submit(a, { choice: r.q.correct }); r.submit(a, { choice: 0 }); r.submit(b, { choice: (r.q.correct + 1) % 4 }); r.submit(c, { choice: r.q.correct });
  A.equal(r.phase, 'reveal'); A.ok(a.score >= 190); A.equal(b.score, 0); r.scores(); r.nextRound(); A.equal(r.round, 2); r.nextRound(); A.equal(r.phase, 'final'); r.destroy();
});
t('ruleta rápida: extra al primero y no se ven respuestas ajenas', () => {
  const r = make('quick'), [a, b, c] = r.players, id = r.cats[0].id; r.submit(b, { ans: { [id]: r.letter + 'bb' } });
  A.ok(!JSON.stringify(r.view(a.id)).includes(r.letter + 'bb')); b.at -= 5; r.submit(a, { ans: { [id]: r.letter + 'aa' } }); r.setOn(c.id, false);
  A.equal(r.phase, 'closing'); r.toReview(); A.deepEqual(r.rows(r.cats[0]).map(x => x.pts), [100, 150, 0]); r.destroy();
});
t('sala: reconexión y permisos', () => {
  const h = new Hub(() => cleanContent(DEFAULT_CONTENT)), out = [], conn = () => { const m = []; return { m, send: o => m.push(o) }; }, a = conn(), b = conn();
  h.handle(a, { t: 'create', play: true, name: 'Ana' }); const { code } = a.m[0]; h.handle(b, { t: 'join', code: code.toLowerCase(), name: 'ana' }); const r = h.rooms.get(code);
  A.deepEqual(r.players.map(p => p.name), ['Ana', 'ana 2']); h.handle(b, { t: 'start' }); A.equal(r.phase, 'lobby');
  h.close(b); A.equal(r.players[1].on, false); const b2 = conn(); h.handle(b2, { t: 'rejoin', code, token: b.m[0].token }); A.equal(r.players[1].on, true); A.equal(r.players.length, 2);
  h.handle(b2, { t: 'judge', pid: '__proto__' }); h.handle(a, { t: 'kick', pid: r.players[1].id }); A.equal(r.players.length, 1); r.destroy();
});

t('rosco por turnos: pasa, acierta, falla, corrige y suma al equipo', () => {
  const r = make('rosco', 4), R = r.ros; A.equal(r.cfg.teams, 2); A.ok(R.turns); A.equal(R.letters.length, 10);
  const [a, b, c] = r.players, u = R.units[0], s = u.cur; A.notDeepEqual(R.units[0].qs, R.units[1].qs);
  A.ok(!JSON.stringify(r.view(a.id, true).ros).includes(JSON.stringify(u.qs[s].answer)));
  r.rosco(b, { i: s, text: u.qs[s].answer }); A.equal(u.st[s], 0); // no es su turno
  r.rosco(a, { i: s, pass: true }); A.equal(u.cur, (s + 1) % 10); r.rosco(c, { i: s, text: 'x' }); A.equal(u.st[s], 0); // respuesta tardía de otro compañero
  for (let n = 0; n < 9; n++) r.rosco(c, { i: u.cur, text: n ? u.qs[u.cur].answer.split('/')[0] : 'zzz' });
  A.equal(u.cur, s); r.rosco(a, { i: s, pass: true }); A.equal(u.cur, s); r.rosco(a, { i: s, text: u.qs[s].answer.split('/')[0] });
  A.equal(r.phase, 'intro'); A.equal(R.k, 1); r.play(); r.endPlay(); A.equal(r.phase, 'rreview'); r.roscoJudge(0, (s + 1) % 10); r.roscoJudge(0, 99); r.endRosco();
  A.deepEqual(r.players.map(p => p.score), [500, 0, 500, 0]); r.destroy();
});
t('rosco individual y banco de pistas', () => {
  const { matches, letterOf } = require('../public/engine.js'), c = cleanContent(DEFAULT_CONTENT); A.equal(c.clues.length, 502);
  const n = {}; c.clues.forEach(q => { const l = letterOf(q.answer); n[l + q.lv] = (n[l + q.lv] || 0) + 1; }); A.ok(Object.values(n).every(x => x >= 3)); A.equal(Object.keys(n).length, 60);
  A.ok(matches('el elefamte', 'Elefante')); A.ok(matches('tele', 'Televisión/Tele')); A.ok(!matches('oro', 'Oso')); A.ok(!matches('', 'Oso'));
  const r = make('rosco', 1); A.equal(r.ros.turns, false); r.lobby(); r.addPlayer('Z', 1); r.configure({ teams: 0 }); r.start(); A.ok(r.ros.shared); r.spin(); r.play(); A.equal(r.ros.units.length, 2);
  r.addPlayer('Tarde', 1); r.players.forEach(p => r.view(p.id)); r.view(null, true); r.endPlay(); r.view(r.players[2].id); r.endRosco(); r.destroy();
});

t('niveles: cada juego usa el elegido y completa con el más cercano', () => {
  const c = cleanContent(DEFAULT_CONTENT), by = k => new Map(c[k].map(x => [x.text || x.name, x.lv]));
  A.equal(c.questions.length, 528); c.questions.forEach(q => A.equal(new Set(q.options).size, 4, q.text));
  const themes = new Set(c.questions.map(q => q.theme)); for (const l of [1, 2, 3]) A.equal(new Set(c.questions.filter(q => q.lv === l).map(q => q.theme)).size, themes.size);
  for (const level of [1, 2, 3]) for (const mode of ['classic', 'quick', 'trivia', 'rosco']) {
    const r = new Room('T', () => c, () => {}); for (let i = 0; i < 4; i++) r.addPlayer('J', i); r.configure({ mode, level, rounds: 30, teams: 2 }); r.start(); const seen = new Set(); let sheet = [];
    for (let i = 0; i < 12; i++) {
      if (r.q) { A.equal(r.q.lv, level); A.ok(!seen.has(r.q.text)); seen.add(r.q.text); }
      if (r.ros) r.ros.units.forEach(u => u.qs.forEach(q => A.equal(by('clues').get(q.text), level)));
      if (mode === 'quick') A.equal(r.cats[0].lv, level); if (mode === 'classic') { A.equal(r.cats.length, 6); A.ok(r.cats.every(x => !sheet.includes(x))); sheet = r.cats; A.ok(r.cats.filter(x => x.lv === level).length >= 3); A.ok(r.cats.every(x => Math.abs(x.lv - level) < 2)); }
      r.nextRound();
    } r.destroy();
  }
  const few = { ...c, questions: c.questions.filter(q => q.lv === 1) }, r = new Room('T', () => few, () => {}); r.addPlayer('J', 1); r.configure({ mode: 'trivia', level: 3 }); r.start(); A.equal(r.q.lv, 1); r.destroy();
});
t('contenido viejo: conserva lo propio, recibe niveles y las preguntas nuevas', () => {
  const { upgrade } = require('../public/content.js'), old = { letters: ['A'], categories: [{ id: 'c1', name: 'Nombre', classic: true }], questions: [{ id: 'x', theme: 'Familia', text: 'Mía', options: ['1', '2', '3', '4'] }], settings: { quickTime: 33 } };
  const c = cleanContent(upgrade(old)); A.equal(c.settings.quickTime, 33); A.equal(c.questions[0].text, 'Mía'); A.equal(c.questions.length, 481); A.equal(c.categories.length, 60); A.equal(c.categories[0].lv, 1); A.equal(c.clues.length, 502);
  A.equal(upgrade(c), c);
  const D = cleanContent(DEFAULT_CONTENT), v2 = { ...D, v: 2, questions: D.questions.slice(5, 96), clues: D.clues.slice(0, 220), categories: D.categories.slice(0, 18) }, u = cleanContent(upgrade(v2));
  A.equal(u.questions.length, 523); A.equal(u.clues.length, 502); A.equal(u.categories.length, 71); // lo que la persona borró no vuelve
});

t('lluvia de palabras: se califica al final y solo al rival', () => {
  const r = make('rain', 4), [a, b, c] = r.players; A.ok(r.rain.turns);
  for (let n = 1; n <= 2; n++) {
    const [u, w] = r.rain.units, L = u.letter; A.notEqual(L, w.letter); if (r.phase === 'ready') { r.spin(); r.play(); }
    A.equal(r.word(a, `${L}uno, ${L}dos`), ''); A.match(r.word(c, L.toLowerCase() + 'UNO'), /ya está/); A.match(r.word(a, (L === 'A' ? 'B' : 'A') + 'xx'), /no empieza/); r.word(b, L + 'tres'); A.equal(u.words.length, 2);
    r.endPlay(); A.equal(r.phase, 'ready'); A.equal(r.P(r.turn).team, 1); r.spin(); r.play(); r.word(b, w.letter + 'uno'); r.grade(b, 0, 0); A.equal(u.words[0].bad, null);
    r.endPlay(); A.equal(r.phase, 'tally'); A.equal(r.view(a.id).rain.units[0].sum, 2 * n); A.deepEqual(r.players.map(p => p.score), [0, 0, 0, 0]); r.nextRound();
  }
  A.equal(r.phase, 'gintro'); r.nextGrade(); A.equal(r.phase, 'wreview'); const u = r.rain.units[0]; r.grade(a, 0, 0); r.grade(c, 0, 0); r.grade(null, 0, 0); A.equal(u.words[0].bad, null); r.grade(b, 0, 0); A.equal(u.words[0].bad, b.name); r.grade(b, 0, 1); r.grade(b, 0, 1); r.grade(a, 9, 9);
  r.players.forEach(p => r.view(p.id)); r.view(null, true); r.pend[1].joker = 'double'; r.skip(); A.equal(r.phase, 'wreview'); r.grade(a, 1, 0); r.skip();
  A.equal(r.phase, 'final'); A.deepEqual(r.players.map(p => p.score), [100, 20, 100, 20]); r.destroy();
});
t('lluvia a la vez: nadie ve las palabras de otros', () => {
  const r = make('rain', 2); r.lobby(); r.configure({ turns: false }); r.start(); r.spin(); r.play(); const [a, b] = r.players; r.word(a, r.letter + 'secreta');
  A.ok(JSON.stringify(r.view(a.id)).includes('secreta')); A.ok(!JSON.stringify(r.view(b.id)).includes('secreta')); A.ok(!JSON.stringify(r.view(null, true)).includes('secreta')); r.destroy();
});

t('si todos se desconectan, la partida se pausa y sigue al volver', () => {
  for (const mode of ['classic', 'quick', 'trivia', 'rosco', 'rain']) {
    const r = make(mode, 2), ids = r.players.map(p => p.id); ids.forEach(i => r.setOn(i, false)); r.nextRound(); A.equal(r.phase, 'scores'); A.equal(r.round, 1); A.ok(r.paused); r.skip(); A.equal(r.round, 1);
    r.view(null, true); r.setOn(ids[1], true); A.ok(!r.paused); r.nextRound(); A.equal(r.round, 2); A.equal(r.phase, 'ready'); r.view(ids[1]); r.destroy();
  }
});
t('todos se van a mitad de un turno por equipos', () => {
  for (const mode of ['rosco', 'rain']) { const r = make(mode, 2); r.players.forEach(p => r.setOn(p.id, false)); for (let i = 0; i < 8 && !r.paused; i++) { r.view(null, true); r.skip(); } A.ok(r.paused, mode); r.destroy(); }
});

t('100 personas dicen: banco válido y reconoce todas sus formas', () => {
  const { findAnswer } = require('../public/engine.js'), c = cleanContent(DEFAULT_CONTENT); A.equal(c.surveys.length, DEFAULT_CONTENT.surveys.length); const bad = [];
  c.surveys.forEach(q => { const n = q.answers.reduce((n, a) => n + a.p, 0); if (n !== 100) bad.push(q.text + ' suma ' + n); q.answers.forEach((a, i) => a.t.split('/').forEach(x => { if (findAnswer(x, q.answers) !== i) bad.push(q.text + ' > ' + x); })); }); A.deepEqual(bad, []);
  const a = [{ t: 'Ver el celular/celular' }, { t: 'Ir al baño/baño' }, { t: 'Las llaves/llaves' }]; A.equal(findAnswer('mirar mi celular', a), 0); A.equal(findAnswer('llave', a), 2); A.equal(findAnswer('selular', a), 0); A.equal(findAnswer('perro', a), -1); A.equal(findAnswer('', a), -1);
  for (const l of [1, 2, 3]) A.ok(c.surveys.filter(q => q.lv === l).length >= 15);
});
t('100 personas dicen: turno, errores, robo y puntos', () => {
  const c = cleanContent(DEFAULT_CONTENT); c.settings.jokers = false; const r = new Room('T', () => c, () => {}); for (let i = 0; i < 4; i++) r.addPlayer('J' + i, i); r.configure({ mode: 'survey', rounds: 2, late: false }); r.start();
  const [a, b, d] = r.players, V = r.sv, w = i => V.ans[i].t.split('/')[0]; A.equal(r.phase, 'buzz'); A.equal(r.cfg.teams, 2); A.ok(!JSON.stringify(r.view(a.id, true)).includes(JSON.stringify(w(0)))); r.say(a, w(0)); A.equal(V.bank, 0);
  r.buzz(b); A.equal(V.k, 1); r.buzz(a); A.equal(V.k, 1); r.say(a, w(0)); A.equal(V.bank, 0); r.say(b, w(0)); A.equal(V.bank, V.ans[0].p); A.match(r.say(b, w(0)), /ya está/); A.equal(V.strikes, 0);
  r.say(b, 'zzzz'); r.strike(''); A.equal(V.strikes, 2); r.say(b, 'qqqq'); A.equal(r.phase, 'steal'); r.say(b, w(1)); A.equal(r.phase, 'steal'); r.say(d, w(1)); A.equal(r.phase, 'sreveal');
  const p = V.ans[0].p + V.ans[1].p; A.deepEqual(r.players.map(x => x.score), [p, 0, p, 0]); r.view(a.id); r.scores(); r.nextRound(); A.equal(r.phase, 'buzz'); A.notEqual(r.sv.text, V.text);
  r.buzz(a); r.sv.ans.forEach(x => r.say(a, x.t.split('/')[0])); A.equal(r.phase, 'sreveal'); A.equal(a.score, p + 100); r.scores(); r.nextRound(); A.equal(r.phase, 'final'); r.destroy();
  const s = new Room('T', () => c, () => {}); s.addPlayer('Solo', 1); s.configure({ mode: 'survey' }); s.start(); s.buzz(s.players[0]); s.strike(''); s.strike(''); s.strike(''); A.equal(s.phase, 'sreveal'); s.destroy();
});
const party = (mode, n, cfg = {}) => { const c = cleanContent(DEFAULT_CONTENT); c.settings.jokers = false; const r = new Room('T', () => c, () => {}); for (let i = 0; i < n; i++) r.addPlayer('J' + i, i); r.configure({ mode, rounds: 3, late: false, ...cfg }); const e = r.start(); return Object.assign(r, { e }); };
t('¿Cuánto me conoces?: secreto, puntos y turnos', () => {
  const c = cleanContent(DEFAULT_CONTENT); A.equal(c.about.length, DEFAULT_CONTENT.about.length); A.ok(c.about.every(q => q.text.includes('{n}') && q.options.length === 4)); A.equal(new Set(c.about.map(q => q.text)).size, c.about.length);
  A.match(party('know', 1).e, /2 jugadores/); const r = party('know', 3), seen = new Set();
  for (let i = 0; i < 3; i++) {
    A.equal(r.phase, 'ready'); A.ok(!('star' in r.view(r.players[0].id))); r.spin(); r.play(); const w = r.P(r.q.who), [a, b] = r.players.filter(p => p !== w); seen.add(w.id); A.ok(r.q.text.includes(w.name));
    r.submit(w, { choice: 2 }); r.submit(w, { choice: 1 }); const v = r.view(a.id, true); A.equal(v.q.correct, undefined); A.equal(v.choice, null); A.equal(v.q.picks, undefined); r.submit(a, { choice: 9 }); A.equal(a.choice, null); r.submit(a, { choice: 2 }); r.submit(b, { choice: 0 });
    A.equal(r.phase, 'reveal'); A.deepEqual([w.gain, a.gain, b.gain], [50, 100, 0]); A.equal(r.view(b.id).q.picks.length, 2); r.scores(); r.nextRound();
  }
  A.equal(seen.size, 3); A.equal(r.phase, 'final'); r.destroy();
  const s = party('know', 2); s.spin(); s.play(); s.submit(s.players.find(p => p.id !== s.q.who), { choice: 0 }); s.endPlay(); A.deepEqual(s.players.map(p => p.gain), [0, 0]); s.view(null, true); s.destroy();
});
t('dibuja y adivina: palabra secreta, trazos, puntos y equipos', () => {
  const c = cleanContent(DEFAULT_CONTENT), { norm } = require('../public/engine.js'); A.equal(new Set(c.draws.map(q => norm(q.word))).size, c.draws.length); A.equal(c.draws.length, DEFAULT_CONTENT.draws.length);
  const r = party('draw', 3); r.spin(); r.play(); const D = r.dr, w = r.P(D.who), [a, b] = r.players.filter(p => p !== w), word = () => D.word.split('/')[0];
  A.equal(r.view(w.id).dr.word, word()); A.equal(r.view(a.id).dr.word, null); A.equal(r.view(null, true).dr.word, null); const old = D.word; r.swapWord(a); A.equal(D.word, old); r.swapWord(w); A.notEqual(D.word, old); const x = D.word; r.swapWord(w); A.equal(D.word, x);
  A.equal(r.ink(a, { p: [1, 1], n: true }), undefined); A.deepEqual(r.ink(w, { p: [-5, 9999, 'x', 3], c: 99, w: 1, n: true }).p, [0, 750, 0, 3]); r.ink(w, { p: [5, 5] }); A.equal(D.strokes.length, 1); A.equal(D.strokes[0].p.length, 6); A.equal(r.ink(w, { p: [1] }), undefined); r.ink(w, { o: 'undo' }); A.equal(D.strokes.length, 0); A.equal(D.n, 0);
  r.guess(w, word()); A.equal(D.solved.length, 0); A.match(r.guess(a, 'zzzz'), /no es/); r.guess(a, word()); A.equal(r.phase, 'play'); r.guess(a, word()); A.equal(D.solved.length, 1); A.ok(!JSON.stringify(r.view(b.id).dr).includes(word())); r.guess(b, word()); A.equal(r.phase, 'dreveal'); A.ok(a.gain >= 100 && b.gain >= 100); A.equal(w.gain, 100); A.equal(r.view(b.id).dr.word, word()); r.destroy();
  const s = party('draw', 4, { teams: 2 }), who = []; for (let i = 0; i < 2; i++) { s.spin(); s.play(); const E = s.dr, p = s.P(E.who), m = s.players.find(q => q !== p && q.team === p.team), o = s.players.find(q => q.team !== p.team); who.push(p.team); s.guess(o, E.word.split('/')[0]); A.equal(s.phase, 'play'); s.guess(m, E.word.split('/')[0]); A.equal(s.phase, 'dreveal'); A.ok(p.gain && p.gain === m.gain); A.equal(o.gain, 0); s.scores(); s.nextRound(); }
  A.deepEqual(who.sort(), [0, 1]); s.players.forEach(p => s.remove(p.id)); s.view(null, true); s.destroy();
  const z = party('draw', 2); z.spin(); z.play(); z.remove(z.dr.who); z.view(z.players[0].id); z.endPlay(); z.view(null, true); z.destroy();
});
t('la mezcla incluye los quince juegos y con una persona omite los de dos', () => { A.equal(party('mix', 3).order.length, 15); A.equal(party('mix', 1).order.length, 6); });
t('el impostor: secreto, pistas, voto, último intento y puntos', () => {
  const c = cleanContent(DEFAULT_CONTENT); A.equal(c.secrets.length, DEFAULT_CONTENT.secrets.length); A.equal(new Set(c.secrets.map(q => q.cat + q.word)).size, c.secrets.length); A.match(party('spy', 2).e, /3 jugadores/);
  const run = (n = 3) => { const r = party('spy', n); r.spin(); r.play(); const G = r.sp, imp = r.P(G.who), crew = r.players.filter(p => p !== imp); return { r, G, imp, crew, w: G.word.split('/')[0] }; };
  { const { r, G, imp, crew, w } = run(); A.equal(r.view(imp.id).sp.word, null); A.equal(r.view(imp.id).sp.role, 'imp'); A.equal(r.view(crew[0].id).sp.word, w); A.ok(!JSON.stringify(r.view(crew[0].id)).includes('"who"')); A.equal(r.view(null, true).sp.word, null); A.ok(!JSON.stringify(r.view(null, true).sp).includes(JSON.stringify(w)));
    r.nextClue(); let i = 0; while (r.phase === 'iclue') { const p = r.P(r.speaker()), o = r.players.find(q => q !== p); r.clue(o, 'fuera de turno'); A.equal(G.clues.length, i); if (p !== imp) A.match(r.clue(p, w), /No puedes/); if (i) A.match(r.clue(p, 'pista 0'), /ya la dieron/); r.clue(p, 'pista ' + i++); } A.equal(i, 6); A.equal(r.phase, 'ivote');
    r.accuse(imp, imp.id); A.deepEqual(G.votes, {}); crew.forEach(p => r.accuse(p, imp.id)); A.equal(r.view(crew[0].id).sp.votes, undefined); r.accuse(imp, crew[0].id); A.equal(r.phase, 'ilast'); A.equal(r.view(imp.id).sp.word, null); r.unmask(crew[0], w); A.equal(r.phase, 'ilast'); r.unmask(imp, w); A.equal(r.phase, 'ireveal'); A.equal(imp.gain, 100); A.ok(crew.every(p => p.gain === 100)); r.view(null, true); r.scores(); r.nextRound(); A.equal(r.phase, 'ready'); r.destroy(); }
  { const { r, imp, crew } = run(); r.go('ivote', 0, null); r.accuse(crew[0], imp.id); r.accuse(crew[1], crew[0].id); r.endVotes(); A.equal(r.phase, 'ireveal'); A.deepEqual([imp.gain, crew[0].gain, crew[1].gain], [200, 100, 0]); r.destroy(); }
  { const { r, imp, crew } = run(4); r.go('ivote', 0, null); crew.forEach(p => r.accuse(p, imp.id)); r.remove(imp.id); A.equal(r.phase, 'ireveal'); r.view(crew[0].id); r.destroy(); }
  { const { r } = run(4); r.players.forEach(p => r.setOn(p.id, false)); r.nextClue(); A.equal(r.phase, 'ivote'); r.endVotes(); r.scores(); r.nextRound(); A.ok(r.paused); r.view(null, true); r.destroy(); }
  const old = { ...c, v: 5, about: c.about.slice(0, 3) }; delete old.secrets; const u = cleanContent(require('../public/content.js').upgrade(old)); A.equal(u.about.length, 27); A.equal(u.secrets.length, c.secrets.length);
});
t('resultados al final: sin revelar nada durante las rondas y con los mismos puntos', () => {
  const r = party('trivia', 2, { late: true }), [a, b] = r.players;
  for (let i = 0; i < 3; i++) { A.equal(r.phase, 'ready'); r.spin(); r.play(); r.submit(a, { choice: r.q.correct }); r.submit(b, { choice: (r.q.correct + 1) % 4 }); A.equal(r.phase, 'saved'); A.ok(!JSON.stringify(r.view(a.id, true)).includes('"correct"')); A.equal(a.score, 0); r.skip(); }
  A.equal(r.phase, 'gintro'); r.skip(); for (let i = 0; i < 3; i++) { A.equal(r.phase, 'reveal'); A.equal(r.round, i + 1); A.equal(a.choice, r.q.correct); A.deepEqual(r.view(a.id).grade, { i: i + 1, n: 3 }); r.ok(a); A.equal(r.phase, 'reveal'); r.ok(a); r.ok(b); } A.equal(r.phase, 'final'); A.ok(a.score >= 570); A.equal(b.score, 0); r.destroy();
  const q = party('quick', 2, { late: true }), words = []; for (let i = 0; i < 3; i++) { q.spin(); q.play(); const w = q.letter + 'ola' + 'xyz'[i]; words.push(w); q.submit(q.players[0], { ans: { [q.cats[0].id]: w } }); q.endPlay(); q.skip(); q.next(); if (q.phase === 'saved') q.skip(); }
  if (q.phase === 'gintro') q.skip(); for (const w of words) { A.equal(q.phase, 'review'); const v = q.view(q.players[1].id); A.equal(v.review.rows[0].text, w); A.ok(w.startsWith(v.letter)); q.skip(); } A.equal(q.phase, 'final'); A.ok(q.players[0].score > 0); q.destroy();
  const s = party('rosco', 2, { late: true, turns: false }); s.spin(); s.play(); const p = s.players[0], u = s.unitOf(p), k = u.cur; s.rosco(p, { i: k, text: u.qs[k].answer.split('/')[0] }); const V = s.view(p.id).ros; A.deepEqual([V.units[0].st[k], V.last.sent, 'answer' in V.last], [3, true, false]); s.endPlay(); A.equal(s.phase, 'saved'); s.destroy();
  const m = party('mix', 4, { late: true, rounds: 9 }); let n = 0; while (m.phase !== 'final' && n++ < 400) { m.players.forEach(x => m.view(x.id)); m.view(null, true); m.phase === 'closing' ? m.next() : m.skip(); } A.equal(m.phase, 'final'); A.equal(m.round, 9); m.destroy();
});
t('mentiroso: verdad oculta, mentiras repetidas, votos y puntos', () => {
  const { findAnswer, norm } = require('../public/engine.js'), c = cleanContent(DEFAULT_CONTENT), bad = []; A.equal(c.lies.length, DEFAULT_CONTENT.lies.length); A.equal(new Set(c.lies.map(q => q.text)).size, c.lies.length);
  c.lies.forEach(q => { if (q.text.split('___').length !== 2 || new Set(q.fakes.map(norm)).size !== 3) bad.push(q.text); q.fakes.forEach(f => { if (findAnswer(f, [{ t: q.answer }]) === 0) bad.push(q.text + ' > ' + f); }); }); A.deepEqual(bad, []); for (const l of [1, 2, 3]) A.ok(c.lies.filter(q => q.lv === l).length >= 12);
  const r = party('lie', 4), [a, b, d, e] = r.players; r.spin(); r.play(); const G = r.li, w = G.answer.split('/')[0]; A.equal(r.phase, 'lwrite'); A.ok(!JSON.stringify(r.view(a.id, true).li).includes(JSON.stringify(w)));
  A.match(r.lie(a, w), /verdad/); A.deepEqual(G.lies, {}); r.lie(a, 'zanahoria voladora.'); r.lie(a, 'otra'); A.equal(G.lies[a.id], 'Zanahoria voladora'); r.lie(b, 'ZANAHORIA voladora'); r.lie(d, 'patineta lunar'); A.equal(r.phase, 'lwrite'); r.setOn(e.id, false); A.equal(r.phase, 'lvote'); r.setOn(e.id, true);
  A.equal(G.opts.length, 4); const v = r.view(a.id).li; A.ok(v.opts.every(o => !('ok' in o) && !('by' in o))); const i = G.opts.findIndex(o => o.by.includes(a.id)), t = G.opts.findIndex(o => o.ok), j = G.opts.findIndex(o => o.by.includes(d.id)); A.deepEqual(G.opts[i].by, [a.id, b.id]); A.ok(v.opts[i].own);
  r.believe(a, i); r.believe(a, 99); r.believe(a, 1.5); A.deepEqual(G.votes, {}); r.believe(a, t); r.believe(b, j); r.believe(d, i); r.believe(e, i); A.equal(r.phase, 'lshow'); A.equal(G.steps[0], j); A.ok(!r.view(a.id).li.opts.some(o => o.ok)); r.skip(); A.equal(G.steps[1], i); r.view(null, true); r.skip(); A.equal(r.phase, 'lend'); A.deepEqual(r.players.map(p => p.gain), [200, 100, 50, 0]); A.ok(r.view(null, true).li.opts[t].ok); r.scores(); r.nextRound(); A.equal(r.phase, 'ready'); r.destroy();
  const s = party('lie', 3); s.spin(); s.play(); s.openVote(); A.equal(s.li.opts.length, 4); s.closeVote(); A.equal(s.phase, 'lend'); s.players.forEach(p => s.remove(p.id)); s.view(null, true); s.destroy();
});
t('foto misteriosa: fotos de la sala, secreto, puntos y límites', () => {
  const { PICS } = require('../public/pics.js'); A.equal(PICS.length, 96); for (const l of [1, 2, 3]) A.ok(PICS.filter(q => q.lv === l).length >= 20);
  const c = cleanContent(DEFAULT_CONTENT); c.settings.jokers = false; const h = new Hub(() => c), conn = () => { const m = []; return { m, send: o => m.push(o), last: k => m.filter(x => x.t === k).at(-1) }; }, a = conn(), b = conn(), d = conn(), img = 'data:image/jpeg;base64,' + 'A'.repeat(30000);
  h.handle(a, { t: 'create', play: true, name: 'Ana' }); const code = a.m[0].code, r = h.rooms.get(code); h.handle(b, { t: 'join', code, name: 'Beto' }); h.handle(d, { t: 'join', code, name: 'Dani' }); h.handle(a, { t: 'config', mode: 'photo', rounds: 3, pics: 1 }); h.handle(a, { t: 'start' }); A.match(a.last('error').text, /Suban/);
  const up = (x, word, s) => { for (let i = 0, k = 0; i < s.length; i += 11000, k++) h.handle(x, { t: 'up', i: k, d: s.slice(i, i + 11000), end: i + 11000 >= s.length, word }); };
  up(b, 'x', 'data:text/html;base64,AAAA'); A.match(b.last('error').text, /leer/); up(b, 'x', 'data:image/jpeg;base64,A" onerror="'); A.equal(r.photos.length, 0); up(b, 'x', img + 'A'.repeat(140000)); A.equal(r.photos.length, 0); up(b, 'Tío Beto/Betito', img); A.ok(b.last('photook')); A.equal(r.photos[0].src, img);
  A.equal(r.view(a.pid).photos.n, 1); A.deepEqual(r.view(a.pid).photos.mine, []); h.handle(a, { t: 'drop', id: r.photos[0].id }); A.equal(r.photos.length, 1); for (let i = 0; i < 6; i++) up(d, 'Foto ' + i, img); A.equal(r.photos.length, 6); r.photos = r.photos.slice(0, 1);
  A.equal(r.view(a.pid).rounds, 1); h.handle(a, { t: 'start' }); A.equal(r.phase, 'fintro'); A.ok(!JSON.stringify(r.view(a.pid, true)).includes('Beto/')); A.equal(r.view(a.pid).rounds, 1); r.skip(); A.equal(r.phase, 'fguess'); A.equal(r.fo.word, 'Tío Beto/Betito'); A.ok(!JSON.stringify(r.view(a.pid, true)).includes('Beto/')); A.equal(r.view(a.pid).fo.word, null); A.equal(r.view(b.pid).fo.word, 'Tío Beto'); h.handle(a, { t: 'photo' }); A.equal(a.last('photo').src, img);
  h.handle(b, { t: 'spot', text: 'tio beto' }); A.equal(r.fo.solved.length, 0); h.handle(a, { t: 'spot', text: 'un perro' }); A.match(a.last('nope').text, /no es/); h.handle(a, { t: 'spot', text: 'betito' }); A.equal(r.phase, 'fguess'); h.handle(d, { t: 'spot', text: 'tio' }); A.equal(r.phase, 'fguess'); h.handle(d, { t: 'spot', text: 'beto' }); A.equal(r.phase, 'freveal'); A.ok(r.P(a.pid).gain >= 100); A.equal(r.P(b.pid).gain, 100);
  r.skip(); A.equal(r.phase, 'final'); h.handle(a, { t: 'start' }); A.equal(r.phase, 'fintro'); r.lobby(); h.handle(a, { t: 'config', pics: 0 }); h.handle(a, { t: 'start' }); A.equal(r.phase, 'ready'); A.ok(!r.wheels[0].items.includes('Fotos nuestras')); A.equal(r.view(a.pid).rounds, 3); A.match(r.fo.src, /^pics\.webp#\d+$/); h.handle(b, { t: 'leave' }); A.equal(r.photos.length, 0); r.view(null, true); r.destroy();
});
t('contenido sin repetidos, con mucho del Ecuador, y memoria de lo que ya salió', () => {
  const { norm } = require('../public/engine.js'), c = cleanContent(DEFAULT_CONTENT), key = { questions: 'text', clues: 'text', surveys: 'text', about: 'text', lies: 'text', draws: 'word', secrets: 'word', categories: 'name' };
  for (const k in key) { A.equal(c[k].length, DEFAULT_CONTENT[k].length, k); A.equal(new Set(DEFAULT_CONTENT[k].map(x => x.id)).size, c[k].length, k); A.equal(new Set(c[k].map(x => norm(x[key[k]]))).size, c[k].length, k); }
  A.ok(c.questions.filter(q => /Ecuador|ecuatorian/.test(q.theme)).length >= 200); A.ok(new Set(c.questions.map(q => q.theme)).size <= 24); c.questions.forEach(q => A.equal(new Set(q.options.map(norm)).size, 4, q.text));
  const old = { ...c, v: 7, surveys: c.surveys.slice(1, 60), draws: [{ id: 'd1', word: 'Escalera eléctrica' }, { id: 'x9', word: 'Mía' }] }, u = cleanContent(require('../public/content.js').upgrade(old)); A.equal(u.surveys.length, c.surveys.length - 1); A.equal(u.draws.length, c.draws.length + 1); A.equal(u.draws[0].word, 'Mía');
  const { syllables } = require('../public/engine.js'); for (const [w, n] of [['León', 2], ['País', 2], ['Queso', 2], ['Rey', 1], ['Guineo', 3], ['Piano', 2], ['Zapato', 3], ['Yoyo', 2], ['Monstruo', 2], ['Oveja', 3]]) A.equal(syllables(w), n, w);
  c.draws.forEach(x => A.ok(x.cat && syllables(x.word.split('/')[0]) < 3, x.word)); A.ok(new Set(c.draws.map(x => x.cat)).size >= 30);
  const h = new Hub(() => c), m = [], conn = { send: o => m.push(o) }, bad = '<x> ' + 'z'.repeat(40), qs = c.questions.slice(1).map(q => q.id).join(' ');
  h.handle(conn, { t: 'create', seen: { qs: qs + ' ' + bad, clues: 7, otro: 'x' } }); const r = h.rooms.get(m[0].code); A.equal(r.used.qs.size, 527); r.addPlayer('Ana', 0); r.configure({ mode: 'trivia', rounds: 3 }); r.start(); A.equal(r.q.text, c.questions[0].text);
  h.handle(conn, { t: 'seen' }); const s = m.at(-1); A.equal(s.t, 'seen'); A.equal(s.u.qs.split(' ').length, 528); A.ok(JSON.stringify({ t: 'create', seen: Object.fromEntries(Object.entries(key).map(([k]) => [k, c[k].map(x => x.id).join(' ')])) }).length < 16000); r.destroy();
});
t('el último en pie: elimina, todos fallan, muerte súbita, puntos y secreto', () => {
  const D = DEFAULT_CONTENT.traps; A.ok(D.length >= 160); A.equal(new Set(D.map(q => q.text + q.options[0])).size, D.length); D.forEach(q => A.equal(new Set(q.options).size, 4, q.text)); A.equal(cleanContent(DEFAULT_CONTENT).traps.length, D.length);
  A.match(party('last', 1).e, /2 jugadores/); const r = party('last', 4, { rounds: 3 }), [a, b, c, d] = r.players, G = r.la, ok = () => G.q.correct, no = () => (G.q.correct + 1) % 4; A.equal(r.phase, 'tintro');
  const ask = () => { r.skip(); A.equal(r.phase, 'tread'); A.deepEqual(r.view(a.id, true).la.options, []); r.dash(a, 0); A.deepEqual(G.picks, {}); r.skip(); A.equal(r.phase, 'tplay'); const v = r.view(a.id, true); A.equal(v.la.correct, null); A.equal(v.total, 6000); A.ok(v.left <= 6000); };
  ask(); r.players.forEach(p => r.dash(p, no())); A.equal(r.phase, 'tout'); A.ok(G.all); A.equal(G.ids.length, 4); // fallan todos: siguen todos
  ask(); r.dash(a, ok()); r.dash(a, no()); A.equal(G.picks[a.id], ok()); r.dash(b, ok()); r.dash(c, ok()); r.skip(); A.deepEqual(G.lost, [d.id]); // d no contestó
  ask(); r.dash(d, ok()); r.dash(a, ok()); r.dash(b, ok()); A.equal(r.phase, 'tplay'); r.dash(c, no()); A.deepEqual(G.ids, [a.id, b.id]);
  G.k = 9; ask(); r.dash(b, ok()); r.dash(a, ok()); A.ok(G.slow); A.deepEqual(G.lost, [a.id]); r.skip(); A.equal(r.phase, 'tend'); A.deepEqual(G.win, [b.id]); A.deepEqual(r.players.map(p => p.gain), [130, 230, 10, 10]); r.view(null, true);
  r.skip(); r.nextRound(); A.equal(r.la.ids.length, 4); r.skip(); r.skip(); r.remove(a.id); r.remove(b.id); r.remove(c.id); r.closeLast(); r.skip(); A.equal(r.phase, 'tend'); r.destroy();
  const e = party('last', 3); for (let i = 0; i < 3; i++) { e.skip(); e.skip(); e.closeLast(); A.equal(e.la.k, i + 1); } e.skip(); A.equal(e.phase, 'tend'); A.equal(e.la.win.length, 3); e.destroy();
  const m = party('last', 3, { level: 2 }); m.skip(); m.players.forEach(p => m.setOn(p.id, false)); m.closeLast(); m.skip(); A.equal(m.phase, 'tend'); m.destroy();
  const u = cleanContent(require('../public/content.js').upgrade({ ...cleanContent(DEFAULT_CONTENT), v: 8, traps: undefined })); A.equal(u.traps.length, D.length);
});
t('completa la frase: anónimo hasta el final, votos, empate y puntos', () => {
  const D = DEFAULT_CONTENT.phrases; A.ok(D.length >= 110); A.equal(cleanContent(DEFAULT_CONTENT).phrases.length, D.length); A.equal(new Set(D.map(q => q.text)).size, D.length); for (const l of [1, 2, 3]) A.ok(D.filter(q => q.lv === l).length >= 25); D.forEach(q => A.ok(!/___.*___/.test(q.text)));
  A.match(party('joke', 2).e, /3 jugadores/); const r = party('joke', 4), [a, b, c, d] = r.players, G = r.jo; A.equal(r.phase, 'jwrite'); A.ok(!G.text.includes('{n}'));
  r.joke(a, '  un cuy  '); r.joke(a, 'otra'); A.equal(G.says[a.id], 'un cuy'); A.ok(!JSON.stringify(r.view(b.id, true)).includes('un cuy')); r.joke(b, 'Un CUY'); r.joke(c, '😂'); A.equal(r.phase, 'jwrite'); r.joke(d, '<b>ají</b>'); A.equal(r.phase, 'jread'); A.equal(G.opts.length, 3);
  A.equal(r.view(a.id).jo.opts[2].t, ''); r.skip(); r.skip(); r.skip(); A.equal(r.phase, 'jvote'); const v = r.view(a.id).jo; A.ok(v.opts.every(o => !('by' in o))); const i = G.opts.findIndex(o => o.by.includes(a.id)), j = G.opts.findIndex(o => o.by.includes(c.id)), k = G.opts.findIndex(o => o.by.includes(d.id)); A.deepEqual(G.opts[i].by, [a.id, b.id]); A.ok(v.opts[i].own);
  r.laugh(a, i); r.laugh(a, 9); A.deepEqual(G.votes, {}); r.laugh(a, j); r.laugh(a, k); r.laugh(b, k); r.laugh(c, i); r.laugh(d, i); A.equal(r.phase, 'jend'); A.deepEqual(G.win, [i]); A.deepEqual(r.players.map(p => p.gain), [200, 200, 50, 50]); A.deepEqual(r.view(null, true).jo.opts[i].by, [a.name, b.name]); r.skip(); r.nextRound?.(); r.destroy();
  const s = party('joke', 3); s.readJokes(); A.equal(s.phase, 'jend'); s.view(null, true); s.nextRound(); s.joke(s.players[0], 'solo'); s.readJokes(); s.skip(); A.equal(s.phase, 'jend'); A.deepEqual(s.jo.win, []); s.destroy();
  const u = cleanContent(require('../public/content.js').upgrade({ ...cleanContent(DEFAULT_CONTENT), v: 9, phrases: undefined, traps: DEFAULT_CONTENT.traps.slice(3) })); A.equal(u.phrases.length, D.length); A.equal(u.traps.length, DEFAULT_CONTENT.traps.length - 3);
});
t('modo familia: privado, con clave, sale seguido y no se repite entre Trivia y Último en pie', () => {
  const { cleanPack } = require('../public/engine.js'), q = i => ({ text: 'Privada ' + i, options: ['a', 'b', 'c', 'd'] }), raw = { name: 'Los Pérez', key: 'Piñata', traps: [q(1), q(2)], questions: [{ theme: '¿Quién lo dijo?', ...q(3) }], phrases: [{ text: 'Privada ___' }], about: [{ text: 'Privada {n}', options: ['x', 'y'] }], secrets: [{ word: 'Privada', cat: 'Grupo' }], draws: [{ word: 'Privada' }] };
  const p = cleanPack(raw, '1'), base = cleanContent(DEFAULT_CONTENT); base.settings.jokers = false; A.equal(p.questions.length, 3); A.ok(p.traps[0].id.startsWith('fam1-')); A.equal(cleanPack({ name: 'x', key: 'abc' }, 1), null);
  const h = new Hub(() => base, { packs: [p] }), conn = () => { const m = []; return { m, send: o => m.push(o) }; }, a = conn(), b = conn(); h.handle(a, { t: 'create', play: true, name: 'Ana' }); const r = [...h.rooms.values()][0]; h.handle(b, { t: 'join', code: r.code, name: 'Luis' });
  h.handle(b, { t: 'family', key: 'piñata' }); A.equal(r.fam.length, 0); h.handle(a, { t: 'family', key: 'nada' }); A.match(a.m.at(-1).text, /no es/); A.ok(!JSON.stringify(r.getContent()).includes('Privada')); h.handle(a, { t: 'family', key: ' PIÑATA ' }); A.deepEqual(r.view(null, true).fam, ['Los Pérez']); A.ok(!JSON.stringify(r.view(null, true)).toLowerCase().includes('piñata'));
  const c = r.getContent(); for (const k of ['questions', 'about', 'draws', 'secrets', 'traps', 'phrases', 'nums', 'lies']) A.equal(c[k].length, base[k].length + p[k].length); A.equal(r.getContent(), c); A.ok(r.leveled(c.phrases) && (r.configure({ level: 3 }), r.leveled(c.phrases)).some(x => x.id.startsWith('fam')));
  for (let i = 0; i < 40; i++) r.fresh(r.used.traps, c.traps, x => x.id); A.ok(p.traps.every(x => r.used.qs.has(x.id) && r.used.traps.has(x.id)));
  p.questions.forEach(x => r.used.qs.add(x.id)); r.setFam([p]); A.ok(p.questions.every(x => !r.used.qs.has(x.id))); h.handle(a, { t: 'family', off: 1, name: 'otro' }); A.equal(r.fam.length, 1); h.handle(a, { t: 'family', off: 1, name: 'Los Pérez' }); A.equal(r.getContent(), base);
  for (let i = 0; i < 25; i++) h.handle(a, { t: 'family', key: 'mal' + i }); h.handle(a, { t: 'family', key: 'piñata' }); A.equal(r.fam.length, 0); r.destroy();
});
t('lo que se suma a un grupo va después de lo que ya tenía', () => {
  const { cleanPack, morePack } = require('../public/engine.js'), p = { name: 'Los Pérez', key: 'clave', traps: [{ text: 'Vieja', options: ['a', 'b', 'c', 'd'] }], says: ['Hola'] }, c = cleanPack(morePack(p, { traps: ['Nueva|a|b|c|d', 'Mala|a'], quotes: ['«Eh»|a|b|c|d'], nums: ['¿Cuántos?|0|gatos'], lies: ['Se comió ___|un cuy|x|y|z'], things: ['Olla'], ideas: ['Siesta'], says: ['Chao'] }), 1);
  A.deepEqual(c.traps.map(x => x.text), ['Vieja', 'Nueva']); A.equal(c.traps[0].id, 'fam1-tr1'); A.equal(c.questions.length, 3); A.equal(c.nums[0].n, 0); A.equal(c.lies[0].answer, 'un cuy'); A.deepEqual(c.secrets.map(x => x.cat), ['Los Pérez', 'Cosas del grupo']); A.equal(c.draws.length, 2); A.deepEqual(c.says, ['Hola', 'Chao']); A.equal(cleanPack(morePack(p, undefined), 1).traps.length, 1);
});
t('mensajes rápidos: seis distintos, cambian, los del grupo salen y no se acepta texto inventado', () => {
  const { cleanPack } = require('../public/engine.js'), ours = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete'], pk = cleanPack({ name: 'G', key: 'clave', says: [...ours, 'Uno', ''] }, 1); A.deepEqual(pk.says, ours);
  const base = cleanContent(DEFAULT_CONTENT), h = new Hub(() => base, { packs: [pk] }), m = [], c = { send: o => m.push(o) }; h.handle(c, { t: 'create', play: true, name: 'Ana' }); const r = [...h.rooms.values()][0], p = r.players[0], bar = () => [...r.view(p.id, true).says];
  const a = bar(); A.equal(new Set(a).size, 6); A.deepEqual(bar(), a); A.equal(r.view(null, true).says, undefined); r.go('lobby', 0, null); const b = bar(); A.ok(b.every(x => !a.includes(x)));
  h.handle(c, { t: 'sticker', text: 'grosería inventada' }); A.ok(!m.some(x => x.t === 'sticker')); h.handle(c, { t: 'sticker', text: b[2] }); A.equal(m.find(x => x.t === 'sticker').text, b[2]); const d = m.find(x => x.t === 'says').l; A.ok(!d.includes(b[2])); A.equal(new Set(d).size, 6);
  h.handle(c, { t: 'family', key: 'clave' }); for (let i = 0; i < 60; i++) { r.go('lobby', 0, null); const l = bar(); A.equal(new Set(l).size, 6); A.ok(l.every(Boolean)); A.ok(l.filter(x => ours.includes(x)).length >= 2); } r.destroy();
});
const sala = (mode, n = 4) => {
  const base = cleanContent(DEFAULT_CONTENT), h = new Hub(() => base), C = () => { const m = []; return { m, send: o => m.push(o) }; }, tv = C(); h.handle(tv, { t: 'create' }); const r = [...h.rooms.values()][0], ps = [];
  for (let i = 0; i < n; i++) { const c = C(); h.handle(c, { t: 'join', code: r.code, name: 'J' + i }); ps.push(c); } h.handle(tv, { t: 'config', mode }); h.handle(tv, { t: 'start' }); return { h, C, tv, r, ps };
};
t('doble toque al entrar no repite al jugador y el celular dormido recupera su puesto', () => {
  const { h, C, tv, r, ps } = sala('trivia', 2), id = ps[1].pid, token = ps[1].token; h.handle(ps[0], { t: 'join', code: r.code, name: 'J0' }); A.equal(r.players.length, 2);
  h.close(ps[1]); h.handle(tv, { t: 'lobby' }); A.equal(r.players.length, 1); const c = C(); h.handle(c, { t: 'rejoin', code: r.code, token }); A.equal(c.pid, id); A.equal(r.P(id).name, 'J1'); A.ok(r.P(id).on);
  h.handle(tv, { t: 'kick', pid: id }); const d = C(); h.handle(d, { t: 'rejoin', code: r.code, token }); A.equal(d.m[0].t, 'gone'); r.destroy();
});
t('si quien dirige se va, otra persona dirige; si solo se desconecta, se le espera', ctx => {
  ctx.mock.timers.enable({ apis: ['setTimeout'] }); const a = sala('trivia', 2); a.h.handle(a.tv, { t: 'leave' }); A.ok(a.ps[0].host); A.ok(!a.ps[1].host); a.h.handle(a.ps[0], { t: 'lobby' }); A.equal(a.r.phase, 'lobby'); a.r.destroy();
  const b = sala('trivia', 2), tk = b.tv.token; b.h.close(b.tv); ctx.mock.timers.tick(59e3); A.ok(!b.ps[0].host); const n = b.C(); b.h.handle(n, { t: 'rejoin', code: b.r.code, token: tk }); ctx.mock.timers.tick(5e3); A.ok(!b.ps[0].host); b.h.close(n); ctx.mock.timers.tick(61e3); A.ok(b.ps[0].host); b.r.destroy();
});
t('la ronda no se queda esperando a quien se desconectó', ctx => {
  ctx.mock.timers.enable({ apis: ['setTimeout', 'Date'] }); const tick = ms => ctx.mock.timers.tick(ms);
  { const { h, C, r, ps } = sala('draw'); r.next(); r.next(); const w = ps.find(c => c.pid === r.dr.who), token = w.token; h.close(w); tick(5000); A.equal(r.phase, 'play'); h.handle(C(), { t: 'rejoin', code: r.code, token }); tick(9000); A.equal(r.phase, 'play'); r.setOn(w.pid, false); tick(8100); A.equal(r.phase, 'dreveal'); r.destroy(); }
  { const { h, r, ps } = sala('draw', 3); r.next(); r.next(); const g = ps.filter(c => c.pid !== r.dr.who); h.handle(g[0], { t: 'guess', text: r.dr.word.split('/')[0] }); h.close(g[1]); A.equal(r.phase, 'dreveal'); r.destroy(); }
  { const { h, r, ps } = sala('spy'); while (r.phase !== 'iclue') r.next(); const k = r.sp.k; h.close(ps.find(c => c.pid === r.speaker())); tick(8100); A.equal(r.sp.k, k + 1); r.destroy(); }
  { const { h, r, ps } = sala('know'); r.cfg.late = false; r.next(); r.next(); const g = r.gen; r.next(); A.equal(r.phase, 'play'); A.ok(r.gen > g && r.q.extra); const w = ps.find(c => c.pid === r.q.who); h.handle(w, { t: 'submit', choice: 1 }); r.next(); A.equal(r.phase, 'reveal'); A.equal(r.q.correct, 1); r.destroy(); }
});
t('cada persona tiene un personaje distinto y lo puede cambiar en la sala', () => {
  const { h, tv, r, ps } = sala('trivia', 0); for (let i = 0; i < 40; i++) A.ok(r.addPlayer('X' + i, 15)); A.equal(new Set(r.players.map(p => p.av)).size, 40); r.destroy();
  const b = sala('trivia', 2), [x, y] = b.r.players; A.notEqual(x.av, y.av); b.h.handle(b.tv, { t: 'lobby' }); b.h.handle(b.ps[0], { t: 'avatar', av: y.av }); A.notEqual(x.av, y.av); A.equal(b.ps[0].m.at(-1).t, 'error'); const free = [20, 21, 22].find(i => i !== x.av && i !== y.av); b.h.handle(b.ps[0], { t: 'avatar', av: free }); A.equal(b.r.players[0].av, free); b.h.handle(b.ps[0], { t: 'avatar', av: 99 }); A.equal(b.r.players[0].av, free); b.r.destroy();
});
t('casi, casi: secreto, puntos por cercanía, apuestas y preguntas en vivo', () => {
  const D = DEFAULT_CONTENT.nums, C = cleanContent(DEFAULT_CONTENT); A.ok(D.length >= 110); A.equal(C.nums.length, D.length); A.equal(new Set(D.map(q => q.text)).size, D.length); for (const l of [1, 2, 3]) A.ok(D.filter(q => q.lv === l).length >= 30); D.filter(q => q.unit === 'año').forEach(q => A.ok(q.n > 1400 && q.n < 2027, q.text));
  A.match(party('near', 1).e, /2 jugadores/); const r = party('near', 5), [a, b, c, d, e] = r.players, G = r.ne; A.equal(r.phase, 'nplay'); G.n = 6263;
  r.near(a, -1); r.near(a, 1.5); r.near(a, 'x'); r.near(a, 1e12); A.deepEqual(G.says, {}); r.near(a, 6000); r.near(a, 1); A.equal(G.says[a.id], 6000); const v = JSON.stringify(r.view(b.id, true)); A.ok(!v.includes('6263') && !v.includes('6000'));
  r.near(b, 5500); r.near(c, 8000); r.near(d, 12000); r.near(e, 6526); A.equal(r.phase, 'nshow'); A.deepEqual(r.players.map(p => p.gain), [100, 20, 0, 0, 100]); A.equal(r.view(null, true).ne.n, 6263); A.deepEqual(r.view(a.id).ne.vals.map(x => x.n), [5500, 6000, 6526, 8000, 12000]);
  r.skip(); r.skip(); r.ne.n = 7; r.near(a, 7); r.near(b, 8); r.skip(); A.deepEqual(r.players.map(p => p.gain), [200, 0, 0, 0, 0]); r.skip(); r.skip(); r.skip(); A.equal(r.phase, 'nshow'); A.ok(r.players.every(p => p.gain === 0)); r.destroy();
  A.match(party('near', 2, { asks: true }).e, /3 jugadores/); const s = party('near', 4, { asks: true, bets: true }), w = s.P(s.ne.who), o = s.players.filter(p => p !== w); A.equal(s.phase, 'nask'); s.askNear(o[0], '¿Cuántos?'); A.equal(s.phase, 'nask'); s.askNear(w, '¿Cuántas lagartijas?'); A.equal(s.phase, 'nplay');
  s.near(w, 3); A.deepEqual(s.ne.says, {}); s.near(o[0], 10); s.near(o[1], 20); s.near(o[2], 90); A.equal(s.phase, 'nbet'); s.bet(o[0], 55); s.bet(w, 10); A.deepEqual(s.ne.bets, {}); s.bet(o[0], 20); s.bet(o[1], 20); s.bet(o[2], 90); A.equal(s.phase, 'nreal'); s.near(o[0], 10); A.equal(s.phase, 'nreal'); s.near(w, 22); A.equal(s.phase, 'nshow'); A.deepEqual(o.map(p => p.gain), [100, 150, 0]);
  s.skip(); s.skip(); A.notEqual(s.ne.who, w.id); s.skip(); A.equal(s.phase, 'nplay'); A.equal(s.ne.who, null); A.ok(s.ne.text); s.skip(); s.skip(); s.skip(); s.askNear(s.P(s.ne.who), '¿Cuántos?'); s.callers().forEach((p, i) => s.near(p, 5)); A.equal(s.phase, 'nreal'); s.skip(); A.equal(s.phase, 'nshow'); A.equal(s.ne.n, null); A.ok(s.players.every(p => p.gain === 0)); s.view(null, true); s.destroy();
  const u = cleanContent(require('../public/content.js').upgrade({ ...C, v: 10, nums: undefined, phrases: C.phrases.slice(4), traps: C.traps.slice(3) })); A.equal(u.nums.length, D.length); A.equal(u.phrases.length, C.phrases.length - 4); A.equal(u.questions.length, C.questions.length);
});
t('pozo: se pregunta a cada quien, gana el mejor de los que entraron, empates, equipos y devolución', () => {
  const { h, tv, r, ps } = sala('trivia', 4), P = () => r.players, cfg = o => h.handle(tv, { t: 'config', ...o }), go = c => { h.handle(tv, { t: 'lobby' }); cfg(c); h.handle(tv, { t: 'start' }); }, say = (i, yes) => h.handle(ps[i], { t: 'inpot', yes });
  A.notEqual(r.phase, 'pot'); h.handle(tv, { t: 'lobby' }); for (const x of [10, 26, 2025, -25, '100', 50.5]) cfg({ pot: x }); A.equal(r.cfg.pot, 0); cfg({ pot: 2000 }); A.equal(r.cfg.pot, 2000);
  go({ pot: 25, rounds: 3 }); A.equal(r.phase, 'pot'); r.addPlayer('Bot', 1, true); r.inPot(P()[4], true); say(0, true); say(1, true); say(2, true); say(3, true); say(3, false); A.equal(r.view(P()[0].id).pot.sum, 75); h.handle(ps[1], { t: 'potdone' }); A.equal(r.phase, 'pot'); h.handle(tv, { t: 'potdone' }); A.equal(r.phase, 'ready');
  P().forEach((p, i) => { p.score = [100, 300, 200, 900, 999][i]; }); r.go('final', 0, null); A.deepEqual(r.view(null, true).pot.won.map(x => [x.name, x.c]), [['J1', 75]]);
  go({ pot: 100 }); [0, 1, 2].forEach(i => say(i, true)); h.handle(tv, { t: 'potdone' }); say(3, true); r.setOn(P()[0].id, false); P().forEach(p => { p.score = 5; }); r.go('final', 0, null); A.deepEqual(r.pot.won.map(x => x.c), [100, 100, 100]); r.setOn(P()[0].id, true);
  go({ pot: 25, teams: 2 }); P().forEach((p, i) => { p.team = i % 2; }); [0, 1, 2, 3].forEach(i => say(i, i !== 1)); h.handle(tv, { t: 'potdone' }); P().forEach((p, i) => { p.score = [500, 10, 0, 10, 0][i]; }); r.go('final', 0, null); A.deepEqual(r.pot.won.map(x => x.c), [38, 37]);
  go({ pot: 50, teams: 0 }); say(0, true); h.handle(tv, { t: 'potdone' }); A.equal(r.phase, 'ready'); A.equal(r.view(null, true).pot, undefined); go({}); say(0, true); say(1, true); h.handle(tv, { t: 'potdone' }); h.handle(tv, { t: 'lobby' }); A.equal(r.view(null, true).back, 50); A.equal(r.view(null, true).pot, undefined);
  h.handle(tv, { t: 'start' }); say(0, true); say(1, true); h.handle(ps[0], { t: 'leave' }); A.equal(r.view(null, true).pot.sum, 50); r.destroy();
});
t('sin pasos de más: el pozo sin apostadores empieza solo y la última ronda va directo al final', () => {
  const { h, tv, r, ps } = sala('trivia', 3), say = (i, yes) => h.handle(ps[i], { t: 'inpot', yes });
  h.handle(tv, { t: 'lobby' }); h.handle(tv, { t: 'config', pot: 25, rounds: 1, late: false }); h.handle(tv, { t: 'start' });
  say(0, true); say(1, false); A.equal(r.deadline, 0); say(2, false); A.ok(r.deadline); say(2, true); A.equal(r.deadline, 0); say(2, false); r.next(); A.equal(r.phase, 'ready'); A.equal(r.pot, null);
  r.spin(); r.play(); r.endPlay(); A.equal(r.phase, 'reveal'); r.next(); A.equal(r.phase, 'final');
  h.handle(tv, { t: 'start' }); A.equal(r.phase, 'pot'); r.destroy();
});
t('la voz lee solo lo que se ve en la pantalla grande', () => {
  require('../public/voice.js'); const { h, tv, r } = sala('trivia', 3), V = globalThis.Voice, line = () => V.line({ ...r.view(null, true) });
  h.handle(tv, { t: 'lobby' }); h.handle(tv, { t: 'config', late: false }); h.handle(tv, { t: 'start' }); A.match(line()[1], /^Le toca girar a /); r.spin(); r.play(); A.ok(line()[1].startsWith(r.q.text)); r.endPlay(); A.ok(line()[1].endsWith(r.q.options[r.q.correct]));
  A.equal(V.line({ phase: 'jwrite', jo: { text: 'Me gusta ___.' } })[1], 'Me gusta, espacio en blanco.'); A.equal(V.line({ phase: 'jread', jo: { text: '¿Y ___?', k: 0, opts: [{ t: 'tú' }] } })[1], '¿Y tú?'); r.destroy();
});
t('la voz nunca dice la palabra secreta antes de tiempo', () => {
  const { h, tv, r } = sala('draw', 4), say = () => globalThis.Voice.line(r.view(null, true))?.[1] || '';
  for (const mode of ['draw', 'spy', 'photo']) for (let i = 0; i < 25; i++) {
    h.handle(tv, { t: 'lobby' }); h.handle(tv, { t: 'config', mode, pics: 0 }); h.handle(tv, { t: 'start' }); const w = 'ZZSECRETA'; (r.dr || r.sp || r.fo).word = w; r.spin(); r.play();
    A.ok(say()); for (let k = 0; k < 3 && !['dreveal', 'ireveal', 'freveal'].includes(r.phase); k++) { A.ok(!say().includes(w), mode + r.phase); r.next(); }
  }
  r.destroy();
});
t('una sola pantalla lee: la TV si puede y, si no, un celular con el texto de la TV', async () => {
  const { h, C, tv, r, ps } = sala('spy', 4), wait = () => new Promise(f => setTimeout(f, 40)), got = c => c.m.filter(m => m.t === 'state').at(-1), voz = (c, ok) => h.handle(c, { t: 'voz', ok }); tv.m ||= [];
  await wait(); A.equal(got(tv).vox, 1); ps.forEach(c => voz(c, 'si')); await wait(); A.equal(h.reader(r), tv); A.ok(ps.every(c => !got(c).vox && !got(c).tv));
  voz(tv, 'no'); await wait(); A.equal(h.reader(r), ps[0]); A.equal(got(ps[0]).vox, 1); A.equal(got(tv).vox, 'J0'); r.sp.word = 'ZZSECRETA'; r.spin(); r.play(); await wait();
  ps.forEach(c => { const v = got(c); if (v.tv) A.ok(!JSON.stringify(v.tv).includes('ZZSECRETA')); }); A.equal(ps.filter(c => got(c).tv).length, 1);
  voz(ps[0], 'no'); A.equal(h.reader(r), ps[1]); voz(ps[1], 'off'); A.equal(h.reader(r), ps[1]); h.close(ps[1]); A.equal(h.reader(r), ps[2]); voz(tv, 'off'); A.equal(h.reader(r), tv); r.destroy();
});
t('el impostor dibujado: todos a la vez, vistazo a la mitad, galería y puntos', () => {
  const { h, tv, r, ps } = sala('fake', 3), L = [100, 100, 300, 300], got = new Map(); [tv, ...ps].forEach(c => { got.set(c, []); const f = c.send; c.send = m => { got.get(c).push(m); f?.call(c, m); }; });
  const { syllables } = require('../public/engine.js'), P = r.sketchable(r.getContent()); A.ok(P.length >= 250); P.forEach(x => A.ok(x.cat && syllables(x.word.split('/')[0]) < 3, x.word));
  h.handle(tv, { t: 'lobby' }); h.handle(tv, { t: 'config', mode: 'fake' }); h.handle(tv, { t: 'start' }); const G = r.sp; G.word = 'ZZSECRETA'; r.spin(); r.play(); A.equal(r.phase, 'idraw'); A.equal(r.total, 30000);
  const con = id => ps.find(c => c.pid === id), imp = con(G.who), crew = G.order.filter(i => i !== G.who).map(con), of = (c, t) => got.get(c).filter(m => m.t === t); A.equal(r.view(imp.pid).sp.role, 'imp'); A.equal(r.view(crew[0].pid).sp.word, 'ZZSECRETA');
  for (const id of [imp.pid, null]) A.ok(!JSON.stringify(r.view(id, true)).includes('ZZSECRETA')); A.ok(!JSON.stringify(r.view(crew[0].pid).sp).includes('"who"')); A.ok(!globalThis.Voice.line(r.view(null, true))[1].includes('ZZ'));
  h.handle(crew[0], { t: 'ink', p: L, n: true, c: 2 }); h.handle(crew[0], { t: 'ink', p: [400, 9999] }); A.deepEqual(G.art[crew[0].pid].strokes, [{ c: 2, w: 0, p: [...L, 400, 750] }]);
  for (const c of [tv, imp, crew[1]]) A.equal(of(c, 'ink').length, 0); [tv, imp].forEach(c => h.handle(c, { t: 'inkall' })); A.equal(of(tv, 'ink').length, 0); A.equal(of(tv, 'arts').length, 0); A.deepEqual(of(imp, 'ink')[0].s, []); // nadie ve dibujos ajenos
  h.handle(crew[0], { t: 'sketched' }); A.deepEqual(G.done, {}); r.next(); A.equal(r.phase, 'ishow'); h.handle(crew[0], { t: 'ink', o: 'clear' }); A.equal(G.art[crew[0].pid].strokes.length, 1); h.handle(imp, { t: 'inkall' }); A.deepEqual(Object.keys(of(imp, 'arts')[0].a), ['m0']); // a la mitad, todos los dibujos sin nombres
  for (const id of [imp.pid, null]) A.ok(!JSON.stringify(r.view(id, true)).includes('ZZSECRETA')); r.next(); A.equal(r.phase, 'idraw'); A.equal(r.total, 30000); h.handle(crew[0], { t: 'inkall' }); A.equal(of(crew[0], 'ink')[0].s.length, 1);
  h.handle(crew[0], { t: 'sketched' }); h.handle(crew[0], { t: 'ink', o: 'clear' }); A.equal(G.art[crew[0].pid].strokes.length, 1); [imp, crew[1]].forEach(c => { h.handle(c, { t: 'ink', p: L, n: true }); h.handle(c, { t: 'sketched' }); }); A.equal(r.phase, 'ivote');
  h.handle(tv, { t: 'inkall' }); A.equal(Object.keys(of(tv, 'arts')[0].a).length, 3); A.ok(!JSON.stringify(r.view(imp.pid)).includes('ZZSECRETA'));
  crew.forEach(c => h.handle(c, { t: 'accuse', pid: imp.pid })); h.handle(imp, { t: 'accuse', pid: crew[0].pid }); A.equal(r.phase, 'ireveal'); A.equal(r.P(imp.pid).gain, 0); A.ok(crew.every(c => r.P(c.pid).gain === 100)); A.equal(r.view(null, true).sp.word, 'ZZSECRETA'); r.destroy();
});
t('la votación dura más cuando hay más respuestas que leer', () => {
  const time = (n, mode = 'quick') => { const r = party(mode, n); if (mode === 'quick') { r.spin(); r.play(); r.players.forEach(p => { p.ans[r.cats[0].id] = r.letter + 'x' + p.id; }); r.toReview(); } const t = r.total; r.destroy(); return t; };
  A.equal(time(2), 15000); A.equal(time(6), 35000); A.equal(time(8), 45000);
  const r = party('quick', 8); r.spin(); r.play(); r.toReview(); A.equal(r.total, 15000); A.equal(r.more(200, 50, 2, 5), 200000); A.equal(r.more(15, 90, 2, 5), 180000); r.destroy();
});
