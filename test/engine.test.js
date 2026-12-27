const t = require('node:test'), A = require('node:assert'); const { Room, Hub, cleanContent, fits } = require('../public/engine.js'), { DEFAULT_CONTENT } = require('../public/content.js');
const make = (mode, n = 3) => { const c = cleanContent(DEFAULT_CONTENT); c.settings.jokers = false; const r = new Room('TEST', () => c, () => {}); for (let i = 0; i < n; i++) r.addPlayer('J' + i, i); r.configure({ mode, rounds: 2 }); A.equal(r.start(), undefined); r.spin(); r.play(); return r; };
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
  const { matches, letterOf } = require('../public/engine.js'), c = cleanContent(DEFAULT_CONTENT); A.equal(c.clues.length, 382);
  const n = {}; c.clues.forEach(q => { const l = letterOf(q.answer); n[l + q.lv] = (n[l + q.lv] || 0) + 1; }); A.ok(Object.values(n).every(x => x >= 3)); A.equal(Object.keys(n).length, 60);
  A.ok(matches('el elefamte', 'Elefante')); A.ok(matches('tele', 'Televisión/Tele')); A.ok(!matches('oro', 'Oso')); A.ok(!matches('', 'Oso'));
  const r = make('rosco', 1); A.equal(r.ros.turns, false); r.lobby(); r.addPlayer('Z', 1); r.configure({ teams: 0 }); r.start(); A.ok(r.ros.shared); r.spin(); r.play(); A.equal(r.ros.units.length, 2);
  r.addPlayer('Tarde', 1); r.players.forEach(p => r.view(p.id)); r.view(null, true); r.endPlay(); r.view(r.players[2].id); r.endRosco(); r.destroy();
});

t('niveles: cada juego usa el elegido y completa con el más cercano', () => {
  const c = cleanContent(DEFAULT_CONTENT), by = k => new Map(c[k].map(x => [x.text || x.name, x.lv]));
  A.equal(c.questions.length, 299); c.questions.forEach(q => A.equal(new Set(q.options).size, 4, q.text));
  const themes = new Set(c.questions.map(q => q.theme)); for (const l of [1, 2, 3]) A.equal(new Set(c.questions.filter(q => q.lv === l).map(q => q.theme)).size, themes.size);
  for (const level of [1, 2, 3]) for (const mode of ['classic', 'quick', 'trivia', 'rosco']) {
    const r = new Room('T', () => c, () => {}); for (let i = 0; i < 4; i++) r.addPlayer('J', i); r.configure({ mode, level, rounds: 30, teams: 2 }); r.start(); const seen = new Set(), sheet = r.cats;
    for (let i = 0; i < 12; i++) {
      if (r.q) { A.equal(r.q.lv, level); A.ok(!seen.has(r.q.text)); seen.add(r.q.text); }
      if (r.ros) r.ros.units.forEach(u => u.qs.forEach(q => A.equal(by('clues').get(q.text), level)));
      if (mode === 'quick') A.equal(r.cats[0].lv, level); if (mode === 'classic') { A.equal(r.cats.length, 6); A.equal(r.cats, sheet); A.ok(r.cats.every(x => x.lv === level)); }
      r.nextRound();
    } r.destroy();
  }
  const few = { ...c, questions: c.questions.filter(q => q.lv === 1) }, r = new Room('T', () => few, () => {}); r.addPlayer('J', 1); r.configure({ mode: 'trivia', level: 3 }); r.start(); A.equal(r.q.lv, 1); r.destroy();
});
t('contenido viejo: conserva lo propio, recibe niveles y las preguntas nuevas', () => {
  const { upgrade } = require('../public/content.js'), old = { letters: ['A'], categories: [{ id: 'c1', name: 'Nombre', classic: true }], questions: [{ id: 'x', theme: 'Familia', text: 'Mía', options: ['1', '2', '3', '4'] }], settings: { quickTime: 33 } };
  const c = cleanContent(upgrade(old)); A.equal(c.settings.quickTime, 33); A.equal(c.questions[0].text, 'Mía'); A.equal(c.questions.length, 252); A.equal(c.categories.length, 28); A.equal(c.categories[0].lv, 1); A.equal(c.clues.length, 382);
  A.equal(upgrade(c), c);
  const D = cleanContent(DEFAULT_CONTENT), v2 = { ...D, v: 2, questions: D.questions.slice(5, 96), clues: D.clues.slice(0, 220), categories: D.categories.slice(0, 18) }, u = cleanContent(upgrade(v2));
  A.equal(u.questions.length, 294); A.equal(u.clues.length, 382); A.equal(u.categories.length, 39); // lo que la persona borró no vuelve
});

