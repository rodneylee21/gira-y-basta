window.App = { content: null };
{
const $ = s => document.querySelector(s), app = $('#app');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = { get(k) { try { return JSON.parse(localStorage.getItem('gyb-' + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('gyb-' + k) : localStorage.setItem('gyb-' + k, JSON.stringify(v)); } catch {} } };
const COL = ['#d92846', '#0a7186', '#6b2fa0', '#c25400', '#157a43', '#b01e78', '#2456b8', '#8a5a00'];
const TEAM = [['Rojo', '#d92846'], ['Azul', '#2456b8'], ['Verde', '#157a43'], ['Morado', '#6b2fa0']];
const MODES = { mix: ['Mezcla', 'Todos los juegos, uno por ronda'], classic: ['Basta clásico', 'Una letra y todas las categorías. Grita ¡Basta!'], quick: ['Basta ruleta', 'Una letra y una categoría. Rondas rápidas'], trivia: ['Trivia ruleta', 'La ruleta elige el tema. Cuatro opciones'], rosco: ['Rosco de letras', 'Una pista por letra. Cada equipo responde todas las que pueda'], rain: ['Lluvia de palabras', 'Una categoría y una letra. Apunten todas las palabras que puedan'], survey: ['100 personas dicen', 'Adivinen las respuestas más populares. Tres errores y el rival roba'] };
const LEVEL = ['Mixto', 'Fácil', 'Medio', 'Difícil'], lvl = () => S.cfg.level ? ' · ' + LEVEL[S.cfg.level] : '';
const JOK = { double: 'Comodín: puntos dobles', flash: 'Comodín: ronda relámpago', steal: 'Comodín: el mejor roba 100 puntos' };
const STK = ['Jajaja', '¡Eso!', '¡Uy!', 'Trampa', '¡Dale!', 'GG'];
let S = null, key = '', page = 'home', me = store.get('me') || { name: '', av: Math.floor(Math.random() * 12) }, end = 0, net, screen = 'join', mute = store.get('mute'), joined = false, draftT, lastSec = -1, spinT = [], lastRos = '';

/* ---------- Sonido y vibración ---------- */
let ac; const beep = (f, d = .08, type = 'triangle', v = .12, at = 0) => { if (mute || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
const tune = (...n) => n.forEach((f, i) => beep(f, .16, 'triangle', .14, i * .1)), buzz = p => { try { navigator.vibrate?.(p); } catch {} };
addEventListener('pointerdown', () => { try { ac ||= new AudioContext(); ac.resume(); } catch {} });

/* ---------- Dibujos ---------- */
const face = i => { const c = COL[i % 8], e = i % 3, m = i % 4, b = ['M50 8C78 8 92 30 92 56S76 94 50 94 8 82 8 56 22 8 50 8', 'M18 20Q50 2 82 20Q98 55 84 88Q50 100 16 88Q2 55 18 20', 'M50 6L88 32Q98 62 78 90Q50 98 22 90Q2 62 12 32'][Math.floor(i / 4) % 3];
  const eye = x => `<circle cx="${x}" cy="46" r="${e === 1 ? 14 : 11}" fill="#fff"/><circle cx="${x + 2}" cy="48" r="5.5" fill="#2b1038"/>`;
  return `<svg class="av" viewBox="0 0 100 100" aria-hidden="true">${i % 2 ? `<path d="M24 24L14 2L40 14M76 24L86 2L60 14" fill="${c}"/>` : `<path d="M50 12Q46 0 58 1" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`}<path d="${b}" fill="${c}"/><path d="M14 70Q50 100 86 70Q82 90 74 91Q50 98 26 91Q17 88 14 70" fill="#0002"/>${e === 2 ? eye(50) : eye(33) + eye(67)}${['<path d="M34 68Q50 84 66 68" stroke="#2b1038" stroke-width="5" fill="none" stroke-linecap="round"/>', '<path d="M32 66H68Q64 86 50 86T32 66" fill="#2b1038"/><path d="M38 66H62V72H38" fill="#fff"/>', '<circle cx="50" cy="74" r="8" fill="#2b1038"/>', '<path d="M34 72L42 66L50 74L58 66L66 72" stroke="#2b1038" stroke-width="5" fill="none" stroke-linejoin="round"/>'][m]}</svg>`; };
const pt = (r, a) => { a = (a - 90) * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2); };
function ring(items, R, r0, cls) {
  const n = items.length, s = 360 / n, one = n === 1, arc = 2 * Math.PI * (R - 8) / n;
  return `<g class="${cls}">` + items.map((t, i) => { const len = R - r0 - 12, L = String(t), single = L.length === 1, sp = [...L.matchAll(/ /g)].map(m => m.index).sort((a, b) => Math.abs(a - L.length / 2) - Math.abs(b - L.length / 2))[0], ls = L.length > 9 && sp ? [L.slice(0, sp), L.slice(sp + 1)] : [L], fs = single ? Math.min(R * .2, arc * .8) : Math.min(13, arc * .62 / ls.length, len / (Math.max(...ls.map(x => x.length)) * .54));
    const mid = (i + .5) * s, y = single ? -(R - fs * .85) : 0, col = COL[(i === n - 1 && n % 8 === 1 ? i + 3 : i) % 8];
    return (one ? `<circle r="${R}" fill="${col}"/>` : `<path d="M0 0L${pt(R, i * s)}A${R} ${R} 0 ${s > 180 ? 1 : 0} 1 ${pt(R, (i + 1) * s)}Z" fill="${col}" stroke="#fff" stroke-width=".8"/>`) +
      (single ? `<text transform="rotate(${mid})" y="${y + fs * .35}" text-anchor="middle" font-size="${fs}">${h(L)}</text>` : ls.map((x, j) => `<text transform="rotate(${mid}) translate(0 ${-(R - 8)}) rotate(90)" y="${fs * (.35 + (j - (ls.length - 1) / 2) * 1.05)}" font-size="${fs}">${h(x)}</text>`).join('')); }).join('') + '</g>';
}
const wheel = ws => { const [a, b] = ws; return `<div class="wheelbox"><svg class="ptr" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 46L2 14Q0 0 20 0T38 14Z" fill="#2b1038"/><circle cx="20" cy="14" r="6" fill="#fff"/></svg><svg class="wheel" viewBox="-108 -108 216 216" role="img" aria-label="Ruleta"><circle r="107" fill="#2b1038"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${pt(103, i * 15).split(' ')[0]}" cy="${pt(103, i * 15).split(' ')[1]}" r="2" fill="#ffc928"/>`).join('')}${b ? ring(b.items, 98, 50, 'w1') + '<circle r="50" fill="#2b1038"/>' + ring(a.items, 47, 14, 'w0') : ring(a.items, 98, 22, 'w0')}<circle r="${b ? 13 : 20}" fill="#fff"/><path d="M0 -8L2.4 -2.6L8 -2.4L3.6 1.2L5 7L0 3.8L-5 7L-3.6 1.2L-8 -2.4L-2.4 -2.6Z" fill="#f0324f" transform="scale(${b ? 1.1 : 1.7})"/></svg></div>`; };
function runWheel() {
  spinT.forEach(clearTimeout); spinT = []; const D = 4200, el = S.total - S.left, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  S.wheels.forEach((w, i) => { const g = $('.w' + i), s = 360 / w.items.length, to = (i ? -1 : 1) * 360 * 6 - (w.target + .5) * s;
    const an = g.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${to}deg)` }], { duration: calm ? 1 : D, easing: 'cubic-bezier(.12,.7,.1,1)', fill: 'forwards' }); an.currentTime = Math.min(el, D); });
  if (!calm) for (let t = 0, g = 60; t < D - el; t += g, g *= 1.085) spinT.push(setTimeout(() => beep(900, .03, 'square', .05), t));
  spinT.push(setTimeout(() => { tune(520, 660, 880); buzz(60); }, Math.max(0, D - el)));
}

