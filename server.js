const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws'), QR = require('qrcode');
const { Hub, cleanContent, cleanPack, morePack } = require('./public/engine.js'), { DEFAULT_CONTENT, upgrade } = require('./public/content.js'), { bots } = require('./public/bots.js');

const PORT = process.env.PORT || 3000, DATA = process.env.DATA_DIR || path.join(__dirname, 'data'), FILE = path.join(DATA, 'content.json');
const PIN = process.env.ADMIN_PIN || String(crypto.randomInt(100000, 1000000));
fs.mkdirSync(DATA, { recursive: true });
let content = cleanContent(fs.existsSync(FILE) ? upgrade(JSON.parse(fs.readFileSync(FILE, 'utf8'))) : DEFAULT_CONTENT);
// Modo familia: cada variable FAMILY_1, FAMILY_2… guarda en privado las preguntas de un grupo. FAMILY_KEY es la clave de todos.
// FAMILY_1_MORE suma más cosas en formato corto (ver morePack). FAMILY_1_SAYS lleva sus mensajes rápidos, separados con |.
const packs = Object.keys(process.env).filter(k => /^FAMILY_\d+$/.test(k)).sort().map(k => { try { const p = JSON.parse(process.env[k]); const says = (process.env[k + '_SAYS'] || '').split('|'); let more; try { more = JSON.parse(process.env[k + '_MORE'] || '{}'); } catch { console.error(`${k}_MORE no se pudo leer`); } return cleanPack({ ...morePack({ ...p, says }, more), key: process.env.FAMILY_KEY || p.key }, k.slice(7)); } catch { console.error(`${k} no se pudo leer`); return null; } }).filter(Boolean);
const hub = new Hub(() => content, { bots, packs });
setInterval(() => hub.sweep(), 600e3).unref();

// Freno global contra intentos de adivinar el PIN.
let fails = 0; setInterval(() => { fails = 0; }, 60e3).unref();
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const encoded = req => { try { return decodeURIComponent(req.headers['x-admin-pin'] || ''); } catch { return ''; } };
function admin(req) {
  if (fails >= 20) return 429;
  if (crypto.timingSafeEqual(sha(encoded(req)), sha(PIN))) return 200;
  fails++; return 401;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/health') return json(res, 200, { ok: true });
    if (u.pathname === '/qr.svg') {
      const t = u.searchParams.get('u') || ''; if (!/^https?:\/\/.{1,200}$/.test(t)) return json(res, 400, {});
      res.writeHead(200, { 'content-type': 'image/svg+xml' }); return res.end(await QR.toString(t, { type: 'svg', margin: 1, color: { dark: '#2b1038', light: '#ffffff' } }));
    }
    if (u.pathname === '/api/content') {
      const a = admin(req); if (a !== 200) return json(res, a, { error: a === 429 ? 'Demasiados intentos. Espera un minuto' : 'PIN incorrecto' });
      if (req.method === 'GET') return json(res, 200, content);
      if (req.method !== 'PUT') return json(res, 405, {});
      const parts = []; let n = 0;
      for await (const c of req) { if ((n += c.length) > 4e6) return json(res, 413, { error: 'Demasiado contenido' }); parts.push(c); }
      let body; try { body = JSON.parse(Buffer.concat(parts)); } catch { return json(res, 400, { error: 'Datos inválidos' }); }
      const next = cleanContent(body);
      fs.writeFileSync(FILE + '.tmp', JSON.stringify(next, null, 1)); fs.renameSync(FILE + '.tmp', FILE); content = next;
      return json(res, 200, content);
    }
    const name = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
    if (!/^[\w-]+\.(html|js|css|webp)$/.test(name) || !fs.existsSync(path.join(__dirname, 'public', name))) return json(res, 404, {});
    res.writeHead(200, { 'content-type': TYPES[path.extname(name)] + '; charset=utf-8', 'cache-control': name.endsWith('.webp') ? 'max-age=86400' : 'no-cache', 'x-content-type-options': 'nosniff' });
    fs.createReadStream(path.join(__dirname, 'public', name)).pipe(res);
  } catch (e) { console.error(e); if (!res.headersSent) json(res, 500, {}); }
});
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16384 });
wss.on('connection', ws => {
  const c = { send: o => ws.readyState === 1 && ws.send(JSON.stringify(o)) }; ws.alive = true; let budget = 40;
  const refill = setInterval(() => { budget = 40; }, 1000);
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', d => { if (--budget < 0) return; let m; try { m = JSON.parse(d); } catch { return; } try { hub.handle(c, m); } catch (e) { console.error(e); } });
  ws.on('close', () => { clearInterval(refill); hub.close(c); }); ws.on('error', () => {});
});
setInterval(() => wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); }), 20e3).unref();
server.listen(PORT, () => console.log(`¡Confirmen jueguitos! en http://localhost:${PORT}` + (process.env.ADMIN_PIN ? '' : `  ·  PIN de administrador: ${PIN}`)));
