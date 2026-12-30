// Música de fondo para la pantalla grande. Se genera en el navegador: no usa archivos ni canciones con derechos.
// Cada tema se prepara una sola vez y se repite sin cortes; así suena parejo aunque la TV sea lenta.
(function (root) {
  // Un compás tiene 16 pasos. Batería, bajo y acordes van con un signo por paso; la melodía, con 8 partes por compás:
  // número = nota MIDI, "-" = sigue la anterior, "." = silencio. Bajo: 1 raíz, 3 tercera, 5 quinta, 8 octava.
  const L = t => t.trim().split('|').map(b => b.trim().split(/\s+/));
  const SONGS = {
    cumbia: { name: 'Cumbia', bpm: 98, lead: 'acordeon', comp: 'organo', chop: '..x...x...x...x.', bass: '1.......5...8...',
      kit: { bombo: 'x.......x.......', raspa: 'X.xxX.xxX.xxX.xx', campana: 'x.......x...x...', conga: '....o.OO....o.OO' },
      A: ['Am Am E7 E7 Dm Am E7 Am', '76 . 72 74 76 - 81 - | 79 76 . 72 76 - - . | 74 . 71 74 . 76 74 71 | 68 - 71 - 76 - - . | 77 . 74 77 . 81 77 74 | 76 . 72 76 - 74 72 69 | 71 . 71 72 74 . 72 71 | 69 - . 69 69 - - .'],
      B: ['F G C Am Dm Am E7 Am', '81 81 . 79 77 - . . | 83 83 . 81 79 - . . | 84 - 83 - 79 - 76 - | 81 - - . . 76 79 81 | 77 77 . 76 74 - . 77 | 76 76 . 74 72 - . 76 | 74 72 71 . 68 71 74 76 | 69 - . 81 81 - - .'] },
    sanjuan: { name: 'Sanjuanito', bpm: 104, lead: 'flauta', comp: 'charango', chop: 'x.xxx.xxx.xxx.xx', bass: '1...5...1...5...',
      kit: { bombo: 'X...x.x.X...x.x.', chaj: '..x...x...x...x.', palmas: '....x.......x...' },
      A: ['Em G Em Em G D Em Em', '83 83 81 79 81 - 83 - | 86 - 83 - 81 79 . . | 79 79 76 74 76 - 79 - | 76 - . 76 76 - . . | 83 83 81 79 81 - 83 - | 86 - 81 - 78 74 . . | 79 81 79 76 74 - 71 - | 76 - . 76 76 - . .'],
      B: ['C G C G Am Em D Em', '88 - 88 86 83 - 79 - | 83 - 86 83 81 79 . . | 88 - 88 86 83 - 79 - | 81 79 83 81 79 - . . | 84 - 81 84 88 - 84 - | 83 - 79 83 86 - 83 - | 81 83 81 78 74 - 78 - | 76 - . 76 76 - . .'] },
    regueton: { name: 'Reguetón', bpm: 94, lead: 'punteo', comp: 'teclas', chop: 'x.....x.....x...', bass: '1..1..5.1..1..8.',
      kit: { bombo: 'X...X...X...X...', caja: '...x..x....x..x.', plato: 'x.x.x.x.x.x.x.x.', palmas: '...............x' },
      A: ['Am F C G Am F C G', '76 . 76 74 . 72 . 69 | 72 . 72 74 . 72 . 69 | 76 . 76 79 . 76 . 72 | 74 . 74 76 . 74 71 . | 81 . 81 79 . 76 . 72 | 77 . 77 76 . 72 . 69 | 79 . 76 79 . 81 . 79 | 74 - 71 - 74 76 79 .'],
      B: ['F G Am Am F G C E7', '. 81 . 81 79 77 . 76 | . 79 . 79 77 76 . 74 | . 76 . 76 74 72 . 69 | . 69 72 76 . 74 72 . | . 81 . 81 79 77 . 76 | . 83 . 83 81 79 . 74 | 84 - 79 - 76 - 72 . | 71 - 74 - 76 80 83 .'] },
    merengue: { name: 'Merengue', bpm: 146, lead: 'metales', comp: 'piano', chop: 'x..xx.x.x..xx.x.', bass: '1.......5.......',
      kit: { bombo: 'x...x...x...x...', raspa: 'X.xxX.xxX.xxX.xx', conga: 'o.......o.o.O.O.', campana: '........x...x...' },
      A: ['C C G7 G7 G7 G7 C C', '79 . 79 . 76 79 . 84 | . 83 . 81 79 - . . | 77 . 77 . 74 77 . 83 | . 81 . 79 77 - . . | 74 77 79 . 83 . 81 . | 79 . 77 . 74 . 71 . | 72 . 76 . 79 . 84 - | . . 79 . 84 - . .'],
      B: ['F F C C G7 G7 C C', '81 81 . 81 84 - 81 . | 77 - - . . 77 79 81 | 79 79 . 79 84 - 79 . | 76 - - . . 72 74 76 | 77 . 74 . 71 . 74 . | 77 . 79 . 81 . 83 . | 84 . 79 . 76 . 79 . | 72 - . 84 84 - . .'] },
    electro: { name: 'Electrónica', bpm: 124, lead: 'sinte', comp: 'pad', chop: '..x...x...x...x.', bass: '..1...1...1...8.',
      kit: { bombo: 'X...X...X...X...', palmas: '....x.......x...', plato: '..X...X...X...X.', chaj: 'x.xxx.xxx.xxx.xx' },
      A: ['F G Am Am F G C C', '72 . 77 . 81 . 77 81 | 74 . 79 . 83 . 79 83 | 76 . 81 . 84 . 81 84 | 88 - 86 - 84 - 81 - | 72 . 77 . 81 . 77 81 | 74 . 79 . 83 . 79 83 | 79 . 84 . 88 . 84 79 | 84 - - - 79 - 76 -'],
      B: ['Am F C G Am F G G', '81 - - 84 - - 88 - | 86 - 84 - 81 - - . | 79 - - 84 - - 88 - | 86 - 83 - 79 - - . | 81 81 . 84 84 . 88 . | 89 89 . 88 88 . 84 . | 86 86 . 83 83 . 79 . | 83 - 86 - 91 - - .'] },
    arcade: { name: 'Videojuego', bpm: 138, lead: 'bits', comp: 'bitarp', chop: 'x.x.x.x.x.x.x.x.', bass: '1.1.8.1.1.1.8.5.',
      kit: { bombo: 'X.....x.X.......', caja: '....x.......x..x', plato: 'x.x.x.x.x.x.x.x.' },
      A: ['C Am F G C Am F G', '84 . 79 . 76 79 84 . | 81 . 76 . 72 76 81 . | 77 81 84 . 81 77 81 . | 79 83 86 . 83 79 83 . | 88 . 84 . 79 84 88 . | 84 . 81 . 76 81 84 . | 89 88 86 84 81 84 81 77 | 79 81 83 86 91 - . .'],
      B: ['F G Em Am F G C C', '81 - 84 81 77 - 81 - | 83 - 86 83 79 - 83 - | 88 86 83 79 76 - 79 - | 84 83 81 76 72 - 76 - | 81 . 81 84 . 84 89 . | 83 . 83 86 . 86 91 . | 88 - 84 - 79 - 76 79 | 84 . 84 . 84 - . .'] },
    calma: { name: 'Tranquila' }
  };
  const KEYS = Object.keys(SONGS), FIESTA = KEYS.filter(k => k !== 'calma'), VOL = [.35, .75, 1.3], RATE = 32000;
  const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = a => a[Math.floor(Math.random() * a.length)], NOTE = { C: 48, D: 50, E: 52, F: 53, G: 43, A: 45, B: 47 };
  const chord = s => { const r = NOTE[s[0]], t = s.includes('m') ? 3 : 4; return { r, n: [r, r + t, r + 7, ...(s.includes('7') ? [r + 10] : [])] }; };

  /* ---------- Instrumentos: cada golpe o nota distinta se calcula una vez y luego solo se copia donde toca ---------- */
  const TAB = new Map(), N = 2048;
  function wave(type, f) { // onda sin armónicos que el sonido no alcanza a llevar, para que no chille
    const top = type === 'sine' ? 1 : Math.max(1, Math.min(24, Math.floor(RATE * .45 / f))), key = type + top; if (TAB.has(key)) return TAB.get(key); const w = new Float32Array(N + 1);
    for (let h = 1; h <= top; h++) { const a = type === 'sine' ? 1 : type === 'sawtooth' ? (h % 2 ? 1 : -1) * .6 / h : h % 2 ? type === 'square' ? 1.1 / h : .81 * (h % 4 === 1 ? 1 : -1) / h / h : 0; if (a) for (let i = 0; i <= N; i++) w[i] += a * Math.sin(2 * Math.PI * h * i / N); }
    TAB.set(key, w); return w;
  }
  function kitOf(mix) {
    let buf; const size = d => { const n = Math.ceil(d * RATE); if (n > buf.length) { const b = new Float32Array(n); b.set(buf); buf = b; } return n; };
    const osc = (type, f, t, d, v, a = .004, det = 0, vib = 0) => {
      const w = wave(type, f), n = size(t + d * 1.7 + .05), k0 = Math.floor(t * RATE), inc = f * 2 ** (det / 1200) * N / RATE, A = a * RATE, H = Math.max(a, d * .6) * RATE, q = Math.exp(-1 / (d * .16 * RATE)); let ph = 0, e = v;
      for (let k = k0; k < n; k++) { const i = k - k0; if (i < A) e = v * i / A; else if (i < H) e = v; else e *= q; const x = ph | 0; buf[k] += e * (w[x] + (w[x + 1] - w[x]) * (ph - x)); ph += vib ? inc * (1 + vib * Math.sin(i / RATE * 34.6)) : inc; if (ph >= N) ph -= N; }
    };
    const ruido = (tipo, f, Q, t, d, v) => {
      const n = size(t + d), k0 = Math.floor(t * RATE), w0 = 2 * Math.PI * f / RATE, al = Math.sin(w0) / 2 / Q, cs = Math.cos(w0), a0 = 1 + al, hp = tipo === 'highpass', b0 = (hp ? (1 + cs) / 2 : al) / a0, b1 = hp ? -(1 + cs) / a0 : 0, b2 = hp ? b0 : -b0, a1 = -2 * cs / a0, a2 = (1 - al) / a0, q = (.0008 / v) ** (1 / (d * RATE)); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, e = v;
      for (let k = k0; k < n; k++) { const x = Math.random() * 2 - 1, y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; buf[k] += y * e; e *= q; }
    };
    const golpe = (f0, f1, t, d, v) => { const n = size(t + d), k0 = Math.floor(t * RATE), S = d * .4 * RATE, r = (f1 / f0) ** (1 / S), q = (.001 / v) ** (1 / (d * RATE)); let f = f0, ph = 0, e = v; for (let k = k0; k < n; k++) { buf[k] += e * Math.sin(ph); ph += 2 * Math.PI * f / RATE; if (k - k0 < S) f *= r; e *= q; } };
    const K = instr(osc, ruido, golpe), done = new Map();
    // toca(instrumento, segundo, ...datos)
    return (name, at, ...a) => { const key = name + a.join(); let b = done.get(key); if (!b) { buf = new Float32Array(0); K[name](...a); done.set(key, b = buf); } const p = Math.round(at * RATE), n = Math.min(b.length, mix.length - p); for (let i = 0; i < n; i++) mix[p + i] += b[i]; };
  }
  const instr = (osc, ruido, golpe) => ({
      bombo: (x, t = 0) => golpe(150, 50, t, .26, x === 'X' ? .75 : .55), caja: (x, t = 0) => { ruido('highpass', 1500, .7, t, .13, .3); golpe(240, 170, t, .1, .25); }, palmas: (x, t = 0) => [0, .012, .026].forEach(d => ruido('bandpass', 1700, 1.2, t + d, .11, .28)),
      plato: (x, t = 0) => ruido('highpass', 7500, .7, t, x === 'X' ? .1 : .04, x === 'X' ? .16 : .1), raspa: (x, t = 0) => ruido('bandpass', 5200, 1.6, t, x === 'X' ? .11 : .045, x === 'X' ? .2 : .14), chaj: (x, t = 0) => ruido('highpass', 6000, .8, t, .05, .09),
      campana: (x, t = 0) => { osc('square', 560, t, .09, .05, .001); osc('square', 845, t, .09, .04, .001); }, conga: (x, t = 0) => golpe(x === 'O' ? 215 : 300, x === 'O' ? 180 : 270, t, x === 'O' ? .22 : .12, .3),
      bajo: (m, d, t = 0) => { osc('triangle', hz(m), t, d, .42, .008); osc('sine', hz(m), t, d, .2, .008); },
      acordeon: (m, d, t = 0) => { osc('sawtooth', hz(m), t, d, .05, .025, -8); osc('sawtooth', hz(m), t, d, .05, .025, 8); osc('square', hz(m), t, d, .03, .025); }, flauta: (m, d, t = 0) => { osc('sine', hz(m), t, d, .15, .035, 0, .008); osc('triangle', hz(m), t, d, .05, .035); ruido('bandpass', hz(m) * 2, 4, t, .06, .05); },
      punteo: (m, d, t = 0) => { osc('triangle', hz(m), t, Math.min(d, .28), .16, .003); osc('sine', hz(m + 12), t, .12, .06, .002); }, metales: (m, d, t = 0) => { osc('sawtooth', hz(m), t, d, .07, .018, -6); osc('sawtooth', hz(m), t, d, .07, .018, 7); osc('sawtooth', hz(m - 12), t, d, .04, .018); }, sinte: (m, d, t = 0) => [-14, 0, 14].forEach(x => osc('sawtooth', hz(m), t, d, .045, .01, x)), bits: (m, d, t = 0) => osc('square', hz(m), t, d * .8, .085, .002),
      organo: (n, i, t = 0) => n.forEach(m => { osc('square', hz(m + 12), t, .1, .028, .004); osc('sine', hz(m + 24), t, .1, .03, .004); }), charango: (n, i, t = 0) => (i % 2 ? n.slice().reverse() : n).forEach((m, k) => osc('triangle', hz(m + 24), t + k * .009, .13, i % 4 ? .035 : .055, .002)), teclas: (n, i, t = 0) => n.forEach(m => { osc('triangle', hz(m + 12), t, .3, .05, .005); }), piano: (n, i, t = 0) => { const m = n[[0, 2, 1, 2, 0, 1][i % 6]]; [12, 24].forEach(x => { osc('triangle', hz(m + x), t, .16, .09, .002); osc('sine', hz(m + x + 12), t, .08, .03, .002); }); }, pad: (n, i, t = 0) => n.forEach(m => [-10, 10].forEach(x => osc('sawtooth', hz(m + 12), t, .2, .022, .01, x))), bitarp: (n, i, t = 0) => osc('square', hz(n[i % 3] + 12), t, .07, .04, .002)
  });
  async function schedule(mix, k) {
    const S = SONGS[k], play = kitOf(mix), st = 60 / S.bpm / 4; let bar = 0;
    for (const [part, turn] of [['A', 0], ['B', 1], ['A', 2]]) {
      const cs = S[part][0].split(' ').map(chord), mel = L(S[part][1]);
      for (const [b, h] of cs.entries()) {
        await new Promise(f => setTimeout(f)); // un respiro por compás: la pantalla no se traba
        const t0 = bar * 16 * st, at = i => t0 + i * st; let n = 0;
        for (const d in S.kit) if (!(turn === 0 && b < 2 && ['campana', 'palmas', 'conga'].includes(d))) [...S.kit[d]].forEach((x, i) => x !== '.' && play(d, at(i), x));
        if (b === 7) [10, 12, 13, 14, 15].forEach(i => play(S.kit.conga ? 'conga' : S.kit.caja ? 'caja' : 'palmas', at(i), i % 2 ? 'O' : 'o')); // remate al cerrar cada parte
        [...S.bass].forEach((x, i) => { if (x !== '.') { const len = S.bass.slice(i + 1).search(/[^.]/); play('bajo', at(i), (h.r < 45 ? h.r : h.r - 12) + { 1: 0, 3: 4, 5: 7, 8: 12 }[x], Math.min(len < 0 ? 15 - i : len + 1, 6) * st * .85); } });
        [...S.chop].forEach((x, i) => x !== '.' && play(S.comp, at(i), h.n, n++ % 12));
        mel[b].forEach((x, i) => { if (!/\d/.test(x)) return; let d = 1; while (mel[b][i + d] === '-') d++; play(S.lead, at(i * 2), +x, d * 2 * st * .9); if (turn === 2) play(S.lead, at(i * 2), +x - 12, d * 2 * st * .7); });
        bar++;
      }
    }
  }

  /* ---------- Tranquila: acordes largos, arpa y flauta, con aire andino ---------- */
  const PIECES = [
    { bars: [[45, 60, 64, 67], [41, 60, 64, 69], [48, 60, 64, 67], [43, 59, 62, 67]], tune: [69, 72, 74, 76, 79, 81] },
    { bars: [[50, 57, 61, 66], [47, 57, 62, 66], [43, 59, 62, 66], [45, 57, 61, 64]], tune: [66, 69, 71, 74, 76, 78] },
    { bars: [[52, 59, 62, 67], [48, 59, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66]], tune: [67, 71, 74, 76, 79, 83] }
  ], BAR = 7.2;
  function calm(c, out) {
    const f = c.createBiquadFilter(), echo = c.createDelay(2), fb = c.createGain(), wet = c.createGain(); f.type = 'lowpass'; f.frequency.value = 2200; f.connect(out); echo.delayTime.value = BAR / 16 * 1.5; fb.gain.value = .42; wet.gain.value = .5; echo.connect(fb).connect(echo); echo.connect(wet).connect(f);
    const voice = (type, m, t, d, v, rise, to = [f]) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz(m); o.detune.value = Math.random() * 8 - 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.setTargetAtTime(0, t + Math.max(rise, d * .55), d * .2); o.connect(g); to.forEach(x => g.connect(x)); o.start(t); o.stop(t + d * 1.7 + rise); return o; };
    for (let bar = 0, last = 2; bar < 12; bar++) {
      const t = bar * BAR, P = PIECES[Math.floor(bar / 4)], [bass, ...ch] = P.bars[bar % 4], step = BAR / 8;
      voice('sine', bass, t, BAR, .16, .5); ch.forEach(m => { voice('triangle', m, t, BAR * 1.05, .035, 2); voice('sine', m + 12, t + .4, BAR, .012, 2.6); });
      ch.concat(ch[1] + 12, ch[2], ch[1]).forEach((m, i) => { if (i && Math.random() < .75) voice('sine', m + 12, t + i * step, 1.7, .04, .02, [f, echo]); });
      if (bar % 4 !== 3) { let at = t + step * rnd([1, 2, 3]); for (let n = 3; n--;) { last = Math.max(0, Math.min(P.tune.length - 1, last + rnd([-2, -1, -1, 1, 1, 2]))); voice('sine', P.tune[last], at, n ? 1.1 : 2.2, .045, .22, [f, echo]); at += step * rnd([1, 2]); } }
    }
  }

  /* ---------- Preparar y tocar ---------- */
  const secsOf = k => k === 'calma' ? 12 * BAR : 24 * 240 / SONGS[k].bpm, ready = new Map();
  async function make(k, c) {
    const secs = secsOf(k), tail = k === 'calma' ? 6 : 1, len = Math.ceil((secs + tail) * RATE), n = Math.round(secs * RATE), b = c.createBuffer(1, n, RATE), y = b.getChannelData(0); let x;
    if (k === 'calma') { const off = new (root.OfflineAudioContext || root.webkitOfflineAudioContext)(1, len, RATE); calm(off, off.destination); x = (await off.startRendering()).getChannelData(0); } else await schedule(x = new Float32Array(len), k);
    y.set(x.subarray(0, n));
    for (let i = n; i < x.length; i++) y[i - n] += x[i]; // lo que queda sonando al final entra al principio: no se nota la vuelta
    let s = 0, pk = 0; for (let i = 0; i < n; i++) { s += y[i] * y[i]; pk = Math.max(pk, Math.abs(y[i])); } const v = Math.min((k === 'calma' ? .07 : .1) / Math.sqrt(s / n), .72 / pk); for (let i = 0; i < n; i++) y[i] *= v; return b; // todos al mismo volumen
  }
  const song = k => { if (!ready.has(k)) { while (ready.size > 1) ready.delete(ready.keys().next().value); ready.set(k, make(k, ctx).catch(() => { ready.delete(k); return null; })); } return ready.get(k); };
  let ctx, out, cur = null, want = '', level = 0, low = 1, list = [], timer, now = '', tell = () => {};
  const fade = (g, v, s) => { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(v, ctx.currentTime, s); };
  const quit = () => { clearTimeout(timer); if (cur) { const c = cur; cur = null; fade(c.g, 0, .25); c.s.stop(ctx.currentTime + 1.5); } now = ''; };
  async function play(k, auto) {
    const id = want, b = await song(k); if (id !== want || !b) return; quit(); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.connect(g).connect(out); s.start(); cur = { s, g }; now = k; tell();
    if (auto) { const nxt = after(k); timer = setTimeout(() => want === id && play(nxt, true), secsOf(k) * 1000 - 300); setTimeout(() => want === id && song(nxt), 8000); } // deja listo el que sigue
  }
  const after = k => { if (!list.length) { do list = FIESTA.slice().sort(() => Math.random() - .5); while (list[0] === k); } return list.shift(); };
  const Music = {
    KEYS, FIESTA, VOL, name: k => SONGS[k]?.name || '', now: () => now, set onsong(f) { tell = f; }, make, secsOf,
    // Se llama en cada cambio de pantalla. what: un tema, 'mix' (van cambiando) u 'off'.
    set(c, on, what, vol) {
      const v = on && c && what !== 'off' ? VOL[vol] ?? VOL[1] : 0; if (!v && !ctx) return; if (!ctx) { ctx = c; out = c.createGain(); out.gain.value = 0; out.connect(c.destination); }
      if (v !== level) { level = v; fade(out, v * low, v ? .3 : .15); } const w = v ? what : ''; if (w === want) return;
      want = w; if (!w) return quit(); play(w === 'mix' ? after(now) : w, w === 'mix');
    },
    next() { if (want === 'mix') { clearTimeout(timer); want = ''; const k = after(now); want = 'mix'; play(k, true); } },
    // Baja mientras habla la voz, para que se entienda.
    duck(on) { low = on ? .25 : 1; if (ctx && level) fade(out, level * low, on ? .12 : .5); },
    playing: () => !!cur && level > 0
  };
  root.Music = Music;
})(this);
