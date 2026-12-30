window.App = { content: null };
{
const $ = s => document.querySelector(s), app = $('#app');
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const store = { get(k) { try { return JSON.parse(localStorage.getItem('gyb-' + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('gyb-' + k) : localStorage.setItem('gyb-' + k, JSON.stringify(v)); } catch {} } };
const COL = ['#d92846', '#0a7186', '#6b2fa0', '#c25400', '#157a43', '#b01e78', '#2456b8', '#8a5a00'];
const TEAM = [['Rojo', '#d92846'], ['Azul', '#2456b8'], ['Verde', '#157a43'], ['Morado', '#6b2fa0']];
const MODES = { mix: ['Mezcla', 'Todos los juegos, uno por ronda'], classic: ['Basta clásico', 'Una letra y varias categorías que cambian cada ronda. Grita ¡Basta!'], quick: ['Basta ruleta', 'Una letra y una categoría. Rondas rápidas'], trivia: ['Trivia ruleta', 'La ruleta elige el tema. Cuatro opciones'], rosco: ['Rosco de letras', 'Una pista por letra. Cada equipo responde todas las que pueda'], rain: ['Lluvia de palabras', 'Una categoría y una letra. Apunten todas las palabras que puedan'], survey: ['100 personas dicen', 'Adivinen las respuestas más populares. Tres errores y el rival roba'], know: ['¿Cuánto me conoces?', 'Una persona responde sobre sí misma y los demás adivinan'], draw: ['Dibuja y adivina', 'Uno dibuja en su celular, se ve en la TV y los demás adivinan'], spy: ['El impostor', 'Todos saben la palabra secreta menos uno. Descúbranlo. De 3 en adelante'], fake: ['El impostor dibujado', 'Todos dibujan lo mismo a la vez, menos uno que no sabe qué es. De 3 en adelante'], lie: ['Mentiroso', 'Inventa una mentira creíble y descubre la verdad. De 3 en adelante'], photo: ['Foto misteriosa', 'La foto se aclara poco a poco. ¡Reconócela primero! Pueden subir las suyas'], last: ['El último en pie', 'Preguntas de 6 segundos con opciones parecidas. Si fallas, quedas fuera'], joke: ['Completa la frase', 'Escribe lo más chistoso y voten la mejor. De 3 en adelante'], near: ['¡Casi, casi!', 'Preguntas con números. Gana quien más se acerque, no hace falta saber'] };
const LEVEL = ['Mixto', 'Fácil', 'Medio', 'Difícil'], lvl = () => S.cfg.level ? ' · ' + LEVEL[S.cfg.level] : '';
const JOK = { double: 'Comodín: puntos dobles', flash: 'Comodín: ronda relámpago', steal: 'Comodín: el mejor roba 100 puntos' };
let S = null, key = '', page = 'home', me = store.get('me') || { name: '', av: 12 + Math.floor(Math.random() * (Engine.AVS - 12)) }, end = 0, net, screen = 'join', mute = store.get('mute'), joined = false, draftT, lastSec = -1, spinT = [], lastRos = '', seenRound = '';

/* ---------- Sonido y vibración ---------- */
let ac; const beep = (f, d = .08, type = 'triangle', v = .12, at = 0) => { if (mute || !ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
const tune = (...n) => n.forEach((f, i) => beep(f, .16, 'triangle', .14, i * .1)), buzz = p => { try { navigator.vibrate?.(p); } catch {} };
['click', 'keydown'].forEach(e => addEventListener(e, () => Voice.wake(), true));
// Los navegadores solo dejan sonar después de un toque o una tecla (el control de la TV cuenta como tecla).
['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { try { ac ||= new AudioContext(); if (ac.state !== 'running') ac.resume().then(music); music(); } catch {} }));
let song = store.get('song') || (store.get('mus') === 2 ? 'off' : 'mix'), vol = store.get('vol') ?? 1, voz = store.get('voz') !== false; Voice.talk = on => Music.duck(on);
// Lee una sola pantalla (S.vox): la TV o, si no hay o no puede, un celular. Cada una avisa al servidor si puede hablar.
let vozSent = ''; const vozIs = () => voz && !mute && (Voice.ok() || !!S?.vox?.length), vozLbl = () => S?.vox?.length ? `Voz (cel. de ${S.vox})` : 'Voz', vozOn = () => bigScreen() || S?.vox === 1;
const vozNow = () => { const st = voz && !mute ? Voice.ok() ? 'si' : 'no' : mute && S?.me && S.vox !== 1 ? 'no' : 'off'; if (page === 'room' && S && joined && st !== vozSent) { vozSent = st; net.send({ t: 'voz', ok: st }); } Voice.update(S?.tv || S, voz && !mute && S?.vox === 1 && location.hash !== '#admin');
  const m = $('.top [data-a=mute]'), b = $('.top [data-a=voz]'); if (m) { m.setAttribute('aria-checked', !mute); if (!vozOn()) b?.remove(); else if (!b) m.insertAdjacentHTML('afterend', sw('voz', vozLbl(), vozIs())); else { b.setAttribute('aria-checked', vozIs()); b.firstChild.textContent = vozLbl(); } } };
// Interruptor: verde encendido, rojo apagado.
const sw = (a, t, on) => `<button class="sw" role="switch" data-a="${a}" aria-checked="${!!on}"><span>${h(t)}</span><i></i></button>`;
Voice.state = why => { if (why === 'toque' && !warned) { warned = true; toast(bigScreen() ? 'Toca la pantalla o pulsa OK en el control para activar la voz' : 'Toca la pantalla para activar la voz'); } vozNow(); }; let warned = false;
const bigScreen = () => page === 'room' && !!S && S.host && !S.me, music = () => Music.set(ac, bigScreen() && !mute && location.hash !== '#admin', song, vol);
const musLbl = () => 'Música: ' + (song === 'off' ? 'no' : Music.name(Music.now() || (song === 'mix' ? '' : song)) || 'variada'); const onSong = () => { const b = $('.top [data-a=music]'); if (b) b.textContent = musLbl(); $('#mud')?.dispatchEvent(new Event('song')); }; Music.onsong = onSong;

/* ---------- Dibujos ---------- */
const face = i => { if (i > 11) return Avatars.art(i); const c = COL[i % 8], e = i % 3, m = i % 4, b = ['M50 8C78 8 92 30 92 56S76 94 50 94 8 82 8 56 22 8 50 8', 'M18 20Q50 2 82 20Q98 55 84 88Q50 100 16 88Q2 55 18 20', 'M50 6L88 32Q98 62 78 90Q50 98 22 90Q2 62 12 32'][Math.floor(i / 4) % 3];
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
  if (m.t === 'state') { S = m; if (fresh && S.me) { fresh = false; const a = P(S.me).av; if (a !== me.av) toast(`Ese personaje ya lo tienen. Te tocó ${Avatars.names[a]}`); } end = performance.now() + m.left; joined = true; draw(); }
  else if (m.t === 'joined') { store.set('room', { code: m.code, token: m.token }); page = 'room'; busy = 0; vozSent = ''; awake(); }
  else if (m.t === 'gone') { store.set('room', null); S = null; joined = false; key = ''; if (page === 'room') page = 'home'; if (m.text) toast(m.text); draw(); }
  else if (m.t === 'error') { busy = 0; toast(m.text); }
  else if (m.t === 'nope') { const e = $('#rs'); if (e) { e.classList.add('nope'); e.textContent = m.text; beep(220, .12); } }
  else if (m.t === 'ink') inkIn(m);
  else if (m.t === 'arts') { arts = m.a; const d = $('#mid'), l = Object.keys(arts); if (d) { d.style.setProperty('--n', cols(l.length)); d.innerHTML = l.map(i => `<div><canvas data-art="${i}" width="640" height="480" role="img" aria-label="Dibujo"></canvas></div>`).join(''); } hang(); if (d) fit(); }
  else if (m.t === 'seen') store.set('seen', m.u);
  else if (m.t === 'photo') photoIn(m.src);
  else if (m.t === 'photook') { $('#phd')?.close(); toast('¡Foto lista!'); }
  else if (m.t === 'sticker') sticker(m);
  else if (m.t === 'says') { if (S) S.says = m.l; const e = $('.stk'); if (e) e.outerHTML = stk(); }
}
// La pantalla no se apaga durante el juego. El navegador lo olvida al cambiar de app, así que se pide otra vez al volver.
const awake = () => { if (page === 'room' && !document.hidden) try { navigator.wakeLock?.request('screen').catch(() => {}); } catch {} };
document.addEventListener('visibilitychange', awake);
let fresh = false, busy = 0; const once = () => { const n = Date.now(); if (n - busy < 5000) return false; busy = n; return true; }; // un solo envío aunque toquen varias veces
function connect() {
  if (window.DEMO) { App.content = Admin.loadLocal(); const hub = new Engine.Hub(() => App.content, { bots }), c = { send: o => queueMicrotask(() => onMsg(o)) }; return { send: m => hub.handle(c, m) }; }
  let ws, q = [], wait = 500, again;
  const open = () => {
    ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    ws.onopen = () => { wait = 500; const r = store.get('room'), want = location.hash.slice(1).toUpperCase(); if (r && (joined || !want || want === r.code || want === 'ADMIN')) ws.send(JSON.stringify({ t: 'rejoin', ...r })); q.splice(0).forEach(m => ws.send(m)); };
    ws.onmessage = e => onMsg(JSON.parse(e.data));
    ws.onclose = () => { if (joined) toast('Reconectando…'); again = setTimeout(open, wait); wait = Math.min(5000, wait * 1.6); };
  };
  open();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ws.readyState === 3) { clearTimeout(again); wait = 500; open(); } });
  return { send(m) { m = JSON.stringify(m); if (ws.readyState === 1) ws.send(m); else if (!joined) q.push(m); } };
}

/* ---------- Pantallas ---------- */
const P = id => S.players.find(p => p.id === id) || { name: '…', av: 0 };
const dot = p => S.cfg.teams ? ` <small style="color:${TEAM[p.team][1]}">${TEAM[p.team][0]}</small>` : '';
// Elegir la música. La ventana queda abierta para ir escuchando.
function songs() {
  $('#mud')?.remove(); const d = document.createElement('dialog'); d.id = 'mud'; const opt = (g, v, t, on) => `<button data-${g}="${v}" aria-pressed="${on}">${h(t)}</button>`;
  d.innerHTML = '<div class="between row"><h3>Música</h3><button class="btn sm sky" data-x>Cerrar</button></div><div class="mus" data-g></div><button class="btn go" data-nx>Siguiente canción</button><b>Volumen</b><div class="mus v" data-v></div>';
  const show = () => { d.querySelector('[data-g]').innerHTML = opt('s', 'mix', 'Van cambiando', song === 'mix') + Music.KEYS.map(k => opt('s', k, Music.name(k), song === k)).join('') + opt('s', 'off', 'Sin música', song === 'off'); d.querySelector('[data-v]').innerHTML = ['Baja', 'Media', 'Alta'].map((t, i) => opt('n', i, t, vol === i)).join(''); const n = Music.now(); d.querySelector('h3').textContent = n && song === 'mix' ? 'Música: ' + Music.name(n) : 'Música'; };
  d.addEventListener('song', show); d.onclose = () => d.remove(); show(); document.body.append(d); d.showModal();
  d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b && 'x' in b.dataset) return d.close(); if (!b) return; const { s, n } = b.dataset, was = song; if (s) song = s; else if (n) vol = +n; else { song = 'mix'; if (was === 'mix') Music.next(); }
    if (song !== 'off' && !n && mute) { mute = false; store.set('mute', mute); vozNow(); } store.set('song', song); store.set('vol', vol); music(); onSong(); show(); d.querySelector(s ? `[data-s=${s}]` : n ? `[data-n="${n}"]` : '[data-nx]').focus(); };
}
// Lista de personajes: en la sala no deja elegir los que ya tienen otros.
function chooser() {
  $('#avd')?.remove(); const room = page === 'room' && S?.me, cur = room ? P(S.me).av : me.av, d = document.createElement('dialog'); d.id = 'avd';
  const one = i => { const o = room && S.players.find(p => p.av === i && p.id !== S.me); return `<button data-i="${i}" aria-pressed="${i === cur}" ${o ? 'disabled' : ''}>${face(i)}<b>${Avatars.names[i]}</b>${o ? `<small>${h(o.name)}</small>` : ''}</button>`; }, all = Array.from({ length: Engine.AVS }, (_, i) => i);
  d.innerHTML = `<div class="between row"><h3>Elige tu personaje</h3><button class="btn sm sky" data-x>Cerrar</button></div><div class="avs">${[...all.slice(12), ...all.slice(0, 12)].map(one).join('')}</div>`;
  document.body.append(d); d.onclose = () => d.remove(); d.onclick = e => { const b = e.target.closest('button'); if (e.target !== d && !b) return; if (b?.dataset.i) { me.av = +b.dataset.i; store.set('me', me); beep(700); room ? net.send({ t: 'avatar', av: me.av }) : draw(); } d.close(); }; d.showModal();
}
const chip = (p, extra = '') => `<div class="pl ${p.on ? '' : 'off'} ${p.done ? 'done' : ''} ${p.id === S.me ? 'me' : ''}">${face(p.av)}<span class="nm">${h(p.name)}${dot(p)}</span>${extra}</div>`;
const people = () => `<div class="players" id="people">${S.players.map(p => chip(p, S.mode === 'classic' ? `<small>${p.fill}/${S.cats.length}</small>` : p.done ? '<small>Listo</small>' : '')).join('')}</div>`;
const home = () => {
  const want = location.hash.slice(1).toUpperCase(), code = /^[A-Z]{4}$/.test(want) ? want : '';
  return `${window.DEMO ? '<div class="demo">Demo con jugadores simulados. Crea una sala para probarla.</div>' : ''}<div class="wrap"><div class="home"><div class="art"><img class="fam" src="familia.webp" width="1800" height="1260" alt="Caricaturas de la familia">${screen === 'join' && !code && !window.DEMO ? '<button class="btn sky tvb" data-a="create">Usar esto como pantalla grande</button>' : ''}</div>
  <div style="display:grid;gap:14px"><h1>¡Confirmen jueguitos!</h1><div class="card" style="display:grid;gap:14px">
  <label>Tu nombre<input id="name" maxlength="14" autocomplete="nickname" value="${h(me.name)}"></label>
  <div><label>Tu personaje</label><button class="mychar" data-a="avs">${face(me.av)}<span><b>${Avatars.names[me.av]}</b><u>Elegir otro</u></span></button></div>
  ${screen === 'join' && code && !window.DEMO ? `<input type="hidden" id="code" value="${code}"><button class="btn go" data-a="join">¡Entrar a la sala ${code}!</button><button class="link" data-a="nocode">Usar otro código</button>` : screen === 'join' && !window.DEMO ? `<label>Código de la sala<input id="code" maxlength="4" autocapitalize="characters" autocomplete="off"></label><button class="btn go" data-a="join">¡Entrar a jugar!</button><button class="link" data-a="mk">Crear una sala nueva</button>`
    : `<button class="btn go" data-a="create" data-play="1">Crear sala y jugar</button><button class="btn sky" data-a="create">Usar esto como pantalla grande</button>${window.DEMO ? '' : '<button class="link" data-a="jn">Ya tengo un código</button>'}`}
  </div><button class="link" data-a="admin">Administrar preguntas y ajustes</button></div></div></div>`;
};
const top_ = () => `<div class="top"><div><b>${S.code}</b><span class="grow">${S.phase === 'lobby' ? '' : S.phase === 'pot' ? 'Pozo' : S.phase === 'final' ? 'Final' : S.phase === 'gintro' ? 'Resultados' : S.grade ? `Resultados: ${S.grade.i} de ${S.grade.n}` : `Ronda ${S.round} de ${S.rounds}`}${S.pot && !['pot', 'final'].includes(S.phase) ? ` · Pozo ${usd(S.pot.sum)}` : ''}</span>${bigScreen() ? `<button data-a="music">${musLbl()}</button>` : ''}${sw('mute', 'Sonido', !mute)}${vozOn() ? sw('voz', vozLbl(), vozIs()) : ''}<button data-a="leave">Salir</button></div></div>`;
const timer = () => `<div class="time" id="time"><i></i></div>`;
const okbtn = () => S.me && S.oks ? `<button class="btn sm ${S.oks.me ? '' : 'sky'}" id="okb" data-a="ok" ${S.oks.me ? 'disabled' : ''}>${S.oks.me ? 'Esperando' : 'Listo'} ${S.oks.n}/${S.oks.of}</button>` : '';
const hostbar = () => S.phase === 'pot' ? potbar() : S.me && S.oks && !S.host ? `<div class="hostbar"><div style="justify-content:center">${okbtn()}</div></div>` : S.host && !['lobby', 'final', 'closing'].includes(S.phase) ? `<div class="hostbar"><div><button class="btn sm" data-a="end">Terminar juego</button>${okbtn()}<button class="btn sm" data-a="skip">Siguiente</button></div></div>` : '';
const stk = () => S.me ? `<div class="stk">${(S.says || []).map(t => `<button data-a="stk" data-id="${h(t)}">${h(t)}</button>`).join('')}</div>` : '';
// El pozo sube de 25 en 25 centavos hasta $1, de 50 en 50 hasta $5 y de dólar en dólar hasta $20.
const POTS = [0, 25, 50, 75, ...Array.from({ length: 9 }, (_, i) => 100 + i * 50), ...Array.from({ length: 15 }, (_, i) => 600 + i * 100)], potTxt = c => c ? usd(c) : 'Sin pozo', potAt = () => Math.max(0, POTS.findLastIndex(x => x <= S.cfg.pot));
function potTo(i, sendIt = true) {
  i = Math.min(POTS.length - 1, Math.max(0, i)); const c = POTS[i], r = $('#potr'); r.value = i; r.style.setProperty('--p', i / (POTS.length - 1) * 100 + '%'); r.setAttribute('aria-valuetext', potTxt(c)); $('#potv').textContent = potTxt(c);
  if (sendIt) { S.cfg.pot = c; net.send({ t: 'config', pot: c }); $('[data-a=potdn]').disabled = !i; $('[data-a=potup]').disabled = i === POTS.length - 1; beep(400 + i * 20, .05); }
}
function lobby() {
  const url = location.origin + '/#' + S.code, seg = (a, v, cur, l) => `<button data-a="${a}" data-id="${v}" aria-pressed="${v === cur}">${l}</button>`;
  return `<div class="wrap"><div class="lob ${S.host ? 'h' : ''}"><div class="card join"><h3>Código de la sala</h3><div class="code">${S.code}</div>${window.DEMO ? '<p>En la versión en línea aquí sale un QR para que entren tus invitados.</p>' : `<img alt="QR para entrar a la sala" src="/qr.svg?u=${encodeURIComponent(url)}"><p style="overflow-wrap:anywhere">${h(location.host)}</p>`}</div>
  <div style="display:grid;gap:16px">${S.host ? `<div class="card" style="display:grid;gap:14px"><h3>¿A qué jugamos?</h3><div class="modes">${Object.entries(MODES).map(([k, [n, d]]) => `<button data-a="mode" data-id="${k}" aria-pressed="${S.cfg.mode === k}"><b>${n}</b>${d}</button>`).join('')}</div>
    <div><label>Dificultad</label><div class="seg">${[1, 2, 3, 0].map(n => seg('level', n, S.cfg.level, LEVEL[n])).join('')}</div></div>
    <div class="g2"><div><label>Rondas</label><div class="seg">${[3, 6, 9, 12].map(n => seg('rounds', n, S.cfg.rounds, n)).join('')}</div></div><div><label>Equipos</label><div class="seg">${[[0, 'No'], [2, 2], [3, 3], [4, 4]].map(([n, l]) => seg('teams', n, S.cfg.teams, l)).join('')}</div></div></div>${S.cfg.teams && ['rosco', 'rain', 'mix'].includes(S.cfg.mode) ? `<div><label>${S.cfg.mode === 'mix' ? 'Rosco y Lluvia de palabras' : '¿Cómo juegan los equipos?'}</label><div class="seg">${seg('turns', 1, +S.cfg.turns, 'Por turnos')}${seg('turns', 0, +S.cfg.turns, 'Todos a la vez')}</div></div>` : ''}
    ${['photo', 'mix'].includes(S.cfg.mode) ? `<div><label>${S.cfg.mode === 'mix' ? 'Foto misteriosa' : '¿Qué fotos usamos?'}</label><div class="seg">${seg('pics', 0, S.cfg.pics, 'Del juego')}${seg('pics', 1, S.cfg.pics, 'Nuestras')}${seg('pics', 2, S.cfg.pics, 'Mezcladas')}</div></div>` : ''}
    ${['spy', 'fake', 'draw', 'survey', 'rain', 'lie', 'photo', 'last', 'joke', 'near'].includes(S.cfg.mode) ? '' : `<div><label>¿Cuándo se ven las respuestas?</label><div class="seg">${seg('late', 1, +S.cfg.late, 'Todas al final')}${seg('late', 0, +S.cfg.late, 'En cada ronda')}</div></div>`}
    ${S.cfg.mode === 'near' ? `<div class="g2"><div><label>¿Quién pregunta?</label><div class="seg">${seg('asks', 0, +S.cfg.asks, 'El juego')}${seg('asks', 1, +S.cfg.asks, 'Ustedes, en vivo')}</div></div><div><label>Apuestas</label><div class="seg">${seg('bets', 0, +S.cfg.bets, 'No')}${seg('bets', 1, +S.cfg.bets, 'Sí')}</div></div></div>${S.cfg.asks ? '<p>En cada ronda, alguien escribe la pregunta en su celular y al final pone la cifra real. De 3 en adelante.</p>' : ''}${S.cfg.bets ? '<p>Después de ver todas las cifras, cada quien apuesta por la que cree más cercana.</p>' : ''}` : ''}
    ${S.back ? `<p class="back">La partida se cerró antes de terminar: cada quien recupera sus ${usd(S.back)} del pozo.</p>` : ''}<div><div class="pothead"><label for="potr">Pozo por persona</label><output id="potv" for="potr">${potTxt(S.cfg.pot)}</output></div><div class="potset"><button data-a="potdn" aria-label="Bajar el pozo" ${S.cfg.pot ? '' : 'disabled'}>−</button><input type="range" id="potr" data-a="potr" min="0" max="${POTS.length - 1}" step="1" value="${potAt()}" aria-valuetext="${potTxt(S.cfg.pot)}" style="--p:${potAt() / (POTS.length - 1) * 100}%"><button data-a="potup" aria-label="Subir el pozo" ${S.cfg.pot < 2000 ? '' : 'disabled'}>+</button></div></div>
    ${window.DEMO ? '' : `<div><label>Modo familia</label><div class="players" style="justify-content:start">${S.fam.map(n => `<div class="pl" style="background:#fff2cc"><span>${h(n)}</span><button data-a="famoff" data-id="${h(n)}" aria-label="Quitar ${h(n)}">Quitar</button></div>`).join('') || '<button class="btn sm sky" data-a="fam">Abrir con palabra clave</button>'}</div></div>`}
    <button class="btn go" data-a="start" ${S.players.length ? '' : 'disabled'}>¡Empezar!</button><button class="link" data-a="bot">Agregar jugador de prueba</button></div>` : `<div class="mid" style="display:grid;gap:8px;text-align:center"><h2 class="wait">¡Ya estás dentro!</h2><p>Jugaremos ${MODES[S.cfg.mode][0]}, nivel ${LEVEL[S.cfg.level].toLowerCase()}, ${S.cfg.rounds} rondas. El anfitrión empieza la partida.</p></div>`}
  ${album()}<div style="display:grid;gap:10px"><h3 style="text-align:center">${S.players.length === 1 ? '1 jugador' : S.players.length + ' jugadores'}</h3><div class="players">${S.players.map(p => chip(p, S.host && p.id !== S.me ? `<button data-a="kick" data-id="${p.id}" aria-label="Quitar a ${h(p.name)}">Quitar</button>` : p.id === S.me ? '<button data-a="avs">Personaje</button>' + (S.cfg.teams ? '<button data-a="team">Cambiar equipo</button>' : '') : '')).join('') || '<p>Esperando a los primeros jugadores…</p>'}</div></div></div></div>${stk()}</div>`;
}
/* ---------- Pozo ---------- */
const usd = c => '$' + (c / 100).toFixed(2);
const potIn = () => Object.values(S.pot.says).filter(Boolean).length;
function pot() {
  const G = S.pot, mine = G.says[S.me], n = potIn(), miss = S.players.filter(p => !p.bot && p.on && !(p.id in G.says)).length;
  return `<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>¿Quieres apostar?</h2><h3>Cada quien pone ${usd(G.base)} y quien gane se lleva todo</h3><div class="pot"><small>Pozo</small><b>${usd(G.sum)}</b><small>${n === 1 ? '1 persona adentro' : n + ' personas adentro'}</small></div>
  ${S.me ? `<div class="duo wide narrow"><button class="btn go" data-a="inpot" data-id="1" aria-pressed="${mine === true}">${mine ? '¡Estás adentro!' : 'Sí, entro'}</button><button class="btn" data-a="inpot" data-id="0" aria-pressed="${mine === false}">No, solo juego</button></div>` : ''}
  <div class="players">${S.players.map(p => chip(p, `<small>${p.bot ? 'No apuesta' : G.says[p.id] ? 'Adentro' : p.id in G.says ? 'Solo juega' : 'Pensando'}</small>`)).join('')}</div>
  <p>${miss ? miss === 1 ? 'Falta 1 persona por responder.' : `Faltan ${miss} personas por responder.` : 'Ya respondieron todos.'} ${!miss && n < 2 ? 'No hay con quién apostar: empezamos sin pozo.' : S.host ? 'Junten el dinero y toca Pozo completo.' : 'Pon tu parte. Quien dirige avisa cuando esté completo.'}</p><p class="fine">Solo para mayores de edad. El juego lleva la cuenta; el dinero lo juntan y lo entregan ustedes.</p></div>`;
}
const potbar = () => S.host ? `<div class="hostbar"><div><button class="btn sm" data-a="lobby">Volver</button><button class="btn sm sky" data-a="potdone">${potIn() > 1 ? 'Pozo completo, ¡a jugar!' : 'Jugar sin pozo'}</button></div></div>` : '';
const potWon = () => { const w = S.pot?.won; return !w ? '' : `<div class="pot pop">${!w.length ? `<small>Quienes apostaron ya no están. El pozo de ${usd(S.pot.sum)} se devuelve.</small>` : w.length === 1 ? `<small>${h(w[0].name)} se lleva el pozo</small><b>${usd(S.pot.sum)}</b>` : `<small>Se reparten el pozo de ${usd(S.pot.sum)}</small><span>${w.map(x => `${h(x.name)}: ${usd(x.c)}`).join(' · ')}</span>`}</div>`; };
function ready() {
  const mine = S.turn === S.me, p = P(S.turn), R = S.rain, tm = R?.turns ? `<div class="banner" style="background:${TEAM[R.units[R.k].id][1]};font-size:24px">Equipo ${TEAM[R.units[R.k].id][0]}${R.cat ? ': ' + h(R.cat) : ''}</div>` : '';
  return `<div class="wrap mid"><h2>${MODES[S.mode][0]}${lvl()}</h2>${tm}${wheel(S.wheels)}${mine ? '<button class="btn go wide narrow wait" data-a="spin">¡Girar la ruleta!</button>' : `<div class="row" style="justify-content:center">${face(p.av)}<h3>Le toca girar a ${h(p.name)}</h3></div>${S.host ? '<button class="btn sm" data-a="spin">Girar por ' + h(p.name) + '</button>' : ''}`}</div>`;
}
const result = () => S.fo ? h(S.fo.theme) : S.li ? h(S.li.theme) : S.sp ? `Tema: ${h(S.sp.cat)}` : S.star ? `¡Le toca a ${h(S.star.name)}!` : S.dr ? `¡Dibuja ${h(S.dr.name)}!` : S.mode === 'trivia' ? h(S.theme) : S.mode === 'rosco' ? `¡Empezamos por la ${S.letter}!` : S.mode === 'rain' ? `${h(S.rain.cat)} con ${S.letter}` : S.mode === 'quick' ? `${h(S.cats[0].name)} con ${S.letter}` : `¡Con la ${S.letter}!`;
const spin = () => `<div class="wrap mid"><h2>${MODES[S.mode][0]}${lvl()}</h2>${wheel(S.wheels)}<div style="min-height:110px;display:grid;gap:8px;justify-items:center"><h2 class="pop late">${result()}</h2>${S.joker ? `<div class="banner pop late">${JOK[S.joker]}</div>` : ''}</div></div>`;
function words() {
  const p = S.me, quick = S.mode === 'quick', jk = S.joker ? `<b>${JOK[S.joker]}</b>` : '';
  if (!p) return `<div class="wrap mid tv"><div class="row" style="justify-content:center;gap:32px"><div class="letter">${S.letter}</div><div class="secs" style="font-size:min(18vh,20vw)"></div></div>${jk}<div id="call"></div><div class="chips">${S.cats.map(c => `<span>${h(c.name)}</span>`).join('')}</div>${people()}</div>`;
  return `<div class="wrap" style="padding-top:0"><div class="sticky"><div style="margin:0 -16px">${timer()}</div><div class="play" style="padding-top:10px"><div class="letter" style="width:76px;font-size:54px">${S.letter}</div><div style="flex:1"><h3>${quick ? h(S.cats[0].name) + ' con ' + S.letter : 'Todo con la ' + S.letter}</h3>${jk}<div id="call"></div></div><div class="secs"></div></div></div>
  <form id="wf" autocomplete="off"><div class="fields">${S.cats.map((c, i) => `<label id="l-${c.id}">${h(c.name)}<input id="a-${c.id}" data-cat="${c.id}" maxlength="40" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="${i < S.cats.length - 1 ? 'next' : 'done'}" value="${h(S.ans?.[c.id] || '')}"></label>`).join('')}</div>
  <button class="btn go wide" id="basta" style="margin-top:18px" disabled>${quick ? '¡Listo!' : '¡BASTA!'}</button></form>${people()}</div>`;
}
const SH = ['<circle cx="15" cy="15" r="13" fill="#fff"/>', '<path d="M3 3H27V27H3Z" fill="#fff"/>', '<path d="M15 2L29 27H1Z" fill="#fff"/>', '<path d="M15 1L29 15L15 29L1 15Z" fill="#fff"/>'];
// Preguntas sobre una persona: quien protagoniza responde de verdad y los demás adivinan.
function know() {
  const rev = S.phase === 'reveal', q = S.q, ex = !rev && S.star.extra, me_ = S.me === S.star.id, can = S.me && !rev && S.choice === null, my = P(S.me), nm = h(S.star.name), no = q.correct < 0;
  const msg = ex ? (me_ ? '¡Falta tu respuesta! Tienes 10 segundos más' : `Falta la respuesta de ${nm}`) : !rev ? (S.me && S.choice !== null ? (me_ ? 'Guardado en secreto. ¿Quién acertará?' : 'Respuesta enviada. ¡Suerte!') : '') : no ? `${nm} no respondió. Nadie suma` : me_ ? (my?.gain ? `¡Te conocen! +${my.gain}` : 'Nadie acertó. ¡Qué misterio!') : S.me ? (S.choice === q.correct ? `¡Sí le conoces! +${my?.gain}` : S.choice === null ? 'Se acabó el tiempo' : 'Le conoces poquito') : `${nm} respondió: ${h(q.options[q.correct])}`;
  return `${rev ? '' : timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><div class="row wide between"><b>${MODES.know[0]}</b>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<span class="secs" ${rev ? 'hidden' : ''}></span></div><div class="banner" style="font-size:24px;padding:8px 18px">${me_ ? 'Responde la verdad sobre ti' : rev ? `La verdad sobre ${nm}` : S.me ? `Adivina qué puso ${nm}` : `${nm} responde en secreto`}</div><h2>${h(q.text)}</h2><div class="opts">${q.options.map((o, i) => `<button class="opt ${rev ? (i === q.correct ? 'right' : 'dim') : S.choice !== null && S.me && S.choice !== i ? 'dim' : ''} ${S.choice === i ? 'sel' : ''}" data-a="opt" data-id="${i}" ${can ? '' : 'disabled'}><svg viewBox="0 0 30 30" aria-hidden="true">${SH[i]}</svg><span>${h(o)}${rev ? `<small class="who">${q.picks.filter(x => x[1] === i).map(x => h(P(x[0]).name)).join(', ')}</small>` : ''}</span></button>`).join('')}</div>${msg ? `<h2 class="${rev ? 'pop' : ''}">${msg}</h2>` : ''}${rev ? stk() : people()}</div>`;
}
function trivia() {
  if (S.mode === 'know') return know();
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

/* ---------- Completa la frase ---------- */
const joq = fill => { const [a, b] = h(S.jo.text).split('___'); return a + (fill ? `<u>${h(fill)}</u>` : '<span class="gap"></span>') + b; };
const johead = t => `<div class="row wide between"><b>${t}</b>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs"></div></div>`;
const jwrite = () => { const G = S.jo; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${johead('Completa la frase')}<h2>${joq()}</h2>${!S.me ? '<h3>Escriban lo más chistoso que se les ocurra</h3>' : G.mine ? `<div class="banner" style="font-size:24px;overflow-wrap:anywhere">${h(G.mine)}</div><p>Enviado. Nadie sabrá que es tuyo hasta el final.</p>` : '<form id="jof" autocomplete="off" class="duo wide" style="grid-template-columns:1fr auto"><input id="joa" maxlength="80" aria-label="Tu respuesta" placeholder="Algo chistoso" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form>'}${people()}</div>`; };
const jread = () => { const G = S.jo; return `<div class="wrap mid ${S.me ? '' : 'tv'}"><b>${G.k + 1} de ${G.n}</b><h1 class="pop joke">${joq(G.opts[G.k].t)}</h1>${stk()}</div>`; };
const jvote = () => { const G = S.jo, can = S.me && G.vote === null; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${johead('¿Cuál es la más chistosa?')}<h3>${joq()}</h3><div class="lies">${G.opts.map((o, i) => `<button data-a="laugh" data-id="${i}" class="${G.vote === i ? 'sel' : ''}" ${can && !o.own ? '' : 'disabled'}>${h(o.t)}${o.own ? '<small>La tuya</small>' : ''}</button>`).join('')}</div>${S.me && G.vote !== null ? '<p>Voto guardado.</p>' : ''}${people()}</div>`; };
const votesN = n => n === 1 ? '1 voto' : n + ' votos';
const jend = () => { const G = S.jo, my = P(S.me), w = G.win.map(i => G.opts[i]), rest = G.opts.filter((o, i) => !G.win.includes(i)).sort((a, b) => b.fans.length - a.fans.length);
  return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${w.length ? `<h3>${w.length > 1 ? '¡Empate en risas!' : '¡La más chistosa!'}</h3>${w.map(o => `<h2 class="pop joke">${joq(o.t)}</h2><div class="banner pop">${o.by.map(h).join(' y ')} · ${votesN(o.fans.length)}</div>`).join('')}` : `<h2>${G.n ? 'Esta vez nadie votó' : 'Nadie escribió nada. ¡Qué timidez!'}</h2>`}${my?.gain ? `<h3 class="yes">Sumas ${my.gain} puntos</h3>` : ''}<div class="hints">${rest.map(o => `<div><span><small>${o.by.map(h).join(' y ')} · ${votesN(o.fans.length)}</small>${h(o.t)}</span></div>`).join('')}</div>${stk()}</div>`; };

/* ---------- ¡Casi, casi! ---------- */
let numT = '';
const dots = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), year = () => S.ne.unit === 'año', cif = n => year() ? String(n) : dots(n);
const nhead = t => `<div class="row wide between"><b>${t}</b>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs"></div></div>`;
const numShow = () => numT ? cif(numT) : '<span>Tu cifra</span>';
const pad = () => `<div class="kp" id="kp"><output id="kv" aria-live="polite">${numShow()}</output>${[1, 2, 3, 4, 5, 6, 7, 8, 9, '000', 0].map(k => `<button data-a="key" data-id="${k}">${k}</button>`).join('')}<button data-a="key" data-id="x" aria-label="Borrar la última cifra">Borrar</button><button class="btn go" data-a="near" id="kgo" ${numT ? '' : 'disabled'}>Enviar</button></div>`;
function keyIn(k) { if (!$('#kp')) return; numT = k === 'x' ? numT.slice(0, -1) : (numT + k).replace(/^0+(?=\d)/, '').slice(0, 12); $('#kv').innerHTML = numShow(); $('#kgo').disabled = !numT; beep(k === 'x' ? 300 : 620, .04); }
function sendNum() { if (!numT) return; net.send({ t: 'near', n: +numT }); numT = ''; }
addEventListener('keydown', e => { if (!$('#kp') || location.hash === '#admin' || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; if (/^\d$/.test(e.key)) keyIn(e.key); else if (e.key === 'Backspace') keyIn('x'); else if (e.key === 'Enter' && !e.target.closest?.('button')) sendNum(); });
const IDEAS = ['¿Cuántas lagartijas hace ___ en 30 segundos?', '¿Cuántas monedas tengo en la mano?', '¿Cuántos años sumamos todos los que estamos aquí?', '¿Cuántos pasos hay de aquí a la puerta?', '¿Cuántas fotos tengo en el celular?', '¿Cuántos segundos aguanta ___ sin reírse?'];
const nask = () => { const G = S.ne; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${nhead('¡Casi, casi!')}${G.who === S.me ? `<h2>Te toca preguntar algo con número</h2><form id="naf" autocomplete="off" class="wide" style="display:grid;gap:10px"><input id="naq" maxlength="140" aria-label="Tu pregunta" placeholder="¿Cuántos…?" enterkeyhint="send"><button class="btn go">Preguntar</button></form><p>Al final tú pones la cifra real. ¿Sin ideas? Toca una:</p><div class="ideas">${IDEAS.map(t => `<button data-a="idea" data-id="${t}">${t}</button>`).join('')}</div>` : `<div class="champ">${face(P(G.who).av)}<h1>${h(G.name)}</h1></div><h3>está escribiendo una pregunta con número</h3>`}</div>`; };
const nplay = () => { const G = S.ne; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${nhead(G.who ? 'Pregunta ' + h(G.name) : '¡Casi, casi!')}<h2>${h(G.text)}</h2>${!S.me ? '<h3>Gana quien más se acerque. ¡Calculen!</h3>' : G.who === S.me ? '<h3>Es tu pregunta. Ten lista la cifra real y no la digas todavía.</h3>' : G.mine !== null ? `<div class="banner">${cif(G.mine)}</div><p>Enviado. Que nadie te copie.</p>` : pad()}${S.me && G.mine === null && G.who !== S.me ? '' : people()}</div>`; };
const nvals = () => { const m = new Map(); S.ne.vals.forEach(v => m.set(v.n, [...(m.get(v.n) || []), v.id])); return [...m]; };
const nbet = () => { const G = S.ne, can = S.me && G.bet === null && G.who !== S.me; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${nhead('¿Quién estará más cerca?')}<h2>${h(G.text)}</h2><div class="lies">${nvals().map(([n, ids]) => `<button data-a="bet" data-id="${n}" class="${G.bet === n ? 'sel' : ''}" ${can ? '' : 'disabled'}>${cif(n)}<small>${ids.map(pn).join(', ')}</small></button>`).join('')}</div><p>${G.who === S.me && S.me ? 'Los demás están apostando.' : S.me && !can ? 'Apuesta guardada.' : 'Apuesten por la cifra que crean más cercana. Vale la propia.'}</p>${people()}</div>`; };
const nreal = () => { const G = S.ne; return `<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>${h(G.text)}</h2>${G.who === S.me ? '<h3>¿Cuál fue la cifra real?</h3>' + pad() : `<h1 class="pop">¡A comprobarlo!</h1><h3>${h(G.name)} pone la cifra real</h3>`}<div class="hints">${nvals().map(([n, ids]) => `<div>${face(P(ids[0]).av)}<span><small>${ids.map(pn).join(', ')}</small>${cif(n)}</span></div>`).join('')}</div></div>`; };
// Las cifras van de menor a mayor. La bolita recorre la línea y se queda donde iría la respuesta.
const nshow = () => { const G = S.ne, l = G.vals, n = l.length, my = P(S.me);
  if (G.n === null || !n) return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>${h(G.text)}</h2>${G.n === null ? '<h3>Nos quedamos sin saber la cifra real. Esta ronda no da puntos.</h3>' : `<div class="banner pop">${cif(G.n)} ${year() ? '' : h(G.unit)}</div><h3>Nadie dio una cifra.</h3>`}${stk()}</div>`;
  const same = l.filter(v => v.n === G.n).length, less = l.filter(v => v.n < G.n).length, to = (less + same / 2) / n * 100, top = Math.max(...l.map(v => v.pts)), wide = !S.me && n <= 8;
  return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>${h(G.text)}</h2><div class="nans"><div class="banner pop late">${cif(G.n)} ${year() ? '' : h(G.unit)}</div></div><div class="nl ${wide ? 'hz' : ''}" style="--to:${to}%;--n:${n}"><div class="tr" aria-hidden="true"><i></i></div><div class="nc">${l.map(v => { const d = Math.abs(v.n - G.n), p = P(v.id); return `<div class="${v.pts && v.pts === top ? 'win' : ''}">${face(p.av)}<span class="nm">${h(p.name)}</span><b>${cif(v.n)}</b><small class="pop late">${d ? (v.n < G.n ? 'le faltó ' : 'se pasó ') + dots(d) : '¡Exacto!'}${v.pts ? ` <em>+${v.pts}</em>` : ''}</small></div>`; }).join('')}</div></div>${G.won.length ? `<h3 class="pop late">Apostaron bien: ${G.won.map(pn).join(', ')}</h3>` : ''}${my.gain ? `<h3 class="yes pop late">Sumas ${my.gain} puntos</h3>` : ''}${stk()}</div>`; };

/* ---------- El último en pie ---------- */
const inLa = () => S.la.ids.includes(S.me), upLa = () => { const n = S.la.ids.length; return n === 1 ? 'Queda 1' : `Quedan ${n}`; };
const lasts = () => `<div class="players" id="people">${S.players.map(p => { const out = !S.la.ids.includes(p.id); return `<div class="${out ? 'gone' : ''} ${S.la.lost.includes(p.id) ? 'fall' : ''}">${chip(p, out ? '<small>Fuera</small>' : p.done ? '<small>Listo</small>' : '')}</div>`; }).join('')}</div>`;
const tintro = () => `<div class="wrap mid ${S.me ? '' : 'tv'}"><h1 class="pop">El último en pie</h1><p style="font-size:22px">Las opciones se parecen mucho. Si fallas o se acaba el tiempo, quedas fuera. Gana quien quede al final.</p>${S.joker ? `<div class="banner pop">${JOK[S.joker]}</div>` : ''}<h1 class="secs" aria-hidden="true"></h1>${lasts()}</div>`;
const lahead = () => `<div class="row wide between"><b>Pregunta ${S.la.k} · ${upLa()}</b>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}${S.phase === 'tplay' ? '<span class="secs"></span>' : ''}</div>${S.la.sudden && S.phase !== 'tout' ? '<div class="banner" style="font-size:22px;padding:8px 18px">Muerte súbita: si nadie falla, sale el más lento</div>' : ''}`;
const tread = () => `<div class="wrap mid ${S.me ? '' : 'tv'}">${lahead()}<h1>${h(S.la.text)}</h1><h3>${S.me && !inLa() ? 'Estás fuera, pero cada acierto te da 10 puntos' : '¡Listos los dedos!'}</h3>${lasts()}</div>`;
const lopts = (can, end) => `<div class="opts">${S.la.options.map((o, i) => `<button class="opt ${end ? (i === S.la.correct ? 'right' : 'dim') : S.la.pick !== null && S.la.pick !== i ? 'dim' : ''} ${S.la.pick === i ? 'sel' : ''}" data-a="dash" data-id="${i}" ${can ? '' : 'disabled'}><svg viewBox="0 0 30 30" aria-hidden="true">${SH[i]}</svg><span>${h(o)}</span>${end ? `<b>${S.la.counts[i]}</b>` : ''}</button>`).join('')}</div>`;
const tplay = () => `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${lahead()}<h2>${h(S.la.text)}</h2>${lopts(S.me && S.la.pick === null)}${lasts()}</div>`;
const tout = () => { const G = S.la, nm = G.lost.map(i => P(i)).filter(Boolean).map(p => h(p.name)), mine = G.lost.includes(S.me);
  const msg = G.all ? 'Fallaron todos. ¡Siguen todos!' : mine ? (G.slow ? '¡Fuera! Fuiste el más lento' : G.pick === null ? '¡Fuera! Se acabó el tiempo' : '¡Quedas fuera!') : S.me && inLa() ? '¡Sigues en pie!' : nm.length ? (nm.length === 1 ? 'Sale ' : 'Salen ') + nm.join(', ') : '¡Nadie sale!';
  return `<div class="wrap mid ${S.me ? '' : 'tv'}">${lahead()}${S.me ? `<h1 class="pop ${mine ? 'no' : ''}">${msg}</h1>` : ''}<h2>${h(G.text)}</h2>${lopts(false, true)}${S.me ? '' : `<h1 class="pop">${msg}</h1>`}${lasts()}</div>`; };
const tend = () => { const G = S.la, w = G.win.map(i => P(i)).filter(Boolean), s = G.second.map(i => P(i)).filter(Boolean), my = P(S.me); return `<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>${w.length > 1 ? 'Empate, quedaron en pie:' : '¡El último en pie!'}</h2><div class="row" style="justify-content:center">${w.map(p => `<div class="champ pop">${face(p.av)}<h1>${h(p.name)}</h1></div>`).join('')}</div>${s.length ? `<h3>Casi lo logra${s.length > 1 ? 'n' : ''}: ${s.map(p => h(p.name)).join(', ')}</h3>` : ''}${my?.gain ? `<div class="banner pop">+${my.gain}</div>` : ''}${stk()}</div>`; };

/* ---------- Foto misteriosa ---------- */
const album = () => { if (!['photo', 'mix'].includes(S.cfg.mode) || !S.cfg.pics) return ''; const A = S.photos, n = A.n === 1 ? '1 foto' : A.n + ' fotos';
  return `<div class="card" style="display:grid;gap:10px"><h3>Fotos de ustedes · ${n}</h3><p>${S.me ? 'Sube fotos de la familia, amigos, mascotas o viajes para que las adivinen. Se borran al cerrar la sala.' : 'Cada quien puede subir fotos desde su celular. Se borran al cerrar la sala.'}</p>${S.me ? A.mine.map(x => `<div class="row between"><b style="overflow-wrap:anywhere;flex:1">${h(x.word)}</b><button class="btn sm" data-a="drop" data-id="${x.id}">Quitar</button></div>`).join('') + (A.mine.length < 5 ? '<button class="btn sky" data-a="pickfoto">Agregar foto de mi galería</button>' : '<p>Ya subiste 5 fotos.</p>') : ''}${S.cfg.mode === 'photo' && S.cfg.pics === 1 && A.n && A.n < S.cfg.rounds ? `<p><b>${A.n === 1 ? 'Será 1 ronda' : `Serán ${A.n} rondas`}, una por foto.</b> Suban más para jugar ${S.cfg.rounds}.</p>` : ''}</div>`; };
const picker = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true }); picker.setAttribute('aria-label', 'Elegir foto'); document.body.append(picker); // fuera de #app: la sala se redibuja mientras se elige
picker.addEventListener('change', () => {
  const f = picker.files[0]; picker.value = ''; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
  im.onerror = () => { URL.revokeObjectURL(url); toast('No se pudo abrir esa foto'); };
  im.onload = () => {
    let src, max = 640; const c = document.createElement('canvas');
    for (const q of [.8, .65, .5, .4]) { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); src = c.toDataURL('image/jpeg', q); if (src.length < 140000) break; max -= 80; }
    URL.revokeObjectURL(url); $('#phd')?.remove(); const d = document.createElement('dialog'); d.id = 'phd'; d.innerHTML = `<form style="display:grid;gap:12px"><img alt="Tu foto" src="${src}"><label>¿Quién o qué sale?<input id="phw" maxlength="60" required autocomplete="off" placeholder="Tía María"></label><p>También valdrá solo el nombre: María. Si tiene un apodo, agrégalo con /, por ejemplo: Tía María/Mary.</p><button class="btn go">Guardar foto</button><button type="button" class="link">Cancelar</button></form>`;
    document.body.append(d); d.addEventListener('close', () => d.remove()); d.querySelector('.link').onclick = () => d.close();
    d.querySelector('form').onsubmit = e => { e.preventDefault(); const word = $('#phw').value.trim(); if (!word) return; for (let i = 0, k = 0; i < src.length; i += 11000, k++) net.send({ t: 'up', i: k, d: src.slice(i, i + 11000), end: i + 11000 >= src.length, word }); };
    d.showModal(); $('#phw').focus();
  };
  im.src = url;
});
let foto = null, blocks = 0;
function photoIn(src) {
  const [u, n] = src.startsWith('data:') ? [src] : src.split('#'), im = new Image();
  im.onload = () => { foto = n === undefined ? { im, x: 0, y: 0, w: im.naturalWidth, h: im.naturalHeight } : { im, x: n % 12 * 288, y: Math.floor(n / 12) * 288, w: 288, h: 288 }; blocks = 0; const c = $('#fc'); if (c) { const k = 960 / Math.max(foto.w, foto.h); c.width = foto.w * k; c.height = foto.h * k; c.style.setProperty('--r', foto.w / foto.h); } paintFoto(); }; im.src = u;
}
// De 4 cuadros de ancho hasta la imagen completa cuando queda el 12 % del tiempo.
function paintFoto() {
  const c = $('#fc'); if (!c || !foto || !S?.fo) return; const e = S.phase === 'freveal' ? 1 : S.total ? 1 - Math.max(0, end - performance.now()) / S.total : 0, n = e >= .88 ? 999 : Math.round(4 * 32 ** (e / .88)); if (n === blocks) return; blocks = n;
  const g = c.getContext('2d'); let { im, x, y, w, h: t } = foto; if (n === 999) { g.imageSmoothingEnabled = true; g.drawImage(im, x, y, w, t, 0, 0, c.width, c.height); return; }
  let s = document.createElement('canvas'), tw = Math.max(1, n), th = Math.max(1, Math.round(n * t / w)); s.width = w; s.height = t; s.getContext('2d').drawImage(im, x, y, w, t, 0, 0, w, t);
  while (s.width / 2 > tw) { const z = document.createElement('canvas'); z.width = Math.max(tw, Math.ceil(s.width / 2)); z.height = Math.max(th, Math.ceil(s.height / 2)); z.getContext('2d').drawImage(s, 0, 0, z.width, z.height); s = z; } // a mitades, para promediar bien los colores
  const z = document.createElement('canvas'); z.width = tw; z.height = th; z.getContext('2d').drawImage(s, 0, 0, tw, th); g.imageSmoothingEnabled = false; g.drawImage(z, 0, 0, c.width, c.height);
}
setInterval(() => { if (S?.phase === 'fguess') paintFoto(); }, 120);
const fcan = () => `<canvas id="fc" width="960" height="960" role="img" aria-label="Foto misteriosa"></canvas>`;
const fintro = () => { const F = S.fo; return `<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>${F.mine ? '¡Sale tu foto!' : F.by ? 'Foto de ' + h(F.by) : 'Foto misteriosa'}</h2><h1 class="pop">${F.mine ? 'No digas nada' : '¿Quién o qué es?'}</h1>${S.joker ? `<div class="banner pop">${JOK[S.joker]}</div>` : ''}<h1 class="secs" aria-hidden="true"></h1></div>`; };
const fguess = () => { const F = S.fo; return `${timer()}<div class="wrap draw ${S.me ? '' : 'tv'}"><div class="row between"><h3>${F.by ? F.mine ? 'Tu foto' : 'Foto de ' + h(F.by) : h(F.theme)}</h3>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs"></div></div>${F.mine ? `<div class="banner" style="font-size:22px;padding:8px 14px;text-align:center">Es tu foto: ${h(F.word)}. ¡No digas nada!</div>` : F.can ? '<form id="ff" autocomplete="off" class="duo" style="grid-template-columns:1fr auto"><input id="fa" maxlength="60" aria-label="¿Qué o quién es?" placeholder="¿Qué o quién es?" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form><p id="rs" role="status" style="text-align:center;min-height:24px;font-weight:800"></p>' : ''}<div id="won"></div>${fcan()}<div id="feed"></div></div>`; };
function fotoPatch() {
  const F = S.fo; if (S.me && F.solved.includes(S.me) && $('#ff')) { $('#ff').remove(); $('#rs').remove(); $('#won').innerHTML = '<h2 class="pop yes" style="text-align:center">¡Acertaste!</h2>'; tune(523, 659, 784); }
  $('#feed').innerHTML = F.solved.map(i => P(i) ? `<b class="yes">${h(P(i).name)} acertó</b>` : '').join('') + F.tries.map(x => `<span>${h(x.name)}: ${h(x.text)}</span>`).join('');
}
const freveal = () => { const F = S.fo, my = P(S.me); return `${timer()}<div class="wrap draw ${S.me ? '' : 'tv'}" style="text-align:center"><h2 class="pop">Era: ${h(F.word)}</h2><h3>${F.solved.length ? 'Acertaron: ' + F.solved.map(i => h(P(i)?.name || '')).filter(Boolean).join(', ') : '¡Nadie la reconoció!'}${my?.gain ? ` · +${my.gain}` : ''}</h3>${fcan()}${stk()}</div>`; };

/* ---------- Mentiroso ---------- */
const lieq = fill => h(S.li.text).replace('___', fill ? `<u>${h(fill)}</u>` : '<span class="gap"></span>');
const liehead = t => `<div class="row wide between"><b>${t}</b>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs"></div></div>`;
const lwrite = () => { const G = S.li; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${liehead('Mentiroso · ' + h(G.theme))}<h2>${lieq()}</h2>${!S.me ? '<h3>Inventen una mentira que suene real</h3>' : G.mine ? `<div class="banner" style="font-size:24px">${h(G.mine)}</div><p>Mentira guardada. Pon cara de inocente.</p>` : '<form id="mlf" autocomplete="off" class="duo wide" style="grid-template-columns:1fr auto"><input id="mla" maxlength="50" aria-label="Tu mentira" placeholder="Tu mentira" autocorrect="off" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form><p id="rs" role="status" style="font-weight:800">Inventa algo que suene real para engañar a los demás.</p>'}${people()}</div>`; };
const lvote = () => { const G = S.li, can = S.me && G.vote === null; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}">${liehead('¿Cuál es la verdad?')}<h2>${lieq()}</h2><div class="lies">${G.opts.map((o, i) => `<button data-a="believe" data-id="${i}" class="${G.vote === i ? 'sel' : ''}" ${can && !o.own ? '' : 'disabled'}>${h(o.t)}${o.own ? '<small>Tu mentira</small>' : ''}</button>`).join('')}</div>${S.me && G.vote !== null ? '<p>Voto guardado.</p>' : ''}${people()}</div>`; };
const lshow = () => { const o = S.li.opts[S.li.show]; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>${lieq()}</h2><div class="lies one"><div class="bad pop">${h(o.t)}</div></div><h3>${o.fell.length === 1 ? 'Cayó' : 'Cayeron'}: ${o.fell.map(h).join(', ')}</h3><div class="banner pop late" style="animation-delay:1.3s">${o.by.length ? `¡Mentira de ${o.by.map(h).join(' y ')}!` : '¡Mentira del juego!'}</div></div>`; };
const lend = () => { const G = S.li, t = G.opts.find(o => o.ok), my = P(S.me); return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h3>La verdad es:</h3><h2>${lieq(t.t)}</h2><h3 class="yes">${t.fell.length ? 'Acertaron: ' + t.fell.map(h).join(', ') : '¡Nadie acertó!'}</h3>${my?.gain ? `<div class="banner pop">+${my.gain}</div>` : ''}<div class="hints">${G.opts.filter(o => !o.ok).sort((a, b) => b.fell.length - a.fell.length).map(o => `<div><span><small>${o.by.length ? 'Mentira de ' + o.by.map(h).join(' y ') : 'Mentira del juego'}</small>${h(o.t)}<small>${o.fell.length ? 'Engañó a ' + o.fell.map(h).join(', ') : 'No engañó a nadie'}</small></span></div>`).join('')}</div>${stk()}</div>`; };

/* ---------- El impostor ---------- */
let peek = false;
const pn = id => h(P(id)?.name || 'Alguien');
const secret = () => { const G = S.sp; if (!S.me) return ''; if (!G.role) return '<p>Entras en la próxima ronda.</p>'; // mismo aspecto para todos, así nadie se delata si le ven la pantalla
  return `<button class="secret" data-a="peek" aria-pressed="${peek}">${!peek ? '<b>Toca para ver tu secreto</b><small>Que nadie más lo vea</small>' : G.role === 'imp' ? `<b>Eres el impostor</b><small>Tema: ${h(G.cat)}. Disimula. Toca para ocultar</small>` : `<b>${h(G.word)}</b><small>Tema: ${h(G.cat)}. Toca para ocultar</small>`}</button>`; };
const hints = () => { const G = S.sp; return G.clues.length ? `<div class="hints">${G.order.map(id => ({ id, l: G.clues.filter(x => x.id === id) })).filter(x => x.l.length).map(x => `<div>${P(x.id) ? face(P(x.id).av) : ''}<span><small>${h(x.l[0].name)}</small>${x.l.map(y => h(y.text)).join(' · ')}</span></div>`).join('')}</div>` : ''; };
const ilook = () => `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h2>El tema es ${h(S.sp.cat)}</h2>${S.me ? secret() : '<h3>Miren su secreto en el celular. Alguien de aquí es el impostor</h3>'}${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs"></div></div>`;
const iclue = () => { const G = S.sp, mine = G.turn === S.me; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}" style="justify-content:flex-start"><div class="row wide between"><b>Tema: ${h(G.cat)}${G.laps > 1 ? ` · vuelta ${G.lap} de ${G.laps}` : ''}</b><div class="secs"></div></div>${mine ? '<h2>Te toca dar una pista</h2>' : `<div class="row" style="justify-content:center">${P(G.turn) ? face(P(G.turn).av) : ''}<h2>Pista de ${pn(G.turn)}</h2></div>`}${secret()}
  ${mine ? '<form id="hf" autocomplete="off" class="duo wide" style="grid-template-columns:1fr auto"><input id="ha" maxlength="40" aria-label="Tu pista" placeholder="Una palabra o frase corta" autocorrect="off" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form><p id="rs" role="status" style="font-weight:800">Ni muy fácil ni muy rara: el impostor también la lee.</p>' : ''}${hints()}</div>`; };
// El impostor dibujado
const sketching = () => S?.phase === 'idraw' && !!S.sp?.role && !S.sp.done;
const idraw = () => { const G = S.sp;
  if (!S.me || !G.role) return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h1 class="pop">${G.half > 1 ? '¡Terminen su dibujo!' : '¡Todos a dibujar!'}</h1><h2>El tema es ${h(G.cat)}</h2><h3>${S.me ? 'Entras en la próxima ronda.' : 'Dibujen en su celular, sin letras ni números. Alguien no sabe qué es.'}</h3>${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs" style="font-size:72px"></div>${people()}</div>`;
  if (G.done) return `${timer()}<div class="wrap mid"><h2 class="pop">¡Dibujo guardado!</h2><p>Que nadie vea tu celular.</p>${canvas()}<div class="secs"></div>${people()}</div>`;
  const imp = G.role === 'imp';
  return `${timer()}<div class="wrap draw"><div class="row between" style="flex-wrap:nowrap"><div><small>${imp ? `Tema: ${h(G.cat)}. Disimula` : 'Dibuja en secreto, sin letras:'}</small><h2 style="font-size:26px">${imp ? 'Eres el impostor' : h(G.word)}</h2></div><div class="secs"></div></div>${canvas()}${tools()}${G.half > 1 ? '<button class="btn go" data-a="sketched">¡Listo!</button>' : '<p style="text-align:center;font-weight:800">A la mitad verán los dibujos de todos.</p>'}</div>`; };
let arts = {}; const cols = n => n < 5 ? n : n < 7 ? 3 : n < 9 ? 4 : n < 11 ? 5 : 6;
function drawOn(c, l) { const g = c.getContext('2d'), k = c.width / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.setTransform(k, 0, 0, k, 0, 0); l.forEach(x => stripe(g, x, 0)); }
const hang = () => app.querySelectorAll('canvas[data-art]').forEach(c => drawOn(c, arts[c.dataset.art] || []));
// Todos los dibujos juntos. En la votación, cada dibujo es el botón para votar.
const gallery = () => { const G = S.sp, end = S.phase === 'ireveal', by = {}; if (end) Object.entries(G.votes).forEach(([a, b]) => (by[b] ||= []).push(pn(a)));
  const n = G.order.filter(P).length; return `<div class="gal" style="--n:${cols(n)}">${G.order.filter(P).map(i => { const can = !end && G.role && i !== S.me, in_ = `<canvas data-art="${i}" width="640" height="480" role="img" aria-label="Dibujo de ${pn(i)}"></canvas><span>${face(P(i).av)}<b>${pn(i)}</b></span>${end ? `<small>${by[i] ? 'Votaron: ' + by[i].join(', ') : 'Sin votos'}</small>` : i === S.me ? '<small>Tu dibujo</small>' : ''}`; return can ? `<button data-a="accuse" data-id="${i}" aria-pressed="${G.vote === i}">${in_}</button>` : `<div class="${end && i === G.who ? 'imp' : ''}">${in_}</div>`; }).join('')}</div>`; };
const artVote = () => { const G = S.sp, n = S.players.filter(p => p.done).length; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}" style="justify-content:flex-start"><div class="row wide between"><b>Discutan en voz alta</b><div class="secs"></div></div><h2>¿Qué dibujo no encaja?</h2>${G.role ? `<p>${G.vote ? 'Voto guardado. Puedes cambiarlo hasta que voten todos.' : 'Toca el dibujo de quien creas que es el impostor.'}</p>` : `<h3>${S.me ? '' : 'Voten en su celular. '}Votos: ${n} de ${G.order.filter(P).length}</h3>`}${gallery()}</div>`; };
const ishow = () => { const n = S.players.length; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}" style="justify-content:flex-start"><div class="row wide between"><h2>¡Miren todos!</h2><div class="secs"></div></div><div class="gal" id="mid" style="--n:${cols(n)}"></div><p>Enseguida siguen dibujando.</p></div>`; };
const ivote = () => { if (S.sp.ink) return artVote(); const G = S.sp, can = !!G.role, n = S.players.filter(p => p.done).length; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}" style="justify-content:flex-start"><div class="row wide between"><b>Discutan en voz alta</b><div class="secs"></div></div><h2>¿Quién es el impostor?</h2>${hints()}${can ? `<div class="sus">${G.order.filter(i => i !== S.me && P(i)).map(i => `<button data-a="accuse" data-id="${i}" aria-pressed="${G.vote === i}">${face(P(i).av)}<b>${pn(i)}</b></button>`).join('')}</div><p>${G.vote ? 'Voto guardado. Puedes cambiarlo hasta que voten todos.' : 'Toca a quien creas que está fingiendo.'}</p>${secret()}` : `<h3>${S.me ? '' : 'Voten en su celular. '}Votos: ${n} de ${G.order.length}</h3>`}</div>`; };
const ilast = () => { const G = S.sp; return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h2 class="pop">¡Atraparon a ${h(G.name)}!</h2>${G.role === 'imp' ? '<h3>Última oportunidad: ¿cuál era la palabra?</h3><form id="uf" autocomplete="off" class="duo wide" style="grid-template-columns:1fr auto"><input id="ua" maxlength="60" aria-label="La palabra secreta" placeholder="La palabra era…" autocorrect="off" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form>' : '<h3>Era el impostor. Si adivina la palabra, se lleva puntos</h3>'}<p>Tema: ${h(G.cat)}</p>${hints()}<div class="secs"></div></div>`; };
const ireveal = () => { const G = S.sp, my = P(S.me), by = {}; Object.entries(G.votes).forEach(([a, b]) => (by[b] ||= []).push(pn(a))); return `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><h2 class="pop">${G.caught ? (G.right ? `¡${h(G.name)} adivinó la palabra!` : `¡Atraparon a ${h(G.name)}!`) : `¡${h(G.name)} les engañó!`}</h2><h3>${G.caught ? '' : 'Era el impostor. '}La palabra era: ${h(G.word)}</h3>${G.guess && !G.right ? `<p>${h(G.name)} dijo “${h(G.guess)}”</p>` : ''}${my?.gain ? `<div class="banner pop">+${my.gain}</div>` : ''}${G.ink ? gallery() : ''}<div class="hints" ${G.ink ? 'hidden' : ''}>${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([id, l]) => `<div class="${id === G.who ? 'imp' : ''}">${P(id) ? face(P(id).av) : ''}<span><small>Votaron por ${pn(id)}: ${l.length}</small>${l.join(', ')}</span></div>`).join('') || '<p>Nadie votó.</p>'}</div>${stk()}</div>`; };

/* ---------- Dibuja y adivina ---------- */
const INKS = [['#2b1038', 'Negro'], ['#e11d48', 'Rojo'], ['#1d5fd0', 'Azul'], ['#15803d', 'Verde'], ['#f59e0b', 'Amarillo'], ['#7c4a1e', 'Café'], ['#ec5fa8', 'Rosado'], ['#ffffff', 'Borrador']], NIB = [7, 16, 34];
let inked = false, ink = [], pen = { c: 0, w: 1 }, stroke = null, pend = [], fresh_ = false;
const nib = x => x.c === 7 ? NIB[x.w] * 2 : NIB[x.w];
function line(x, from) {
  const g = $('#cv')?.getContext('2d'); if (!g) return; g.setTransform(1.6, 0, 0, 1.6, 0, 0); stripe(g, x, from);
}
function stripe(g, x, from) {
  const p = x.p, i = Math.max(0, from - 2); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INKS[x.c][0]; g.lineWidth = nib(x);
  g.beginPath(); g.moveTo(p[i], p[i + 1]); g.lineTo(p[i], p[i + 1]); for (let k = i + 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.stroke();
}
function repaint() { const c = $('#cv'); if (!c) return; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); ink.forEach(x => line(x, 0)); }
function inkIn(m) {
  if (m.o === 'all') { if (S?.sp?.ink ? inked : S?.dr?.mine && ink.length) return; ink = m.s.map(x => ({ ...x, p: [...x.p] })); return repaint(); }
  if (m.o === 'clear') { ink = []; return repaint(); }
  if (m.o === 'undo') { ink.pop(); return repaint(); }
  if (m.n || !ink.length) { ink.push({ c: m.c, w: m.w, p: [...m.p] }); return line(ink.at(-1), 0); }
  const x = ink.at(-1), n = x.p.length; x.p.push(...m.p); line(x, n);
}
function flush() { if (!pend.length || !stroke) return; net.send({ t: 'ink', p: pend.splice(0, 400), c: stroke.c, w: stroke.w, n: fresh_ }); fresh_ = false; if (pend.length) flush(); }
setInterval(flush, 60);
const spot = e => { const b = $('#cv').getBoundingClientRect(); return [Math.round(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * 1000), Math.round(Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)) * 750)]; };
const lift = () => { flush(); stroke = null; };
app.addEventListener('pointerdown', e => { if (e.target.id !== 'cv' || stroke || !(sketching() || S?.dr?.mine && S.phase === 'play')) return; e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch {} const p = spot(e); stroke = { ...pen, id: e.pointerId, p }; ink.push(stroke); inked = true; pend = [...p]; fresh_ = true; line(stroke, 0); $('#swap')?.remove(); });
app.addEventListener('pointermove', e => { if (!stroke || e.pointerId !== stroke.id || !$('#cv')) return; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = spot(x), n = stroke.p.length; if (Math.hypot(p[0] - stroke.p[n - 2], p[1] - stroke.p[n - 1]) < 4) continue; stroke.p.push(...p); pend.push(...p); line(stroke, n); } });
['pointerup', 'pointercancel'].forEach(t => app.addEventListener(t, e => { if (stroke && e.pointerId === stroke.id) lift(); }));
const canvas = () => `<canvas id="cv" width="1600" height="1200" class="${sketching() || S.dr?.mine && S.phase === 'play' ? 'mine' : ''}" role="img" aria-label="${S.dr ? 'Dibujo de ' + h(S.dr.name) : 'Tu dibujo'}"></canvas>`;
const blanks = () => `<div class="blanks" aria-label="La respuesta tiene ${S.dr.blanks.replace(/ /g, '').length} letras">${S.dr.blanks.split(' ').map(w => `<span>${'<i></i>'.repeat(w.length)}</span>`).join('')}</div>`;
const tools = () => `<div class="inks">${INKS.map(([c, n], i) => `<button data-a="pen" data-c="${i}" aria-label="${n}" aria-pressed="${pen.c === i}" style="--c:${c}">${i === 7 ? 'Borrar' : ''}</button>`).join('')}</div>
    <div class="row between"><div class="inks">${NIB.map((n, i) => `<button class="nib" data-a="pen" data-w="${i}" aria-label="Trazo ${['fino', 'medio', 'grueso'][i]}" aria-pressed="${pen.w === i}"><i style="width:${6 + i * 8}px;height:${6 + i * 8}px"></i></button>`).join('')}</div><div class="row"><button class="btn sm" data-a="undo">Deshacer</button><button class="btn sm" data-a="wipe">Limpiar</button></div></div>`;
function drawing() {
  const D = S.dr, tm = D.team !== null ? TEAM[D.team] : null, tag = tm ? `<div class="banner" style="background:${tm[1]};font-size:20px;padding:6px 14px">Adivina Equipo ${tm[0]}</div>` : '';
  if (D.mine) return `${timer()}<div class="wrap draw"><div class="row between"><div><small id="dt"></small><h2 id="dw"></h2></div><div class="secs"></div></div><div id="sw"></div>${canvas()}${tools()}<div id="feed"></div></div>`;
  return `${timer()}<div class="wrap draw ${S.me ? '' : 'tv'}"><div class="row between"><div><h3>Dibuja ${h(D.name)}</h3>${D.cat ? `<b id="dc">Tema: ${h(D.cat)}</b>` : ''}</div>${tag}${S.joker ? `<b>${JOK[S.joker]}</b>` : ''}<div class="secs"></div></div>
    ${D.can ? '<form id="gf" autocomplete="off" class="duo" style="grid-template-columns:1fr auto"><input id="ga" maxlength="60" aria-label="¿Qué es?" placeholder="¿Qué es?" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="btn go" style="min-height:58px">Enviar</button></form><p id="rs" role="status" class="nope" style="text-align:center;min-height:24px;font-weight:800"></p>' : ''}<div id="won"></div>${canvas()}<div id="bl"></div><div id="feed"></div></div>`;
}
function drawPatch() {
  const D = S.dr, won = S.me && D.solved.includes(S.me); if (D.mine) { $('#dw').textContent = D.word; $('#dt').textContent = D.cat ? `Tema: ${D.cat}. Sin letras ni números:` : 'Dibuja, sin letras ni números:'; $('#sw').innerHTML = D.swap && !ink.length ? '<button class="btn sm" id="swap" data-a="swap">Cambiar palabra</button>' : ''; } else { $('#bl').innerHTML = blanks(); if ($('#dc')) $('#dc').textContent = 'Tema: ' + D.cat; }
  if (won && $('#gf')) { $('#gf').remove(); $('#rs').remove(); $('#won').innerHTML = '<h2 class="pop yes" style="text-align:center">¡Acertaste!</h2>'; tune(523, 659, 784); }
  $('#feed').innerHTML = D.solved.map(i => `<b class="yes">${h(P(i).name)} acertó</b>`).join('') + D.tries.map(x => `<span>${h(x.name)}: ${h(x.text)}</span>`).join('');
}
const dreveal = () => { const D = S.dr, n = D.solved.length, my = P(S.me); return `${timer()}<div class="wrap draw ${S.me ? '' : 'tv'}" style="text-align:center"><h2 class="pop">Era: ${h(D.word)}</h2><h3>${!n ? 'Nadie adivinó. ¡Qué obra de arte!' : D.team !== null ? `¡${h(P(D.solved[0]).name)} adivinó! Suma el Equipo ${TEAM[D.team][0]}` : 'Acertaron: ' + D.solved.map(i => h(P(i).name)).join(', ')}${my?.gain ? ` · +${my.gain}` : ''}</h3>${canvas()}${stk()}</div>`; };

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
  return `<svg class="rosco" viewBox="-108 -108 216 216" role="img" aria-label="${h(name)}: ${u.ok} de ${n}"><circle r="70" fill="${c}"/>${L.map((l, i) => { const [x, y] = pt(90, i * 360 / n).split(' '), on = cur && !u.done && i === u.cur, s = u.st[i]; return `<g transform="translate(${x} ${y})"><circle r="${on ? r + 4 : r}" fill="${on ? '#fff' : ['#0a7186', '#157a43', '#b3173a', '#5b3f8c'][s]}" ${on ? 'stroke="#2b1038" stroke-width="4"' : ''}/><text text-anchor="middle" y="${r * .4}" font-size="${r * 1.15}" style="fill:${on ? '#2b1038' : '#fff'}">${l}</text>${s === 2 ? `<path d="M${-r} ${r}L${r} ${-r}" stroke="#fff" stroke-width="2"/>` : ''}</g>`; }).join('')}<text text-anchor="middle" y="8" font-size="52">${u.ok}</text><text text-anchor="middle" y="32" font-size="${Math.min(16, 210 / name.length)}">${h(name)}</text></svg>`; };
const roscos = () => { const R = S.ros; return R.turns ? rosco(R.k) : !S.me && R.units.length <= 4 ? `<div class="multi">${R.units.map((_, k) => rosco(k)).join('')}</div>` : R.mine >= 0 && S.me ? rosco(R.mine) : `<div class="chips">${R.units.map((u, k) => `<span>${h(unit(k).name)} · ${u.ok}</span>`).join('')}</div>`; };
const canPlay = () => S.me && S.ros.mine >= 0 && (!S.ros.turns || S.ros.mine === S.ros.k);
const said = () => { const l = S.ros.last; return !l ? '' : l.sent ? `Anotado: ${h(l.text)}` : l.pass ? 'Pasaron la ' + S.ros.letters[l.i] : l.ok ? `<b class="yes">¡${h(l.answer)}! Bien</b>` : `<b class="nope">Era ${h(l.answer)}</b>`; };
const clue = () => S.ros.q ? h(S.ros.q.text) : S.ros.turns || S.ros.mine >= 0 && S.me ? '¡Rosco terminado!' : 'Cada quien responde en su celular';
const roscoPlay = () => canPlay() ? `<div class="wrap" style="padding-top:0"><div class="sticky"><div style="margin:0 -16px">${timer()}</div><div class="play" style="padding-top:10px"><div class="letter" id="rl" style="width:70px;font-size:48px"></div><h3 id="rq" style="flex:1"></h3><div class="secs"></div></div></div>
  <form id="rf" autocomplete="off" style="display:grid;gap:10px"><input id="ra" maxlength="40" aria-label="Tu respuesta" placeholder="Tu respuesta" autocorrect="off" spellcheck="false" enterkeyhint="send"><div class="duo"><button type="button" class="btn sky" data-a="pass">Paso</button><button class="btn go">Responder</button></div></form><p id="rs" style="text-align:center;min-height:26px"></p><div id="rr" class="mid"></div></div>`
  : `${timer()}<div class="wrap mid ${S.me ? '' : 'tv'}"><div class="duel"><div id="rr"></div><div class="side"><div class="secs" style="font-size:clamp(48px,12vh,120px);text-align:center"></div><h2 id="rq"></h2><p id="rs" style="font-size:24px;min-height:36px"></p></div></div></div>`;
function roscoPatch() {
  const q = S.ros.q, a = $('#ra'); $('#rr').innerHTML = roscos(); $('#rq').innerHTML = clue(); $('#rs').innerHTML = said();
  if (a) { const i = q ? String(q.i) : 'fin'; $('#rl').textContent = q ? S.ros.letters[q.i] : '✓'; if (a.dataset.i !== i) { a.value = ''; a.dataset.i = i; } $('#rf').hidden = !q; }
  const l = S.ros.last, id = l ? S.round + '-' + S.ros.k + '-' + JSON.stringify(S.ros.units.map(u => u.st)) + l.i : ''; if (l && id !== lastRos && !l.pass) l.sent ? tune(560) : l.ok ? tune(660, 990) : tune(260, 180); lastRos = id;
}
const intro = () => { const { name, c } = unit(S.ros.k), mine = canPlay(); return `<div class="wrap mid"><h2>${mine ? '¡Prepárense, les toca!' : 'Turno del'}</h2><div class="banner" style="background:${c}">${name}</div><div class="secs" style="font-size:96px;text-align:center"></div><p>${mine ? 'Cualquiera del equipo puede escribir la respuesta. Si no la saben, toquen Paso y vuelve al final.' : 'Miren y animen. ¡No soplen!'}</p><div class="players">${S.players.filter(p => p.team === S.ros.units[S.ros.k].id).map(p => chip(p)).join('')}</div></div>`; };
const rreview = () => `${timer()}<div class="wrap"><h2 style="text-align:center">Resultado del Rosco</h2><div class="chips">${S.ros.units.map((u, k) => ({ u, k })).sort((a, b) => b.u.ok - a.u.ok).map(({ u, k }) => `<span style="background:${unit(k).c};color:#fff">${h(unit(k).name)}: ${u.ok} de ${S.ros.letters.length} · ${u.ok * S.ros.pts}</span>`).join('')}</div>${S.host && S.ros.rows.some(r => r.given) ? '<p style="text-align:center">Toca Vale si una respuesta marcada como error era correcta.</p>' : ''}
  <div class="ans">${S.ros.rows.map(r => `<div class="an"><b class="lt">${r.l}</b><div><b>${h(r.answer)}</b><small>${h(r.text)}<br>${h(unit(r.u).name)}: ${r.given ? 'escribió “' + h(r.given) + '”' : 'sin responder'}</small></div>${S.host && r.given ? `<button class="btn sm" data-a="rjudge" data-u="${r.u}" data-id="${r.i}">${r.ok ? 'Anular' : 'Vale'}</button>` : r.ok ? '<small>Aceptada</small>' : ''}</div>`).join('') || '<h3 style="text-align:center">¡Todo correcto!</h3>'}</div>${stk()}</div>`;
function review() {
  const { i, n, rows } = S.review, cat = S.cats[i], order = [...rows].sort((a, b) => b.pts - a.pts || (b.text ? 1 : 0) - (a.text ? 1 : 0));
  const why = r => !r.text ? 'Sin respuesta' : !r.ok ? (r.over ? 'Anulada por el anfitrión' : r.votes ? 'Anulada por votos' : 'No vale') : (r.rep ? 'Repetida' : 'Única') + (r.first ? ', la más rápida' : '') + (r.votes ? ` · ${r.votes} en duda` : '');
  return `${timer()}<div class="wrap"><div class="row between"><div class="row" style="flex-wrap:nowrap"><div class="letter" style="width:64px;font-size:44px">${S.letter}</div><div><h2>${h(cat.name)}</h2>${n > 1 ? `<p>Categoría ${i + 1} de ${n}</p>` : ''}</div></div><p>${S.host ? 'Toca Vale o Anular para corregir una respuesta.' : 'Toca Dudo si una respuesta no vale.'}</p></div>
  <div class="ans">${order.map(r => { const p = P(r.pid); return `<div class="an ${r.ok ? r.rep ? '' : 'uni' : 'no'}">${face(p.av)}<div><span class="nm">${h(p.name)}</span><b>${h(r.text) || '—'}</b><small>${why(r)}</small></div>${r.text && S.host ? `<button class="btn sm" data-a="judge" data-id="${r.pid}">${r.ok ? 'Anular' : 'Vale'}</button>` : r.text && S.me && S.me !== r.pid ? `<button class="btn sm" data-a="vote" data-id="${r.pid}" aria-pressed="${r.voted}">Dudo</button>` : ''}<span class="pts">${r.pts}</span></div>`; }).join('')}</div>${stk()}</div>`;
}
const teams = () => TEAM.slice(0, S.cfg.teams).map(([n, c], i) => { const l = S.players.filter(p => p.team === i); return { n, c, s: l.length ? Math.round(l.reduce((a, p) => a + p.score, 0) / l.length) : 0, k: l.length }; }).filter(t => t.k).sort((a, b) => b.s - a.s);
const teamRank = () => S.cfg.teams ? `<div class="rank">${teams().map((t, i) => `<div class="rk" style="background:${t.c};color:#fff"><span class="n">${i + 1}</span>Equipo ${t.n}<span class="s">${t.s}</span></div>`).join('')}<p style="text-align:center">El puntaje del equipo es el promedio de sus jugadores.</p></div>` : '';
const sorted = () => [...S.players].sort((a, b) => b.score - a.score);
const rank = (from = 0, gain = true) => { const l = sorted(); return `<div class="rank">${l.map((p, i) => i < from ? '' : `<div class="rk ${p.id === S.me ? 'me' : ''}"><span class="n">${l.findIndex(x => x.score === p.score) + 1}</span>${face(p.av)}<span class="nm">${h(p.name)}${gain && p.gain ? ` <em>${p.gain > 0 ? '+' : ''}${p.gain}</em>` : ''}</span><span class="s">${p.score}</span></div>`).join('')}</div>`; };
const scores = () => `${timer()}<div class="wrap mid" style="justify-content:flex-start"><h2>Así van</h2>${S.stolen ? `<div class="banner">${h(P(S.stolen.by).name)} le robó ${S.stolen.n} a ${h(P(S.stolen.from).name)}</div>` : ''}${teamRank()}${rank()}${stk()}</div>`;
function final() {
  const l = sorted(), t = S.cfg.teams && teams(), pod = [[1, 90, '#0a7186'], [0, 140, '#f0324f'], [2, 60, '#6b2fa0']].filter(([i]) => l[i]);
  const win = t ? (t[1]?.s === t[0].s ? '¡Empate entre equipos!' : `¡Gana el equipo ${t[0].n}!`) : l.length > 1 && l[1].score === l[0].score ? '¡Empate en la cima!' : l[0] ? `¡Gana ${h(l[0].name)}!` : 'Fin';
  return `<div class="wrap mid">${Array.from({ length: 26 }, (_, i) => `<i class="confetti" style="left:${(i * 37) % 100}%;background:${['#f0324f', '#0a7186', '#fff', '#6b2fa0'][i % 4]};animation-delay:-${(i * .53) % 3.4}s"></i>`).join('')}<h1>${win}</h1>${potWon()}<div class="podium">${pod.map(([i, ht, c]) => `<div>${face(l[i].av)}<span class="nm">${h(l[i].name)}</span>${l[i].score}<i style="height:${ht}px;background:${c}">${l.findIndex(x => x.score === l[i].score) + 1}</i></div>`).join('')}</div>${teamRank()}${l.length > 3 ? rank(3, false) : ''}${S.host ? '<div class="duo wide narrow"><button class="btn go" data-a="start">Otra igual</button><button class="btn" data-a="lobby">Cambiar juego</button></div>' : '<p>El anfitrión puede empezar otra partida.</p>'}${stk()}</div>`;
}
const saved = () => { const last = S.round >= S.rounds; return `<div class="wrap mid ${S.me ? '' : 'tv'}"><h2 class="pop">${last ? '¡Terminaron las rondas!' : '¡Respuestas guardadas!'}</h2><p>${last ? 'Ahora sí, a ver cómo les fue.' : 'Los resultados salen al final. ¡Sigan!'}</p>${stk()}</div>`; };
const gintro = () => `<div class="wrap mid ${S.me ? '' : 'tv'}"><h1 class="pop">¡Hora de los resultados!</h1><p style="font-size:22px">${S.pend === 1 ? 'Revisen la ronda' : `Revisen las ${S.pend} rondas`} y descubran quién gana.</p>${stk()}</div>`;
const VIEWS = { pot, nask, nplay, nbet, nreal, nshow, jwrite, jread, jvote, jend, tintro, tread, tplay, tout, tend, fintro, fguess, freveal, lwrite, lvote, lshow, lend, saved, gintro, ilook, idraw, ishow, iclue, ivote, ilast, ireveal, dreveal, buzz: buzzer, splay, steal: splay, sreveal, tally, wreview, intro, rreview, lobby, ready, spin, review, reveal: trivia, scores, final };
// En la pantalla grande nadie va a bajar con el dedo: si algo no cabe, se encoge hasta que quepa.
function fit() {
  const w = $('.wrap'); if (!w) return; w.style.zoom = w.style.maxWidth = ''; if (!bigScreen() || S.phase === 'lobby' || location.hash === '#admin') return;
  const d = document.documentElement; for (let i = 0, z = 1; i < 8 && z > .5; i++) { const over = d.scrollHeight - innerHeight; if (over < 1) break; const t = w.getBoundingClientRect().height; z = Math.max(.5, z * (t - over) / t - .005); w.style.zoom = z; w.style.maxWidth = Math.round(1160 / z) + 'px'; }
}
addEventListener('resize', fit); document.fonts?.ready.then(fit);
function draw() { paint(); fit(); }
function paint() {
  document.body.classList.toggle('grande', bigScreen());
  music(); vozNow();
  if (location.hash === '#admin') { if (key !== 'admin') { key = 'admin'; Admin.open(app, h, toast); } return; }
  if (page === 'home' || !S) { key = 'home'; app.innerHTML = home(); return; }
  const writing = ['play', 'grace', 'closing'].includes(S.phase) && !S.q && !S.ros && !S.rain && !S.sv && !S.dr, drw = S.phase === 'play' && !!S.dr, sv = S.phase === 'splay' || S.phase === 'steal', ros = S.phase === 'play' && !!S.ros, rain = S.phase === 'play' && !!S.rain, k = ros || rain ? 'r' + S.round + '-' + (S.ros || S.rain).k : writing ? 'w' + S.round : S.phase + S.round + (S.phase === 'iclue' ? '-' + S.sp.k : S.phase === 'idraw' ? `-${S.sp.half}-${S.sp.done}` : S.ne ? `-${S.ne.mine ?? ''}-${S.ne.bet ?? ''}` : S.jo ? `-${S.jo.k}${S.jo.mine ? 'm' : ''}${S.jo.vote ?? ''}` : S.la ? `-${S.la.k}-${S.la.pick ?? ''}` : S.li ? `-${S.li.k}${S.li.mine ? 'm' : ''}${S.li.vote ?? ''}` : '') + (S.review?.i ?? '') + (S.rain?.g?.i ?? '');
  const isNew = k !== key, was = key; key = k;
  if (writing && !isNew) return patch();
  if (ros && !isNew) return roscoPatch();
  if (rain && !isNew) return rainPatch();
  if (sv && !isNew) return svPatch();
  if (drw && !isNew) return drawPatch();
  if ((S.phase === 'lwrite' || S.phase === 'lvote') && !isNew) { const pp = $('#people'); if (pp) pp.outerHTML = people(); return; }
  if (S.ne && S.phase !== 'scores' && !isNew) { const pp = $('#people'); if (pp) pp.outerHTML = people(); return; }
  if (S.jo && !isNew) { const pp = $('#people'); if (pp) pp.outerHTML = people(); return; }
  if (S.la && !isNew) { const pp = $('#people'); if (pp) pp.outerHTML = lasts(); return; }
  if (S.phase === 'idraw' && !isNew) { const pp = $('#people'); if (pp) pp.outerHTML = people(); return; }
  if (S.phase === 'fguess' && !isNew) return fotoPatch();
  if (['freveal', 'lshow', 'lend', 'dreveal', 'ilook', 'ishow', 'iclue', 'ilast', 'ireveal'].includes(S.phase) && !isNew) return;
  if (S.phase === 'reveal' && !isNew) { const o = $('#okb'); if (o) o.outerHTML = okbtn(); return; }
  if (S.phase === 'ready') peek = false;
  if (S.phase === 'spin' && !isNew) return;
  if (S.ne && isNew) { numT = ''; spinT.forEach(clearTimeout); spinT = []; }
  const f = document.activeElement?.dataset, keep = f?.a && !isNew ? `[data-a="${f.a}"]${f.id ? `[data-id="${f.id}"]` : ''}` : '';
  app.innerHTML = top_() + (rain ? rainPlay() : ros ? roscoPlay() : drw ? drawing() : writing ? words() : (VIEWS[S.phase] || trivia)()) + hostbar();
  if (keep) $(keep)?.focus();
  if (isNew && S.host && S.round && S.code + S.round !== seenRound) { seenRound = S.code + S.round; net.send({ t: 'seen' }); } // para no repetir preguntas otro día
  if (isNew) {
    scrollTo(0, 0); lastSec = -1;
    if (S.phase === 'spin') runWheel();
    if (S.phase === 'ready' && S.turn === S.me) { tune(660, 880); buzz([80, 60, 80]); }
    if (S.phase === 'reveal' && S.me) S.choice === S.q.correct ? tune(523, 659, 784) : tune(300, 220);
    if (S.phase === 'pot') { tune(660, 880); if (S.me) buzz([80, 60, 80]); }
    if (S.phase === 'gintro') tune(392, 523, 659, 784);
    if (S.phase === 'final' && was !== 'home') tune(523, 659, 784, 1047, 784, 1047);
  }
  if (drw || S.phase === 'dreveal') { if (drw) ink = []; stroke = null; pend = []; repaint(); if (drw) { drawPatch(); $('#ga')?.focus(); if (S.dr.mine || S.dr.can) buzz([80, 60, 80]); } else if (S.dr.solved.length) tune(523, 659, 784); net.send({ t: 'inkall' }); }
  if (S.sp?.ink) { if (isNew) { stroke = null; pend = []; inked = false; if (S.phase === 'idraw' && S.sp.half < 2) ink = []; if (S.phase === 'ready' || S.phase === 'idraw') arts = {}; if (S.phase === 'idraw' && S.sp.role) { repaint(); if (!S.sp.done) buzz([80, 60, 80]); } net.send({ t: 'inkall' }); } hang(); }
  if (S.ne && isNew) {
    $('#naq')?.focus(); if ((S.phase === 'nask' || S.phase === 'nreal') && S.ne.who === S.me && S.me || S.phase === 'nplay' && $('#kp') || S.phase === 'nbet' && S.me && S.ne.bet === null) buzz([80, 60, 80]); if (S.phase === 'nplay' && S.ne.mine === null) tune(440, 587);
    if (S.phase === 'nshow' && S.ne.n !== null && S.ne.vals.length) { for (let t = 0, g = 90; t < 4100; t += g, g *= 1.09) spinT.push(setTimeout(() => beep(500 + t / 10, .04, 'square', .05), t)); spinT.push(setTimeout(() => { !S.me || P(S.me).gain ? tune(523, 659, 784, 1047) : tune(330, 260); buzz(60); }, 4300)); }
  }
  if (S.jo && isNew) { $('#joa')?.focus(); if (S.phase === 'jread') tune(440, 587); if (S.phase === 'jend' && S.jo.win.length) tune(523, 659, 784, 1047); if (S.phase === 'jwrite' && !S.jo.mine || S.phase === 'jvote' && S.jo.vote === null) buzz([80, 60, 80]); }
  if (S.la && isNew) { const a = inLa(); if (S.phase === 'tplay' && S.la.pick === null) { beep(880, .12); if (S.me && a) buzz(60); } if (S.phase === 'tout') { S.la.lost.includes(S.me) || (!S.me && S.la.lost.length) ? tune(300, 240, 180) : tune(523, 659); if (S.la.lost.includes(S.me)) buzz([200, 80, 200]); } if (S.phase === 'tend') tune(523, 659, 784, 1047); if (S.phase === 'tintro') tune(392, 494, 587); }
  if (S.phase === 'fintro' && isNew) tune(440, 550, 660);
  if (S.fo && isNew && (S.phase === 'fguess' || S.phase === 'freveal')) { foto = null; blocks = 0; net.send({ t: 'photo' }); if (S.phase === 'fguess') { fotoPatch(); $('#fa')?.focus(); if (S.fo.can) buzz([80, 60, 80]); } else if (S.fo.solved.length) tune(523, 659, 784); }
  if (S.li && isNew) { $('#mla')?.focus(); if (S.phase === 'lshow') setTimeout(() => tune(300, 240), 1300); if (S.phase === 'lend') tune(523, 659, 784); if (S.phase === 'lwrite' && !S.li.mine || S.phase === 'lvote' && S.li.vote === null) buzz([80, 60, 80]); }
  if (S.sp && isNew) { $('#ha,#ua')?.focus(); if (S.phase === 'ilook' || S.sp.turn === S.me && S.me) buzz([80, 60, 80]); if (S.phase === 'ilast') tune(523, 659, 784); if (S.phase === 'ireveal' && !S.sp.caught) tune(300, 260, 220); }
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
  if (!S || !$('.time,.secs')) return; const left = Math.max(0, end - performance.now()), s = Math.ceil(left / 1000), hot = s <= 5 && ['play', 'grace', 'splay', 'steal', 'idraw', 'iclue', 'ilast', 'lwrite', 'lvote', 'fguess', 'tplay', 'jwrite', 'jvote', 'nask', 'nplay', 'nbet'].includes(S.phase);
  if (S.phase === 'nplay' && left < 300 && numT) sendNum(); // si se acaba el tiempo, vale lo que ya escribió
  if (S.phase === 'play' && S.rain && left < 300 && $('#la')?.value.trim()) sendWord();
  const t = $('#time'); if (t) { t.firstChild.style.width = (S.total ? left / S.total * 100 : 0) + '%'; t.classList.toggle('hot', hot); }
  app.querySelectorAll('.secs').forEach(e => { e.textContent = s; });
  if (hot && s !== lastSec && s > 0) beep(s < 3 ? 1000 : 760, .07); lastSec = s;
}
setInterval(tick, 100);
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { e.className = ''; }, 2600); };
function sticker(m) { if (!S || page !== 'room' || location.hash === '#admin') return; const d = document.createElement('div'); d.innerHTML = face(P(m.pid).av) + `<span><b>${h(P(m.pid).name)}</b>${h(m.text)}</span>`; d.style.left = 3 + Math.random() * (innerWidth < 700 ? 25 : 60) + '%'; $('#stickers').append(d); beep(700 + m.text.length * 20, .06); setTimeout(() => d.remove(), 2600); }

/* ---------- Acciones ---------- */
const save = () => { me.name = $('#name')?.value.trim() ?? me.name; store.set('me', me); };
const named = () => { save(); if (me.name) return true; toast('Escribe tu nombre primero'); $('#name').focus(); };
const sure = b => { if (b.dataset.sure) return true; const t = b.textContent; b.dataset.sure = 1; b.textContent = '¿Seguro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 2500); };
app.addEventListener('click', e => {
  if (location.hash === '#admin') return Admin.click(e);
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const { a, id } = b.dataset, send = (t, o) => net.send({ t, ...o });
  ({
    avs() { if (page !== 'room') save(); chooser(); },
    mk() { save(); screen = 'make'; draw(); }, nocode() { save(); history.replaceState(null, '', location.pathname); draw(); }, jn() { save(); screen = 'join'; draw(); },
    join() { const c = $('#code').value.trim().toUpperCase(); if (!named()) return; if (!/^[A-Z]{4}$/.test(c)) { toast('El código tiene 4 letras'); return $('#code').focus(); } if (once()) fresh = true, send('join', { code: c, name: me.name, av: me.av }); },
    create() { const play = !!b.dataset.play; if (play && !named()) return; if (!once()) return; save(); send('create', { play, name: me.name, av: me.av, seen: store.get('seen') }); if (window.DEMO) for (let i = 0; i < 3; i++) send('bot'); },
    admin() { save(); location.hash = 'admin'; }, mute() { mute = !mute; store.set('mute', mute); music(); vozNow(); if (!mute) beep(660); },
    voz() { // encender la voz enciende también el sonido, porque sin él no se oye
      if (vozIs()) { voz = false; store.set('voz', voz); return vozNow(); }
      if (voz && !mute) Voice.again(); voz = true; store.set('voz', voz); if (mute) { mute = false; store.set('mute', mute); music(); } vozNow(); if (Voice.ok() && !Voice.line(S.tv || S)) Voice.say('Voz activada');
      setTimeout(() => { if (S && voz && !vozIs()) toast('Esta pantalla no tiene una voz en español. Entren con un celular y la voz sale ahí'); }, 900);
    }, music() { songs(); },
    leave() { if (sure(b)) { send('leave'); if (/^#[a-z]{4}$/i.test(location.hash)) history.replaceState(null, '', location.pathname); } },
    mode() { send('config', { mode: id }); }, rounds() { send('config', { rounds: +id }); }, teams() { send('config', { teams: +id }); }, team() { send('team'); }, bot() { send('bot'); }, kick() { if (sure(b)) send('kick', { pid: id }); },
    level() { send('config', { level: +id }); }, turns() { send('config', { turns: id === '1' }); }, potdn() { potTo(potAt() - 1); }, potup() { potTo(potAt() + 1); }, inpot() { send('inpot', { yes: id === '1' }); beep(id === '1' ? 880 : 400); buzz(30); }, potdone() { send('potdone'); }, asks() { send('config', { asks: id === '1' }); }, bets() { send('config', { bets: id === '1' }); }, key() { keyIn(id); }, near() { sendNum(); }, bet() { send('bet', { n: +id }); beep(600); buzz(30); }, idea() { const q = $('#naq'), i = id.indexOf('___'); q.value = id; q.focus(); if (i >= 0) q.setSelectionRange(i, i + 3); }, buzz() { send('buzz'); buzz(60); }, swap() { send('swap'); }, ok() { send('ok', { gen: S.gen }); beep(700); }, late() { send('config', { late: id === '1' }); }, pics() { send('config', { pics: +id }); }, pickfoto() { picker.click(); }, drop() { if (sure(b)) send('drop', { id }); }, famoff() { send('family', { off: 1, name: id }); }, fam() { $('#phd')?.remove(); const d = document.createElement('dialog'); d.id = 'phd'; d.innerHTML = '<form style="display:grid;gap:12px"><label>Palabra clave<input id="famk" type="password" maxlength="60" required autocomplete="off"></label><p>Agrega las preguntas de su grupo a los juegos.</p><button class="btn go">Abrir</button><button type="button" class="link">Cancelar</button></form>'; document.body.append(d); d.querySelector('.link').onclick = () => d.remove(); d.querySelector('form').onsubmit = e => { e.preventDefault(); send('family', { key: $('#famk').value }); d.remove(); }; d.onclose = () => d.remove(); d.showModal(); }, laugh() { send('laugh', { i: +id }); beep(600); buzz(30); }, dash() { send('dash', { i: +id }); beep(600); buzz(30); }, believe() { send('believe', { i: +id }); beep(600); buzz(30); }, accuse() { send('accuse', { pid: id }); beep(500); buzz(30); }, sketched() { if (!ink.length) return toast('Dibuja algo primero'); send('sketched'); beep(880); }, peek() { peek = !peek; b.outerHTML = secret(); $('.secret')?.focus(); }, undo() { lift(); if (ink.pop()) { repaint(); send('ink', { o: 'undo' }); } }, wipe() { if (sure(b)) { lift(); ink = []; repaint(); send('ink', { o: 'clear' }); delete b.dataset.sure; b.textContent = 'Limpiar'; } },
    pen() { if (b.dataset.c) pen.c = +b.dataset.c; else pen.w = +b.dataset.w; app.querySelectorAll('[data-a=pen]').forEach(x => x.setAttribute('aria-pressed', x.dataset.c ? +x.dataset.c === pen.c : +x.dataset.w === pen.w)); }, grade() { send('grade', { u: +b.dataset.u, i: +id }); }, rjudge() { send('rjudge', { u: +b.dataset.u, i: +id }); },
    pass() { if (S.ros?.q) { send('rosco', { i: S.ros.q.i, pass: true }); $('#ra').focus(); } },
    start() { send('start'); }, spin() { send('spin'); }, skip() { send('skip', { gen: S.gen }); }, end() { if (sure(b)) send('lobby'); }, lobby() { send('lobby'); },
    opt() { send('submit', { choice: +id }); beep(600); buzz(30); }, vote() { send('vote', { pid: id }); }, judge() { send('judge', { pid: id }); }, stk() { send('sticker', { text: id }); }
  })[a]?.();
});
app.addEventListener('submit', e => {
  if (location.hash === '#admin') return Admin.submit(e);
  e.preventDefault();
  if (e.target.id === 'ff') { const a = $('#fa'), t = a.value.trim(); $('#rs').textContent = ''; if (t) net.send({ t: 'spot', text: t }); a.value = ''; a.focus(); return; }
  if (e.target.id === 'naf') { const a = $('#naq'), t = a.value.trim(), i = t.indexOf('___'); if (i >= 0) { toast('Escribe un nombre donde está ___'); a.focus(); return a.setSelectionRange(i, i + 3); } if (t) net.send({ t: 'nask', text: t }); a.focus(); return; }
  if (e.target.id === 'jof') { const a = $('#joa'), t = a.value.trim(); if (t) net.send({ t: 'joke', text: t }); a.focus(); return; }
  if (e.target.id === 'mlf') { const a = $('#mla'), t = a.value.trim(); if (t) net.send({ t: 'lie', text: t }); a.focus(); return; }
  if (e.target.id === 'hf' || e.target.id === 'uf') { const a = $('#ha,#ua'), t = a.value.trim(); if (t) net.send({ t: a.id === 'ha' ? 'clue' : 'unmask', text: t }); a.focus(); return; }
  if (e.target.id === 'gf') { const a = $('#ga'), t = a.value.trim(); $('#rs').textContent = ''; if (t) net.send({ t: 'guess', text: t }); a.value = ''; a.focus(); return; }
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
  if (e.target.id === 'potr') return potTo(+e.target.value, false);
  if (e.target.dataset.cat) { check(); clearTimeout(draftT); draftT = setTimeout(() => net.send({ t: 'draft', ans: answers() }), 300); }
});
app.addEventListener('change', e => { if (location.hash === '#admin') Admin.change(e); else if (e.target.id === 'potr') potTo(+e.target.value); });
addEventListener('hashchange', () => { key = ''; draw(); });
net = connect(); draw();
}
// Conserva abierto el teclado del celular al tocar Paso, Responder o Apuntar.
document.addEventListener('pointerdown', e => { if (e.target.closest?.('#rf button, #lf button, #sf button, #gf button, #ff button')) e.preventDefault(); });
document.addEventListener('mousedown', e => { if (e.target.closest?.('#rf button, #lf button, #sf button, #gf button, #ff button')) e.preventDefault(); });
