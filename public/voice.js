// La pantalla grande lee las preguntas en voz alta, con la voz en español que ya trae el navegador. No usa ningún servicio de fuera.
(function (root) {
  const syn = root.speechSynthesis, blank = (t, fill) => t.replace(/\s*_{2,}\s*/g, fill ? ` ${fill} ` : ', espacio en blanco, ').replace(/[ ,]+([.?!]|$)/g, '$1'), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join('; ') + '; o ' + a[a.length - 1];
  let last = '', dead = !syn || !root.SpeechSynthesisUtterance, turn = 0, onTalk = () => {};
  const ORDER = [/^es[-_]EC/i, /^es[-_](419|MX|US|CO|PE)/i, /^es[-_](?!ES)/i, /^es/i];
  function pickVoice() { const all = syn.getVoices(); for (const r of ORDER) { const l = all.filter(v => r.test(v.lang)); if (l.length) return l.find(v => /natural|google|neural/i.test(v.name)) || l[0]; } return all.length ? null : undefined; }
  // Qué se lee en cada pantalla: [identificador, texto]. Solo lo que ya se ve en la TV.
  function line(S) {
    const p = S.phase, id = `${S.code}${S.round}${S.mode}`;
    if (p === 'play' && S.q) return [id + 'q', `${S.q.text} ${list(S.q.options)}.`];
    if (p === 'reveal' && S.q) return S.q.correct < 0 ? null : [id + 'a', (S.star ? `${S.star.name} respondió: ` : 'La respuesta es: ') + S.q.options[S.q.correct]];
    if (p === 'tread') return [id + 't' + S.la.k, S.la.text];
    if (p === 'nplay') return [id + 'n', S.ne.text];
    if (['buzz', 'splay'].includes(p) && S.sv) return [id + 's', S.sv.text];
    if (p === 'jwrite') return [id + 'j', blank(S.jo.text)];
    if (p === 'jread') return [id + 'j' + S.jo.k, blank(S.jo.text, S.jo.opts[S.jo.k].t)];
    if (p === 'lwrite') return [id + 'l', blank(S.li.text)];
    if (p === 'play' && S.ros) { const R = S.ros; return R.turns && R.q ? [`${id}r${R.k}-${R.q.i}`, `Con la ${R.letters[R.q.i]}. ${R.q.text}`] : null; }
    if (p === 'play' && S.rain) return [`${id}w${S.rain.k}`, `${S.rain.cat}, con ${S.letter}`];
    if (p === 'play' && S.cats?.length) return [id + 'c', S.mode === 'quick' ? `${S.cats[0].name}, con ${S.letter}` : `Todo con la ${S.letter}`];
    return null;
  }
  function stop() { turn++; if (!dead) syn.cancel(); onTalk(false); }
  function say(text) {
    if (dead) return; stop(); const v = pickVoice(), n = turn; if (v === null) { dead = true; return; } // hay voces, pero ninguna en español
    setTimeout(() => { // tras cancelar, algunos navegadores necesitan un respiro
      if (n !== turn) return; const u = new root.SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}/gu, '')); u.lang = v?.lang || 'es-MX'; if (v) u.voice = v; u.rate = 1.2;
      u.onstart = () => n === turn && onTalk(true); u.onend = () => n === turn && onTalk(false);
      u.onerror = e => { if (n === turn) onTalk(false); if (['language-unavailable', 'voice-unavailable', 'synthesis-unavailable'].includes(e.error)) dead = true; }; syn.speak(u);
    }, 80);
  }
  root.Voice = {
    line, say, stop, ok: () => !dead && pickVoice() !== null, set talk(f) { onTalk = f; },
    // Se llama en cada cambio de pantalla: lee una sola vez cada cosa y se calla al salir del juego.
    update(S, on) { if (!on || !S || ['lobby', 'final', 'pot'].includes(S.phase)) { if (last) { last = ''; stop(); } return; } const x = line(S); if (x && x[0] !== last) { last = x[0]; say(x[1]); } }
  };
  if (!dead) syn.getVoices();
})(typeof window === 'undefined' ? globalThis : window);
