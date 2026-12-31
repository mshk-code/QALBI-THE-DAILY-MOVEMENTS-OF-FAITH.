const http = require('http');
const fs = require('fs');
const path = require('path');
const {
  loadDb,
  saveDb,
  hashPassword,
  verifyPassword,
  getSessionUser,
  createSession,
  clearSession
} = require('./backend/auth');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...extraHeaders });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2e6) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

async function handleApi(req, res, urlPath) {
  if (req.method === 'GET' && urlPath === '/api/me') {
    const user = getSessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'not_logged_in' });
    return sendJson(res, 200, { user });
  }

  if (req.method === 'POST' && urlPath === '/api/signup') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const name = String(body.name || '').trim() || 'User';
    if (!email || !email.includes('@')) return sendJson(res, 400, { message: 'Enter a valid email.' });
    if (password.length < 8) return sendJson(res, 400, { message: 'Password must be at least 8 characters.' });

    const db = loadDb();
    if (db.users.some((u) => u.email === email)) {
      return sendJson(res, 409, { message: 'An account with this email already exists.' });
    }
    const id = String(Date.now());
    db.users.push({ id, name, email, passwordHash: hashPassword(password) });
    saveDb(db);

    const sid = createSession(id);
    return sendJson(res, 201, { user: { id, name, email } }, {
      'Set-Cookie': `qalbi_sid=${sid}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000`
    });
  }

  if (req.method === 'POST' && urlPath === '/api/login') {
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const db = loadDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { message: 'Invalid email or password.' });
    }
    const sid = createSession(user.id);
    return sendJson(res, 200, { user: { id: user.id, name: user.name, email: user.email } }, {
      'Set-Cookie': `qalbi_sid=${sid}; HttpOnly; Path=/; SameSite=Lax; Max-Age=2592000`
    });
  }

  if (req.method === 'POST' && urlPath === '/api/logout') {
    clearSession(req);
    return sendJson(res, 200, { ok: true }, {
      'Set-Cookie': 'qalbi_sid=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0'
    });
  }

  if (req.method === 'DELETE' && urlPath === '/api/me') {
    const user = getSessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'not_logged_in' });
    const db = loadDb();
    db.users = db.users.filter((u) => u.id !== user.id);
    delete db.states[user.id];
    Object.keys(db.sessions).forEach((sid) => {
      if (db.sessions[sid].userId === user.id) delete db.sessions[sid];
    });
    saveDb(db);
    return sendJson(res, 200, { ok: true }, {
      'Set-Cookie': 'qalbi_sid=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0'
    });
  }

  if (req.method === 'GET' && urlPath === '/api/state') {
    const user = getSessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'not_logged_in' });
    const db = loadDb();
    return sendJson(res, 200, { state: db.states[user.id] || null });
  }

  if (req.method === 'PUT' && urlPath === '/api/state') {
    const user = getSessionUser(req);
    if (!user) return sendJson(res, 401, { error: 'not_logged_in' });
    const body = await readBody(req);
    const db = loadDb();
    const cur = db.states[user.id];
    if (cur && cur.updated && body.updated && cur.updated > body.updated) {
      return sendJson(res, 409, { state: cur });
    }
    db.states[user.id] = body.state;
    saveDb(db);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'not_found' });
}

function serveStatic(req, res, urlPath) {
  let filePath = path.join(PUBLIC_DIR, urlPath === '/' ? 'index.html' : urlPath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      path.basename(filePath) === 'manifest.json'
        ? 'application/manifest+json; charset=utf-8'
        : MIME[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404);
        return res.end('Not found');
      }
      const headers = { 'Content-Type': contentType };
      if (ext === '.html' || ext === '.js' || ext === '.css') {
        headers['Cache-Control'] = 'no-store';
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath.startsWith('/api/')) {
    try {
      await handleApi(req, res, urlPath);
    } catch (e) {
      sendJson(res, 400, { message: e.message || 'Bad request' });
    }
    return;
  }
  serveStatic(req, res, urlPath);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`QALBI App (Frontend + Backend) running at http://localhost:${PORT}`);
});
