// Motor del juego. Es el mismo en el servidor (Node) y en la demo del navegador.
(function (root) {
  const MODES = ['classic', 'quick', 'trivia', 'rosco', 'rain', 'survey', 'know', 'draw', 'spy', 'fake', 'lie', 'photo', 'last', 'joke', 'near'];
  // Temas que se pueden dibujar, para El impostor dibujado.
  const NOART = new Set(['Emociones', 'Acciones', 'Clima']); // temas que no van en El impostor dibujado: cuesta mucho notar quién disimula
  const PICS = typeof module !== 'undefined' ? require('./pics.js').PICS : root.PICS, OURS = 'Fotos nuestras';
  // En una foto familiar basta el nombre: "María" vale por "Tía María".
  const KIN = new Set('el la los las mi mis tu un una don dona senor senora tio tia papa mama papi mami abuelo abuela abuelito abuelita primo prima hermano hermana hijo hija sobrino sobrina suegro suegra cunado cunada padrino madrina bisabuelo bisabuela nieto nieta bebe nino nina perro perra perrito perrita gato gata gatito gatita'.split(' '));
  const byName = word => word.split('/').flatMap(w => { const n = w.trim().split(/\s+/).find(x => !KIN.has(norm(x))); return n && norm(n).length > 2 ? [w, n] : [w]; }).join('/');
  const SEEN = ['qs', 'clues', 'surveys', 'about', 'draws', 'secrets', 'lies', 'cats', 'pics', 'traps', 'phrases', 'nums'];
  const SUDDEN = 10, LAG = 400; // desde la pregunta 10, si nadie falla sale el más lento; LAG perdona la demora de la red
  const sum_ = lv => { // cuentas con resultados parecidos
    const n = (a, b) => a + rnd(b - a + 1), x = lv > 1 && Math.random() < .5, a = x ? n(3, lv > 2 ? 12 : 9) : n(lv > 1 ? 15 : 6, lv > 1 ? 60 : 20), b = x ? n(6, 9) : n(lv > 1 ? 15 : 5, lv > 1 ? 39 : 15), r = x ? a * b : a + b;
    const o = shuffle([r, ...shuffle([r + 10, r - 10, r + 1, r - 1, r + 2, r - 2].filter(y => y > 0)).slice(0, 3)]); return { text: `¿Cuánto es ${a} ${x ? '×' : '+'} ${b}?`, options: o.map(String), correct: o.indexOf(r) };
  };
  const JOKERS = ['double', 'flash', 'steal'], REVIEWS = ['review', 'rreview', 'wreview', 'reveal'];
  const SPIN_MS = 4800;
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uid = (n = 16) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => (b % 36).toString(36)).join('');
  const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  const norm = s => clean(s, 60).toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'ñ').replace(/[^a-z0-9ñ ]/g, '').replace(/^(el|la|los|las|un|una) (?=.)/, '').trim();
  const fits = (text, letter) => { const n = norm(text); return n.length > 1 && n[0] === letter.toLowerCase(); };

  const letterOf = a => (norm(String(a).split('/')[0])[0] || '').toUpperCase();
  const near = (a, b) => { // igual, o con un solo error de tipeo en palabras largas
    if (a === b) return true; if (b.length < 6 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const s = (x, n) => x.slice(i + n); return s(a, 1) === s(b, 1) || s(a, 1) === s(b, 0) || s(a, 0) === s(b, 1);
  };
  const matches = (text, answer) => { const t = norm(text); return !!t && String(answer).split('/').some(x => norm(x) && near(t, norm(x))); };

  // Encuesta: acepta otras formas de decirlo, plurales, un error de tipeo y frases que contengan la respuesta.
  const stem = w => w.length > 4 ? w.replace(/(es|s)$/, '') : w, SMALL = new Set('el la los las un una de del en a al con mi tu su y se me te lo es que'.split(' '));
  const wordsOf = s => norm(s).split(' ').filter(Boolean), key = ws => { const k = ws.filter(w => !SMALL.has(w)); return (k.length ? k : ws).map(stem); };
  function findAnswer(text, answers) {
    const full = norm(text), t = key(wordsOf(text)); if (!full) return -1; let best = -1, score = 0;
    answers.forEach((a, i) => String(a.t).split('/').forEach(alt => {
      const n = norm(alt), k = key(wordsOf(alt)); if (!n) return;
      const s = n === full ? 1000 : near(full, n) ? 900 : k.length && t.length <= k.length + 4 && k.every(w => t.some(x => near(x, w))) ? 100 * k.length : 0;
      if (s > score) { score = s; best = i; }
    }));
    return best;
  }

  const cifra = x => { const n = typeof x === 'number' ? x : typeof x === 'string' && /^\d{1,12}$/.test(x) ? +x : NaN; return Number.isInteger(n) && n >= 0 && n < 1e12 ? n : null; };
  function cleanContent(c) {
    c = c && typeof c === 'object' ? c : {};
    const arr = x => Array.isArray(x) ? x : [];
    const ids = new Set(), id = x => { let v = String(x || '').replace(/[^\w-]/g, '').slice(0, 24); if (!v || ids.has(v)) v = uid(8); ids.add(v); return v; };
    const letters = [...new Set(arr(c.letters).map(l => String(l).toUpperCase()).filter(l => /^[A-ZÑ]$/.test(l)))].sort((a, b) => a.localeCompare(b, 'es'));
    const lv = x => [1, 2, 3].includes(+x?.lv) ? +x.lv : 2;
    const categories = arr(c.categories).slice(0, 100).map(x => ({ id: id(x?.id), name: clean(x?.name, 28), classic: !!x?.classic, quick: !!x?.quick, lv: lv(x) })).filter(x => x.name);
    const questions = arr(c.questions).slice(0, 5000).map(x => ({ id: id(x?.id), theme: clean(x?.theme, 22), text: clean(x?.text, 200), options: arr(x?.options).slice(0, 4).map(o => clean(o, 70)), lv: lv(x) }))
      .filter(x => x.theme && x.text && x.options.length === 4 && x.options.every(Boolean));
    const clues = arr(c.clues).slice(0, 5000).map(x => ({ id: id(x?.id), text: clean(x?.text, 160), answer: clean(x?.answer, 80), lv: lv(x) })).filter(x => x.text && /^[A-ZÑ]$/.test(letterOf(x.answer)));
    const surveys = arr(c.surveys).slice(0, 1000).map(x => ({ id: id(x?.id), text: clean(x?.text, 140), lv: lv(x), answers: arr(x?.answers).map(a => ({ t: clean(a?.t, 140), p: Math.min(100, Math.max(1, Math.round(Number(a?.p)) || 1)) })).filter(a => norm(a.t.split('/')[0])).slice(0, 8).sort((a, b) => b.p - a.p) })).filter(x => x.text && x.answers.length >= 3);
    const about = arr(c.about).slice(0, 1000).map(x => ({ id: id(x?.id), text: clean(x?.text, 140), lv: lv(x), options: [...new Set(arr(x?.options).map(o => clean(o, 70)).filter(Boolean))].slice(0, 4) })).filter(x => x.text && x.options.length >= 2);
    const draws = arr(c.draws).slice(0, 2000).map(x => ({ id: id(x?.id), word: clean(x?.word, 80), cat: clean(x?.cat, 24), lv: lv(x) })).filter(x => norm(x.word.split('/')[0]));
    const secrets = arr(c.secrets).slice(0, 2000).map(x => ({ id: id(x?.id), word: clean(x?.word, 80), cat: clean(x?.cat, 24), lv: lv(x) })).filter(x => norm(x.word.split('/')[0]) && x.cat);
    const lies = arr(c.lies).slice(0, 2000).map(x => ({ id: id(x?.id), theme: clean(x?.theme, 22) || 'General', text: clean(x?.text, 160), answer: clean(x?.answer, 120), fakes: arr(x?.fakes).map(f => clean(f, 50)).filter(Boolean).slice(0, 6), lv: lv(x) })).filter(x => x.text && norm(x.answer.split('/')[0]) && x.fakes.length >= 3);
    const traps = arr(c.traps).slice(0, 3000).map(x => ({ id: id(x?.id), text: clean(x?.text, 120), options: arr(x?.options).slice(0, 4).map(o => clean(o, 50)), lv: lv(x) })).filter(x => x.text && x.options.length === 4 && x.options.every(Boolean));
    const phrases = arr(c.phrases).slice(0, 2000).map(x => ({ id: id(x?.id), text: clean(x?.text, 160), lv: lv(x) })).filter(x => x.text.split('___').length === 2);
    const nums = arr(c.nums).slice(0, 2000).map(x => ({ id: id(x?.id), text: clean(x?.text, 140), n: cifra(x?.n), unit: clean(x?.unit, 20), lv: lv(x) })).filter(x => x.text && x.n !== null);
    const s = c.settings || {}, num = (k, d, a, b) => { const v = Math.round(Number(s[k])); return s[k] !== '' && s[k] != null && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
    return { v: 12, letters, categories, questions, clues, surveys, about, draws, secrets, lies, traps, phrases, nums, settings: {
      nearTime: num('nearTime', 25, 10, 120), ptsNear: num('ptsNear', 100, 0, 1000),
      jokeTime: num('jokeTime', 50, 15, 180), jokeVote: num('jokeVote', 25, 10, 120), ptsJoke: num('ptsJoke', 50, 0, 500),
      lastTime: num('lastTime', 6, 3, 30), ptsLast: num('ptsLast', 200, 0, 1000),
      photoTime: num('photoTime', 40, 15, 120), ptsPhoto: num('ptsPhoto', 100, 0, 1000),
      lieTime: num('lieTime', 45, 15, 180), lieVote: num('lieVote', 25, 10, 120), ptsLie: num('ptsLie', 100, 0, 1000),
      fakeTime: num('fakeTime', 60, 20, 240), spyTime: num('spyTime', 30, 10, 120), voteTime: num('voteTime', 75, 15, 300), ptsSpy: num('ptsSpy', 100, 0, 1000),
      knowTime: num('knowTime', 20, 8, 90), ptsKnow: num('ptsKnow', 100, 0, 1000), drawTime: num('drawTime', 70, 20, 240), ptsDraw: num('ptsDraw', 100, 0, 1000),
      surveyTime: num('surveyTime', 20, 8, 90), ptsSurvey: num('ptsSurvey', 1, 1, 20),
      classicCount: num('classicCount', 6, 2, 12),
      rainTime: num('rainTime', 30, 10, 180), ptsRain: num('ptsRain', 20, 0, 1000),
      roscoTime: num('roscoTime', 60, 20, 300), roscoLetters: num('roscoLetters', 10, 5, 27), ptsRosco: num('ptsRosco', 50, 0, 1000),
      classicTime: num('classicTime', 90, 20, 300), graceTime: num('graceTime', 5, 0, 30), quickTime: num('quickTime', 15, 5, 60),
      triviaTime: num('triviaTime', 15, 5, 60), reviewTime: num('reviewTime', 15, 5, 60), ptsUnique: num('ptsUnique', 100, 0, 1000),
      ptsRepeat: num('ptsRepeat', 50, 0, 1000), ptsFirst: num('ptsFirst', 50, 0, 1000), ptsTrivia: num('ptsTrivia', 100, 0, 1000),
      ptsSpeed: num('ptsSpeed', 100, 0, 1000), jokers: s.jokers !== false } };
  }

  /* Modo familia: preguntas privadas de un grupo. No están en el código: el servidor las lee de su configuración
     y solo entran a la sala cuando quien la dirige escribe la palabra clave. */
  const FAM = ['questions', 'about', 'draws', 'secrets', 'traps', 'phrases', 'nums', 'lies'], BAG = { questions: 'qs' }, isFam = id => /^fam/.test(id);
  // Añadidos a un grupo en formato corto, con | entre partes. Van siempre después de lo que ya tenía.
  function morePack(p, m) {
    const L = (k, f) => (Array.isArray(m?.[k]) ? m[k] : []).map(x => f(...String(x).split('|'))), add = { traps: L('traps', (text, ...options) => ({ text, options })), questions: L('quotes', (text, ...options) => ({ theme: '¿Quién lo dijo?', text, options })), phrases: L('phrases', text => ({ text })), about: L('about', (text, ...options) => ({ text, options })),
      nums: L('nums', (text, n, unit) => ({ text, n: +n, unit })), lies: L('lies', (text, answer, ...fakes) => ({ theme: p.name, text, answer, fakes })), draws: [...L('ideas', word => ({ word })), ...L('things', word => ({ word }))], secrets: [...L('ideas', word => ({ word, cat: p.name })), ...L('things', word => ({ word, cat: 'Cosas del grupo' }))], says: L('says', x => x) };
    const o = { ...p }; for (const k in add) o[k] = [...(Array.isArray(p[k]) ? p[k] : []), ...add[k]]; return o;
  }
  function cleanPack(p, n) {
    const name = clean(p?.name, 22), key = norm(p?.key); if (!name || key.length < 4) return null;
    const c = {}; for (const k of FAM) c[k] = (Array.isArray(p[k]) ? p[k] : []).map((x, i) => ({ ...x, id: `fam${n}-${k[0]}${k[1]}${i + 1}` }));
    const full = cleanContent(c), out = { name, key }; for (const k of FAM) out[k] = full[k];
    out.says = [...new Set((Array.isArray(p.says) ? p.says : []).map(x => clean(x, 22)).filter(Boolean))].slice(0, 100); out.questions = [...out.questions, ...out.traps.map(x => ({ ...x, theme: name }))]; return out; // las de "El último en pie" también salen en Trivia
  }

  // Mensajes rápidos que salen como burbujas. A cada jugador le tocan seis distintos y van cambiando.
  const SAYS = 'Jajaja|¡Eso!|¡Uy!|¡Trampa!|¡Dale!|GG|¡Achachay!|¡Arrarray!|¡Atatay!|¡Ayayay!|¡Chuta!|¡De ley!|Simón|Nanai|¡Habla serio!|Fresco nomás|Bacán|¡Qué fue, ve!|Ya fue|¡No sea malito!|Ni a bala|Puro cuento|¡Qué lámpara!|¡Ñeque!|¡Pilas!|Ya mismo|¡Qué palo!|¡Salado!|A llorar al río|¡Robo!|¡Que revisen el VAR!|¡Otra, otra!|¡Pésimo!|¡La plena!|¡Qué bestia!|Chuchaqui estás|¡Qué chistoso!|¡Copión!|¡Achará!|¡Muévete, guambra!|¡Suerte de novato!|Ahora sí me pico|¡Vamos, carajo!|Bien hecho por sapo|¡Qué sapada!|¡Toma, toma!|Me quiero ir|¡Mamáaa!|¡Qué chimba!|Vas a ver|¡Yapa, yapa!|Confirme|¡Qué nervios!|¡Ay, bendito!'.split('|');

  const AVS = 40; // cuántos personajes hay (avatars.js)
  const AWAY = 8000, NOHOST = 60e3; // cuánto se espera a quien tiene el turno, o a quien dirige, si se desconecta

  // Cuenta sílabas en español: cada grupo de vocales es una, salvo que haya hiato (le-ón, pa-ís).
  const syllables = t => String(t).toLowerCase().replace(/qu(?=[eiéí])/g, 'k').replace(/gu(?=[eiéí])/g, 'g').replace(/y(?![aeiouáéíóú])/g, 'i')
    .split(/[^aeiouáéíóúü]+/).filter(Boolean).reduce((n, g) => { let k = 1; for (let i = 1; i < g.length; i++) if (/[aeoáéóíú]{2}/.test(g[i - 1] + g[i])) k++; return n + k; }, 0);

  // La misma palabra puede estar en dos grupos: queda una sola.
  const once = l => { const has = new Set(); return l.filter(x => { const k = norm(x.word.split('/')[0]); return !has.has(k) && has.add(k); }); };

  class Room {
    constructor(code, getContent, onChange) {
      Object.assign(this, { code, fam: [], getContent: () => this.withFam(getContent()), onChange, players: [], pend: [], photos: [], oks: new Set(), grading: false, phase: 'lobby', round: 0, gen: 0,
        cfg: { mode: 'mix', rounds: 6, teams: 0, turns: true, level: 0, late: true, pics: 2, asks: false, bets: false, pot: 0 }, used: { letters: new Set(), clues: new Set(), surveys: new Set(), about: new Set(), draws: new Set(), secrets: new Set(), lies: new Set(), pics: new Set(), traps: new Set(), phrases: new Set(), nums: new Set(), qs: new Set(), cats: new Set() }, lastTurn: null, touched: Date.now() });
    }
    // Saca un mensaje que no esté ya en la barra; las del grupo ocupan la mitad de los puestos (i par).
    nextSay(p, i, now) {
      const ours = this.fam.flatMap(x => x.says), k = ours.length && i % 2 === 0 ? 'ours' : 'all', D = p.decks ||= {}; if (!D[k]?.length) D[k] = shuffle([...new Set(k === 'ours' ? ours : SAYS)]);
      const j = D[k].findIndex(x => !now.includes(x)); return j < 0 ? SAYS.find(x => !now.includes(x)) : D[k].splice(j, 1)[0];
    }
    bar(p) { if (p.bar?.gen !== this.gen) { const l = []; for (let i = 0; i < 6; i++) l.push(this.nextSay(p, i, l.concat(p.bar?.l || []))); p.bar = { gen: this.gen, l }; } return p.bar.l; }
    withFam(c) {
      if (!this.fam.length) return c; if (this.mix?.base === c) return this.mix.c;
      const m = { ...c }; for (const k of FAM) m[k] = [...c[k], ...this.fam.flatMap(p => p[k])]; this.mix = { base: c, c: m }; return m;
    }
    setFam(packs) {
      this.fam = packs; this.mix = null; this.players.forEach(p => { p.bar = p.decks = null; });
      for (const k of FAM) { const u = this.used[BAG[k] || k], ids = packs.flatMap(p => p[k]).map(x => x.id); if (ids.every(i => u.has(i))) ids.forEach(i => u.delete(i)); } // si ya salieron todas, vuelven a empezar
      this.change();
    }
    // La pantalla que crea la sala recuerda qué salió otros días, para que no se repita.
    remember(u) { for (const k of SEEN) if (typeof u?.[k] === 'string') u[k].slice(0, 9000).split(' ').forEach(x => { if (/^[\w-]{1,24}$/.test(x)) this.used[k].add(x); }); }
    seen() { const o = {}; for (const k of SEEN) o[k] = [...this.used[k]].filter(x => k !== 'pics' || x[0] !== 'u').slice(-1500).join(' '); return o; }
    P(id) { return this.players.find(p => p.id === id); }
    live() { return this.players.filter(p => p.on); }
    addPlayer(name, av, bot = false) {
      if (this.players.length >= 40) return null;
      const base = clean(name, 14) || 'Jugador'; let n = base, i = 2;
      while (this.players.some(p => p.name.toLowerCase() === n.toLowerCase())) n = base.slice(0, 12) + ' ' + i++;
      const p = { id: uid(8), name: n, av: this.freeAv(Math.abs(parseInt(av) || 0) % AVS), team: this.smallTeam(), score: 0, gain: 0, on: true, bot, ans: {}, choice: null, at: 0 };
      this.players.push(p); this.change(); return p;
    }
    // Un personaje por persona: si ya lo tienen, le toca otro libre.
    freeAv(av) { const has = new Set(this.players.map(p => p.av)); if (!has.has(av)) return av; const free = Array.from({ length: AVS }, (_, i) => i).filter(i => !has.has(i)); return free.length ? pick(free.some(i => i > 11) ? free.filter(i => i > 11) : free) : av; }
    setAv(p, av) { if (this.phase !== 'lobby' || !Number.isInteger(av) || av < 0 || av >= AVS || p.av === av) return; if (this.players.some(x => x.av === av)) return 'Ese personaje ya lo tiene otra persona'; p.av = av; this.change(); }
    smallTeam() {
      if (!this.cfg.teams) return 0;
      const c = Array(this.cfg.teams).fill(0); this.players.forEach(p => c[p.team]++); return c.indexOf(Math.min(...c));
    }
    remove(id) { if (this.phase === 'pot') delete this.pot.says[id]; this.photos = this.photos.filter(x => x.by !== id); this.players = this.players.filter(p => p.id !== id); if (this.turn === id) this.turn = this.live()[0]?.id; this.checkDone(); this.skipAway(); this.change(); }
    setOn(id, on) { const p = this.P(id); if (p) { p.on = on; if (!on) { this.checkDone(); this.skipAway(); } if (on && this.paused) { this.paused = false; return this.go('scores', 4000, this.nextRound); } this.change(); } }
    change() { this.touched = Date.now(); this.onChange(this); }
    go(phase, ms, next) {
      if (phase === 'final') this.settle();
      clearTimeout(this.timer); this.oks.clear(); this.phase = phase; this.total = ms; this.deadline = ms ? Date.now() + ms : 0; this.next = next; this.gen++;
      if (ms) { this.timer = setTimeout(() => { try { next.call(this); } catch (e) { console.error(e); this.lobby(); } }, ms); // un error en una sala no tumba a las demás
        this.timer.unref?.(); }
      this.skipAway(); this.change();
    }
    // De quién depende que siga la ronda: quien dibuja, quien responde sobre sí, quien da la pista o el impostor atrapado.
    holder() { const ph = this.phase; return ph === 'play' && this.dr ? this.dr.who : ph === 'play' && this.mode === 'know' && this.P(this.q.who)?.choice == null ? this.q.who : ph === 'iclue' ? this.speaker() : ph === 'ilast' ? this.sp.who : ph === 'nask' || ph === 'nreal' ? this.ne.who : null; }
    skipAway() {
      const id = this.holder(), g = this.gen; if (!id || this.P(id)?.on) return;
      setTimeout(() => { if (!this.dead && this.gen === g && this.holder() === id && !this.P(id)?.on) try { this.skip(); } catch (e) { console.error(e); this.lobby(); } }, this.P(id) ? AWAY : 0).unref?.();
    }
    destroy() { clearTimeout(this.timer); this.dead = true; }

    available() {
      const c = this.getContent(), out = [];
      if (c.letters.length && c.categories.some(x => x.classic)) out.push('classic');
      if (c.letters.length && c.categories.some(x => x.quick)) out.push('quick', 'rain');
      if (c.questions.length) out.push('trivia');
      if (this.clueLetters(c).length >= 5) out.push('rosco');
      if (c.surveys.length) out.push('survey');
      if (c.about.length) out.push('know');
      if (c.draws.length) out.push('draw');
      if (c.secrets.length) out.push('spy');
      if (this.sketchable(c).length) out.push('fake');
      if (c.lies.length) out.push('lie');
      if (PICS.length) out.push('photo');
      if (c.traps.length) out.push('last');
      if (c.phrases.length) out.push('joke');
      if (c.nums.length) out.push('near');
      return out;
    }
    clueLetters(c) { const has = new Set(c.clues.map(x => letterOf(x.answer))); return c.letters.filter(l => has.has(l)); }
    configure(m) {
      if (this.phase !== 'lobby') return;
      if (m.mode === 'mix' || MODES.includes(m.mode)) { if (['rosco', 'rain', 'survey'].includes(m.mode) && this.cfg.mode !== m.mode && !this.cfg.teams) m.teams = 2; this.cfg.mode = m.mode; }
      if ([0, 1, 2, 3].includes(m.level)) this.cfg.level = m.level;
      if ([0, 1, 2].includes(m.pics)) this.cfg.pics = m.pics;
      if (typeof m.late === 'boolean') this.cfg.late = m.late;
      if (m.pot === 0 || (Number.isInteger(m.pot) && m.pot >= 25 && m.pot <= 2000 && m.pot % 25 === 0)) this.cfg.pot = m.pot; // base del pozo, en centavos
      for (const k of ['asks', 'bets']) if (typeof m[k] === 'boolean') this.cfg[k] = m[k];
      if (typeof m.turns === 'boolean') this.cfg.turns = m.turns;
      if (m.rounds) this.cfg.rounds = Math.min(30, Math.max(1, parseInt(m.rounds) || 6));
      if ([0, 2, 3, 4].includes(m.teams)) { this.cfg.teams = m.teams; this.players.forEach((p, i) => p.team = m.teams ? i % m.teams : 0); }
      this.change();
    }
    /* Pozo: antes de empezar, cada quien dice si entra con la base. El juego solo lleva la cuenta; el dinero lo juntan ellos.
       Gana quien tenga más puntos entre quienes entraron. Por equipos, se lo reparte el mejor equipo que haya puesto. */
    inPot(p, yes) { if (this.phase !== 'pot' || p.bot || typeof yes !== 'boolean') return; this.pot.says[p.id] = yes;
      // Si ya respondieron todos y no hay con quién apostar, no hace falta que nadie toque nada: empieza sin pozo.
      const none = this.live().every(x => x.bot || x.id in this.pot.says) && this.potIds().length < 2;
      if (none !== !!this.deadline) return this.go('pot', none ? 4000 : 0, none ? this.potDone : null); this.change(); }
    potIds() { return Object.keys(this.pot?.says || {}).filter(id => this.pot.says[id]); }
    potDone() {
      if (this.phase !== 'pot') return; const l = this.potIds(), old = this.pot; this.pot = l.length > 1 ? { base: old.base, says: old.says, sum: old.base * l.length, live: true } : null;
      const e = this.start(true); if (e) this.pot = old; return e;
    }
    settle() {
      const G = this.pot; if (!G?.live) return; G.live = false; let l = this.players.filter(p => G.says[p.id]); const best = f => { const m = Math.max(...l.map(f)); l = l.filter(p => f(p) === m); };
      if (this.cfg.teams) best(p => { const t = this.players.filter(x => x.team === p.team); return Math.round(t.reduce((s, x) => s + x.score, 0) / t.length); }); else best(p => p.score);
      const n = l.length, c = Math.floor(G.sum / (n || 1)); G.won = l.map((p, i) => ({ id: p.id, name: p.name, c: c + (i < G.sum - c * n ? 1 : 0) }));
    }
    start(ok) {
      if (!['lobby', 'final', ...(ok ? ['pot'] : [])].includes(this.phase)) return;
      const av = this.available();
      if (!this.live().length) return 'Falta al menos un jugador';
      const need = m => ({ know: 2, draw: 2, spy: 3, fake: 3, lie: 3, photo: 2, last: 2, joke: 3, near: this.cfg.mode === 'near' && this.cfg.asks ? 3 : 2 })[m] || 1, few = need(this.cfg.mode); if (this.live().length < few) return `Este juego necesita al menos ${few} jugadores`;
      if (this.cfg.mode === 'photo' && this.cfg.pics === 1 && !this.photos.length) return 'Suban al menos una foto o elijan las del juego';
      if (this.onlyOurs()) this.photos.forEach(x => this.used.pics.delete(x.id));
      this.stars = {}; this.order = this.cfg.mode === 'mix' ? shuffle(av.filter(m => this.live().length >= need(m))) : av.filter(m => m === this.cfg.mode);
      if (!this.order.length) return 'Falta contenido para este juego. Agrégalo en Administrar';
      if (!ok) { this.pot = null; this.back = 0; if (this.cfg.pot && this.live().filter(p => !p.bot).length > 1) { this.round = 0; this.pot = { base: this.cfg.pot, says: {} }; return this.go('pot', 0, null); } }
      this.pend = []; this.grading = false; this.players = this.players.filter(p => p.on || this.pot?.says[p.id]);
      this.players.forEach(p => { p.score = 0; p.gain = 0; }); this.round = 0; this.nextRound();
    }
    // Lo del nivel elegido; si no llega a `min`, se completa con el nivel más cercano.
    leveled(items, min = 1) {
      const L = this.cfg.level; if (!L) return items;
      for (let d = 0; d < 3; d++) { const l = items.filter(x => isFam(x.id) || Math.abs(x.lv - L) <= d); if (l.length >= min) return l; } return items;
    }
    // El impostor dibujado usa las mismas palabras; así tampoco se repiten entre los dos juegos.
    sketchable(c) { const short = x => syllables(x.word.split('/')[0]) < 3; return this.leveled(once([...c.draws.filter(x => !isFam(x.id) && x.cat && !NOART.has(x.cat)), ...c.secrets.filter(x => isFam(x.id) && x.cat === 'Cosas del grupo' && short(x))])); }
    // Palabras para dibujar: las del grupo salen solo si son cortas, de una o dos sílabas.
    drawable(c) { return this.leveled(once(c.draws.filter(x => !isFam(x.id) || syllables(x.word.split('/')[0]) < 3))); }
    // Categorías nuevas en cada ronda: van primero las que hace más tiempo no salen. Con nivel elegido, al menos la mitad son de ese nivel.
    classicSheet(c) {
      const L = this.cfg.level, all = c.categories.filter(x => x.classic), n = this.s.classicCount, old = this.shown ||= new Map(), rest = l => shuffle(l).sort((a, b) => (old.get(a.id) || 0) - (old.get(b.id) || 0)), ids = new Set();
      const add = (l, max) => { for (const x of rest(l)) if (ids.size < max) ids.add(x.id); };
      if (L) { add(all.filter(x => x.lv === L), Math.ceil(n / 2)); add(all.filter(x => !ids.has(x.id) && Math.abs(x.lv - L) < 2), n); } add(all.filter(x => !ids.has(x.id)), n);
      this.sheets = (this.sheets || 0) + 1; ids.forEach(i => old.set(i, this.sheets)); return all.filter(x => ids.has(x.id));
    }
    fresh(set, items, key = x => x) {
      let left = items.filter(x => !set.has(key(x)));
      if (!left.length) { items.forEach(x => set.delete(key(x))); left = items; }
      const ours = left.filter(x => isFam(key(x))); if (ours.length && Math.random() < .6) left = ours; // las del grupo salen más seguido
      const x = pick(left), k = key(x); set.add(k); if (isFam(k) && (set === this.used.qs || set === this.used.traps)) { this.used.qs.add(k); this.used.traps.add(k); } return x;
    }
    // Con solo fotos de la sala hay, como mucho, una ronda por foto.
    onlyOurs() { return this.cfg.mode === 'photo' && this.cfg.pics === 1; }
    rounds() { return this.onlyOurs() ? Math.min(this.cfg.rounds, (this.phase === 'lobby' ? 0 : this.round) + this.photos.filter(x => !this.used.pics.has(x.id)).length) : this.cfg.rounds; }
    nextRound() {
      if (!this.live().length) { this.paused = true; return this.go('scores', 0, this.nextRound); } // nadie conectado: espera a que alguien vuelva
      this.paused = false;
      if (this.round >= this.rounds()) return this.pend.length ? this.startGrading() : this.go('final', 0, null);
      const c = this.getContent(); this.s = c.settings; this.round++;
      const av = this.available(), ok = this.order.filter(m => av.includes(m));
      if (!ok.length) return this.pend.length ? this.startGrading() : this.go('final', 0, null);
      this.mode = ok[(this.round - 1) % ok.length];
      this.players.forEach(p => { p.gain = 0; p.ans = {}; p.choice = null; p.at = 0; });
      Object.assign(this, { basta: null, q: null, letter: null, cats: [], votes: {}, over: {}, rev: 0, stolen: null, ros: null, rain: null, sv: null, dr: null, sp: null, li: null, fo: null, la: null, jo: null, ne: null });
      this.joker = this.s.jokers && this.round > 1 && Math.random() < .35 ? pick(['survey', 'know', 'draw', 'spy', 'fake', 'lie', 'photo', 'last', 'joke', 'near'].includes(this.mode) ? ['double'] : this.cfg.late || ['rosco', 'rain'].includes(this.mode) ? JOKERS.slice(0, 2) : JOKERS) : null;
      const wheel = (items, label) => { let l = items; if (l.length > 24) l = shuffle(l.filter(x => x !== label)).slice(0, 23).concat(label); return { items: l, target: l.indexOf(label) }; };
      if (this.mode === 'survey') return this.startSurvey(c);
      if (this.mode === 'last') return this.startLast();
      if (this.mode === 'joke') return this.startJoke(c);
      if (this.mode === 'near') return this.startNear();
      if (this.mode === 'trivia') {
        const pool = this.leveled(c.questions), themes = [...new Set(pool.map(q => q.theme))];
        if (pool.every(q => this.used.qs.has(q.id))) pool.forEach(q => this.used.qs.delete(q.id));
        const left = pool.filter(q => !this.used.qs.has(q.id)), ours = left.filter(q => isFam(q.id)), theme = pick([...new Set((ours.length && Math.random() < .6 ? ours : left).map(q => q.theme))]);
        const q = this.fresh(this.used.qs, pool.filter(x => x.theme === theme), x => x.id), opts = shuffle(q.options);
        this.q = { theme, lv: q.lv, text: q.text, options: opts, correct: opts.indexOf(q.options[0]) };
        this.wheels = [wheel(themes, theme)];
      } else if (this.mode === 'photo') {
        const ours = this.cfg.pics ? this.photos.filter(x => !this.used.pics.has(x.id)) : [], pool = this.leveled(PICS), own = ours.length && (this.cfg.pics === 1 || Math.random() < .6);
        const q = this.fresh(this.used.pics, own ? ours : pool, x => x.id), theme = own ? OURS : q.theme; this.fo = { src: q.src, word: q.word, theme, by: q.by || null, solved: [], tries: [] };
        if (own) { this.wheels = []; return this.go('fintro', 4000, this.play); } // sin ruleta: nadie sabe qué subieron los demás
        this.wheels = [wheel([...new Set(pool.map(x => x.theme))], theme)];
      } else if (this.mode === 'lie') {
        const pool = this.leveled(c.lies), q = this.fresh(this.used.lies, pool, x => x.id);
        this.li = { theme: q.theme, text: q.text, answer: q.answer, fakes: shuffle(q.fakes), lies: {}, votes: {}, opts: [], steps: [], k: -1 };
        this.wheels = [wheel([...new Set(pool.map(x => x.theme))], q.theme)];
      } else if (this.mode === 'spy' || this.mode === 'fake') {
        const art = this.mode === 'fake', pool = art ? this.sketchable(c) : this.leveled(c.secrets), q = this.fresh(art ? this.used.draws : this.used.secrets, pool, x => x.id), order = shuffle(this.live()), w = pick(order);
        this.sp = { who: w.id, name: w.name, word: q.word, cat: q.cat, order: order.map(p => p.id), laps: order.length < 6 ? 2 : 1, k: -1, clues: [], votes: {}, caught: false, guess: null, right: false, ...(art ? { art: Object.fromEntries(order.map(p => [p.id, { strokes: [], n: 0 }])), done: {}, half: 0, mid: [] } : {}) };
        this.wheels = [wheel([...new Set(pool.map(x => x.cat))], q.cat)];
      } else if (this.mode === 'know' || this.mode === 'draw') {
        const w = this.star(), names = this.live().map(p => p.name);
        if (this.mode === 'know') { const q = this.fresh(this.used.about, this.leveled(c.about), x => x.id); this.q = { who: w.id, name: w.name, lv: q.lv, text: q.text.replaceAll('{n}', w.name), options: q.options, correct: -1 }; }
        else { const q = this.fresh(this.used.draws, this.drawable(c), x => x.id), mates = !!this.cfg.teams && this.live().some(p => p !== w && p.team === w.team); this.dr = { who: w.id, name: w.name, team: mates ? w.team : null, word: q.word, cat: q.cat, lv: q.lv, strokes: [], n: 0, solved: [], tries: [], swapped: false }; }
        this.wheels = [wheel(names, w.name)];
      } else if (this.mode === 'rosco') { this.buildRosco(c); this.letter = pick(this.ros.letters); this.wheels = [wheel(this.ros.letters, this.letter)];
        const s = this.ros.letters.indexOf(this.letter); this.ros.units.forEach(u => { u.cur = s; });
      } else if (this.mode === 'rain') {
        const all = this.leveled(c.categories.filter(x => x.quick), 3), cat = this.fresh(this.used.cats, all, x => x.id); this.buildRain(c, cat);
        this.letter = this.rain.units[0].letter; this.wheels = [wheel(c.letters, this.letter), wheel([...new Set(all.map(x => x.name))], cat.name)];
      } else {
        this.letter = this.fresh(this.used.letters, c.letters); this.wheels = [wheel(c.letters, this.letter)];
        if (this.mode === 'classic') this.cats = this.classicSheet(c);
        else { const all = this.leveled(c.categories.filter(x => x.quick), 3), cat = this.fresh(this.used.cats, all, x => x.id); this.cats = [cat]; this.wheels.push(wheel([...new Set(all.map(x => x.name))], cat.name)); }
      }
      const live = this.live(), i = live.findIndex(p => p.id === this.lastTurn);
      this.turn = this.lastTurn = live[(i + 1) % live.length]?.id;
      if (this.rain?.turns) this.turn = this.spinner();
      this.go('ready', 7000, this.spin);
    }
    spin() { this.go('spin', SPIN_MS + (this.joker ? 1800 : 700), this.ros?.turns ? this.intro : this.play); }

    /* Foto misteriosa: la imagen se aclara poco a poco. Las fotos de los jugadores viven solo en la memoria de la sala. */
    addPhoto(p, word, src) {
      word = clean(word, 60); if (!norm(word)) return 'Escribe qué o quién sale en la foto';
      if (typeof src !== 'string' || src.length > 150000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(src)) return 'No se pudo leer esa foto';
      if (this.photos.filter(x => x.by === p.id).length >= 5) return 'Puedes subir hasta 5 fotos'; if (this.photos.length >= 30) return 'La sala ya tiene 30 fotos';
      this.photos.push({ id: 'u' + uid(8), by: p.id, word, src }); this.change();
    }
    dropPhoto(p, id) { this.photos = this.photos.filter(x => x.id !== id || x.by !== p.id); this.change(); }
    seers() { return this.live().filter(p => p.id !== this.fo.by); }
    spot(p, text) {
      const F = this.fo; text = clean(text, 60); if (!text || this.phase !== 'fguess' || !this.seers().includes(p) || F.solved.some(x => x.id === p.id)) return;
      if (findAnswer(text, [{ t: F.theme === OURS ? byName(F.word) : F.word }]) < 0) { F.tries = [...F.tries, { name: p.name, text }].slice(-4); this.change(); return `“${text}” no es`; }
      F.solved.push({ id: p.id, left: Math.max(0, this.deadline - Date.now()) / this.total }); this.change(); this.checkDone();
    }
    endPhoto() {
      const F = this.fo, all = new Set([...this.seers().map(p => p.id), ...F.solved.map(x => x.id)]).size;
      this.players.forEach(p => { const x = F.solved.find(y => y.id === p.id); p.gain = x ? this.s.ptsPhoto + Math.round(this.s.ptsSpeed * x.left / 5) * 5 : p.id === F.by ? Math.round(this.s.ptsPhoto * F.solved.length / Math.max(1, all) / 5) * 5 : 0; });
      this.applyJoker(); this.go('freveal', 8000, this.scores);
    }
    photoView(me) {
      const F = this.fo, end = this.phase === 'freveal' || this.phase === 'scores', mine = !!me && F.by === me.id;
      return { theme: F.theme, mine, can: !!me && this.seers().includes(me), solved: F.solved.map(x => x.id), tries: F.tries, word: mine || end ? F.word.split('/')[0] : null, by: F.by ? this.P(F.by)?.name || null : null };
    }

    /* Completa la frase: cada quien escribe algo chistoso, se leen sin decir de quién son y se vota la mejor. */
    startJoke(c) {
      const q = this.fresh(this.used.phrases, this.leveled(c.phrases), x => x.id), w = q.text.includes('{n}') ? this.star() : null;
      this.jo = { text: w ? q.text.replaceAll('{n}', w.name) : q.text, says: {}, votes: {}, opts: [], k: -1, win: [] }; this.go('jwrite', this.s.jokeTime * 1000, this.readJokes);
    }
    joke(p, text) { const G = this.jo; text = clean(text, 80); if (this.phase !== 'jwrite' || !text || G.says[p.id]) return; G.says[p.id] = text; this.change(); this.checkDone(); }
    readJokes() {
      const G = this.jo, seen = new Map(); Object.entries(G.says).forEach(([id, t]) => { const k = norm(t) || t, o = seen.get(k); if (o) o.by.push(id); else seen.set(k, { t, by: [id] }); });
      G.opts = shuffle([...seen.values()]); this.nextJoke();
    }
    nextJoke() { const G = this.jo; if (++G.k < G.opts.length) return this.go('jread', G.opts.length > 8 ? 3000 : 4000, this.nextJoke); if (G.opts.length > 1) return this.go('jvote', this.more(this.s.jokeVote, G.opts.length, 4, 5), this.endJoke); this.endJoke(); }
    laugh(p, i) { const G = this.jo, o = this.phase === 'jvote' && Number.isInteger(i) && G.opts[i]; if (!o || o.by.includes(p.id) || p.id in G.votes) return; G.votes[p.id] = i; this.change(); this.checkDone(); }
    fans(i) { return Object.keys(this.jo.votes).filter(id => this.jo.votes[id] === i); }
    endJoke() {
      const G = this.jo, n = G.opts.map((o, i) => this.fans(i).length), top = Math.max(0, ...n), k = this.s.ptsJoke; G.win = top ? n.flatMap((x, i) => x === top ? [i] : []) : [];
      this.players.forEach(p => { p.gain = G.opts.reduce((s, o, i) => s + (o.by.includes(p.id) ? n[i] * k + (G.win.includes(i) ? k * 2 : 0) : 0), 0); }); this.applyJoker(); this.go('jend', 12000, this.scores);
    }
    jokeView(me) {
      const G = this.jo, ph = this.phase, end = ph === 'jend' || ph === 'scores', nm = id => this.P(id)?.name || 'Alguien';
      return { text: G.text, mine: (me && G.says[me.id]) || null, vote: me && me.id in G.votes ? G.votes[me.id] : null, k: G.k, n: G.opts.length, win: end ? G.win : [],
        opts: ph === 'jwrite' ? [] : G.opts.map((o, i) => ph === 'jread' ? { t: i <= G.k ? o.t : '' } : { t: o.t, own: !!me && o.by.includes(me.id), ...(end ? { by: o.by.map(nm), fans: this.fans(i).map(nm) } : {}) }) };
    }

    /* ¡Casi, casi!: gana quien dé la cifra más cercana. La pregunta sale del juego o la escribe alguien de la sala,
       que al final pone la cifra real. Con apuestas, después se elige qué cifra parece la mejor. */
    startNear() {
      const own = this.cfg.mode === 'near', w = own && this.cfg.asks ? this.star() : null;
      this.ne = { who: w?.id || null, name: w?.name || null, text: '', unit: '', n: null, says: {}, bets: {}, pts: {}, won: [], bet: own && this.cfg.bets };
      if (w) this.go('nask', 75000, this.pickNear); else this.pickNear();
    }
    pickNear() { const G = this.ne, q = this.fresh(this.used.nums, this.leveled(this.getContent().nums), x => x.id); Object.assign(G, { who: null, text: q.text, unit: q.unit, n: q.n }); this.openNear(); }
    askNear(p, text) { const G = this.ne; text = clean(text, 140); if (this.phase !== 'nask' || p.id !== G.who || !norm(text)) return; G.text = text; this.openNear(); }
    openNear() { this.go('nplay', this.s.nearTime * 1000, this.closeNear); }
    callers() { return this.live().filter(p => p.id !== this.ne.who); }
    near(p, n) {
      const G = this.ne; n = cifra(n); if (n === null) return;
      if (this.phase === 'nreal') { if (p.id === G.who) { G.n = n; this.endNear(); } return; }
      if (this.phase !== 'nplay' || p.id === G.who || p.id in G.says) return; G.says[p.id] = n; this.change(); this.checkDone();
    }
    closeNear() { const G = this.ne; if (G.bet && new Set(Object.values(G.says)).size > 1) return this.go('nbet', 20000, this.truth); this.truth(); }
    bet(p, n) { const G = this.ne; if (this.phase !== 'nbet' || p.id === G.who || p.id in G.bets || !Object.values(G.says).includes(n)) return; G.bets[p.id] = n; this.change(); this.checkDone(); }
    truth() { const G = this.ne; if (G.who && Object.keys(G.says).length) return this.go('nreal', 240000, this.endNear); this.endNear(); }
    endNear() {
      const G = this.ne, l = Object.entries(G.says), k = this.s.ptsNear, off = n => Math.abs(n - G.n);
      if (G.n !== null && l.length) { // cobran el primero, el segundo y el tercero; con poca gente, menos puestos
        const pay = [k, Math.round(k / 2), Math.round(k / 5)].slice(0, Math.max(1, Math.min(3, l.length - 1))), best = Math.min(...l.map(x => off(x[1])));
        l.forEach(([id, n]) => { G.pts[id] = !off(n) ? k * 2 : pay[l.filter(x => off(x[1]) < off(n)).length] || 0; });
        G.won = Object.keys(G.bets).filter(id => off(G.bets[id]) === best);
      }
      this.players.forEach(p => { p.gain = (G.pts[p.id] || 0) + (G.won.includes(p.id) ? Math.round(k / 2) : 0); }); this.applyJoker(); this.go('nshow', 14000, this.scores);
    }
    nearView(me) {
      const G = this.ne, ph = this.phase, end = ph === 'nshow' || ph === 'scores', x = this.joker === 'double' ? 2 : 1;
      return { text: G.text, unit: G.unit, who: G.who, name: G.name, mine: me && me.id in G.says ? G.says[me.id] : null, bet: me && me.id in G.bets ? G.bets[me.id] : null, n: end ? G.n : null, won: end ? G.won : [],
        vals: ph === 'nask' || ph === 'nplay' ? [] : Object.entries(G.says).filter(([id]) => this.P(id)).map(([id, n]) => ({ id, n, ...(end ? { pts: (G.pts[id] || 0) * x } : {}) })).sort((a, b) => a.n - b.n) };
    }

    /* El último en pie: preguntas muy rápidas con opciones parecidas. Quien falla o no contesta queda fuera. */
    startLast() { this.la = { ids: this.live().map(p => p.id), k: 0, q: null, picks: {}, lost: [], all: false, alls: 0, slow: false, hits: {}, last: [], win: [] }; this.go('tintro', 6000, this.askLast); }
    alive() { return this.la.ids.filter(id => this.P(id)); }
    askLast() {
      const G = this.la, c = this.getContent(), want = this.cfg.level || Math.min(3, 1 + Math.floor(G.k / 2)); G.k++; // si no se eligió nivel, sube cada dos preguntas
      if (G.k > 1 && Math.random() < .18) G.q = sum_(want);
      else { let pool = c.traps.filter(x => x.lv === want || isFam(x.id)); if (!pool.length) pool = c.traps; const q = this.fresh(this.used.traps, pool, x => x.id), o = shuffle(q.options); G.q = { text: q.text, options: o, correct: o.indexOf(q.options[0]) }; }
      Object.assign(G, { picks: {}, lost: [], all: false, slow: false }); this.go('tread', 2200, () => this.go('tplay', this.s.lastTime * 1000 + LAG, this.closeLast));
    }
    dash(p, i) { const G = this.la; if (this.phase !== 'tplay' || p.id in G.picks || !Number.isInteger(i) || !G.q.options[i]) return; G.picks[p.id] = i; this.change(); this.checkDone(); }
    closeLast() {
      const G = this.la, up = this.alive(), order = Object.keys(G.picks), good = id => G.picks[id] === G.q.correct;
      this.players.forEach(p => { if (good(p.id)) G.hits[p.id] = (G.hits[p.id] || 0) + 1; });
      let lost = up.filter(id => !good(id)); G.all = lost.length === up.length; G.alls = G.all ? G.alls + 1 : 0; if (G.all) lost = []; // si fallan todos, siguen todos; a la tercera seguida, empate
      else if (!lost.length && up.length > 1 && G.k >= SUDDEN) { lost = [order.filter(id => up.includes(id)).at(-1)]; G.slow = true; }
      if (lost.length) G.last = lost; G.lost = lost; G.ids = up.filter(id => !lost.includes(id)); this.go('tout', 4200, this.afterLast);
    }
    afterLast() {
      const G = this.la, up = this.alive(); if (up.length > 1 && G.alls < 3 && G.k < 25 && up.some(id => this.P(id).on)) return this.askLast();
      G.win = up; const n = this.s.ptsLast;
      this.players.forEach(p => { p.gain = (G.hits[p.id] || 0) * 10 + (up.includes(p.id) ? n : G.last.includes(p.id) ? Math.round(n / 2) : 0); }); this.applyJoker(); this.go('tend', 8000, this.scores);
    }
    lastView(me) {
      const G = this.la, ph = this.phase, end = ph === 'tout' || ph === 'tend' || ph === 'scores', show = end || ph === 'tplay';
      return { k: G.k, ids: G.ids, lost: end ? G.lost : [], all: end && G.all, slow: end && G.slow, sudden: G.k >= SUDDEN, text: G.q?.text || '', options: show && G.q ? G.q.options : [], correct: end && G.q ? G.q.correct : null,
        pick: me && me.id in G.picks ? G.picks[me.id] : null, counts: end && G.q ? G.q.options.map((o, i) => Object.values(G.picks).filter(x => x === i).length) : null, win: G.win, second: ph === 'tend' ? G.last : [], hits: me ? G.hits[me.id] || 0 : 0 };
    }

    /* Mentiroso: cada quien inventa una respuesta falsa y luego todos buscan la verdadera. */
    lie(p, text) {
      const G = this.li; text = clean(text, 50).replace(/[.\s]+$/, ''); if (this.phase !== 'lwrite' || !norm(text) || G.lies[p.id]) return;
      if (findAnswer(text, [{ t: G.answer }]) === 0) return '¡Uy, esa es la verdad! Inventa otra';
      G.lies[p.id] = text[0].toUpperCase() + text.slice(1); this.change(); this.checkDone();
    }
    openVote() {
      const G = this.li, seen = new Map(), all = [];
      Object.entries(G.lies).forEach(([id, t]) => { const k = norm(t), o = seen.get(k); if (o) o.by.push(id); else { const n = { t, by: [id], ok: false }; seen.set(k, n); all.push(n); } });
      const lies = shuffle(all).slice(0, 9); for (const t of G.fakes) if (lies.length < 3 && !seen.has(norm(t))) lies.push({ t, by: [], ok: false });
      const w = G.answer.split('/')[0]; G.opts = shuffle([...lies, { t: w[0].toUpperCase() + w.slice(1), by: [], ok: true }]); this.go('lvote', this.more(this.s.lieVote, G.opts.length, 4, 5), this.closeVote);
    }
    believe(p, i) { const G = this.li, o = this.phase === 'lvote' && Number.isInteger(i) && G.opts[i]; if (!o || o.by.includes(p.id) || p.id in G.votes) return; G.votes[p.id] = i; this.change(); this.checkDone(); }
    fooled(i) { return Object.keys(this.li.votes).filter(id => this.li.votes[id] === i); }
    closeVote() { const G = this.li; G.steps = G.opts.map((o, i) => i).filter(i => !G.opts[i].ok && this.fooled(i).length).sort((a, b) => this.fooled(a).length - this.fooled(b).length); this.nextLie(); }
    nextLie() {
      const G = this.li, k = this.s.ptsLie; if (++G.k < G.steps.length) return this.go('lshow', 4000, this.nextLie);
      this.players.forEach(p => { p.gain = (G.opts[G.votes[p.id]]?.ok ? k : 0) + G.opts.reduce((n, o, i) => n + (o.by.includes(p.id) ? this.fooled(i).length * Math.round(k / 2) : 0), 0); });
      this.applyJoker(); this.go('lend', 11000, this.scores);
    }
    lieView(me) {
      const G = this.li, ph = this.phase, end = ph === 'lend' || ph === 'scores', nm = id => this.P(id)?.name || 'Alguien', show = ph === 'lshow' ? G.steps[G.k] : null;
      return { theme: G.theme, text: G.text, mine: (me && G.lies[me.id]) || null, vote: me && me.id in G.votes ? G.votes[me.id] : null, k: G.k, show,
        opts: ph === 'lwrite' || ph === 'spin' ? [] : G.opts.map((o, i) => ({ t: o.t, own: !!me && o.by.includes(me.id), ...(end || i === show || (ph === 'lshow' && G.steps.indexOf(i) >= 0 && G.steps.indexOf(i) < G.k) ? { ok: o.ok, by: o.by.map(nm), fell: this.fooled(i).map(nm) } : {}) })) };
    }

    /* El impostor: todos ven la palabra menos una persona. Pistas por turnos, votación y un último intento. */
    speaker() { const G = this.sp; return G.order[G.k % G.order.length]; }
    inSpy(p) { return !!p && !!this.sp?.order.includes(p.id); }
    nextClue() {
      const G = this.sp, end = G.order.length * G.laps; do G.k++; while (G.k < end && !this.P(this.speaker())?.on);
      if (G.k >= end) this.go('ivote', this.more(this.s.voteTime, this.sp.order.length, 5, 10), this.endVotes); else this.go('iclue', this.s.spyTime * 1000, this.nextClue);
    }
    clue(p, text) {
      const G = this.sp; text = clean(text, 40); if (!text || this.phase !== 'iclue' || this.speaker() !== p.id) return;
      if (G.clues.some(x => norm(x.text) === norm(text))) return 'Esa pista ya la dieron';
      if (p.id !== G.who && findAnswer(text, [{ t: G.word }]) === 0) return 'No puedes decir la palabra'; // al impostor no se le avisa: le revelaría la respuesta
      G.clues.push({ id: p.id, name: p.name, text }); this.nextClue();
    }
    /* El impostor dibujado: todos dibujan la palabra a la vez, en secreto. El impostor solo sabe el tema.
       A mitad del tiempo se ven unos segundos todos los dibujos, sin nombres; luego terminan, y al final se vota. */
    canSketch(p) { return this.phase === 'idraw' && this.inSpy(p) && !this.sp.done[p.id]; }
    sketched(p) { if (!this.canSketch(p) || this.sp.half < 2 || !this.sp.art[p.id].strokes.length) return; this.sp.done[p.id] = true; this.change(); this.checkDone(); }
    sketch() { this.sp.half++; this.go('idraw', this.s.fakeTime * 500, this.endSketch); }
    endSketch() {
      const G = this.sp, l = G.order.filter(i => this.P(i) && G.art[i].strokes.length); if (G.half > 1) return this.openGallery(); if (!l.length) return this.sketch();
      G.mid = shuffle(l); this.go('ishow', 5500, this.sketch);
    }
    openGallery() { this.go('ivote', this.more(this.s.voteTime, this.sp.order.length, 5, 10), this.endVotes); }
    accuse(p, id) { const G = this.sp; if (this.phase !== 'ivote' || !this.inSpy(p) || id === p.id || !G.order.includes(id)) return; G.votes[p.id] = id; this.change(); this.checkDone(); }
    endVotes() {
      const G = this.sp, n = {}; Object.values(G.votes).forEach(i => { n[i] = (n[i] || 0) + 1; }); const top = Math.max(0, ...Object.values(n)), who = Object.keys(n).filter(i => n[i] === top);
      G.caught = who.length === 1 && who[0] === G.who; if (G.caught && !G.art && this.P(G.who)?.on) this.go('ilast', this.s.spyTime * 1000, this.endSpy); else this.endSpy();
    }
    unmask(p, text) { const G = this.sp; text = clean(text, 60); if (!text || this.phase !== 'ilast' || p.id !== G.who) return; G.guess = text; G.right = findAnswer(text, [{ t: G.word }]) === 0; this.endSpy(); }
    endSpy() {
      const G = this.sp, k = this.s.ptsSpy; this.players.forEach(p => { p.gain = p.id === G.who ? (!G.caught ? 2 * k : G.right ? k : 0) : G.votes[p.id] === G.who ? k : 0; });
      this.applyJoker(); this.go('ireveal', 11000, this.scores);
    }
    spyView(me) {
      const G = this.sp, all = this.phase === 'ireveal' || this.phase === 'scores', out = all || this.phase === 'ilast', role = !this.inSpy(me) ? null : me.id === G.who ? 'imp' : 'crew';
      return { cat: G.cat, role, word: role === 'crew' || all ? G.word.split('/')[0] : null, k: G.k, turn: this.phase === 'iclue' ? this.speaker() : null, lap: Math.floor(Math.max(0, G.k) / G.order.length) + 1, laps: G.laps, order: G.order, clues: G.clues, ink: !!G.art, half: G.half, done: !!me && !!G.done?.[me.id], vote: (me && G.votes[me.id]) || null,
        ...(out ? { who: G.who, name: G.name, caught: G.caught, votes: G.votes } : {}), ...(all ? { guess: G.guess, right: G.right } : {}) };
    }

    // A quién le toca ser protagonista: reparte los turnos parejo entre equipos y personas.
    star() {
      const n = this.stars[this.mode] ||= {}, t = p => this.cfg.teams ? n['t' + p.team] || 0 : 0, w = shuffle(this.live()).sort((a, b) => t(a) - t(b) || (n[a.id] || 0) - (n[b.id] || 0))[0];
      n[w.id] = (n[w.id] || 0) + 1; n['t' + w.team] = (n['t' + w.team] || 0) + 1; return w;
    }
    endKnow() {
      const who = this.q.who, w = this.P(who); this.q.correct = w?.choice ?? -1; const g = this.players.filter(p => p.id !== who && p.choice !== null), ok = g.filter(p => p.choice === this.q.correct);
      this.players.forEach(p => { p.gain = ok.includes(p) ? this.s.ptsKnow : 0; }); if (w && ok.length) w.gain = Math.round(this.s.ptsKnow * ok.length / g.length / 5) * 5;
      this.applyJoker(); this.go('reveal', this.grading ? 7000 : 9000, this.scores);
    }

    /* Dibuja y adivina: por equipos adivina solo el equipo de quien dibuja; sin equipos, todos los demás. */
    guessers() { const D = this.dr; return this.live().filter(p => p.id !== D.who && (D.team === null || p.team === D.team)); }
    canInk(p) { return this.phase === 'play' && this.dr?.who === p.id; }
    ink(p, m) {
      const art = !!this.sp?.art; if (art ? !this.canSketch(p) : !this.canInk(p)) return; const D = art ? this.sp.art[p.id] : this.dr, S = D.strokes;
      if (m.o === 'clear') { D.strokes = []; D.n = 0; return { t: 'ink', o: 'clear' }; }
      if (m.o === 'undo') { const x = S.pop(); if (x) D.n -= x.p.length; return { t: 'ink', o: 'undo' }; }
      if (!Array.isArray(m.p) || !m.p.length || m.p.length > 600 || m.p.length % 2 || D.n + m.p.length > (art ? 12000 : 40000)) return;
      const pts = m.p.map((v, i) => Math.min(i % 2 ? 750 : 1000, Math.max(0, Math.round(Number(v)) || 0))), c = Math.min(7, Math.max(0, m.c | 0)), w = Math.min(2, Math.max(0, m.w | 0)), start = !!m.n || !S.length;
      if (start) S.push({ c, w, p: pts }); else S[S.length - 1].p.push(...pts); D.n += pts.length;
      return { t: 'ink', o: 'add', n: start, c, w, p: pts };
    }
    swapWord(p) {
      const D = this.dr; if (!this.canInk(p) || D.swapped || D.strokes.length) return;
      const q = this.fresh(this.used.draws, this.drawable(this.getContent()), x => x.id); D.word = q.word; D.cat = q.cat; D.lv = q.lv; D.swapped = true; D.tries = []; this.change();
    }
    guess(p, text) {
      const D = this.dr; text = clean(text, 60); if (!D || this.phase !== 'play' || !text || !this.guessers().includes(p) || D.solved.some(x => x.id === p.id)) return;
      if (findAnswer(text, [{ t: D.word }]) < 0) { D.tries = [...D.tries, { name: p.name, text }].slice(-4); this.change(); return `“${text}” no es`; }
      D.solved.push({ id: p.id, left: Math.max(0, this.deadline - Date.now()) / this.total });
      if (D.team !== null || this.guessers().every(x => D.solved.some(y => y.id === x.id))) this.endPlay(); else this.change();
    }
    endDraw() {
      const D = this.dr, pts = x => this.s.ptsDraw + Math.round(this.s.ptsSpeed * x.left / 5) * 5, all = new Set([...this.guessers().map(p => p.id), ...D.solved.map(x => x.id)]).size;
      this.players.forEach(p => { const x = D.team !== null ? p.team === D.team && D.solved[0] : D.solved.find(y => y.id === p.id); p.gain = x ? pts(x) : D.team === null && p.id === D.who && D.solved.length ? Math.round(this.s.ptsDraw * D.solved.length / all / 5) * 5 : 0; });
      this.applyJoker(); this.go('dreveal', 8000, this.scores);
    }
    drawView(me) {
      const D = this.dr, mine = !!me && me.id === D.who, all = this.phase === 'dreveal' || this.phase === 'scores', w = D.word.split('/')[0];
      return { who: D.who, name: D.name, team: D.team, lv: D.lv, mine, can: !!me && this.guessers().includes(me), solved: D.solved.map(x => x.id), tries: D.tries, swap: mine && !D.swapped, word: mine || all ? w : null, cat: D.cat, blanks: w.replace(/\S/g, '_') };
    }

    /* 100 personas dicen: quien toca primero responde; a los tres errores el rival puede robar. */
    startSurvey(c) {
      const live = this.live(), q = this.fresh(this.used.surveys, this.leveled(c.surveys), x => x.id), ids = this.cfg.teams ? [...new Set(live.map(p => p.team))].sort() : live.map(p => p.id);
      this.wheels = []; this.sv = { text: q.text, lv: q.lv, ans: q.answers.map(a => ({ ...a, open: false })), units: ids.map(id => ({ id })), k: -1, to: -1, strikes: 0, bank: 0, last: null, n: 0, buzzer: null, winner: -1 };
      this.go('buzz', 20000, () => this.takeTurn(pick(this.sv.units)));
    }
    buzz(p) { const u = this.phase === 'buzz' && this.unitOf(p); if (u) { this.sv.buzzer = p.id; this.takeTurn(u); } }
    takeTurn(u) { this.sv.k = this.sv.units.indexOf(u); this.ask(); }
    ask() { this.go('splay', this.s.surveyTime * 1000, () => this.strike('')); }
    say(p, text) {
      const V = this.sv, u = V && this.unitOf(p), steal = this.phase === 'steal'; text = clean(text, 60);
      if (!u || !text || !(steal || this.phase === 'splay') || V.units[steal ? V.to : V.k] !== u) return;
      const i = findAnswer(text, V.ans); if (i < 0) return this.strike(text);
      if (V.ans[i].open) return 'Esa ya está en el tablero';
      V.ans[i].open = true; V.bank += V.ans[i].p; V.last = { text, ok: true, i }; V.n++;
      if (steal) this.endSurvey(V.to); else if (V.ans.every(a => a.open)) this.endSurvey(V.k); else this.ask();
    }
    strike(text) {
      const V = this.sv; V.last = { text, ok: false }; V.n++;
      if (this.phase === 'steal') return this.endSurvey(V.k);
      if (++V.strikes < 3) return this.ask();
      const n = V.units.length; for (let d = 1; d < n; d++) { const j = (V.k + d) % n; if (this.live().some(p => this.unitOf(p) === V.units[j])) { V.to = j; return this.go('steal', this.s.surveyTime * 1000, () => this.strike('')); } }
      this.endSurvey(V.k);
    }
    endSurvey(k) {
      const V = this.sv; V.winner = k; this.players.forEach(p => { p.gain = this.unitOf(p) === V.units[k] ? V.bank * this.s.ptsSurvey : 0; });
      this.applyJoker(); this.go('sreveal', 9000, this.scores);
    }
    surveyView(me) {
      const V = this.sv, all = this.phase === 'sreveal' || this.phase === 'scores', mine = this.unitOf(me);
      return { text: V.text, lv: V.lv, units: V.units, k: V.k, to: V.to, strikes: V.strikes, bank: V.bank, last: V.last, n: V.n, buzzer: V.buzzer, winner: V.winner, mult: this.s.ptsSurvey, mine: mine ? V.units.indexOf(mine) : -1,
        tiles: V.ans.map(a => a.open || all ? { t: a.t.split('/')[0], p: a.p, open: a.open } : null) };
    }

    /* Lluvia de palabras: una categoría, una letra por equipo y todas las palabras que quepan en el tiempo. */
    buildRain(c, cat) {
      const live = this.live(), ids = this.cfg.teams ? [...new Set(live.map(p => p.team))].sort() : live.map(p => p.id), turns = !!this.cfg.teams && this.cfg.turns && ids.length > 1;
      let l = this.fresh(this.used.letters, c.letters);
      this.rain = { cat: cat.name, letters: c.letters, turns, k: 0, units: ids.map((id, i) => { if (turns && i) l = this.fresh(this.used.letters, c.letters); return { id, letter: l, words: [] }; }) };
    }
    spinner() { const u = this.rain.units[this.rain.k]; return pick(this.live().filter(p => p.team === u.id))?.id; }
    word(p, text) {
      const u = this.unitOf(p); if (this.phase !== 'play' || this.mode !== 'rain' || !u || !this.playing(u)) return;
      let bad = '', add = 0;
      for (const w of String(text ?? '').slice(0, 200).split(',').map(x => clean(x, 40)).filter(Boolean)) {
        if (!fits(w, u.letter)) bad = `“${w}” no empieza con ${u.letter}`;
        else if (u.words.some(x => norm(x.t) === norm(w))) bad = `“${w}” ya está`;
        else if (u.words.length < 60) { u.words.push({ t: w, by: p.id, bad: null }); add++; }
      }
      if (add) this.change(); return bad;
    }
    // Se califica al final de la partida, ronda por ronda, y solo las palabras de los rivales.
    grade(p, k, i) {
      const u = this.rain?.units[k], w = u?.words[i], mine = this.unitOf(p); if (this.phase !== 'wreview' || !w || !mine || mine === u) return;
      w.bad = w.bad ? null : p.name; this.change();
    }
    // Las rondas se guardan y se califican todas juntas al terminar la partida.
    saveRound(phase = 'saved', ms = 2500) {
      const { mode, round, joker, q, letter, cats, ros, rain } = this;
      this.pend.push({ mode, round, joker, q, letter, cats, ros, rain, ps: new Map(this.players.map(p => [p.id, { ans: p.ans, choice: p.choice, at: p.at, left: p.left }])) }); this.go(phase, ms, this.nextRound);
    }
    startGrading() { this.gi = -1; this.grading = true; this.go('gintro', 4000, this.nextGrade); }
    nextGrade() {
      const e = this.pend[++this.gi]; this.players.forEach(p => { p.gain = 0; });
      if (!e) { this.pend = []; this.grading = false; this.round = this.cfg.rounds; return this.go('final', 0, null); }
      const { ps, ...rest } = e; Object.assign(this, { basta: null, votes: {}, over: {}, rev: 0, stolen: null, sv: null, dr: null, sp: null, li: null, fo: null, la: null, jo: null }, rest);
      this.players.forEach(p => Object.assign(p, { ans: {}, choice: null, at: 0 }, ps.get(p.id)));
      if (this.mode === 'trivia') return this.endTrivia();
      if (this.mode === 'know') return this.endKnow();
      if (this.mode === 'rosco') return this.go('rreview', this.more(this.s.reviewTime * 2, this.ros.units.length, 3, 5), this.endRosco);
      if (this.mode === 'rain') { const l = this.rain.units.map(u => u.words.length), n = l.reduce((a, b) => a + b, 0) - Math.min(...l); return this.go('wreview', this.more(this.s.reviewTime * 2, n, 7, 4), this.endRain); }
      this.toReview();
    }
    endRain() {
      if (this.phase !== 'wreview') return;
      this.players.forEach(p => { p.gain = (this.unitOf(p)?.words.filter(w => !w.bad).length || 0) * this.s.ptsRain; }); this.applyJoker(); this.scores();
    }
    // Al revisar, si todos tocan "Listo" se avanza sin esperar el reloj.
    ok(p) {
      if (!REVIEWS.includes(this.phase) || this.oks.has(p.id)) return; this.oks.add(p.id);
      const l = this.live().filter(x => !x.bot); if (l.every(x => this.oks.has(x.id))) this.next(); else this.change();
    }
    rainView(me) {
      const R = this.rain, mine = this.unitOf(me), rv = this.phase === 'wreview', hide = this.phase === 'ready' && !R.k, sum = id => this.pend.reduce((n, x) => n + (x.rain?.units.find(u => u.id === id)?.words.length || 0), 0);
      return { cat: hide ? null : R.cat, g: rv ? { i: this.gi, n: this.pend.length, double: this.joker === 'double' } : null, turns: R.turns, k: R.k, pts: this.s.ptsRain, mine: mine ? R.units.indexOf(mine) : -1, units: R.units.map((u, k) => ({ id: u.id, letter: rv || (k <= R.k && this.phase !== 'ready') ? u.letter : null, n: u.words.length, sum: sum(u.id),
        words: rv || u === mine || (R.turns && k === R.k) ? u.words.map(w => ({ t: w.t, bad: w.bad })) : [] })) };
    }

    /* Rosco: cada letra trae una pista. Una unidad es un equipo, o un jugador si no hay equipos. */
    buildRosco(c) {
      const L = this.cfg.level, own = new Set(c.clues.filter(x => !L || x.lv === L).map(x => letterOf(x.answer))), live = this.live();
      const letters = shuffle(this.clueLetters(c)).sort((a, b) => own.has(b) - own.has(a)).slice(0, this.s.roscoLetters).sort((a, b) => a.localeCompare(b, 'es'));
      const deal = () => letters.map(l => { const q = this.fresh(this.used.clues, this.leveled(c.clues.filter(x => letterOf(x.answer) === l), same_ ? 1 : ids.length), x => x.id); return { text: q.text, answer: q.answer }; });
      const ids = this.cfg.teams ? [...new Set(live.map(p => p.team))].sort() : live.map(p => p.id), same_ = !this.cfg.teams, same = same_ ? deal() : null;
      const units = ids.map(id => ({ id, qs: same || deal(), st: letters.map(() => 0), given: letters.map(() => ''), cur: 0, last: null, done: false }));
      this.ros = { letters, units, k: 0, turns: !!this.cfg.teams && this.cfg.turns && units.length > 1, shared: !!same };
    }
    unitOf(p) { return p && (this.ros || this.rain || this.sv)?.units.find(u => u.id === (this.cfg.teams ? p.team : p.id)); }
    playing(u) { const R = this.ros || this.rain; return !R.turns || R.units[R.k] === u; }
    intro() { this.go('intro', 5000, this.play); }
    rosco(p, m) {
      const u = this.unitOf(p); if (this.phase !== 'play' || this.mode !== 'rosco' || !u || u.done || !this.playing(u) || m.i !== u.cur) return;
      const i = u.cur, text = clean(m.text, 40);
      if (m.pass) u.last = { i, pass: true };
      else { if (!text) return; const ok = matches(text, u.qs[i].answer); u.st[i] = ok ? 1 : 2; u.given[i] = text; u.last = { i, ok, by: p.name, answer: u.qs[i].answer.split('/')[0] }; }
      const n = u.st.length; let j = 1; while (j <= n && u.st[(i + j) % n]) j++;
      if (j > n) u.done = true; else u.cur = (i + j) % n;
      this.change(); this.checkDone();
    }
    roscoJudge(k, i) { const u = this.ros?.units[k]; if (this.phase !== 'rreview' || !u || !u.given[i]) return; u.st[i] = u.st[i] === 1 ? 2 : 1; (u.over ||= {})[i] = true; this.change(); }
    endRosco() {
      if (this.phase !== 'rreview') return;
      this.players.forEach(p => { const u = this.unitOf(p); p.gain = u ? u.st.filter(x => x === 1).length * this.s.ptsRosco : 0; });
      this.applyJoker(); this.scores();
    }
    roscoView(me, host) {
      const R = this.ros, mine = this.unitOf(me), rv = this.phase === 'rreview', on = this.phase === 'play', shown = R.turns ? R.units[R.k] : mine;
      const hush = this.cfg.late && !rv, v = { letters: R.letters, turns: R.turns, k: R.k, pts: this.s.ptsRosco, mine: mine ? R.units.indexOf(mine) : -1,
        units: R.units.map(u => ({ id: u.id, st: hush ? u.st.map(x => x ? 3 : 0) : u.st, cur: u.cur, done: u.done, ok: u.st.filter(x => hush ? x : x === 1).length })) };
      if (on && shown) Object.assign(v, { q: shown.done ? null : { i: shown.cur, text: shown.qs[shown.cur].text }, last: hush && shown.last && !shown.last.pass ? { i: shown.last.i, sent: true, text: shown.given[shown.last.i] } : shown.last });
      if (rv) v.rows = R.units.flatMap((u, k) => u.qs.map((q, i) => ({ u: k, i, l: R.letters[i], text: q.text, answer: q.answer.split('/')[0], given: u.given[i], ok: u.st[i] === 1, over: !!u.over?.[i] }))
        .filter(r => (!r.ok || r.over) && (!R.shared || u === mine || ((host || !me) && r.given))));
      return v;
    }
    play() {
      if (this.fo) return this.go('fguess', this.s.photoTime * 1000, this.endPhoto);
      if (this.li) return this.go('lwrite', this.s.lieTime * 1000, this.openVote);
      if (this.sp?.art) return this.sketch();
      if (this.sp) return this.go('ilook', 10000, this.nextClue);
      let t = this.s[this.mode + 'Time']; if (this.joker === 'flash') t = Math.max(5, Math.round(t * .6));
      this.go('play', t * 1000, this.endPlay);
    }
    filled(p) { return this.cats.filter(c => fits(p.ans[c.id] || '', this.letter)).length; }
    isDone(p) { if (this.ne) return this.phase === 'nplay' ? p.id in this.ne.says : this.phase === 'nbet' && p.id in this.ne.bets; if (this.jo) return this.phase === 'jwrite' ? !!this.jo.says[p.id] : this.phase === 'jvote' && p.id in this.jo.votes; if (this.la) return this.phase === 'tplay' && p.id in this.la.picks; if (this.fo) return this.fo.solved.some(x => x.id === p.id); if (this.li) return this.phase === 'lwrite' ? !!this.li.lies[p.id] : this.phase === 'lvote' && p.id in this.li.votes; if (this.mode === 'rosco') { const u = this.unitOf(p); return !u || u.done; } if (this.sp) return this.phase === 'idraw' ? !!this.sp.done[p.id] : this.phase === 'ivote' && !!this.sp.votes[p.id]; if (this.mode === 'draw') return !!this.dr?.solved.some(x => x.id === p.id); return this.mode === 'trivia' || this.mode === 'know' ? p.choice !== null : this.mode === 'quick' ? !!p.at : false; }
    checkDone() {
      if (this.ne) { const l = this.callers(); if (l.length && l.every(p => this.isDone(p))) { if (this.phase === 'nplay') this.closeNear(); else if (this.phase === 'nbet') this.truth(); } return; }
      if (this.jo) { const l = this.live(); if (l.length && l.every(p => this.isDone(p))) { if (this.phase === 'jwrite') this.readJokes(); else if (this.phase === 'jvote') this.endJoke(); } return; }
      if (this.la) { const l = this.alive().map(id => this.P(id)).filter(p => p.on); if (this.phase === 'tplay' && l.length && l.every(p => this.isDone(p))) this.closeLast(); return; }
      if (this.fo) { const l = this.seers(); if (this.phase === 'fguess' && l.length && l.every(p => this.isDone(p))) this.endPhoto(); return; }
      if (this.li) { const l = this.live(); if (l.length && l.every(p => this.isDone(p))) { if (this.phase === 'lwrite') this.openVote(); else if (this.phase === 'lvote') this.closeVote(); } return; }
      if (this.sp) { const l = this.live().filter(p => this.inSpy(p)); if (this.phase === 'idraw' && l.length && l.every(p => this.sp.done[p.id])) return this.openGallery(); if (this.phase === 'ivote' && l.length && l.every(p => this.sp.votes[p.id])) this.endVotes(); return; }
      if (this.mode === 'draw') { const l = this.phase === 'play' ? this.guessers() : []; if (l.length && l.every(p => this.isDone(p))) this.endPlay(); return; }
      if (['rain', 'survey'].includes(this.mode)) return;
      if (this.phase === 'play' && this.mode === 'rosco') { const R = this.ros; if (R.turns ? R.units[R.k].done : this.live().length && this.live().every(p => this.isDone(p))) this.endPlay(); return; }
      if (this.phase === 'play' && this.mode !== 'classic') { const l = this.live(); if (l.length && l.every(p => this.isDone(p))) this.endPlay(); } }
    draft(p, ans) {
      if ((this.phase !== 'play' && this.phase !== 'grace') || !this.cats.length || p.at || !ans) return;
      const b = this.filled(p); this.cats.forEach(c => { if (typeof ans[c.id] === 'string') p.ans[c.id] = clean(ans[c.id], 40); });
      if (b !== this.filled(p)) this.change();
    }
    submit(p, m) {
      if (this.phase !== 'play' || this.ros || this.rain || this.sv || this.dr) return;
      if (this.q) { if (p.choice !== null || !this.q.options[m.choice] || !Number.isInteger(m.choice)) return; p.choice = m.choice; p.at = Date.now(); p.left = Math.max(0, this.deadline - p.at) / this.total; }
      else {
        this.draft(p, m.ans);
        if (this.filled(p) < this.cats.length) return;
        if (this.mode === 'quick') p.at = Date.now();
        else { this.basta = p.id; return this.s.graceTime ? this.go('grace', this.s.graceTime * 1000, this.endPlay) : this.endPlay(); }
      }
      this.change(); this.checkDone();
    }
    endPlay() {
      if (this.phase !== 'play' && this.phase !== 'grace') return;
      if (this.rain) {
        const R = this.rain; if (!R.turns || R.k >= R.units.length - 1) return this.saveRound('tally', 4000);
        this.letter = R.units[++R.k].letter; this.turn = this.spinner();
        let l = R.letters; if (l.length > 24) l = shuffle(l.filter(x => x !== this.letter)).slice(0, 23).concat(this.letter); this.wheels = [{ items: l, target: l.indexOf(this.letter) }];
        return this.go('ready', 7000, this.spin);
      }
      if (this.mode === 'rosco') {
        if (this.ros.turns && this.ros.k < this.ros.units.length - 1) { this.ros.k++; return this.intro(); }
        return this.cfg.late ? this.saveRound() : this.go('rreview', this.more(this.s.reviewTime * 2, this.ros.units.length, 3, 5), this.endRosco);
      }
      if (this.dr) return this.endDraw();
      if (this.mode === 'know' && !this.q.extra && this.P(this.q.who)?.on && this.P(this.q.who).choice === null) { this.q.extra = true; return this.go('play', 10000, this.endPlay); } // un último chance para el protagonista
      if (this.mode === 'know') return this.cfg.late ? this.saveRound() : this.endKnow();
      if (this.mode === 'trivia') return this.cfg.late ? this.saveRound() : this.endTrivia();
      // Una pausa breve deja llegar lo último que se escribió antes de que acabara el tiempo.
      this.go('closing', 500, () => this.cfg.late ? this.saveRound() : this.toReview());
    }
    endTrivia() {
      this.players.forEach(p => { p.gain = p.choice === this.q.correct ? Math.round((this.s.ptsTrivia + this.s.ptsSpeed * p.left) / 5) * 5 : 0; });
      this.applyJoker(); return this.go('reveal', 7000, this.scores);
    }
    // Mientras más hay que leer, más dura la votación: el tiempo de ajustes alcanza para `free` cosas y cada una de más suma `each` segundos.
    more(secs, n, free, each) { return Math.min(Math.max(secs, 180), secs + Math.max(0, n - free) * each) * 1000; }
    toReview() { const c = this.cats[this.rev]; this.go('review', this.more(this.s.reviewTime, this.players.filter(p => p.ans[c.id]).length, 2, 5), this.nextReview); }
    late(p, ans) { if (this.phase === 'closing' && this.cats.length && !p.at && ans) this.cats.forEach(c => { if (typeof ans[c.id] === 'string') p.ans[c.id] = clean(ans[c.id], 40); }); }
    rows(cat) {
      const voters = this.live().filter(p => !p.bot).length;
      const rows = this.players.map(p => {
        const text = p.ans[cat.id] || '', k = cat.id + ':' + p.id, v = this.votes[k] || new Set();
        const auto = fits(text, this.letter), others = Math.max(1, voters - (p.bot || !p.on ? 0 : 1));
        let ok = auto && !(v.size >= 2 && v.size > others / 2); if (k in this.over) ok = this.over[k] && !!text;
        return { pid: p.id, text, key: norm(text), ok, votes: v.size, v, over: k in this.over, at: p.at || Infinity };
      });
      const count = {}; rows.forEach(r => { if (r.ok) count[r.key] = (count[r.key] || 0) + 1; });
      const first = this.mode === 'quick' ? rows.filter(r => r.ok && r.at < Infinity).sort((a, b) => a.at - b.at)[0] : null;
      rows.forEach(r => { r.rep = r.ok && count[r.key] > 1; r.first = r === first; r.pts = r.ok ? (r.rep ? this.s.ptsRepeat : this.s.ptsUnique) + (r.first ? this.s.ptsFirst : 0) : 0; });
      return rows;
    }
    vote(p, pid) {
      if (this.phase !== 'review' || !p || p.id === pid || !this.P(pid)) return;
      const k = this.cats[this.rev].id + ':' + pid, s = this.votes[k] ||= new Set(); s.has(p.id) ? s.delete(p.id) : s.add(p.id); this.change();
    }
    judge(pid) {
      if (this.phase !== 'review') return; const cat = this.cats[this.rev], r = this.rows(cat).find(x => x.pid === pid);
      if (r?.text) { this.over[cat.id + ':' + pid] = !r.ok; this.change(); }
    }
    nextReview() {
      if (this.phase !== 'review') return;
      if (++this.rev < this.cats.length) return this.toReview();
      this.cats.forEach(c => this.rows(c).forEach(r => { const p = this.P(r.pid); if (p) p.gain += r.pts; }));
      this.applyJoker(); this.scores();
    }
    applyJoker() {
      if (this.joker === 'double') this.players.forEach(p => p.gain *= 2);
      if (this.joker === 'steal') {
        const best = [...this.players].sort((a, b) => b.gain - a.gain)[0];
        const lead = [...this.players].filter(p => p !== best && p.score > 0).sort((a, b) => b.score - a.score)[0];
        if (best?.gain && lead) { const n = Math.min(100, lead.score); best.gain += n; lead.gain -= n; this.stolen = { by: best.id, from: lead.id, n }; }
      }
      this.players.forEach(p => p.score += p.gain);
    }
    scores() { if (this.grading) return this.nextGrade(); if (this.cfg.late) return this.nextRound(); if (this.round >= this.rounds() && !this.pend.length && !this.stolen) return this.nextRound(); /* la última tabla ya es la pantalla final */ this.go('scores', 8000, this.nextRound); }
    skip() { if (this.next && this.phase !== 'closing' && this.phase !== 'lobby') { if (this.mode === 'know' && this.q) this.q.extra = true; this.next(); } }
    lobby() { this.paused = false; if (this.pot?.live) this.back = this.pot.base; this.pot = null; this.players = this.players.filter(p => p.on); this.go('lobby', 0, null); }

    view(pid, host) {
      const me = this.P(pid), ph = this.phase, showQ = ['play', 'reveal', 'scores'].includes(ph) && this.q, active = !['lobby', 'final', 'pot'].includes(ph);
      const v = { t: 'state', code: this.code, phase: ph, gen: this.gen, round: this.round, rounds: this.rounds(), cfg: this.cfg, fam: this.fam.map(p => p.name), mode: active ? this.mode : null, host, me: pid || null,
        left: this.deadline ? Math.max(0, this.deadline - Date.now()) : 0, total: this.total || 0,
        players: this.players.map(p => ({ id: p.id, name: p.name, av: p.av, team: p.team, score: p.score, gain: p.gain, on: p.on, bot: p.bot, done: active && this.isDone(p), fill: active && this.mode === 'classic' ? this.filled(p) : 0 })) };
      const mine_ = pid && this.P(pid); if (mine_) v.says = this.bar(mine_);
      if (this.pot) { const l = this.potIds(); v.pot = { base: this.pot.base, sum: this.pot.sum || this.pot.base * l.length, won: this.pot.won || null, ...(ph === 'pot' ? { says: this.pot.says } : {}) }; }
      if (ph === 'lobby') v.back = this.back || 0;
      if (ph === 'lobby') v.photos = { n: this.photos.length, mine: this.photos.filter(x => pid && x.by === pid).map(x => ({ id: x.id, word: x.word })) };
      v.pend = this.pend.length; if (REVIEWS.includes(ph)) v.oks = { me: this.oks.has(pid), n: this.oks.size, of: this.live().filter(p => !p.bot).length };
      if (this.grading) v.grade = { i: this.gi + 1, n: this.pend.length };
      if (!active) return v;
      if (this.sv) v.sv = this.surveyView(me);
      if (this.rain) v.rain = this.rainView(me);
      if (this.ros) v.ros = this.roscoView(me, host);
      Object.assign(v, { turn: this.turn, basta: this.basta });
      if (ph === 'ready') v.wheels = this.wheels.map(w => ({ items: w.items }));
      else {
        if (this.ne) v.ne = this.nearView(me);
        if (this.jo) v.jo = this.jokeView(me);
        if (this.la) { v.la = this.lastView(me); if (ph === 'tplay') { v.left = Math.max(0, v.left - LAG); v.total -= LAG; } }
        if (this.fo) v.fo = this.photoView(me);
        if (this.li) v.li = this.lieView(me);
        if (this.sp) v.sp = this.spyView(me);
        if (this.dr) v.dr = this.drawView(me);
        if (this.mode === 'know') v.star = { id: this.q.who, name: this.q.name, extra: ph === 'play' && !!this.q.extra };
        Object.assign(v, { wheels: ph === 'spin' ? this.wheels : null, joker: this.joker, letter: this.letter, cats: this.cats.map(c => ({ id: c.id, name: c.name })), theme: this.q?.theme, lv: this.q?.lv });
        if (showQ) { v.q = { text: this.q.text, options: this.q.options }; if (ph !== 'play') { if (this.mode === 'know') v.q.picks = this.players.filter(p => p.choice !== null && p.id !== this.q.who).map(p => [p.id, p.choice]); v.q.correct = this.q.correct; v.q.counts = [0, 1, 2, 3].map(i => this.players.filter(p => p.choice === i).length); } }
        if (me) { v.ans = me.ans; v.choice = me.choice; v.sent = !!me.at; }
        if (ph === 'review') v.review = { i: this.rev, n: this.cats.length, rows: this.rows(this.cats[this.rev]).map(({ v: s, key, at, ...r }) => ({ ...r, voted: s.has(pid) })) };
        if (ph === 'scores' || ph === 'reveal') v.stolen = this.stolen;
      }
      return v;
    }
  }

  // Une conexiones y salas. Una conexión es { send(obj) }.
  class Hub {
    constructor(getContent, { bots, packs = [] } = {}) { this.packs = packs; this.tries = []; this.rooms = new Map(); this.getContent = getContent; this.bots = bots; }
    push(room) {
      if (room.queued) return; room.queued = true;
      setTimeout(() => { room.queued = false; if (room.dead) return; const rd = this.reader(room);
        room.conns.forEach(c => { const v = room.view(c.pid, c.host); if (c === rd) { v.vox = 1; if (c.pid) v.tv = room.view(null, true); } else if (rd?.pid && !c.pid) v.vox = room.P(rd.pid)?.name; c.send(v); }); this.bots?.(room); }, 25);
    }
    // Quién lee en voz alta: solo una pantalla. La TV, si puede; si no hay TV o no puede hablar, un celular (primero el de quien dirige).
    // El celular recibe también lo que saldría en la TV (tv), para leer solo eso y nunca algo secreto.
    reader(r) { const l = [...r.conns], f = g => l.find(g); return f(c => c.host && !c.pid && c.voz !== 'no') || f(c => c.pid && c.host && c.voz && c.voz !== 'no') || f(c => c.pid && c.voz && c.voz !== 'no'); }
    create() {
      if (this.rooms.size >= 500) return null;
      let code; do code = Array.from({ length: 4 }, () => pick('ABCDEFGHJKLMNPRSTUVWXYZ')).join(''); while (this.rooms.has(code));
      const r = new Room(code, this.getContent, x => this.push(x)); r.conns = new Set(); r.tokens = new Map(); this.rooms.set(code, r); return r;
    }
    attach(c, room, pid, host, token) {
      if (c.room) this.close(c);
      Object.assign(c, { room, pid, host, token }); room.conns.add(c); if (pid) room.setOn(pid, true);
      c.send({ t: 'joined', code: room.code, token }); this.promote(room); this.push(room);
    }
    // Si se fue quien dirigía, sigue dirigiendo la primera persona conectada.
    promote(r) {
      if (r.dead || r.wait || [...r.conns].some(x => x.host)) return; const p = r.live().find(p => !p.bot && [...r.conns].some(x => x.pid === p.id)); if (!p) return;
      r.conns.forEach(x => { if (x.pid !== p.id) return; x.host = true; const s = r.tokens.get(x.token); if (s) s.host = true; x.send({ t: 'error', text: 'Ahora tú diriges el juego' }); }); this.push(r);
    }
    close(c) {
      const r = c.room; if (!r) return; r.conns.delete(c); c.room = null;
      if (c.pid && ![...r.conns].some(x => x.pid === c.pid)) r.setOn(c.pid, false);
      if (c.host && ![...r.conns].some(x => x.host)) { clearTimeout(r.wait); r.wait = setTimeout(() => { r.wait = null; this.promote(r); }, NOHOST); r.wait.unref?.(); }
    }
    sweep(ms = 2 * 3600e3) { for (const [k, r] of this.rooms) if (!r.conns.size && Date.now() - r.touched > ms) { r.destroy(); this.rooms.delete(k); } }
    handle(c, m) {
      if (!m || typeof m !== 'object') return;
      const err = text => c.send({ t: 'error', text });
      if (m.t === 'create') {
        if (c.room) return; // doble toque
        const r = this.create(); if (!r) return err('No hay salas libres. Intenta en un rato');
        const p = m.play ? r.addPlayer(m.name, m.av) : null, tk = uid(24); r.tokens.set(tk, { pid: p?.id, host: true, name: p?.name, av: p?.av }); r.remember(m.seen);
        return this.attach(c, r, p?.id, true, tk);
      }
      if (m.t === 'join' || m.t === 'rejoin') {
        const r = this.rooms.get(String(m.code || '').toUpperCase().trim());
        if (!r) return m.t === 'rejoin' ? c.send({ t: 'gone' }) : err('No encontramos esa sala. Revisa el código');
        if (m.t === 'rejoin') { const s = r.tokens.get(m.token); if (!s) return c.send({ t: 'gone' });
          if (s.pid && !r.P(s.pid)) { const p = r.addPlayer(s.name, s.av); if (p) p.id = s.pid; else if (!s.host) return c.send({ t: 'gone' }); } // se durmió su celular entre partidas: recupera su puesto
          return this.attach(c, r, r.P(s.pid) ? s.pid : undefined, s.host, m.token); }
        if (c.room === r && c.pid) return; // doble toque
        const p = r.addPlayer(m.name, m.av); if (!p) return err('La sala está llena');
        const tk = uid(24); r.tokens.set(tk, { pid: p.id, host: false, name: p.name, av: p.av }); return this.attach(c, r, p.id, false, tk);
      }
      const r = c.room; if (!r) return; const me = r.P(c.pid);
      switch (m.t) {
        case 'leave': { const id = c.pid; r.tokens.delete(c.token); this.close(c); if (id) { r.tokens.forEach((s, k) => { if (s.pid === id) r.tokens.delete(k); }); r.remove(id); } if (c.host) { clearTimeout(r.wait); r.wait = null; this.promote(r); } return c.send({ t: 'gone' }); }
        case 'spin': if (r.phase === 'ready' && (c.pid === r.turn || c.host)) r.spin(); return;
        case 'draft': if (me) { r.draft(me, m.ans); r.late(me, m.ans); } return;
        case 'submit': if (me) r.submit(me, m); return;
        case 'word': { const e = me && r.word(me, m.text); if (e) c.send({ t: 'nope', text: e }); return; }
        case 'buzz': if (me) r.buzz(me); return;
        case 'say': { const e = me && r.say(me, m.text); if (e) c.send({ t: 'nope', text: e }); return; }
        case 'ink': { const x = me && r.ink(me, m); if (x && !r.sp) r.conns.forEach(k => { if (k !== c) k.send(x); }); return; }
        case 'inkall': if (r.dr && ['play', 'dreveal'].includes(r.phase)) c.send({ t: 'ink', o: 'all', s: r.dr.strokes }); else if (r.sp?.art) { if (r.phase === 'idraw') { if (me && r.inSpy(me)) c.send({ t: 'ink', o: 'all', s: r.sp.art[me.id].strokes }); } else if (r.phase === 'ishow') c.send({ t: 'arts', a: Object.fromEntries(r.sp.mid.map((id, i) => ['m' + i, r.sp.art[id].strokes])) }); else if (['ivote', 'ireveal'].includes(r.phase)) c.send({ t: 'arts', a: Object.fromEntries(Object.entries(r.sp.art).map(([k, x]) => [k, x.strokes])) }); } return;
        case 'sketched': return void (me && r.sketched(me));
        case 'swap': return void (me && r.swapWord(me));
        case 'guess': { const e = me && r.guess(me, m.text); if (e) c.send({ t: 'nope', text: e }); return; }
        case 'ok': if (me && (m.gen === undefined || m.gen === r.gen)) r.ok(me); return;
        case 'up': { // la foto llega en trozos pequeños
          if (!me || r.phase !== 'lobby') return; if (m.i === 0) c.up = []; if (!c.up || m.i !== c.up.length || typeof m.d !== 'string' || m.d.length > 12000 || c.up.length > 13) { c.up = null; return; }
          c.up.push(m.d); if (!m.end) return; const src = c.up.join(''); c.up = null; let sum = 0; for (const x of this.rooms.values()) for (const f of x.photos) sum += f.src.length;
          const e = sum > 6e7 ? 'No hay espacio para más fotos ahora. Intenta en un rato' : r.addPhoto(me, m.word, src); return e ? err(e) : c.send({ t: 'photook' });
        }
        case 'drop': return void (me && r.phase === 'lobby' && r.dropPhoto(me, m.id));
        case 'voz': if (['si', 'no', 'off'].includes(m.ok) && c.voz !== m.ok) { c.voz = m.ok; this.push(r); } return;
        case 'seen': if (c.host) c.send({ t: 'seen', u: r.seen() }); return;
        case 'photo': if (r.fo && ['fguess', 'freveal'].includes(r.phase)) c.send({ t: 'photo', src: r.fo.src }); return;
        case 'spot': { const e = me && r.spot(me, m.text); if (e) c.send({ t: 'nope', text: e }); return; }
        case 'lie': { const e = me && r.lie(me, m.text); if (e) c.send({ t: 'nope', text: e }); return; }
        case 'joke': return void (me && r.jo && r.joke(me, m.text));
        case 'laugh': return void (me && r.jo && r.laugh(me, m.i));
        case 'inpot': return void (me && r.inPot(me, m.yes));
        case 'nask': return void (me && r.ne && r.askNear(me, m.text));
        case 'near': return void (me && r.ne && r.near(me, m.n));
        case 'bet': return void (me && r.ne && r.bet(me, m.n));
        case 'dash': return void (me && r.la && r.dash(me, m.i));
        case 'believe': return void (me && r.believe(me, m.i));
        case 'clue': { const e = me && r.clue(me, m.text); if (e) c.send({ t: 'nope', text: e }); return; }
        case 'accuse': return void (me && r.accuse(me, m.pid));
        case 'unmask': return void (me && r.unmask(me, m.text));
        case 'grade': return void (me && r.grade(me, m.u, m.i));
        case 'rosco': if (me) r.rosco(me, m); return;
        case 'vote': return void r.vote(me, m.pid);
        case 'team': if (me && r.phase === 'lobby' && r.cfg.teams) { me.team = (me.team + 1) % r.cfg.teams; r.change(); } return;
        case 'avatar': { const e = me && r.setAv(me, m.av); if (e) return err(e); const s = me && r.tokens.get(c.token); if (s) s.av = me.av; return; }
        case 'sticker': { const n = Date.now(); if (!me || n - (c.st || 0) < 700 || typeof m.text !== 'string') return; const l = r.bar(me), i = l.indexOf(m.text); if (i < 0) return;
          c.st = n; r.conns.forEach(x => x.send({ t: 'sticker', pid: me.id, text: l[i] })); l[i] = r.nextSay(me, i, l); return c.send({ t: 'says', l }); }
      }
      if (!c.host) return;
      switch (m.t) {
        case 'config': return r.configure(m);
        case 'family': {
          if (r.phase !== 'lobby') return; if (m.off) return r.setFam(r.fam.filter(p => p.name !== m.name));
          const now = Date.now(); this.tries = this.tries.filter(t => now - t < 60e3); if (this.tries.length >= 20) return err('Demasiados intentos. Espera un minuto');
          const k = norm(String(m.key || '').slice(0, 60)), p = this.packs.filter(x => x.key === k); if (!p.length) { this.tries.push(now); return err('Esa palabra clave no es'); } return r.setFam(p);
        }
        case 'potdone': { const e = r.potDone(); return e ? err(e) : undefined; }
        case 'start': { const e = r.start(); return e ? err(e) : undefined; }
        case 'skip': if (m.gen === r.gen) r.skip(); return;
        case 'rjudge': return r.roscoJudge(m.u, m.i);
        case 'judge': return r.judge(m.pid);
        case 'lobby': return r.lobby();
        case 'bot': if (this.bots && r.phase === 'lobby') r.addPlayer(pick(['Lucía', 'Mateo', 'Sofi', 'Beto', 'Caro', 'Nico', 'Vale', 'Tito']), 12 + rnd(AVS - 12), true); return;
        case 'kick': { const x = r.P(m.pid); if (!x || x.id === c.pid) return; r.tokens.forEach((s, k) => { if (s.pid === x.id) r.tokens.delete(k); });
          [...r.conns].filter(k => k.pid === x.id).forEach(k => { r.conns.delete(k); k.room = null; k.send({ t: 'gone', text: 'El anfitrión te sacó de la sala' }); }); return r.remove(x.id); }
      }
    }
  }
  const api = { Room, Hub, cleanContent, cleanPack, morePack, syllables, fits, norm, letterOf, matches, findAnswer, uid, SPIN_MS, AVS };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