/* ---------- Conexión ---------- */
function onMsg(m) {
  if (m.t === 'state') { S = m; end = performance.now() + m.left; joined = true; draw(); }
  else if (m.t === 'joined') { store.set('room', { code: m.code, token: m.token }); page = 'room'; try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} }
  else if (m.t === 'gone') { store.set('room', null); S = null; joined = false; key = ''; if (page === 'room') page = 'home'; if (m.text) toast(m.text); draw(); }
  else if (m.t === 'error') toast(m.text);
  else if (m.t === 'nope') { const e = $('#rs'); if (e) { e.textContent = m.text; beep(220, .12); } }
  else if (m.t === 'sticker') sticker(m);
}
function connect() {
  if (window.DEMO) { App.content = Admin.loadLocal(); const hub = new Engine.Hub(() => App.content, { bots }), c = { send: o => queueMicrotask(() => onMsg(o)) }; return { send: m => hub.handle(c, m) }; }
  let ws, q = [], wait = 500;
  const open = () => {
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.onopen = () => { wait = 500; const r = store.get('room'), want = location.hash.slice(1).toUpperCase(); if (r && (joined || !want || want === r.code || want === 'ADMIN')) ws.send(JSON.stringify({ t: 'rejoin', ...r })); q.splice(0).forEach(m => ws.send(m)); };
    ws.onmessage = e => onMsg(JSON.parse(e.data));
    ws.onclose = () => { if (joined) toast('Reconectando…'); setTimeout(open, wait); wait = Math.min(5000, wait * 1.6); };
  };
  open();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ws.readyState > 1) { wait = 100; } });
  return { send(m) { m = JSON.stringify(m); if (ws.readyState === 1) ws.send(m); else if (!joined) q.push(m); } };
}

