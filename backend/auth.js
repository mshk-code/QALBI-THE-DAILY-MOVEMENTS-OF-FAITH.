const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

function loadDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (e) {}
  return { users: [], states: {}, sessions: {} };
}

function saveDb(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, s, 64).toString('hex');
  return `${s}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, origHash] = String(stored).split(':');
  if (!salt || !origHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(origHash, 'hex'));
}

function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const out = {};
  raw.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  });
  return out;
}

function getSessionUser(req) {
  const cookies = parseCookies(req);
  const sid = cookies.qalbi_sid;
  if (!sid) return null;
  const db = loadDb();
  const sess = db.sessions[sid];
  if (!sess || sess.expires < Date.now()) return null;
  const user = db.users.find((u) => u.id === sess.userId);
  return user ? { id: user.id, name: user.name, email: user.email } : null;
}

function createSession(userId) {
  const db = loadDb();
  const sid = crypto.randomBytes(24).toString('hex');
  db.sessions[sid] = { userId, expires: Date.now() + 30 * 24 * 60 * 60 * 1000 };
  saveDb(db);
  return sid;
}

function clearSession(req) {
  const cookies = parseCookies(req);
  const sid = cookies.qalbi_sid;
  if (!sid) return;
  const db = loadDb();
  delete db.sessions[sid];
  saveDb(db);
}

module.exports = {
  loadDb,
  saveDb,
  hashPassword,
  verifyPassword,
  getSessionUser,
  createSession,
  clearSession
};