t('lluvia de palabras: se califica al final y solo al rival', () => {
  const r = make('rain', 4), [a, b, c] = r.players; A.ok(r.rain.turns);
  for (let n = 1; n <= 2; n++) {
    const [u, w] = r.rain.units, L = u.letter; A.notEqual(L, w.letter); if (r.phase === 'ready') { r.spin(); r.play(); }
    A.equal(r.word(a, `${L}uno, ${L}dos`), ''); A.match(r.word(c, L.toLowerCase() + 'UNO'), /ya está/); A.match(r.word(a, (L === 'A' ? 'B' : 'A') + 'xx'), /no empieza/); r.word(b, L + 'tres'); A.equal(u.words.length, 2);
    r.endPlay(); A.equal(r.phase, 'ready'); A.equal(r.P(r.turn).team, 1); r.spin(); r.play(); r.word(b, w.letter + 'uno'); r.grade(b, 0, 0); A.equal(u.words[0].bad, null);
    r.endPlay(); A.equal(r.phase, 'tally'); A.equal(r.view(a.id).rain.units[0].sum, 2 * n); A.deepEqual(r.players.map(p => p.score), [0, 0, 0, 0]); r.nextRound();
  }
  A.equal(r.phase, 'wreview'); const u = r.rain.units[0]; r.grade(a, 0, 0); r.grade(c, 0, 0); r.grade(null, 0, 0); A.equal(u.words[0].bad, null); r.grade(b, 0, 0); A.equal(u.words[0].bad, b.name); r.grade(b, 0, 1); r.grade(b, 0, 1); r.grade(a, 9, 9);
  r.players.forEach(p => r.view(p.id)); r.view(null, true); r.rains[1].double = true; r.nextGrade(); A.equal(r.phase, 'wreview'); r.grade(a, 1, 0); r.nextGrade();
  A.equal(r.phase, 'scores'); A.deepEqual(r.players.map(p => p.score), [100, 20, 100, 20]); r.nextRound(); A.equal(r.phase, 'final'); r.destroy();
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
  const c = cleanContent(DEFAULT_CONTENT); c.settings.jokers = false; const r = new Room('T', () => c, () => {}); for (let i = 0; i < 4; i++) r.addPlayer('J' + i, i); r.configure({ mode: 'survey', rounds: 2 }); r.start();
  const [a, b, d] = r.players, V = r.sv, w = i => V.ans[i].t.split('/')[0]; A.equal(r.phase, 'buzz'); A.equal(r.cfg.teams, 2); A.ok(!JSON.stringify(r.view(a.id, true)).includes(JSON.stringify(w(0)))); r.say(a, w(0)); A.equal(V.bank, 0);
  r.buzz(b); A.equal(V.k, 1); r.buzz(a); A.equal(V.k, 1); r.say(a, w(0)); A.equal(V.bank, 0); r.say(b, w(0)); A.equal(V.bank, V.ans[0].p); A.match(r.say(b, w(0)), /ya está/); A.equal(V.strikes, 0);
  r.say(b, 'zzzz'); r.strike(''); A.equal(V.strikes, 2); r.say(b, 'qqqq'); A.equal(r.phase, 'steal'); r.say(b, w(1)); A.equal(r.phase, 'steal'); r.say(d, w(1)); A.equal(r.phase, 'sreveal');
  const p = V.ans[0].p + V.ans[1].p; A.deepEqual(r.players.map(x => x.score), [p, 0, p, 0]); r.view(a.id); r.scores(); r.nextRound(); A.equal(r.phase, 'buzz'); A.notEqual(r.sv.text, V.text);
  r.buzz(a); r.sv.ans.forEach(x => r.say(a, x.t.split('/')[0])); A.equal(r.phase, 'sreveal'); A.equal(a.score, p + 100); r.scores(); r.nextRound(); A.equal(r.phase, 'final'); r.destroy();
  const s = new Room('T', () => c, () => {}); s.addPlayer('Solo', 1); s.configure({ mode: 'survey' }); s.start(); s.buzz(s.players[0]); s.strike(''); s.strike(''); s.strike(''); A.equal(s.phase, 'sreveal'); s.destroy();
});