/* ---------- Pantallas ---------- */
const P = id => S.players.find(p => p.id === id) || { name: '…', av: 0 };
const dot = p => S.cfg.teams ? ` <small style="color:${TEAM[p.team][1]}">${TEAM[p.team][0]}</small>` : '';
const chip = (p, extra = '') => `<div class="pl ${p.on ? '' : 'off'} ${p.done ? 'done' : ''} ${p.id === S.me ? 'me' : ''}">${face(p.av)}<span>${h(p.name)}${dot(p)}</span>${extra}</div>`;
const people = () => `<div class="players" id="people">${S.players.map(p => chip(p, S.mode === 'classic' ? `<small>${p.fill}/${S.cats.length}</small>` : p.done ? '<small>Listo</small>' : '')).join('')}</div>`;
const home = () => {
  const want = location.hash.slice(1).toUpperCase(), code = /^[A-Z]{4}$/.test(want) ? want : '';
  return `${window.DEMO ? '<div class="demo">Demo con jugadores simulados. Crea una sala para probarla.</div>' : ''}<div class="wrap"><div class="home"><div class="art">${wheel([{ items: ['Animal', 'Música', 'Países', 'Comida', 'Cine', 'Deportes', 'Nombres', 'Historia'] }])}</div>
  <div style="display:grid;gap:14px"><h1>Gira y Basta</h1><div class="card" style="display:grid;gap:14px">
  <label>Tu nombre<input id="name" maxlength="14" autocomplete="nickname" value="${h(me.name)}"></label>
  <div><label>Tu personaje</label><div class="avs">${Array.from({ length: 12 }, (_, i) => `<button data-a="av" data-id="${i}" aria-label="Personaje ${i + 1}" aria-pressed="${me.av === i}">${face(i)}</button>`).join('')}</div></div>
  ${screen === 'join' && !window.DEMO ? `<label>Código de la sala<input id="code" maxlength="4" autocapitalize="characters" autocomplete="off" value="${code}"></label><button class="btn go" data-a="join">¡Entrar a jugar!</button><button class="link" data-a="mk">Crear una sala nueva</button>`
    : `<button class="btn go" data-a="create" data-play="1">Crear sala y jugar</button><button class="btn sky" data-a="create">Usar esto como pantalla grande</button>${window.DEMO ? '' : '<button class="link" data-a="jn">Ya tengo un código</button>'}`}
  </div><button class="link" data-a="admin">Administrar preguntas y ajustes</button></div></div></div>`;
};
const top_ = () => `<div class="top"><div><b>${S.code}</b><span class="grow">${S.phase === 'lobby' ? '' : S.phase === 'final' ? 'Final' : S.phase === 'wreview' ? 'Calificación' : `Ronda ${S.round} de ${S.rounds}`}</span><button data-a="mute" aria-pressed="${!!mute}">${mute ? 'Activar sonido' : 'Silenciar'}</button><button data-a="leave">Salir</button></div></div>`;
const timer = () => `<div class="time" id="time"><i></i></div>`;
const hostbar = () => S.host && !['lobby', 'final', 'closing'].includes(S.phase) ? `<div class="hostbar"><div><button class="btn sm" data-a="end">Terminar juego</button><button class="btn sm" data-a="skip">Siguiente</button></div></div>` : '';
const stk = () => S.me ? `<div class="stk">${STK.map((t, i) => `<button data-a="stk" data-id="${i}">${t}</button>`).join('')}</div>` : '';
function lobby() {
  const url = location.origin + '/#' + S.code, seg = (a, v, cur, l) => `<button data-a="${a}" data-id="${v}" aria-pressed="${v === cur}">${l}</button>`;
  return `<div class="wrap"><div class="lob ${S.host ? 'h' : ''}"><div class="card join"><h3>Código de la sala</h3><div class="code">${S.code}</div>${window.DEMO ? '<p>En la versión en línea aquí sale un QR para que entren tus invitados.</p>' : `<img alt="QR para entrar a la sala" src="/qr.svg?u=${encodeURIComponent(url)}"><p style="overflow-wrap:anywhere">${h(location.host)}</p>`}</div>
  <div style="display:grid;gap:16px">${S.host ? `<div class="card" style="display:grid;gap:14px"><h3>¿A qué jugamos?</h3><div class="modes">${Object.entries(MODES).map(([k, [n, d]]) => `<button data-a="mode" data-id="${k}" aria-pressed="${S.cfg.mode === k}"><b>${n}</b>${d}</button>`).join('')}</div>
    <div><label>Dificultad</label><div class="seg">${[1, 2, 3, 0].map(n => seg('level', n, S.cfg.level, LEVEL[n])).join('')}</div></div>
    <div class="g2"><div><label>Rondas</label><div class="seg">${[3, 6, 9, 12].map(n => seg('rounds', n, S.cfg.rounds, n)).join('')}</div></div><div><label>Equipos</label><div class="seg">${[[0, 'No'], [2, 2], [3, 3], [4, 4]].map(([n, l]) => seg('teams', n, S.cfg.teams, l)).join('')}</div></div></div>${S.cfg.teams && ['rosco', 'rain', 'mix'].includes(S.cfg.mode) ? `<div><label>${S.cfg.mode === 'mix' ? 'Rosco y Lluvia de palabras' : '¿Cómo juegan los equipos?'}</label><div class="seg">${seg('turns', 1, +S.cfg.turns, 'Por turnos')}${seg('turns', 0, +S.cfg.turns, 'Todos a la vez')}</div></div>` : ''}
    <button class="btn go" data-a="start" ${S.players.length ? '' : 'disabled'}>¡Empezar!</button><button class="link" data-a="bot">Agregar jugador de prueba</button></div>` : `<div class="mid" style="display:grid;gap:8px;text-align:center"><h2 class="wait">¡Ya estás dentro!</h2><p>Jugaremos ${MODES[S.cfg.mode][0]}, nivel ${LEVEL[S.cfg.level].toLowerCase()}, ${S.cfg.rounds} rondas. El anfitrión empieza la partida.</p></div>`}
  <div style="display:grid;gap:10px"><h3 style="text-align:center">${S.players.length === 1 ? '1 jugador' : S.players.length + ' jugadores'}</h3><div class="players">${S.players.map(p => chip(p, S.host && p.id !== S.me ? `<button data-a="kick" data-id="${p.id}" aria-label="Quitar a ${h(p.name)}">Quitar</button>` : p.id === S.me && S.cfg.teams ? '<button data-a="team">Cambiar equipo</button>' : '')).join('') || '<p>Esperando a los primeros jugadores…</p>'}</div></div></div></div>${stk()}</div>`;
}
function ready() {
  const mine = S.turn === S.me, p = P(S.turn), R = S.rain, tm = R?.turns ? `<div class="banner" style="background:${TEAM[R.units[R.k].id][1]};font-size:24px">Equipo ${TEAM[R.units[R.k].id][0]}${R.cat ? ': ' + h(R.cat) : ''}</div>` : '';
  return `<div class="wrap mid"><h2>${MODES[S.mode][0]}${lvl()}</h2>${tm}${wheel(S.wheels)}${mine ? '<button class="btn go wide narrow wait" data-a="spin">¡Girar la ruleta!</button>' : `<div class="row" style="justify-content:center">${face(p.av)}<h3>Le toca girar a ${h(p.name)}</h3></div>${S.host ? '<button class="btn sm" data-a="spin">Girar por ' + h(p.name) + '</button>' : ''}`}</div>`;
}
const result = () => S.mode === 'trivia' ? h(S.theme) : S.mode === 'rosco' ? `¡Empezamos por la ${S.letter}!` : S.mode === 'rain' ? `${h(S.rain.cat)} con ${S.letter}` : S.mode === 'quick' ? `${h(S.cats[0].name)} con ${S.letter}` : `¡Con la ${S.letter}!`;
const spin = () => `<div class="wrap mid"><h2>${MODES[S.mode][0]}${lvl()}</h2>${wheel(S.wheels)}<div style="min-height:110px;display:grid;gap:8px;justify-items:center"><h2 class="pop late">${result()}</h2>${S.joker ? `<div class="banner pop late">${JOK[S.joker]}</div>` : ''}</div></div>`;
function words() {
  const p = S.me, quick = S.mode === 'quick', jk = S.joker ? `<b>${JOK[S.joker]}</b>` : '';
  if (!p) return `<div class="wrap mid tv"><div class="row" style="justify-content:center;gap:32px"><div class="letter">${S.letter}</div><div class="secs" style="font-size:min(18vh,20vw)"></div></div>${jk}<div id="call"></div><div class="chips">${S.cats.map(c => `<span>${h(c.name)}</span>`).join('')}</div>${people()}</div>`;
  return `<div class="wrap" style="padding-top:0"><div class="sticky"><div style="margin:0 -16px">${timer()}</div><div class="play" style="padding-top:10px"><div class="letter" style="width:76px;font-size:54px">${S.letter}</div><div style="flex:1"><h3>${quick ? h(S.cats[0].name) + ' con ' + S.letter : 'Todo con la ' + S.letter}</h3>${jk}<div id="call"></div></div><div class="secs"></div></div></div>
  <form id="wf" autocomplete="off"><div class="fields">${S.cats.map((c, i) => `<label id="l-${c.id}">${h(c.name)}<input id="a-${c.id}" data-cat="${c.id}" maxlength="40" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="${i < S.cats.length - 1 ? 'next' : 'done'}" value="${h(S.ans?.[c.id] || '')}"></label>`).join('')}</div>
  <button class="btn go wide" id="basta" style="margin-top:18px" disabled>${quick ? '¡Listo!' : '¡BASTA!'}</button></form>${people()}</div>`;
}
const SH = ['<circle cx="15" cy="15" r="13" fill="#fff"/>', '<path d="M3 3H27V27H3Z" fill="#fff"/>', '<path d="M15 2L29 27H1Z" fill="#fff"/>', '<path d="M15 1L29 15L15 29L1 15Z" fill="#fff"/>'];
function trivia() {
  const rev = S.phase === 'reveal', q = S.q, my = P(S.me), can = S.me && !rev && S.choice === null;
  const msg = !rev ? (S.me && S.choice !== null ? 'Respuesta enviada. ¡Suerte!' : '') : S.me ? (S.choice === q.correct ? `¡Correcto! +${my.gain}` : S.choice === null ? 'Se acabó el tiempo' : 'Esta vez no') : 'Respuesta correcta: ' + h(q.options[q.correct]);
  return `${rev ? '' : timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><div class="row wide between"><b>${h(S.theme)} · ${LEVEL[S.lv]}</b>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<span class="secs" ${rev ? 'hidden' : ''}></span></div><h2>${h(q.text)}</h2><div class="opts">${q.options.map((o, i) => `<button class="opt ${rev ? (i === q.correct ? 'right' : 'dim') : S.choice !== null && S.me && S.choice !== i ? 'dim' : ''} ${S.choice === i ? 'sel' : ''}" data-a="opt" data-id="${i}" ${can ? '' : 'disabled'}><svg viewBox="0 0 30 30" aria-hidden="true">${SH[i]}</svg><span>${h(o)}</span>${rev ? `<b>${q.counts[i]}</b>` : ''}</button>`).join('')}</div>${msg ? `<h2 class="${rev ? 'pop' : ''}">${msg}</h2>` : ''}${rev ? stk() : people()}</div>`;
}
/* ---------- Lluvia de palabras ---------- */
const canRain = () => S.me && S.rain.mine >= 0 && (!S.rain.turns || S.rain.mine === S.rain.k);
const bag = (k, tap) => S.rain.units[k].words.map((w, i) => { const t = h(w.t) + (w.bad ? ` <small>anuló ${h(w.bad)}</small>` : ''), c = `class="wd ${w.bad ? 'no' : ''}"`; return tap ? `<button ${c} data-a="grade" data-u="${k}" data-id="${i}" aria-pressed="${!!w.bad}">${t}</button>` : `<span ${c}>${t}</span>`; });
const rainPlay = () => { const R = S.rain, k = R.turns ? R.k : Math.max(0, R.mine), t = `${h(R.cat)} con ${S.letter}`, jk = S.joker ? `<b>${JOK[S.joker]}</b>` : '';
  return canRain() ? `<div class="wrap" style="padding-top:0"><div class="sticky"><div style="margin:0 -16px">${timer()}</div><div class="play" style="padding-top:10px"><div class="letter" style="width:70px;font-size:48px">${S.letter}</div><div style="flex:1"><h3>${t}</h3>${jk}</div><div class="secs"></div></div></div>
    <form id="lf" autocomplete="off" class="duo" style="grid-template-columns:1fr auto"><input id="la" maxlength="80" aria-label="Escribe una palabra" placeholder="Escribe y envía" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn go" style="min-height:58px">Apuntar</button></form><p id="rs" class="nope" style="text-align:center;min-height:26px;font-weight:800"></p><div class="row"><span class="big" id="ln" style="font-size:44px"></span><b>palabras de ${h(unit(k).name)}</b></div><div class="bag" id="lb"></div></div>`
    : `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><div class="row" style="justify-content:center;gap:28px"><div class="letter">${S.letter}</div><div class="secs" style="font-size:min(18vh,20vw)"></div></div><h2>${t}</h2>${jk}${R.turns ? `<div class="banner" style="background:${unit(k).c};font-size:26px">${h(unit(k).name)}: <span id="ln"></span></div>` : ''}<div class="bag" id="lb" style="justify-content:center"></div></div>`; };
