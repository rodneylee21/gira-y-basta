// Lee las preguntas en voz alta en la pantalla grande (o en un celular, si no hay TV o la TV no puede hablar), con la voz en español que ya trae el navegador. No usa ningún servicio de fuera.
(function (root) {
  const syn = root.speechSynthesis, blank = (t, fill) => t.replace(/\s*_{2,}\s*/g, fill ? ` ${fill} ` : ', espacio en blanco, ').replace(/[ ,]+([.?!]|$)/g, '$1'), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join('; ') + '; o ' + a[a.length - 1];
  let last = '', turn = 0, onTalk = () => {}, onState = () => {}, keep, bad = '', woken = false, spoke = false; const dead = !syn || !root.SpeechSynthesisUtterance;
  // bad: 'toque' si el navegador espera que toquen la pantalla, 'mudo' si se le pidió hablar y no lo hizo.
  const ORDER = [/^es[-_]EC/i, /^es[-_](419|MX|US|CO|PE)/i, /^es[-_](?!ES)/i, /^es/i];
  function pickVoice() { const all = syn.getVoices(); for (const r of ORDER) { const l = all.filter(v => r.test(v.lang)); if (l.length) return l.find(v => /natural|google|neural/i.test(v.name)) || l[0]; } return all.length ? null : undefined; } // null: hay voces, pero ninguna en español (por ahora: algunas llegan tarde)
  const ok = () => !dead && !bad && pickVoice() !== null, fail = why => { bad = why; last = ''; stop(); onState(why); };
  // Qué se lee en cada pantalla: [identificador, texto]. Solo lo que ya se ve en la TV.
  const TEAM = ['Rojo', 'Azul', 'Verde', 'Morado'], and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  function winner(S) {
    const top = (l, f) => { const m = Math.max(...l.map(f)); return l.filter(x => f(x) === m); }; if (!S.players.length) return '';
    const w = S.pot?.won, pot = w?.length ? ` ${and(w.map(x => x.name))} ${w.length > 1 ? 'se reparten' : 'se lleva'} el pozo.` : '';
    if (S.cfg.teams) { const T = [...new Set(S.players.map(p => p.team))].map(t => { const l = S.players.filter(p => p.team === t); return { t, s: Math.round(l.reduce((n, p) => n + p.score, 0) / l.length) }; }), l = top(T, x => x.s); return (l.length > 1 ? '¡Empate entre equipos!' : `¡Gana el equipo ${TEAM[l[0].t]}!`) + pot; }
    const l = top(S.players, p => p.score); return (l.length > 1 ? '¡Empate en la cima!' : `¡Gana ${l[0].name}!`) + pot;
  }
  function line(S) {
    const p = S.phase, id = `${S.code}${S.round}${S.mode}${p}`, nm = x => (S.players || []).find(q => q.id === x)?.name || '', unit = u => S.cfg.teams ? 'el equipo ' + TEAM[u.id] : nm(u.id), say = (t, k = '', wait = 0) => t ? [id + k, t, wait] : null;
    // Para todos los juegos
    if (p === 'final') return say(winner(S));
    if (p === 'pot') return say('¿Quieres apostar? Responde en tu celular.');
    if (p === 'gintro') return say('¡Hora de los resultados!');
    if (p === 'ready') return say(nm(S.turn) && `Le toca girar a ${nm(S.turn)}`, S.rain?.k);
    if (p === 'review') { const c = S.cats[S.review.i]; return say(`Revisen: ${c.name}, con ${S.letter}`, S.review.i); }
    // Preguntas con opciones
    if (p === 'play' && S.q) return say(`${S.q.text} ${list(S.q.options)}.`);
    if (p === 'reveal' && S.q) return S.q.correct < 0 ? null : say((S.grade ? S.q.text + ' ' : '') + (S.star ? `${S.star.name} respondió: ` : 'La respuesta es: ') + S.q.options[S.q.correct]);
    // El último en pie
    if (p === 'tintro') return say('El último en pie. ¡Listos los dedos!');
    if (p === 'tread') return say(S.la.text, S.la.k);
    if (p === 'tout') return say(`Era: ${S.la.options[S.la.correct]}`, S.la.k);
    if (p === 'tend') { const w = S.la.win.map(nm).filter(Boolean); return say(w.length > 1 ? `Empate. Quedaron en pie ${and(w)}` : w.length && `¡${w[0]} es el último en pie!`); }
    // ¡Casi, casi!
    if (p === 'nask') return say(`${S.ne.name} está escribiendo la pregunta`);
    if (p === 'nplay') return say(S.ne.text);
    if (p === 'nbet') return say('Hagan sus apuestas. ¿Qué cifra está más cerca?');
    if (p === 'nreal') return say(`${S.ne.name}, pon la cifra real`);
    if (p === 'nshow') return S.ne.n === null ? null : say(`La cifra es ${String(S.ne.n).replace('.', ',')} ${S.ne.unit === 'año' ? '' : S.ne.unit || ''}`, '', S.ne.vals.length ? 4400 : 0); // después del conteo
    // 100 personas dicen
    if (['buzz', 'splay'].includes(p) && S.sv) return [`${S.code}${S.round}sv`, S.sv.text];
    if (p === 'steal') return say(`¡Puede robar ${unit(S.sv.units[S.sv.to])}!`);
    if (p === 'sreveal') return S.sv.units[S.sv.winner] ? say(`Puntos para ${unit(S.sv.units[S.sv.winner])}`) : null;
    // Completa la frase
    if (p === 'jwrite') return say(blank(S.jo.text));
    if (p === 'jread') return say(S.jo.k ? S.jo.opts[S.jo.k].t : blank(S.jo.text, S.jo.opts[0].t), S.jo.k);
    if (p === 'jvote') return say('¿Cuál es la más chistosa? Voten en su celular.');
    if (p === 'jend') { const w = S.jo.win.map(i => S.jo.opts[i]); return w.length ? say(w.length > 1 ? '¡Empate en risas!' : `La más chistosa es la de ${and(w[0].by)}: ${w[0].t}`) : null; }
    // Mentiroso
    if (p === 'lwrite') return say(blank(S.li.text));
    if (p === 'lvote') return say(`¿Cuál es la verdad? ${list(S.li.opts.map(o => o.t))}.`);
    if (p === 'lshow') { const o = S.li.opts[S.li.show]; return say(o.by?.length ? `¡Mentira de ${and(o.by)}!` : '¡Mentira del juego!', S.li.k, 1300); }
    if (p === 'lend') return say(`La verdad es: ${S.li.opts.find(o => o.ok)?.t}`);
    // El impostor
    if (p === 'ilook') return say(`Miren su palabra en secreto. Tema: ${S.sp.cat}`);
    if (p === 'idraw') return say(S.sp.half > 1 ? '¡Terminen su dibujo!' : `¡Todos a dibujar! El tema es ${S.sp.cat}. Alguien no sabe qué es.`, S.sp.half);
    if (p === 'ishow') return say('¡Miren los dibujos de todos!');
    if (p === 'iclue') return say(`Una pista, ${nm(S.sp.turn)}`, S.sp.k);
    if (p === 'ivote') return say(S.sp.ink ? '¿Qué dibujo no encaja? Voten por el impostor.' : '¿Quién es el impostor? Voten en su celular.');
    if (p === 'ilast') return say(`¡Atraparon a ${S.sp.name}! Última oportunidad: ¿cuál era la palabra?`);
    if (p === 'ireveal') return say(`${S.sp.caught ? S.sp.right ? `¡${S.sp.name} adivinó la palabra!` : `¡Atraparon a ${S.sp.name}!` : `¡${S.sp.name} les engañó!`} La palabra era: ${S.sp.word}`);
    // Dibuja y adivina, y Foto misteriosa
    if (p === 'play' && S.dr) return say(`Dibuja ${S.dr.name}. ${S.dr.cat ? `El tema es ${S.dr.cat}. ` : ''}¿Qué es?`);
    if (p === 'dreveal') return say(`Era: ${S.dr.word}`);
    if (p === 'fguess') return say(`¿Qué o quién sale en la foto? ${S.fo.theme}`);
    if (p === 'freveal') return say(`Era: ${S.fo.word}`);
    // Rosco, Lluvia de palabras y Basta
    if (p === 'intro' && S.ros) return say(`Turno de ${unit(S.ros.units[S.ros.k])}`.replace('de el', 'del'), S.ros.k);
    if (p === 'play' && S.ros) { const R = S.ros; return R.turns ? R.q ? say(`Con la ${R.letters[R.q.i]}. ${R.q.text}`, `${R.k}-${R.q.i}`) : null : say('¡A completar el rosco! Lean la pista en su celular.'); }
    if (p === 'rreview') return say('Revisen las respuestas');
    if (p === 'play' && S.rain) return say(`${S.rain.cat}, con ${S.letter}`, S.rain.k);
    if (p === 'wreview') return say('Califiquen las palabras del rival', S.rain.g?.i);
    if (p === 'play' && S.cats?.length) return say(S.mode === 'quick' ? `${S.cats[0].name}, con ${S.letter}` : `Todo con la ${S.letter}. ${and(S.cats.map(c => c.name))}`);
    if (p === 'grace') return say(S.basta && nm(S.basta) ? `¡${nm(S.basta)} dijo basta!` : '¡Basta!');
    return null;
  }
  function stop() { turn++; if (!dead) syn.cancel(); onTalk(false); }
  function say(text, wait = 0) {
    if (!ok()) return; stop(); const n = turn, clean = text.replace(/\p{Extended_Pictographic}/gu, '');
    const go = again => {
      if (n !== turn) return; const u = keep = new root.SpeechSynthesisUtterance(clean), v = pickVoice(); let on = false, done = false; u.lang = v?.lang || 'es-MX'; if (v) u.voice = v; u.rate = 1.2;
      const mine = () => n === turn && keep === u, end = () => { done = true; if (mine()) onTalk(false); };
      u.onstart = () => { on = spoke = true; if (!mine()) return; onTalk(true); setTimeout(end, 5000 + clean.length * 120); }; // por si el navegador nunca avisa que terminó
      u.onend = () => { on = true; end(); };
      u.onerror = e => { if (!mine()) return; end(); if (e.error === 'not-allowed') fail('toque'); else if (!['interrupted', 'canceled'].includes(e.error)) retry(); };
      const retry = () => { if (!mine()) return; keep = null; if (again) { syn.cancel(); setTimeout(go, 120, false); } else fail('mudo'); };
      syn.resume?.(); syn.speak(u); setTimeout(() => { if (!on && !done && mine()) retry(); }, 3000); // no arrancó: se prueba otra vez y, si tampoco, que lea otra pantalla
    };
    setTimeout(go, 80 + wait, true); // tras cancelar, algunos navegadores necesitan un respiro
  }
  root.Voice = {
    line, say, stop, ok, set talk(f) { onTalk = f; }, set state(f) { onState = f; },
    // Con cada toque o tecla: los navegadores solo dejan hablar después de uno, y el iPhone pide además que la primera voz salga en ese toque.
    wake() {
      if (dead) return; const was = bad; if (bad === 'toque' || !woken) bad = ''; woken = true;
      if (!spoke && !syn.speaking && !syn.pending) { const u = new root.SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'es-MX'; u.onstart = () => { spoke = true; }; syn.speak(u); }
      if (was !== bad) onState('');
    },
    again() { bad = ''; },
    // Se llama en cada cambio de pantalla: lee una sola vez cada cosa y se calla al salir del juego.
    update(S, on) { if (!on || !S || S.phase === 'lobby') { if (last) { last = ''; stop(); } return; } const x = line(S); if (x && x[0] !== last && ok()) { last = x[0]; say(x[1], x[2]); } }
  };
  if (!dead) { syn.getVoices(); syn.addEventListener?.('voiceschanged', () => onState('')); }
})(typeof window === 'undefined' ? globalThis : window);
