// Pantalla de administración: preguntas, categorías, letras y ajustes.
window.Admin = (() => {
  const KEY = 'gyb-content'; let C = null, tab = 'q', filter = '', letter = '', level = 0, find = '', edit = null, pin = '', box, H, toast, saving = Promise.resolve();
  const demo = () => window.DEMO;
  const loadLocal = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x) return Engine.cleanContent(upgradeContent(x)); } catch {} return Engine.cleanContent(DEFAULT_CONTENT); };
  async function api(method, body) {
    const r = await fetch('/api/content', { method, headers: { 'x-admin-pin': encodeURIComponent(pin), 'content-type': 'application/json' }, body });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'No se pudo conectar'), { status: r.status }); return j;
  }
  function save(msg = 'Guardado') {
    C = Engine.cleanContent(C);
    if (demo()) { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch {} App.content = C; return toast(msg); }
    const body = JSON.stringify(C);
    saving = saving.then(() => api('PUT', body)).then(() => toast(msg), e => toast('No se guardó: ' + e.message));
  }
  const S = [['jokeTime', 'Completa la frase: segundos para escribir'], ['jokeVote', 'Completa la frase: segundos para votar'], ['ptsJoke', 'Completa la frase: puntos por voto (la mejor suma el doble extra)'], ['lastTime', 'El último en pie: segundos para contestar'], ['ptsLast', 'El último en pie: puntos por ganar (el segundo gana la mitad)'], ['photoTime', 'Foto misteriosa: segundos por foto'], ['ptsPhoto', 'Foto misteriosa: puntos por reconocerla'], ['lieTime', 'Mentiroso: segundos para inventar'], ['lieVote', 'Mentiroso: segundos para votar'], ['ptsLie', 'Mentiroso: puntos por hallar la verdad (engañar da la mitad)'], ['spyTime', 'El impostor: segundos por pista'], ['voteTime', 'El impostor: segundos para discutir y votar'], ['ptsSpy', 'El impostor: puntos'], ['knowTime', '¿Cuánto me conoces?: segundos para responder'], ['drawTime', 'Dibuja y adivina: segundos para dibujar'], ['ptsKnow', '¿Cuánto me conoces?: puntos por acertar'], ['ptsDraw', 'Dibuja y adivina: puntos por adivinar'], ['classicTime', 'Basta clásico: segundos por ronda'], ['classicCount', 'Basta clásico: cantidad de categorías'], ['graceTime', 'Segundos extra después del ¡Basta!'], ['quickTime', 'Basta ruleta: segundos por ronda'], ['triviaTime', 'Trivia: segundos para responder'], ['surveyTime', '100 personas dicen: segundos por respuesta'], ['rainTime', 'Lluvia de palabras: segundos por equipo'], ['roscoTime', 'Rosco: segundos por equipo'], ['roscoLetters', 'Rosco: cantidad de letras'], ['reviewTime', 'Segundos para revisar cada categoría'],
    ['ptsUnique', 'Puntos por respuesta única'], ['ptsRepeat', 'Puntos por respuesta repetida'], ['ptsFirst', 'Extra al primero en Basta ruleta'], ['ptsRosco', 'Puntos por letra acertada en el Rosco'], ['ptsSurvey', '100 personas dicen: multiplicador de puntos'], ['ptsRain', 'Puntos por palabra en Lluvia de palabras'], ['ptsTrivia', 'Puntos por acertar en trivia'], ['ptsSpeed', 'Extra máximo por rapidez en trivia']];
  const LV = ['', 'Fácil', 'Medio', 'Difícil'], lvSel = (attr, v, label = 'Nivel') => `<select class="lv" ${attr} aria-label="${label}">${[1, 2, 3].map(n => `<option value="${n}" ${n === v ? 'selected' : ''}>${LV[n]}</option>`).join('')}</select>`;
  const okLv = q => !level || q.lv === level, lvFilter = () => `<label>Nivel<select id="f-lv"><option value="0">Todos</option>${[1, 2, 3].map(n => `<option value="${n}" ${n === level ? 'selected' : ''}>${LV[n]}</option>`).join('')}</select></label>`;
  const themes = () => [...new Set(C.questions.map(q => q.theme))].sort((a, b) => a.localeCompare(b, 'es'));
  const list = () => { const f = C.questions.filter(q => okLv(q) && (!filter || q.theme === filter) && (!find || Engine.norm(q.text + ' ' + q.options.join(' ')).includes(Engine.norm(find))));
    return `<p>${f.length} ${f.length === 1 ? 'pregunta' : 'preguntas'}${f.length > 150 ? '. Se muestran 150; usa el buscador para ver otras' : ''}</p>` + f.slice(0, 150).map(q => `<div class="item q"><div class="grow"><b>${H(q.text)}</b><small>${H(q.theme)} · ${LV[q.lv]} · Correcta: ${H(q.options[0])}</small></div><div class="acts"><button class="btn sm" data-a="edit" data-id="${q.id}">Editar</button><button class="btn sm" data-a="delq" data-id="${q.id}">Borrar</button></div></div>`).join(''); };
  const clues = () => { const f = C.clues.filter(q => okLv(q) && (!letter || Engine.letterOf(q.answer) === letter) && (!find || Engine.norm(q.text + ' ' + q.answer).includes(Engine.norm(find)))).sort((a, b) => Engine.letterOf(a.answer).localeCompare(Engine.letterOf(b.answer), 'es'));
    return `<p>${f.length} ${f.length === 1 ? 'pista' : 'pistas'}${f.length > 150 ? '. Se muestran 150; elige una letra para ver otras' : ''}</p>` + f.slice(0, 150).map(q => `<div class="item"><b class="lt">${Engine.letterOf(q.answer)}</b><input class="grow two" id="pt-${q.id}" data-p="text" data-id="${q.id}" maxlength="160" aria-label="Pista" value="${H(q.text)}"><input class="grow" id="pa-${q.id}" data-p="answer" data-id="${q.id}" maxlength="80" aria-label="Respuesta" value="${H(q.answer)}">${lvSel(`id="pl-${q.id}" data-p="lv" data-id="${q.id}"`, q.lv)}<button class="btn sm" data-a="delp" data-id="${q.id}">Borrar</button></div>`).join(''); };
  const polls = () => { const f = C.surveys.filter(q => okLv(q) && (!find || Engine.norm(q.text + ' ' + q.answers.map(a => a.t).join(' ')).includes(Engine.norm(find))));
    return `<p>${f.length} ${f.length === 1 ? 'pregunta' : 'preguntas'}</p>` + f.slice(0, 150).map(q => `<div class="item q"><div class="grow"><b>${H(q.text)}</b><small>${LV[q.lv]} · ${q.answers.map(a => `${H(a.t.split('/')[0])} ${a.p}`).join(', ')}</small></div><div class="acts"><button class="btn sm" data-a="edite" data-id="${q.id}">Editar</button><button class="btn sm" data-a="dele" data-id="${q.id}">Borrar</button></div></div>`).join(''); };
  const pollForm = q => `<form class="card" id="ef"><h3>${q.id ? 'Editar pregunta' : 'Pregunta nueva'}</h3><div class="g2" style="margin:12px 0"><label>Pregunta<input id="e-text" maxlength="140" required placeholder="Algo que llevas a la playa" value="${H(q.text || '')}"></label><label>Nivel${lvSel('id="e-lv"', q.lv || level || 1)}</label></div>
    <label>Respuestas, una por línea, con sus puntos<textarea id="e-ans" rows="8" required placeholder="Toalla = 40&#10;Protector solar / bloqueador = 35&#10;Pelota = 25">${H((q.answers || []).map(a => `${a.t.split('/').map(x => x.trim()).join(' / ')} = ${a.p}`).join('\n'))}</textarea></label><p style="margin:8px 0 12px">De 3 a 8 respuestas. Usa / para aceptar otras formas de decir lo mismo.</p>
    <div class="row"><button class="btn sky">Guardar pregunta</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
  const row = (q, text, small, ed, del) => `<div class="item q"><div class="grow"><b>${H(text)}</b><small>${LV[q.lv]}${small}</small></div><div class="acts">${ed ? `<button class="btn sm" data-a="${ed}" data-id="${q.id}">Editar</button>` : ''}<button class="btn sm" data-a="${del}" data-id="${q.id}">Borrar</button></div></div>`, hit = s => !find || Engine.norm(s).includes(Engine.norm(find));
  const abouts = () => { const f = C.about.filter(q => okLv(q) && hit(q.text + ' ' + q.options.join(' '))); return `<p>${f.length} ${f.length === 1 ? 'pregunta' : 'preguntas'}</p>` + f.slice(0, 150).map(q => row(q, q.text.replaceAll('{n}', '___'), ' · ' + H(q.options.join(', ')), 'editk', 'delk')).join(''); };
  const draws = () => { const f = C.draws.filter(q => okLv(q) && hit(q.word)); return `<p>${f.length} ${f.length === 1 ? 'palabra' : 'palabras'}${f.length > 200 ? '. Se muestran 200; usa el buscador para ver otras' : ''}</p>` + f.slice(0, 200).map(q => row(q, q.word.split('/').join(' / '), '', '', 'deld')).join(''); };
  const phrases = () => { const f = C.phrases.filter(q => okLv(q) && hit(q.text)); return `<p>${f.length} ${f.length === 1 ? 'frase' : 'frases'}</p>` + f.slice(0, 200).map(q => row(q, q.text, '', 'editj', 'delj')).join(''); };
  const phraseForm = q => `<form class="card" id="jf"><h3>${q.id ? 'Editar frase' : 'Frase nueva'}</h3><div class="g2" style="margin:12px 0"><label>Frase con ___ donde va lo chistoso<input id="j-text" maxlength="160" required placeholder="Llegué tarde porque ___" value="${H(q.text || '')}"></label><label>Nivel${lvSel('id="j-lv"', q.lv || level || 1)}</label></div><p style="margin:8px 0 12px">Escribe {n} donde quieras que salga el nombre de alguien de la sala.</p><div class="row"><button class="btn sky">Guardar frase</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
  const traps = () => { const f = C.traps.filter(q => okLv(q) && hit(q.text + ' ' + q.options.join(' '))); return `<p>${f.length} ${f.length === 1 ? 'pregunta' : 'preguntas'}</p>` + f.slice(0, 200).map(q => row(q, q.text, ' · Correcta: ' + H(q.options[0]), 'editz', 'delz')).join(''); };
  const trapForm = q => `<form class="card" id="zf"><h3>${q.id ? 'Editar pregunta' : 'Pregunta nueva'}</h3><div class="g2" style="margin:12px 0"><label>Pregunta corta<input id="z-text" maxlength="120" required placeholder="¿Cuál es la capital de Manabí?" value="${H(q.text || '')}"></label><label>Nivel${lvSel('id="z-lv"', q.lv || level || 1)}</label>${['Correcta', 'Parecida 1', 'Parecida 2', 'Parecida 3'].map((n, i) => `<label>${n}<input id="z-${i}" maxlength="50" required value="${H(q.options?.[i] || '')}"></label>`).join('')}</div><p style="margin:8px 0 12px">Mientras más se parezcan las opciones, más difícil. El juego las mezcla solo.</p><div class="row"><button class="btn sky">Guardar pregunta</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
  const lies = () => { const f = C.lies.filter(q => okLv(q) && hit(q.text + ' ' + q.answer + ' ' + q.theme)); return `<p>${f.length} ${f.length === 1 ? 'frase' : 'frases'}</p>` + f.slice(0, 200).map(q => row(q, q.text, ' · ' + H(q.theme) + ' · Verdad: ' + H(q.answer.split('/')[0]), 'editm', 'delm')).join(''); };
  const lieForm = q => `<form class="card" id="mf"><h3>${q.id ? 'Editar frase' : 'Frase nueva'}</h3><div class="g2" style="margin:12px 0"><label>Frase con ___ donde va la respuesta<input id="m-text" maxlength="160" required placeholder="Los flamencos nacen de color ___" value="${H(q.text || '')}"></label><label>Verdad<input id="m-answer" maxlength="120" required placeholder="Gris" value="${H(q.answer || '')}"></label><label>Tema<input id="m-theme" maxlength="22" required placeholder="Animales" value="${H(q.theme || '')}"></label><label>Nivel${lvSel('id="m-lv"', q.lv || level || 1)}</label></div><label>Mentiras de relleno, una por línea<textarea id="m-fakes" rows="4" required placeholder="Amarillo&#10;Negro&#10;Celeste">${H((q.fakes || []).join('\n'))}</textarea></label><p style="margin:8px 0 12px">Pon de 3 a 6. Salen cuando juegan pocos o alguien no escribe. En la verdad, usa / para otras formas de decirla.</p><div class="row"><button class="btn sky">Guardar frase</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
  const secrets = () => { const f = C.secrets.filter(q => okLv(q) && hit(q.word + ' ' + q.cat)); return `<p>${f.length} ${f.length === 1 ? 'palabra' : 'palabras'}</p>` + f.slice(0, 200).map(q => row(q, q.word.split('/').join(' / '), ' · ' + H(q.cat), '', 'deli')).join(''); };
  const aboutForm = q => `<form class="card" id="kf"><h3>${q.id ? 'Editar pregunta' : 'Pregunta nueva'}</h3><div class="g2" style="margin:12px 0"><label>Pregunta<input id="k-text" maxlength="140" required placeholder="¿Qué postre escogería ___?" value="${H((q.text || '').replaceAll('{n}', '___'))}"></label><label>Nivel${lvSel('id="k-lv"', q.lv || level || 1)}</label></div><label>Opciones, una por línea<textarea id="k-ans" rows="4" required placeholder="Helado&#10;Torta&#10;Fruta">${H((q.options || []).join('\n'))}</textarea></label><p style="margin:8px 0 12px">De 2 a 4 opciones. Escribe ___ donde va el nombre de la persona.</p><div class="row"><button class="btn sky">Guardar pregunta</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
  const panel = (id, html) => `<div class="card"><div class="g2">${lvFilter()}<label>Buscar<input id="f-findx" value="${H(find)}"></label></div><div id="${id}" style="margin-top:14px">${html}</div></div>`;
  const lack = () => { const n = {}; C.clues.forEach(q => { const l = Engine.letterOf(q.answer); n[l] = (n[l] || 0) + 1; }); return C.letters.filter(l => !n[l]); };
  const form = q => `<form class="card" id="qf"><h3>${q.id ? 'Editar pregunta' : 'Pregunta nueva'}</h3><div class="g2" style="margin:12px 0">
    <label>Tema<input id="q-theme" list="themes" maxlength="22" required value="${H(q.theme || filter)}"></label><datalist id="themes">${themes().map(t => `<option value="${H(t)}">`).join('')}</datalist>
    <label>Pregunta<input id="q-text" maxlength="200" required value="${H(q.text || '')}"></label><label>Nivel${lvSel('id="q-lv"', q.lv || level || 1)}</label>
    ${[0, 1, 2, 3].map(i => `<label>${i ? 'Incorrecta ' + i : 'Respuesta correcta'}<input id="q-o${i}" maxlength="70" required value="${H(q.options?.[i] || '')}"></label>`).join('')}</div>
    <div class="row"><button class="btn sky">Guardar pregunta</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
  function body() {
    if (tab === 'q') return `${edit ? form(edit) : `<div class="row"><button class="btn sky" data-a="new">Agregar pregunta</button><button class="btn" data-a="bulk">Pegar muchas</button></div>`}
      <div class="card"><div class="g2"><label>Tema<select id="f-theme"><option value="">Todos los temas</option>${themes().map(t => `<option ${t === filter ? 'selected' : ''} value="${H(t)}">${H(t)}</option>`).join('')}</select></label>${lvFilter()}<label>Buscar<input id="f-find" value="${H(find)}"></label></div><div id="ql" style="margin-top:14px">${list()}</div></div>`;
    if (tab === 'bulk') return `<form class="card" id="bf"><h3>Pegar muchas preguntas</h3><p style="margin:8px 0">Una por línea, con sus partes separadas por <b>|</b> o copiadas de una hoja de cálculo. La primera respuesta es la correcta.</p><p style="margin-bottom:8px"><b>Tema | Pregunta | Correcta | Incorrecta | Incorrecta | Incorrecta</b></p>
      <label>Nivel de todas estas${lvSel('id="b-lv"', level || 1)}</label><label style="margin-top:12px">Preguntas<textarea id="b-text" rows="9" required></textarea></label><div class="row" style="margin-top:12px"><button class="btn sky">Agregar todas</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
    if (tab === 'k') return (edit ? aboutForm(edit) : '<div class="row"><button class="btn sky" data-a="new">Agregar pregunta</button></div>') + panel('kl', abouts());
    if (tab === 'j') return (edit ? phraseForm(edit) : '<div class="row"><button class="btn sky" data-a="new">Agregar frase</button></div>') + panel('jl', phrases());
    if (tab === 'z') return (edit ? trapForm(edit) : '<div class="row"><button class="btn sky" data-a="new">Agregar pregunta</button></div>') + panel('zl', traps());
    if (tab === 'm') return (edit ? lieForm(edit) : '<div class="row"><button class="btn sky" data-a="new">Agregar frase</button></div>') + panel('ml', lies());
    if (tab === 'i') return `<form class="card" id="if"><h3>Palabra secreta nueva</h3><div class="g2" style="margin:12px 0"><label>Palabra<input id="i-word" maxlength="80" required placeholder="Encebollado"></label><label>Tema (lo ve el impostor)<input id="i-cat" list="i-cats" maxlength="24" required placeholder="Comida"><datalist id="i-cats">${[...new Set(C.secrets.map(q => q.cat))].map(x => `<option value="${H(x)}">`).join('')}</datalist></label><label>Nivel${lvSel('id="i-lv"', level || 1)}</label></div><button class="btn sky">Agregar palabra</button></form>` + panel('il', secrets());
    if (tab === 'd') return `<form class="card" id="df"><h3>Palabra nueva para dibujar</h3><div class="g2" style="margin:12px 0"><label>Palabra<input id="d-word" maxlength="80" required placeholder="Hamaca"></label><label>Nivel${lvSel('id="d-lv"', level || 1)}</label></div><p style="margin-bottom:12px">Si aceptas varias formas, sepáralas con /, por ejemplo: Carro/Auto.</p><button class="btn sky">Agregar palabra</button></form>` + panel('dl', draws());
    if (tab === 'e') return `${edit ? pollForm(edit) : '<div class="row"><button class="btn sky" data-a="new">Agregar pregunta</button></div>'}<div class="card"><p style="margin-bottom:12px">Los puntos iniciales son estimados para el juego, no de una encuesta real. Cámbialos como quieras.</p><div class="g2">${lvFilter()}<label>Buscar<input id="f-finde" value="${H(find)}"></label></div><div id="el" style="margin-top:14px">${polls()}</div></div>`;
    if (tab === 'p') return `<form class="card" id="nf"><h3>Pista nueva para el Rosco</h3><div class="g2" style="margin:12px 0"><label>Pista<input id="p-text" maxlength="160" required placeholder="Animal con trompa"></label><label>Respuesta<input id="p-answer" maxlength="80" required placeholder="Elefante"></label><label>Nivel${lvSel('id="p-lv"', level || 1)}</label></div><p style="margin-bottom:12px">La letra es la primera de la respuesta. Si aceptas varias, sepáralas con /, por ejemplo: Televisión/Tele.</p><div class="row"><button class="btn sky">Agregar pista</button><button type="button" class="btn" data-a="bulkp">Pegar muchas</button></div></form>
      <div class="card">${lack().length ? `<p style="margin-bottom:12px"><b>Letras sin pistas, no salen en el Rosco: ${lack().join(', ')}</b></p>` : ''}<div class="g2"><label>Letra<select id="f-letter"><option value="">Todas</option>${C.letters.map(l => `<option ${l === letter ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${lvFilter()}<label>Buscar<input id="f-findp" value="${H(find)}"></label></div><div id="pl" style="margin-top:14px">${clues()}</div></div>`;
    if (tab === 'bulkp') return `<form class="card" id="bpf"><h3>Pegar muchas pistas</h3><p style="margin:8px 0">Una por línea, así: <b>Pista | Respuesta</b>. También puedes copiar dos columnas de una hoja de cálculo.</p><label>Nivel de todas estas${lvSel('id="bp-lv"', level || 1)}</label><label style="margin-top:12px">Pistas<textarea id="bp-text" rows="9" required></textarea></label><div class="row" style="margin-top:12px"><button class="btn sky">Agregar todas</button><button type="button" class="link" data-a="cancel">Cancelar</button></div></form>`;
    if (tab === 'c') return `<form class="row" id="cf"><input class="grow" id="c-new" maxlength="28" required placeholder="Ejemplo: Canción" aria-label="Categoría nueva"><button class="btn sky">Agregar</button></form><div class="card"><p>Marca en qué juego aparece cada categoría y su nivel. Las de Ruleta salen también en Lluvia de palabras. En Basta clásico salen ${C.settings.classicCount} por partida; cambia la cantidad en Ajustes.</p>${C.categories.map(c => `<div class="item"><input class="grow" id="n-${c.id}" data-c="name" data-id="${c.id}" maxlength="28" aria-label="Nombre de la categoría" value="${H(c.name)}"><label class="chk"><input type="checkbox" id="k-${c.id}" data-c="classic" data-id="${c.id}" ${c.classic ? 'checked' : ''}>Clásico</label><label class="chk"><input type="checkbox" id="r-${c.id}" data-c="quick" data-id="${c.id}" ${c.quick ? 'checked' : ''}>Ruleta</label>${lvSel(`id="v-${c.id}" data-c="lv" data-id="${c.id}"`, c.lv)}<button class="btn sm" data-a="delc" data-id="${c.id}">Borrar</button></div>`).join('')}</div>`;
    if (tab === 'l') return `<div class="card"><h3>Letras de la ruleta</h3><p style="margin:6px 0 14px">Toca una letra para ponerla o quitarla.</p><div class="lets">${'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').map(l => `<button data-a="let" data-id="${l}" aria-pressed="${C.letters.includes(l)}">${l}</button>`).join('')}</div></div>`;
    return `<div class="card"><h3>Tiempos y puntos</h3><div class="g2" style="margin:14px 0">${S.map(([k, l]) => `<label>${l}<input type="number" inputmode="numeric" id="s-${k}" data-s="${k}" value="${C.settings[k]}"></label>`).join('')}</div><label class="chk"><input type="checkbox" id="s-jokers" data-s="jokers" ${C.settings.jokers ? 'checked' : ''}>Comodines sorpresa: puntos dobles, relámpago y robo</label></div>
      <div class="row"><button class="btn" data-a="reset">Volver al contenido inicial</button></div>`;
  }
  function draw() {
    if (!C) box.innerHTML = `<div class="wrap narrow mid"><h2>Administrar</h2><form class="card wide" id="pf" style="display:grid;gap:14px"><label>PIN de administrador<input id="pin" type="password" autocomplete="current-password" required></label><button class="btn go">Entrar</button></form><button class="link" data-a="home">Volver al juego</button></div>`;
    else box.innerHTML = `<div class="top"><div><b class="grow">Administrar</b><button data-a="home">Volver al juego</button></div></div><div class="wrap"><nav class="tabs">${[['q', 'Preguntas'], ['p', 'Rosco'], ['e', '100 personas'], ['k', 'Me conoces'], ['d', 'Dibujos'], ['i', 'Impostor'], ['m', 'Mentiroso'], ['z', 'Último en pie'], ['j', 'Frases'], ['c', 'Categorías'], ['l', 'Letras'], ['s', 'Ajustes']].map(([k, n]) => `<button class="btn sm" data-a="tab" data-id="${k}" aria-pressed="${tab === k || (tab === 'bulk' && k === 'q') || (tab === 'bulkp' && k === 'p')}">${n}</button>`).join('')}</nav>${body()}</div>`;
  }
  const sure = b => { if (b.dataset.sure) return true; b.dataset.sure = 1; const t = b.textContent; b.textContent = '¿Seguro?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = t; } }, 2500); };
  function click(e) {
    const b = e.target.closest('[data-a]'); if (!b) return; const { a, id } = b.dataset;
    if (a === 'home') { location.hash = ''; return; }
    if (a === 'tab') { tab = id; edit = null; find = ''; }
    else if (a === 'new') edit = {};
    else if (a === 'bulk') tab = 'bulk';
    else if (a === 'cancel') { edit = null; if (tab === 'bulk') tab = 'q'; if (tab === 'bulkp') tab = 'p'; }
    else if (a === 'bulkp') tab = 'bulkp';
    else if (a === 'delp') { if (!sure(b)) return; C.clues = C.clues.filter(q => q.id !== id); save('Pista borrada'); }
    else if (a === 'edit') { edit = C.questions.find(q => q.id === id); draw(); scrollTo(0, 0); return; }
    else if (a === 'editk') { edit = C.about.find(q => q.id === id); draw(); scrollTo(0, 0); return; }
    else if (a === 'delk') { if (!sure(b)) return; C.about = C.about.filter(q => q.id !== id); save('Pregunta borrada'); if (edit) { document.getElementById('kl').innerHTML = abouts(); return; } }
    else if (a === 'editj') { edit = C.phrases.find(q => q.id === id); draw(); scrollTo(0, 0); return; }
    else if (a === 'delj') { if (!sure(b)) return; C.phrases = C.phrases.filter(q => q.id !== id); save('Frase borrada'); if (edit) { document.getElementById('jl').innerHTML = phrases(); return; } }
    else if (a === 'editz') { edit = C.traps.find(q => q.id === id); draw(); scrollTo(0, 0); return; }
    else if (a === 'delz') { if (!sure(b)) return; C.traps = C.traps.filter(q => q.id !== id); save('Pregunta borrada'); if (edit) { document.getElementById('zl').innerHTML = traps(); return; } }
    else if (a === 'editm') { edit = C.lies.find(q => q.id === id); draw(); scrollTo(0, 0); return; }
    else if (a === 'delm') { if (!sure(b)) return; C.lies = C.lies.filter(q => q.id !== id); save('Frase borrada'); if (edit) { document.getElementById('ml').innerHTML = lies(); return; } }
    else if (a === 'deli') { if (!sure(b)) return; C.secrets = C.secrets.filter(q => q.id !== id); save('Palabra borrada'); }
    else if (a === 'deld') { if (!sure(b)) return; C.draws = C.draws.filter(q => q.id !== id); save('Palabra borrada'); }
    else if (a === 'edite') { edit = C.surveys.find(q => q.id === id); draw(); scrollTo(0, 0); return; }
    else if (a === 'dele') { if (!sure(b)) return; C.surveys = C.surveys.filter(q => q.id !== id); save('Pregunta borrada'); if (edit) { document.getElementById('el').innerHTML = polls(); return; } }
    else if (a === 'delq') { if (!sure(b)) return; C.questions = C.questions.filter(q => q.id !== id); save('Pregunta borrada'); if (edit) { document.getElementById('ql').innerHTML = list(); return; } }
    else if (a === 'delc') { if (!sure(b)) return; C.categories = C.categories.filter(c => c.id !== id); save('Categoría borrada'); }
    else if (a === 'let') { C.letters = C.letters.includes(id) ? C.letters.filter(l => l !== id) : [...C.letters, id]; save(); }
    else if (a === 'reset') { if (!sure(b)) return; C = JSON.parse(JSON.stringify(DEFAULT_CONTENT)); save('Contenido inicial recuperado'); }
    draw();
  }
  async function submit(e) {
    e.preventDefault(); const v = i => document.getElementById(i).value.trim(), f = e.target.id;
    if (f === 'pf') { pin = v('pin'); try { C = await api('GET'); } catch (x) { return toast(x.message); } }
    if (f === 'qf') {
      const q = { id: edit.id, theme: v('q-theme'), text: v('q-text'), options: [0, 1, 2, 3].map(i => v('q-o' + i)), lv: +v('q-lv') };
      if (!q.theme || !q.text || q.options.some(o => !o)) return toast('Completa todos los campos');
      if (new Set(q.options.map(o => o.toLowerCase())).size < 4) return toast('Las cuatro respuestas deben ser distintas');
      if (q.id) C.questions = C.questions.map(x => x.id === q.id ? q : x); else C.questions.unshift(q); edit = null; save('Pregunta guardada');
    }
    if (f === 'kf') {
      const options = [...new Set(v('k-ans').split('\n').map(x => x.trim()).filter(Boolean))]; if (options.length < 2 || options.length > 4) return toast('Pon de 2 a 4 opciones distintas');
      const text = v('k-text').replace(/_{2,}/g, '{n}'); if (!text.includes('{n}')) return toast('Escribe ___ donde va el nombre'); const q = { id: edit.id, text, lv: +v('k-lv'), options };
      if (q.id) C.about = C.about.map(x => x.id === q.id ? q : x); else C.about.unshift(q); edit = null; save('Pregunta guardada');
    }
    if (f === 'jf') {
      const q = { id: edit.id, text: v('j-text').replace(/_{2,}/g, '___'), lv: +v('j-lv') }; if (q.text.split('___').length !== 2) return toast('Escribe ___ una sola vez, donde va lo chistoso');
      if (q.id) C.phrases = C.phrases.map(x => x.id === q.id ? q : x); else C.phrases.unshift(q); edit = null; save('Frase guardada');
    }
    if (f === 'zf') {
      const q = { id: edit.id, text: v('z-text'), options: [0, 1, 2, 3].map(i => v('z-' + i)), lv: +v('z-lv') }; if (!q.text || q.options.some(o => !o)) return toast('Falta la pregunta o una opción'); if (new Set(q.options).size < 4) return toast('Hay opciones repetidas');
      if (q.id) C.traps = C.traps.map(x => x.id === q.id ? q : x); else C.traps.unshift(q); edit = null; save('Pregunta guardada');
    }
    if (f === 'mf') {
      const fakes = [...new Set(v('m-fakes').split('\n').map(x => x.trim()).filter(Boolean))], q = { id: edit.id, theme: v('m-theme'), text: v('m-text').replace(/_{2,}/g, '___'), answer: v('m-answer').split('/').map(x => x.trim()).filter(Boolean).join('/'), fakes, lv: +v('m-lv') };
      if (!q.text.includes('___')) return toast('Escribe ___ donde va la respuesta'); if (!q.answer || !q.theme) return toast('Falta la verdad o el tema'); if (fakes.length < 3 || fakes.length > 6) return toast('Pon de 3 a 6 mentiras');
      if (q.id) C.lies = C.lies.map(x => x.id === q.id ? q : x); else C.lies.unshift(q); edit = null; save('Frase guardada');
    }
    if (f === 'if') { const word = v('i-word').split('/').map(x => x.trim()).filter(Boolean).join('/'), cat = v('i-cat'); if (!word || !cat) return toast('Escribe la palabra y el tema'); C.secrets.unshift({ word, cat, lv: +v('i-lv') }); save('Palabra agregada'); }
    if (f === 'df') { const word = v('d-word').split('/').map(x => x.trim()).filter(Boolean).join('/'); if (!word) return toast('Escribe la palabra'); if (C.draws.some(x => Engine.norm(x.word) === Engine.norm(word))) return toast('Esa palabra ya está'); C.draws.unshift({ word, lv: +v('d-lv') }); save('Palabra agregada'); }
    if (f === 'ef') {
      const ls = v('e-ans').split('\n').filter(l => l.trim()), answers = ls.map(l => { const m = l.match(/^(.+?)\s*[=:]\s*(\d{1,3})\s*$/); return m && { t: m[1].split('/').map(x => x.trim()).filter(Boolean).join('/'), p: +m[2] }; });
      if (answers.some(a => !a || !a.t)) return toast('Escribe cada línea así: Respuesta = 30'); if (answers.length < 3 || answers.length > 8) return toast('Pon de 3 a 8 respuestas');
      const q = { id: edit.id, text: v('e-text'), lv: +v('e-lv'), answers }; if (!q.text) return toast('Escribe la pregunta');
      if (q.id) C.surveys = C.surveys.map(x => x.id === q.id ? q : x); else C.surveys.unshift(q); edit = null; save('Pregunta guardada');
    }
    if (f === 'bf') {
      let bad = 0; const add = v('b-text').split('\n').filter(l => l.trim()).map(l => { const [theme, text, ...o] = l.split(l.includes('\t') ? '\t' : '|').map(x => x.trim()); const ok = theme && text && o.length >= 4 && o.slice(0, 4).every(Boolean) && new Set(o.slice(0, 4).map(x => x.toLowerCase())).size === 4; if (!ok) bad++; return ok && { theme, text, options: o.slice(0, 4), lv: +v('b-lv') }; }).filter(Boolean);
      if (!add.length) return toast('Ninguna línea tiene el formato correcto');
      C.questions = [...add, ...C.questions]; tab = 'q'; save(`${add.length} agregadas` + (bad ? `. ${bad} con error no se agregaron` : ''));
    }
    if (f === 'nf') { const q = { text: v('p-text'), answer: v('p-answer'), lv: +v('p-lv') }; if (!/^[A-ZÑ]$/.test(Engine.letterOf(q.answer))) return toast('La respuesta debe empezar con una letra'); C.clues.push(q); const l = Engine.letterOf(q.answer); save(C.letters.includes(l) ? 'Pista agregada' : `Pista agregada. Activa la ${l} en Letras para que salga`); }
    if (f === 'bpf') {
      const ls = v('bp-text').split('\n').filter(l => l.trim()), add = ls.map(l => { const [text, answer] = l.split(l.includes('\t') ? '\t' : '|').map(x => x.trim()); return { text, answer: answer || '', lv: +v('bp-lv') }; }).filter(q => q.text && /^[A-ZÑ]$/.test(Engine.letterOf(q.answer)));
      if (!add.length) return toast('Ninguna línea tiene el formato correcto');
      C.clues.push(...add); tab = 'p'; save(`${add.length} agregadas` + (ls.length > add.length ? `. ${ls.length - add.length} con error no se agregaron` : ''));
    }
    if (f === 'cf') { C.categories.push({ name: v('c-new'), classic: false, quick: true, lv: 1 }); save('Categoría agregada'); }
    draw();
  }
  function change(e) {
    const t = e.target, d = t.dataset;
    if (t.id === 'f-lv') { level = +t.value; document.getElementById({ p: 'pl', e: 'el', k: 'kl', d: 'dl', i: 'il', m: 'ml', z: 'zl', j: 'jl' }[tab] || 'ql').innerHTML = { p: clues, e: polls, k: abouts, d: draws, i: secrets, m: lies, z: traps, j: phrases }[tab]?.() ?? list(); return; }
    if (d.p === 'lv') { C.clues.find(x => x.id === d.id).lv = +t.value; return save(); }
    if (d.c === 'lv') { C.categories.find(x => x.id === d.id).lv = +t.value; return save(); }
    if (t.id === 'f-theme') { filter = t.value; document.getElementById('ql').innerHTML = list(); }
    if (t.id === 'f-letter') { letter = t.value; document.getElementById('pl').innerHTML = clues(); }
    if (d.p) { const q = C.clues.find(x => x.id === d.id), val = t.value.trim(); if (!val || (d.p === 'answer' && !/^[A-ZÑ]$/.test(Engine.letterOf(val)))) { t.value = q[d.p]; return toast('Ese texto no es válido'); } q[d.p] = val; save(); }
    if (d.c) { const c = C.categories.find(x => x.id === d.id); if (d.c === 'name') { if (!t.value.trim()) { t.value = c.name; return; } c.name = t.value; } else c[d.c] = t.checked; save(); }
    if (d.s) { C.settings[d.s] = t.type === 'checkbox' ? t.checked : t.value; save(); if (t.type !== 'checkbox') t.value = C.settings[d.s]; }
  }
  const input = e => { if (e.target.id === 'f-find') { find = e.target.value; document.getElementById('ql').innerHTML = list(); } };
  const input2 = e => { if (e.target.id === 'f-findx') { find = e.target.value; document.getElementById(tab + 'l').innerHTML = { k: abouts, d: draws, i: secrets, m: lies, z: traps, j: phrases }[tab](); return; } if (e.target.id === 'f-finde') { find = e.target.value; document.getElementById('el').innerHTML = polls(); return; } if (e.target.id === 'f-findp') { find = e.target.value; document.getElementById('pl').innerHTML = clues(); } else input(e); };
  return { loadLocal, click, submit, change, input: input2, open(el, h, t) { box = el; H = h; toast = t; if (demo()) C = loadLocal(); draw(); } };
})();