let lastN = 0;
function rainPatch() {
  const R = S.rain, k = R.turns ? R.k : R.mine, open = R.turns || canRain();
  if (open) { const n = R.units[k].n; $('#ln').textContent = n; if (n > lastN) beep(620 + n * 30, .09); lastN = n; $('#lb').innerHTML = bag(k).reverse().join(''); }
  else $('#lb').innerHTML = R.units.map((u, i) => `<span class="wd" style="background:${unit(i).c};color:#fff">${h(unit(i).name)}: ${u.n}</span>`).join('');
}
const tally = () => { const U = S.rain.units.map((u, k) => ({ u, k })).sort((a, b) => b.u.sum - a.u.sum); return `${timer()}<div class="wrap mid"><h2>¡Palabras guardadas!</h2><div class="rank">${U.map(({ u, k }) => `<div class="rk" style="background:${unit(k).c};color:#fff">${h(unit(k).name)}<span class="s">${u.sum}</span><small>+${u.n} en esta ronda</small></div>`).join('')}</div><p>Se califican al terminar todas las rondas.</p>${stk()}</div>`; };
const wreview = () => { const R = S.rain, can = k => !!S.me && R.mine >= 0 && R.mine !== k, pts = R.pts * (R.g.double ? 2 : 1), U = R.units.map((u, k) => ({ u, k })).sort((a, b) => can(b.k) - can(a.k));
  return `${timer()}<div class="wrap"><div style="text-align:center"><h2>${S.me ? 'Califica al rival' : 'Los rivales califican'}</h2><p><b>${h(R.cat)}</b>${R.g.n > 1 ? ` · lista ${R.g.i + 1} de ${R.g.n}` : ''}${R.g.double ? ' · puntos dobles' : ''}</p><p>${S.me ? 'Toca las palabras del rival que no valgan. Toca otra vez para aceptarlas.' : 'Cada equipo revisa en su celular las palabras del otro.'}</p></div><div class="g2">${U.map(({ u, k }) => { const ok = u.words.filter(w => !w.bad).length; return `<section class="card" style="border-top:12px solid ${unit(k).c}"><div class="row between"><h3>${h(unit(k).name)} con ${u.letter}</h3><span class="big" style="font-size:26px">${ok} · ${ok * pts}</span></div>${k === R.mine && S.me ? `<p>${S.cfg.teams ? 'Tu equipo' : 'Tus palabras'}: las califica el rival.</p>` : ''}<div class="bag" style="margin-top:12px">${bag(k, can(k)).join('') || '<p>Ninguna palabra esta vez.</p>'}</div></section>`; }).join('')}</div>${stk()}</div>`; };

