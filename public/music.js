// Música de fondo suave para la pantalla grande. Se genera en el momento: no usa archivos ni canciones con derechos.
(function (root) {
  // Cada pieza: cuatro acordes (notas MIDI: bajo y tres voces) y las notas de la melodía, pentatónicas, con aire andino.
  const PIECES = [
    { bars: [[45, 60, 64, 67], [41, 60, 64, 69], [48, 60, 64, 67], [43, 59, 62, 67]], tune: [69, 72, 74, 76, 79, 81] },
    { bars: [[50, 57, 61, 66], [47, 57, 62, 66], [43, 59, 62, 66], [45, 57, 61, 64]], tune: [66, 69, 71, 74, 76, 78] },
    { bars: [[52, 59, 62, 67], [48, 59, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66]], tune: [67, 71, 74, 76, 79, 83] }
  ];
  const BAR = 7.2, LEVELS = [.45, 1.1, 0], hz = m => 440 * 2 ** ((m - 69) / 12), rnd = a => a[Math.floor(Math.random() * a.length)];
  let ctx, out, echo, next = 0, bar = 0, last = 2, timer = null, level = 0, low = 1;
  function voice(type, m, t, d, v, rise, to = [out]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz(m); o.detune.value = Math.random() * 8 - 4;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.setTargetAtTime(0, t + Math.max(rise, d * .55), d * .2);
    o.connect(g); to.forEach(x => g.connect(x)); o.start(t); o.stop(t + d * 1.7 + rise); return o;
  }
  function flute(m, t, d, v) { const o = voice('sine', m, t, d, v, .22, [out, echo]), l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = 4.6; g.gain.value = 9; l.connect(g).connect(o.detune); l.start(t + .3); l.stop(t + d * 1.7 + .3); }
  function writeBar(t) {
    const P = PIECES[Math.floor(bar / 16) % PIECES.length], [bass, ...ch] = P.bars[bar % 4], step = BAR / 8;
    voice('sine', bass, t, BAR, .16, .5); ch.forEach(m => { voice('triangle', m, t, BAR * 1.05, .035, 2); voice('sine', m + 12, t + .4, BAR, .012, 2.6); });
    ch.concat(ch[1] + 12, ch[2], ch[1]).forEach((m, i) => { if (i && Math.random() < .75) voice('sine', m + 12, t + i * step, 1.7, .04, .02, [out, echo]); }); // arpegio, como un arpa lejana
    if (bar % 4 !== 3 && Math.random() < .75) { let at = t + step * rnd([1, 2, 3]); for (let n = 2 + Math.floor(Math.random() * 2); n--;) { last = Math.max(0, Math.min(P.tune.length - 1, last + rnd([-2, -1, -1, 1, 1, 2]))); flute(P.tune[last], at, n ? 1.1 : 2.2, .045); at += step * rnd([1, 2]); } }
    bar++;
  }
  function build(c) {
    ctx = c; out = c.createGain(); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200; out.gain.value = 0; out.connect(f).connect(c.destination);
    echo = c.createDelay(2); const g = c.createGain(), wet = c.createGain(); echo.delayTime.value = BAR / 16 * 1.5; g.gain.value = .42; wet.gain.value = .5; echo.connect(g).connect(echo); echo.connect(wet).connect(out);
  }
  const pump = () => { if (ctx.state !== 'running') return; if (next < ctx.currentTime) next = ctx.currentTime + .1; while (next < ctx.currentTime + 4) { writeBar(next); next += BAR; } };
  const Music = {
    LEVELS,
    // Se llama en cada cambio de pantalla: enciende, apaga o ajusta sin cortes.
    set(c, on, i) {
      const v = on && c ? LEVELS[i] || 0 : 0; if (!v && !ctx) return; if (!ctx) build(c);
      if (v !== level) { level = v; out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v * low, ctx.currentTime, v ? 1.2 : .25); }
      if (v && !timer) { timer = setInterval(pump, 1000); pump(); } else if (!v && timer) { clearInterval(timer); timer = null; }
    },
    // Baja mientras habla la voz, para que se entienda.
    duck(on) { low = on ? .3 : 1; if (ctx && level) { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(level * low, ctx.currentTime, on ? .15 : .6); } },
    playing: () => !!timer && level > 0,
    render(c, secs, i = 0) { build(c); out.gain.value = LEVELS[i]; for (let t = 0; t < secs; t += BAR) writeBar(t); } // para escucharla o medirla sin conexión
  };
  root.Music = Music;
})(this);