/* ---------- 100 personas dicen ---------- */
const board = () => `<div class="board">${S.sv.tiles.map((t, i) => t ? `<div class="tile ${t.open ? 'open' : 'miss'}"><b>${h(t.t)}</b><span>${t.p}</span></div>` : `<div class="tile"><i>${i + 1}</i></div>`).join('')}</div>`;
const strikes = () => `<div class="strikes" role="img" aria-label="${S.sv.strikes} errores">${[0, 1, 2].map(i => `<span class="${i < S.sv.strikes ? 'on' : ''}">✕</span>`).join('')}</div>`;
const svNow = () => S.phase === 'steal' ? S.sv.to : S.sv.k, canSay = () => S.me && S.sv.mine >= 0 && S.sv.mine === svNow();
const svHead = () => `<h2 style="text-align:center">${h(S.sv.text)}</h2>${S.joker ? `<b style="text-align:center">${JOK[S.joker]}</b>` : ''}`;
const buzzer = () => `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${svHead()}${S.me && S.sv.mine >= 0 ? '<button class="buzz" data-a="buzz">¡YO SÉ!</button><p>El primero que toque responde con su equipo.</p>' : `${board()}<h3>¡Toquen el botón en su celular!</h3>`}</div>`;
const splay = () => { const u = unit(svNow()), steal = S.phase === 'steal'; return `${timer()}<div class="wrap ${S.me ? '' : 'tv'}">${svHead()}<div class="row" style="justify-content:center"><div class="banner" style="background:${u.c};font-size:22px;padding:8px 16px">${steal ? '¡Roba ' : 'Responde '}${h(u.name)}${steal ? '!' : ''}</div><div class="secs"></div></div>
  ${canSay() ? `<form id="sf" autocomplete="off" class="duo" style="grid-template-columns:1fr auto"><input id="sa" maxlength="60" aria-label="Tu respuesta" placeholder="${steal ? 'Una sola oportunidad' : 'Tu respuesta'}" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form>` : ''}<p id="rs" role="status" style="text-align:center;min-height:28px;font-weight:800;font-size:20px"></p>${S.me ? '<div class="row svr"><div id="sx"></div><div><span class="big" id="sbank"></span> en juego</div></div>' : ''}<div id="sb"></div>${S.me ? '' : '<div class="row svr"><div id="sx"></div><div><span class="big" id="sbank"></span> en juego</div></div>'}</div>`; };
let lastSv = '';
function svPatch() {
  const V = S.sv, l = V.last, id = S.code + S.round + '-' + V.n; $('#sb').innerHTML = board(); $('#sx').innerHTML = strikes(); $('#sbank').textContent = V.bank;
  if (!l) return;
  $('#rs').innerHTML = l.ok ? `<b class="yes">¡${h(V.tiles[l.i].t)}! ${V.tiles[l.i].p} puntos</b>` : `<b class="nope">${l.text ? `“${h(l.text)}” no está` : 'Se acabó el tiempo'}</b>`;
  if (id === lastSv) return; lastSv = id;
  if (l.ok) tune(660, 990); else { tune(200, 150); buzz(200); const d = document.createElement('div'); d.className = 'bigx'; d.textContent = '✕'; $('#stickers').append(d); setTimeout(() => d.remove(), 900); }
}
const sreveal = () => { const V = S.sv, u = unit(V.winner), pts = V.bank * V.mult * (S.joker === 'double' ? 2 : 1); return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${svHead()}<div class="banner pop" style="background:${u.c}">${V.winner !== V.k ? '¡Robo! ' : ''}${h(u.name)}: +${pts}</div>${board()}${stk()}</div>`; };

/* ---------- Rosco ---------- */
const unit = k => { const u = (S.ros || S.rain || S.sv).units[k]; return S.cfg.teams ? { name: 'Equipo ' + TEAM[u.id][0], c: TEAM[u.id][1] } : { name: P(u.id).name, c: '#2b1038' }; };
const rosco = (k, cur = true) => { const u = S.ros.units[k], L = S.ros.letters, n = L.length, r = Math.min(13, 250 / n), { name, c } = unit(k);
  return `<svg class="rosco" viewBox="-108 -108 216 216" role="img" aria-label="${h(name)}: ${u.ok} de ${n}"><circle r="70" fill="${c}"/>${L.map((l, i) => { const [x, y] = pt(90, i * 360 / n).split(' '), on = cur && !u.done && i === u.cur, s = u.st[i]; return `<g transform="translate(${x} ${y})"><circle r="${on ? r + 4 : r}" fill="${on ? '#fff' : ['#0a7186', '#157a43', '#b3173a'][s]}" ${on ? 'stroke="#2b1038" stroke-width="4"' : ''}/><text text-anchor="middle" y="${r * .4}" font-size="${r * 1.15}" style="fill:${on ? '#2b1038' : '#fff'}">${l}</text>${s === 2 ? `<path d="M${-r} ${r}L${r} ${-r}" stroke="#fff" stroke-width="2"/>` : ''}</g>`; }).join('')}<text text-anchor="middle" y="8" font-size="52">${u.ok}</text><text text-anchor="middle" y="32" font-size="${Math.min(16, 210 / name.length)}">${h(name)}</text></svg>`; };
const roscos = () => { const R = S.ros; return R.turns ? rosco(R.k) : !S.me && R.units.length <= 4 ? `<div class="multi">${R.units.map((_, k) => rosco(k)).join('')}</div>` : R.mine >= 0 && S.me ? rosco(R.mine) : `<div class="chips">${R.units.map((u, k) => `<span>${h(unit(k).name)} · ${u.ok}</span>`).join('')}</div>`; };
const canPlay = () => S.me && S.ros.mine >= 0 && (!S.ros.turns || S.ros.mine === S.ros.k);
const said = () => { const l = S.ros.last; return !l ? '' : l.pass ? 'Pasaron la ' + S.ros.letters[l.i] : l.ok ? `<b class="yes">¡${h(l.answer)}! Bien</b>` : `<b class="nope">Era ${h(l.answer)}</b>`; };
const clue = () => S.ros.q ? h(S.ros.q.text) : S.ros.turns || S.ros.mine >= 0 && S.me ? '¡Rosco terminado!' : 'Cada quien responde en su celular';
const roscoPlay = () => canPlay() ? `<div class="wrap" style="padding-top:0"><div class="sticky"><div style="margin:0 -16px">${timer()}</div><div class="play" style="padding-top:10px"><div class="letter" id="rl" style="width:70px;font-size:48px"></div><h3 id="rq" style="flex:1"></h3><div class="secs"></div></div></div>
  <form id="rf" autocomplete="off" style="display:grid;gap:10px"><input id="ra" maxlength="40" aria-label="Tu respuesta" placeholder="Tu respuesta" autocorrect="off" spellcheck="false" enterkeyhint="send"><div class="duo"><button type="button" class="btn sky" data-a="pass">Paso</button><button class="btn go">Responder</button></div></form><p id="rs" style="text-align:center;min-height:26px"></p><div id="rr" class="mid"></div></div>`
  : `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><div class="duel"><div id="rr"></div><div class="side"><div class="secs" style="font-size:clamp(48px,12vh,120px);text-align:center"></div><h2 id="rq"></h2><p id="rs" style="font-size:24px;min-height:36px"></p></div></div></div>`;
function roscoPatch() {
  const q = S.ros.q, a = $('#ra'); $('#rr').innerHTML = roscos(); $('#rq').innerHTML = clue(); $('#rs').innerHTML = said();
  if (a) { const i = q ? String(q.i) : 'fin'; $('#rl').textContent = q ? S.ros.letters[q.i] : '✓'; if (a.dataset.i !== i) { a.value = ''; a.dataset.i = i; } $('#rf').hidden = !q; }
  const l = S.ros.last, id = l ? S.round + '-' + S.ros.k + '-' + JSON.stringify(S.ros.units.map(u => u.st)) + l.i : ''; if (l && id !== lastRos && !l.pass) l.ok ? tune(660, 990) : tune(260, 180); lastRos = id;
}
const intro = () => { const { name, c } = unit(S.ros.k), mine = canPlay(); return `<div class="wrap mid"><h2>${mine ? '¡Prepárense, les toca!' : 'Turno del'}</h2><div class="banner" style="background:${c}">${name}</div><div class="secs" style="font-size:96px;text-align:center"></div><p>${mine ? 'Cualquiera del equipo puede escribir la respuesta. Si no la saben, toquen Paso y vuelve al final.' : 'Miren y animen. ¡No soplen!'}</p><div class="players">${S.players.filter(p => p.team === S.ros.units[S.ros.k].id).map(p => chip(p)).join('')}</div></div>`; };
const rreview = () => `${timer()}<div class="wrap"><h2 style="text-align:center">Resultado del Rosco</h2><div class="chips">${S.ros.units.map((u, k) => ({ u, k })).sort((a, b) => b.u.ok - a.u.ok).map(({ u, k }) => `<span style="background:${unit(k).c};color:#fff">${h(unit(k).name)}: ${u.ok} de ${S.ros.letters.length} · ${u.ok * S.ros.pts}</span>`).join('')}</div>${S.host && S.ros.rows.some(r => r.given) ? '<p style="text-align:center">Toca Vale si una respuesta marcada como error era correcta.</p>' : ''}
  <div class="ans">${S.ros.rows.map(r => `<div class="an"><b class="lt">${r.l}</b><div><b>${h(r.answer)}</b><small>${h(r.text)}<br>${h(unit(r.u).name)}: ${r.given ? 'escribió “' + h(r.given) + '”' : 'sin responder'}</small></div>${S.host && r.given ? `<button class="btn sm" data-a="rjudge" data-u="${r.u}" data-id="${r.i}">${r.ok ? 'Anular' : 'Vale'}</button>` : r.ok ? '<small>Aceptada</small>' : ''}</div>`).join('') || '<h3 style="text-align:center">¡Todo correcto!</h3>'}</div>${stk()}</div>`;
function review() {
  const { i, n, rows } = S.review, cat = S.cats[i], order = [...rows].sort((a, b) => b.pts - a.pts || (b.text ? 1 : 0) - (a.text ? 1 : 0));
  const why = r => !r.text ? 'Sin respuesta' : !r.ok ? (r.over ? 'Anulada por el anfitrión' : r.votes ? 'Anulada por votos' : 'No vale') : (r.rep ? 'Repetida' : 'Única') + (r.first ? ', la más rápida' : '') + (r.votes ? ` · ${r.votes} en duda` : '');
  return `${timer()}<div class="wrap"><div class="row between"><div class="row" style="flex-wrap:nowrap"><div class="letter" style="width:64px;font-size:44px">${S.letter}</div><div><h2>${h(cat.name)}</h2>${n > 1 ? `<p>Categoría ${i + 1} de ${n}</p>` : ''}</div></div><p>${S.host ? 'Toca Vale o Anular para corregir una respuesta.' : 'Toca Dudo si una respuesta no vale.'}</p></div>
  <div class="ans">${order.map(r => { const p = P(r.pid); return `<div class="an ${r.ok ? r.rep ? '' : 'uni' : 'no'}">${face(p.av)}<div><b>${h(r.text) || '—'}</b><small>${h(p.name)} · ${why(r)}</small></div>${r.text && S.host ? `<button class="btn sm" data-a="judge" data-id="${r.pid}">${r.ok ? 'Anular' : 'Vale'}</button>` : r.text && S.me && S.me !== r.pid ? `<button class="btn sm" data-a="vote" data-id="${r.pid}" aria-pressed="${r.voted}">Dudo</button>` : ''}<span class="pts">${r.pts}</span></div>`; }).join('')}</div>${stk()}</div>`;
}
const teams = () => TEAM.slice(0, S.cfg.teams).map(([n, c], i) => { const l = S.players.filter(p => p.team === i); return { n, c, s: l.length ? Math.round(l.reduce((a, p) => a + p.score, 0) / l.length) : 0, k: l.length }; }).filter(t => t.k).sort((a, b) => b.s - a.s);
const teamRank = () => S.cfg.teams ? `<div class="rank">${teams().map((t, i) => `<div class="rk" style="background:${t.c};color:#fff"><span class="n">${i + 1}</span>Equipo ${t.n}<span class="s">${t.s}</span></div>`).join('')}<p style="text-align:center">El puntaje del equipo es el promedio de sus jugadores.</p></div>` : '';
const sorted = () => [...S.players].sort((a, b) => b.score - a.score);
const rank = (from = 0, gain = true) => { const l = sorted(); return `<div class="rank">${l.map((p, i) => i < from ? '' : `<div class="rk ${p.id === S.me ? 'me' : ''}"><span class="n">${l.findIndex(x => x.score === p.score) + 1}</span>${face(p.av)}<span>${h(p.name)}${gain && p.gain ? ` <em>${p.gain > 0 ? '+' : ''}${p.gain}</em>` : ''}</span><span class="s">${p.score}</span></div>`).join('')}</div>`; };
const scores = () => `${timer()}<div class="wrap mid" style="justify-content:flex-start"><h2>Así van</h2>${S.stolen ? `<div class="banner">${h(P(S.stolen.by).name)} le robó ${S.stolen.n} a ${h(P(S.stolen.from).name)}</div>` : ''}${teamRank()}${rank()}${stk()}</div>`;
function final() {
  const l = sorted(), t = S.cfg.teams && teams(), pod = [[1, 90, '#0a7186'], [0, 140, '#f0324f'], [2, 60, '#6b2fa0']].filter(([i]) => l[i]);
  const win = t ? (t[1]?.s === t[0].s ? '¡Empate entre equipos!' : `¡Gana el equipo ${t[0].n}!`) : l.length > 1 && l[1].score === l[0].score ? '¡Empate en la cima!' : l[0] ? `¡Gana ${h(l[0].name)}!` : 'Fin';
  return `<div class="wrap mid">${Array.from({ length: 26 }, (_, i) => `<i class="confetti" style="left:${(i * 37) % 100}%;background:${['#f0324f', '#0a7186', '#fff', '#6b2fa0'][i % 4]};animation-delay:-${(i * .53) % 3.4}s"></i>`).join('')}<h1>${win}</h1><div class="podium">${pod.map(([i, ht, c]) => `<div>${face(l[i].av)}${h(l[i].name)}<br>${l[i].score}<i style="height:${ht}px;background:${c}">${l.findIndex(x => x.score === l[i].score) + 1}</i></div>`).join('')}</div>${teamRank()}${l.length > 3 ? rank(3, false) : ''}${S.host ? '<button class="btn go wide narrow" data-a="lobby">Jugar otra vez</button>' : '<p>El anfitrión puede empezar otra partida.</p>'}${stk()}</div>`;
}
const VIEWS = { buzz: buzzer, splay, steal: splay, sreveal, tally, wreview, intro, rreview, lobby, ready, spin, review, reveal: trivia, scores, final };
function draw() {
  if (location.hash === '#admin') { if (key !== 'admin') { key = 'admin'; Admin.open(app, h, toast); } return; }
  if (page === 'home' || !S) { key = 'home'; app.innerHTML = home(); return; }
  const writing = ['play', 'grace', 'closing'].includes(S.phase) && !S.q && !S.ros && !S.rain && !S.sv, sv = S.phase === 'splay' || S.phase === 'steal', ros = S.phase === 'play' && !!S.ros, rain = S.phase === 'play' && !!S.rain, k = ros || rain ? 'r' + S.round + '-' + (S.ros || S.rain).k : writing ? 'w' + S.round : S.phase + S.round + (S.review?.i ?? '') + (S.rain?.g?.i ?? '');
  const isNew = k !== key, was = key; key = k;
  if (writing && !isNew) return patch();
  if (ros && !isNew) return roscoPatch();
  if (rain && !isNew) return rainPatch();
  if (sv && !isNew) return svPatch();
  if (S.phase === 'spin' && !isNew) return;
  const f = document.activeElement?.dataset, keep = f?.a && !isNew ? `[data-a="${f.a}"]${f.id ? `[data-id="${f.id}"]` : ''}` : '';
  app.innerHTML = top_() + (rain ? rainPlay() : ros ? roscoPlay() : writing ? words() : (VIEWS[S.phase] || trivia)()) + hostbar();
  if (keep) $(keep)?.focus();
  if (isNew) {
    scrollTo(0, 0); lastSec = -1;
    if (S.phase === 'spin') runWheel();
    if (S.phase === 'ready' && S.turn === S.me) { tune(660, 880); buzz([80, 60, 80]); }
    if (S.phase === 'reveal' && S.me) S.choice === S.q.correct ? tune(523, 659, 784) : tune(300, 220);
    if (S.phase === 'final' && was !== 'home') tune(523, 659, 784, 1047, 784, 1047);
  }
  if (sv) { svPatch(); $('#sa')?.focus(); if (canSay()) buzz([80, 60, 80]); }
  if (rain) { lastN = 0; rainPatch(); $('#la')?.focus(); if (canRain()) buzz([80, 60, 80]); }
  if (ros) { roscoPatch(); $('#ra')?.focus(); if (canPlay()) buzz([80, 60, 80]); }
  if (writing) { patch(); if (S.me && matchMedia('(pointer:fine)').matches) $('[data-cat]')?.focus(); }
  tick();
}
function patch() {
  const pp = $('#people'); if (pp) pp.outerHTML = people();
  const c = $('#call'), g = S.basta; if (c && g && !c.firstChild) { c.innerHTML = `<div class="banner pop" style="font-size:22px;padding:8px 14px">${g === S.me ? '¡Paraste el juego!' : `¡${h(P(g).name)} dijo BASTA!`}</div>`; tune(880, 440, 880, 440); buzz([200, 80, 200]); }
  if (S.phase === 'closing' && S.me && !S.sent) { clearTimeout(draftT); net.send({ t: 'draft', ans: answers() }); }
  if (S.sent || S.phase === 'closing') app.querySelectorAll('[data-cat]').forEach(i => { i.disabled = true; });
  check();
}
const answers = () => Object.fromEntries([...app.querySelectorAll('[data-cat]')].map(i => [i.dataset.cat, i.value]));
function check() {
  const b = $('#basta'); if (!b) return; let ok = true;
  app.querySelectorAll('[data-cat]').forEach(i => { const f = Engine.fits(i.value, S.letter); ok &&= f; const l = i.closest('label'); l.className = f ? 'ok' : i.value.trim().length > 1 ? 'bad' : ''; });
  b.disabled = !ok || S.phase !== 'play' || S.sent; if (S.sent) b.textContent = '¡Enviado!';
}
function sendWord() { const a = $('#la'), t = a.value.trim(); if (!t) return; net.send({ t: 'word', text: t }); a.value = ''; $('#rs').textContent = ''; }
function tick() {
  if (!S || !$('.time,.secs')) return; const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000), hot = s <= 5 && ['play', 'grace', 'splay', 'steal'].includes(S.phase);
  if (S.phase === 'play' && S.rain && left < 300 && $('#la')?.value.trim()) sendWord();
  const t = $('#time'); if (t) { t.firstChild.style.width = (S.total ? left / S.total * 100 : 0) + '%'; t.classList.toggle('hot', hot); }
  app.querySelectorAll('.secs').forEach(e => { e.textContent = s; });
  if (hot && s !== lastSec && s > 0) beep(s < 3 ? 1000 : 760, .07); lastSec = s;
}
setInterval(tick, 100);
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { e.className = ''; }, 2600); };
function sticker(m) { if (!S || page !== 'room' || location.hash === '#admin') return; const d = document.createElement('div'); d.innerHTML = face(P(m.pid).av) + h(STK[m.i]); d.style.left = 5 + Math.random() * 60 + '%'; $('#stickers').append(d); beep(700 + m.i * 60, .06); setTimeout(() => d.remove(), 2600); }

/* ---------- Acciones ---------- */
const save = () => { me.name = $('#name')?.value.trim() ?? me.name; store.set('me', me); };
const named = () => { save(); if (me.name) return true; toast('Escribe tu nombre primero'); $('#name').focus(); };
const sure = b => { if (b.dataset.sure) return true; const t = b.textContent; b.dataset.sure = 1; b.textContent = '¿Seguro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 2500); };
app.addEventListener('click', e => {
  if (location.hash === '#admin') return Admin.click(e);
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, id } = b.dataset, send = (t, o) => net.send({ t, ...o });
  ({
    av() { save(); me.av = +id; save(); app.querySelectorAll('[data-a=av]').forEach(x => x.setAttribute('aria-pressed', x === b)); beep(500 + id * 40); },
    mk() { save(); screen = 'make'; draw(); }, jn() { save(); screen = 'join'; draw(); },
    join() { const c = $('#code').value.trim().toUpperCase(); if (!named()) return; if (!/^[A-Z]{4}$/.test(c)) { toast('El código tiene 4 letras'); return $('#code').focus(); } send('join', { code: c, name: me.name, av: me.av }); },
    create() { const play = !!b.dataset.play; if (play && !named()) return; save(); send('create', { play, name: me.name, av: me.av }); if (window.DEMO) for (let i = 0; i < 3; i++) send('bot'); },
    admin() { save(); location.hash = 'admin'; }, mute() { mute = !mute; store.set('mute', mute); b.textContent = mute ? 'Activar sonido' : 'Silenciar'; b.setAttribute('aria-pressed', mute); },
    leave() { if (sure(b)) { send('leave'); if (/^#[a-z]{4}$/i.test(location.hash)) history.replaceState(null, '', location.pathname); } },
    mode() { send('config', { mode: id }); }, rounds() { send('config', { rounds: +id }); }, teams() { send('config', { teams: +id }); }, team() { send('team'); }, bot() { send('bot'); }, kick() { if (sure(b)) send('kick', { pid: id }); },
    level() { send('config', { level: +id }); }, turns() { send('config', { turns: id === '1' }); }, buzz() { send('buzz'); buzz(60); }, grade() { send('grade', { u: +b.dataset.u, i: +id }); }, rjudge() { send('rjudge', { u: +b.dataset.u, i: +id }); },
    pass() { if (S.ros?.q) { send('rosco', { i: S.ros.q.i, pass: true }); $('#ra').focus(); } },
    start() { send('start'); }, spin() { send('spin'); }, skip() { send('skip', { gen: S.gen }); }, end() { if (sure(b)) send('lobby'); }, lobby() { send('lobby'); },
    opt() { send('submit', { choice: +id }); beep(600); buzz(30); }, vote() { send('vote', { pid: id }); }, judge() { send('judge', { pid: id }); }, stk() { send('sticker', { i: +id }); }
  })[a]?.();
});
app.addEventListener('submit', e => {
  if (location.hash === '#admin') return Admin.submit(e);
  e.preventDefault();
  if (e.target.id === 'sf') { const a = $('#sa'), t = a.value.trim(); if (t) net.send({ t: 'say', text: t }); a.value = ''; a.focus(); return; }
  if (e.target.id === 'lf') { sendWord(); $('#la').focus(); return; }
  if (e.target.id === 'rf') { const t = $('#ra').value.trim(); $('#ra').focus(); if (t && S.ros?.q) net.send({ t: 'rosco', i: S.ros.q.i, text: t }); return; }
  if (e.target.id !== 'wf') return;
  const a = document.activeElement, all = [...app.querySelectorAll('[data-cat]')], i = all.indexOf(a);
  if (e.submitter && a !== e.submitter && i > -1 && i < all.length - 1 && !e.submitter.matches(':active')) return all[i + 1].focus();
  if (!$('#basta').disabled) { clearTimeout(draftT); net.send({ t: 'submit', ans: answers() }); buzz(80); }
});
// Enter pasa al siguiente campo; el botón Basta apagado bloquearía el envío normal del formulario.
app.addEventListener('keydown', e => { if (location.hash === '#admin' || e.key !== 'Enter' || !e.target.dataset?.cat) return; const all = [...app.querySelectorAll('[data-cat]')], n = all[all.indexOf(e.target) + 1]; e.preventDefault(); if (n) n.focus(); else if (all.length === 1) $('#basta').click(); else e.target.blur(); });
app.addEventListener('input', e => {
  if (location.hash === '#admin') return Admin.input(e);
  if (e.target.dataset.cat) { check(); clearTimeout(draftT); draftT = setTimeout(() => net.send({ t: 'draft', ans: answers() }), 300); }
});
app.addEventListener('change', e => { if (location.hash === '#admin') Admin.change(e); });
addEventListener('hashchange', () => { key = ''; draw(); });
net = connect(); draw();
}
// Conserva abierto el teclado del celular al tocar Paso, Responder o Apuntar.
document.addEventListener('pointerdown', e => { if (e.target.closest?.('#rf button, #lf button, #sf button')) e.preventDefault(); });
document.addEventListener('mousedown', e => { if (e.target.closest?.('#rf button, #lf button, #sf button')) e.preventDefault(); });
