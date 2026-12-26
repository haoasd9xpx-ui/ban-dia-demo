// Máy chủ cho app Hà Nội Clay Shooting, chạy trên một máy tính trong trường.
// Dữ liệu lưu ở thư mục data/ trên ổ cứng máy này. Không cần cài thêm gì ngoài Node.js.
//
// Bảo mật:
//  - Mỗi người đăng nhập bằng số điện thoại + mật khẩu của mình, máy chủ tự kiểm tra.
//  - Mật khẩu (đã băm) không bao giờ gửi về máy nhân viên. Nhân viên, HLV chỉ thấy CCCD đã che.
//  - Sai 8 lần / 10 phút bị khóa. Quản lý xem được máy nào đang đăng nhập và đăng xuất từ xa.
// Chống mất dữ liệu:
//  - Ghi file an toàn (ghi file tạm rồi đổi tên), giữ bản ngay trước đó.
//  - Sao lưu mỗi giờ (giữ 3 ngày) và mỗi ngày (giữ 90 ngày), chép thêm sang ổ thứ hai nếu cài.
//  - Từ chối lần ghi làm mất đột ngột nhiều dữ liệu (lỗi máy, bấm nhầm), giữ lại để đối chiếu.
//  - Quản lý khôi phục được từ bản sao lưu ngay trong app.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DIR = __dirname;
const CFG_FILE = path.join(DIR, 'config.json');
const DEF = { port: 8080, backupDir2: '', keepDays: 90, tuXa: true };
let cfg = DEF;
try { cfg = { ...DEF, ...JSON.parse(fs.readFileSync(CFG_FILE, 'utf8')) }; } catch (e) {}
if (!fs.existsSync(CFG_FILE)) fs.writeFileSync(CFG_FILE, JSON.stringify(DEF, null, 2));
const LOGIN = path.join(DIR, 'app', 'dang-nhap.html');
const APP = path.join(DIR, 'app', 'index.html');
let remoteUrl = '';
const DATA = path.join(DIR, 'data'), BK = path.join(DIR, 'backups'), BKH = path.join(BK, 'moi-gio'), REJ = path.join(DATA, 'bi-tu-choi');
for (const d of [DATA, BK, BKH, REJ]) fs.mkdirSync(d, { recursive: true });
const DB = path.join(DATA, 'db.json'), SES = path.join(DATA, 'phien-dang-nhap.json'), LOG = path.join(DATA, 'nhat-ky-dang-nhap.json');

const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
function writeAtomic(file, text) { const tmp = file + '.tmp'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, file); }

let db = readJ(DB, null);
if (!db || typeof db !== 'object') { // file hỏng: thử bản .bak
  const b = readJ(DB + '.bak', null);
  if (b) { db = b; console.log('File dữ liệu chính bị lỗi, đã mở bản dự phòng ngay trước đó.'); } else db = { rev: 0, data: null };
}
if (db.rev) console.log('Đã mở dữ liệu (phiên bản ' + db.rev + ').');
else console.log('Chưa có dữ liệu. Mở app trên chính máy này để cài đặt lần đầu.');

// Quên mật khẩu quản lý: ghi "matKhauMoiQuanLy": "mật khẩu tạm" vào config.json rồi chạy lại máy chủ (chỉ làm được trên máy chủ).
if (cfg.matKhauMoiQuanLy && db.data) {
  const ow = (db.data.staff || []).find(x => x.role === 'owner'), np = String(cfg.matKhauMoiQuanLy);
  if (ow && np.length >= 6) {
    const pw = (ph, w) => { let h = 2166136261; const t = 'bd:' + ph + ':' + w; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } let g = h >>> 0; for (let k = 0; k < 3; k++) g = Math.imul(g ^ (g >>> 13), 2654435761) >>> 0; return (h >>> 0).toString(36) + g.toString(36); };
    db.data.pw = { ...(db.data.pw || {}), [ow.phone]: { h: pw(ow.phone, np), tmp: true } }; db.rev++;
    try { if (fs.existsSync(DB)) fs.copyFileSync(DB, DB + '.bak'); } catch (e) {}
    writeAtomic(DB, JSON.stringify(db));
    console.log('ĐÃ ĐẶT LẠI mật khẩu quản lý (' + ow.name + ', ' + ow.phone + '). Đăng nhập bằng mật khẩu tạm rồi đổi ngay.');
  } else console.log('Không đặt lại được mật khẩu: "matKhauMoiQuanLy" phải từ 6 ký tự.');
  try { const c = JSON.parse(fs.readFileSync(CFG_FILE, 'utf8')); delete c.matKhauMoiQuanLy; fs.writeFileSync(CFG_FILE, JSON.stringify(c, null, 2)); } catch (e) {}
}
let sessions = readJ(SES, {});
let loginLog = readJ(LOG, []);
const saveSes = () => { try { writeAtomic(SES, JSON.stringify(sessions)); } catch (e) {} };
const saveLog = () => { try { writeAtomic(LOG, JSON.stringify(loginLog.slice(0, 500))); } catch (e) {} };

const p2 = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const hourTag = () => { const d = new Date(); return today() + '-' + p2(d.getHours()); };

// ---------- sao lưu ----------
function copyTo2(name, text) {
  if (!cfg.backupDir2) return;
  try { fs.mkdirSync(cfg.backupDir2, { recursive: true }); writeAtomic(path.join(cfg.backupDir2, name), text); }
  catch (e) { console.log('Không chép được sang ổ sao lưu thứ hai (' + cfg.backupDir2 + '):', e.message); }
}
function prune(dir, re, ms) { try { const lim = Date.now() - ms; for (const f of fs.readdirSync(dir)) if (re.test(f) && fs.statSync(path.join(dir, f)).mtimeMs < lim) fs.unlinkSync(path.join(dir, f)); } catch (e) {} }
function backup(text, force) {
  const day = 'db-' + today() + '.json', hr = 'db-' + hourTag() + '.json';
  try { writeAtomic(path.join(BK, day), text); } catch (e) { console.log('Lỗi sao lưu:', e.message); }
  try { if (force || !fs.existsSync(path.join(BKH, hr))) writeAtomic(path.join(BKH, hr), text); } catch (e) {}
  copyTo2(day, text);
  prune(BK, /^db-\d{4}-\d\d-\d\d\.json$/, cfg.keepDays * 864e5);
  prune(BKH, /^db-\d{4}-\d\d-\d\d-\d\d\.json$/, 3 * 864e5);
}
let lastBk = 0;
function persist() {
  const text = JSON.stringify(db);
  try { if (fs.existsSync(DB)) fs.copyFileSync(DB, DB + '.bak'); } catch (e) {}
  writeAtomic(DB, text);
  if (Date.now() - lastBk > 10 * 60e3) { lastBk = Date.now(); backup(text); }
}
function listBackups() {
  const L = [];
  for (const [dir, kind] of [[BKH, 'gio'], [BK, 'ngay']]) {
    try { for (const f of fs.readdirSync(dir)) if (/^db-[\d-]+\.json$/.test(f) || /^truoc-khoi-phuc-[\d-]+\.json$/.test(f)) { const st = fs.statSync(path.join(dir, f)); L.push({ f: kind + '/' + f, sz: st.size, at: st.mtimeMs }); } } catch (e) {}
  }
  return L.sort((a, b) => b.at - a.at);
}
function bkPath(f) {
  const m = /^(gio|ngay)\/((db|truoc-khoi-phuc)-[\d-]+\.json)$/.exec(String(f || '')); if (!m) return null;
  return path.join(m[1] === 'gio' ? BKH : BK, m[2]);
}

// ---------- người dùng, quyền ----------
const pwHash = (ph, pw) => { let h = 2166136261; const t = 'bd:' + ph + ':' + pw; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } let g = h >>> 0; for (let k = 0; k < 3; k++) g = Math.imul(g ^ (g >>> 13), 2654435761) >>> 0; return (h >>> 0).toString(36) + g.toString(36); };
const eqStr = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
function findUser(D, ph) {
  if (!D || !ph) return null;
  const u = (D.staff || []).find(x => x.phone === ph); if (u) return { role: u.role === 'owner' ? 'owner' : 'staff', uid: u.id, name: u.name };
  const h = (D.coaches || []).find(x => x.phone && x.phone === ph); if (h) return h.on === false ? { off: 1 } : { role: 'coach', uid: h.id, name: h.name };
  const c = (D.cus || []).find(x => x.phone === ph && x.id !== 'walkin'); if (c) return { role: 'customer', uid: c.id, name: c.name };
  return null;
}
const maskId = v => { v = String(v || ''); return v.length > 4 ? '*'.repeat(v.length - 4) + v.slice(-4) : v; };
const isMasked = v => /^\*+[^*]{0,4}$/.test(String(v || ''));
// Gửi về máy người dùng: mật khẩu chỉ gửi của chính họ; người khác chỉ biết "đang dùng PIN tạm" hay không.
// Không phải quản lý: số CCCD của khách bị che, chỉ còn 4 số cuối.
function redact(D, s) {
  if (!D) return D;
  const o = { ...D }, pw = {};
  for (const [ph, P] of Object.entries(D.pw || {})) pw[ph] = ph === s.phone ? P : { tmp: !!(P && P.tmp), set: 1 };
  o.pw = pw;
  if (s.role !== 'owner') o.cus = (D.cus || []).map(c => c && c.cccd ? { ...c, cccd: maskId(c.cccd) } : c);
  return o;
}
// Nhận từ máy người dùng: giữ mật khẩu cũ nếu máy gửi bản không có mã băm; phục hồi số CCCD bị che;
// người không phải quản lý không đổi được danh sách nhân viên, mật khẩu người khác, chế độ dùng thật.
function guard(srv, inc, s) {
  const o = { ...inc };
  if (!srv) return o;
  const pw = { ...(srv.pw || {}) };
  for (const [ph, P] of Object.entries(inc.pw || {})) {
    if (!P || !P.h) continue;                                  // bản che: giữ của máy chủ
    if (s.role !== 'owner' && ph !== s.phone) continue;        // không được đổi mật khẩu người khác
    pw[ph] = P;
  }
  o.pw = pw;
  const sc = new Map((srv.cus || []).map(c => [c.id, c]));
  if (Array.isArray(inc.cus)) o.cus = inc.cus.map(c => c && isMasked(c.cccd) ? { ...c, cccd: (sc.get(c.id) || {}).cccd || '' } : c);
  if (s.role !== 'owner') {
    o.staff = srv.staff;
    o.cfg = { ...(inc.cfg || {}), real: (srv.cfg || {}).real };
    const ids = new Set((o.cus || []).map(c => c.id));      // nhân viên không xóa được khách
    o.cus = [...(o.cus || []), ...(srv.cus || []).filter(c => !ids.has(c.id))];
  }
  return o;
}
// Chặn lần ghi làm mất đột ngột nhiều dữ liệu.
function shrink(srv, inc) {
  if (!srv) return '';
  const N = { cus: 'khách hàng', buys: 'giao dịch bán', ses: 'lượt bắn', moves: 'phiếu kho', staff: 'nhân viên', cash: 'phiếu sổ quỹ' };
  for (const [k, n] of Object.entries(N)) {
    const a = Array.isArray(srv[k]) ? srv[k].length : 0, b = Array.isArray(inc[k]) ? inc[k].length : 0;
    if (a >= 10 && b < a * 0.7) return `Lần lưu này làm mất ${a - b}/${a} ${n}. Máy chủ đã chặn để tránh mất dữ liệu.`;
  }
  if (srv.cfg && srv.cfg.real && !(inc.cfg && inc.cfg.real)) return 'Lần lưu này đưa app về dữ liệu mẫu. Máy chủ đã chặn.';
  return '';
}

// ---------- phiên đăng nhập ----------
const SES_DAYS = 30;
const tokOf = req => { const m = String(req.headers.cookie || '').match(/(?:^|;\s*)hns=([a-f0-9]{48})/); return m ? m[1] : ''; };
const idOf = tok => crypto.createHash('sha256').update(tok).digest('hex').slice(0, 12);
const viaTunnel = req => !!req.headers['cf-connecting-ip'];
const clientIp = req => String(req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '').replace(/^::ffff:/, '');
const isSelf = req => !viaTunnel(req) && /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress || '');
const isHttps = req => viaTunnel(req) || /https/.test(String(req.headers['x-forwarded-proto'] || ''));
function who(req) {
  const t = tokOf(req), s = t && sessions[t];
  if (s && s.exp > Date.now()) { if (Date.now() - (s.last || 0) > 60e3) { s.last = Date.now(); s.ip = clientIp(req); saveSes(); } return { ...s, tok: t }; }
  if (!db.rev && isSelf(req)) return { phone: 'setup', role: 'owner', uid: 'setup', setup: 1 }; // cài đặt lần đầu trên chính máy chủ
  return null;
}
function newSession(req, res, u, phone) {
  const tok = crypto.randomBytes(24).toString('hex');
  sessions[tok] = { phone, role: u.role, uid: u.uid, exp: Date.now() + SES_DAYS * 864e5, at: Date.now(), last: Date.now(), ip: clientIp(req), ua: String(req.headers['user-agent'] || '').slice(0, 160) };
  for (const [k, v] of Object.entries(sessions)) if (v.exp < Date.now()) delete sessions[k];
  saveSes();
  res.setHeader('Set-Cookie', `hns=${tok}; Path=/; Max-Age=${SES_DAYS * 86400}; HttpOnly; SameSite=Strict` + (isHttps(req) ? '; Secure' : ''));
  return tok;
}
// sau mỗi lần lưu: ai bị xóa khỏi danh sách hoặc bị đổi mật khẩu thì các máy của họ phải đăng nhập lại
function dropStale(prev, next, keepTok) {
  let ch = false;
  for (const [t, s] of Object.entries(sessions)) {
    if (t === keepTok) continue;
    const u = findUser(next, s.phone), a = ((prev && prev.pw) || {})[s.phone], b = (next.pw || {})[s.phone];
    if (!u || u.off || u.role === 'customer' || (u.role === 'owner') !== (s.role === 'owner') || (a && b && a.h !== b.h)) { delete sessions[t]; ch = true; }
  }
  if (ch) saveSes();
}
const fails = new Map(); let failAll = [];
function blocked(ip) { const lim = Date.now() - 10 * 60e3; failAll = failAll.filter(t => t > lim); const f = (fails.get(ip) || []).filter(t => t > lim); fails.set(ip, f); return f.length >= 8 || failAll.length >= 40; }
function fail(ip) { const now = Date.now(); failAll.push(now); fails.set(ip, [...(fails.get(ip) || []), now]); }
function logIn(req, phone, ok, why) { loginLog.unshift({ ts: Date.now(), phone, ok: ok ? 1 : 0, why: why || '', ip: clientIp(req), ua: String(req.headers['user-agent'] || '').slice(0, 120) }); loginLog = loginLog.slice(0, 500); saveLog(); }

function send(res, code, obj, h) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(h || {}) });
  res.end(JSON.stringify(obj));
}
function body(req, lim) {
  return new Promise((ok, no) => { let n = 0; const ch = [];
    req.on('data', c => { n += c.length; if (n > lim) { no(new Error('too big')); req.destroy(); } else ch.push(c); });
    req.on('end', () => ok(Buffer.concat(ch).toString('utf8'))); req.on('error', no); });
}
const SEC = { 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin' };

const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname, ip = clientIp(req);
  try {
    // chống trang lạ gửi lệnh thay người dùng
    if (req.method !== 'GET' && req.headers.origin && !/^https?:\/\/[^/]+$/.test(req.headers.origin)) return send(res, 403, { err: 'Không hợp lệ' });
    if (req.method !== 'GET' && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return send(res, 403, { err: 'Không hợp lệ' });

    if (p === '/api/setup') return send(res, 200, { empty: !db.rev, self: isSelf(req) });
    if (p === '/api/login' && req.method === 'POST') {
      if (blocked(ip)) return send(res, 429, { err: 'Nhập sai quá nhiều lần. Đợi 10 phút rồi thử lại.' });
      let o = {}; try { o = JSON.parse(await body(req, 4096)); } catch (e) {}
      const ph = String(o.phone || '').replace(/\D/g, ''), pw = String(o.pw || '');
      if (!db.rev) return send(res, 400, { err: 'Máy chủ chưa cài đặt. Mở app trên chính máy chủ để cài đặt lần đầu.' });
      const D = db.data, us = findUser(D, ph), P = (D.pw || {})[ph];
      if (!us || !P || !P.h || !eqStr(P.h, pwHash(ph, pw))) { fail(ip); logIn(req, ph, 0, 'sai mật khẩu'); console.log('Đăng nhập sai: ' + (ph || '(trống)') + ' từ ' + ip); return send(res, 401, { err: 'Sai số điện thoại hoặc mật khẩu.' }); }
      if (us.off) { logIn(req, ph, 0, 'tài khoản khóa'); return send(res, 403, { err: 'Tài khoản đang tạm khóa, liên hệ quản lý.' }); }
      if (us.role === 'customer') { logIn(req, ph, 0, 'khách hàng'); return send(res, 403, { err: 'Bản này dành cho quản lý, nhân viên và HLV. Khách hàng xem ví tại quầy.' }); }
      newSession(req, res, us, ph); logIn(req, ph, 1);
      return send(res, 200, { ok: 1 });
    }
    if (p === '/api/logout') { const t = tokOf(req); if (t && sessions[t]) { delete sessions[t]; saveSes(); } return send(res, 200, { ok: 1 }, { 'Set-Cookie': 'hns=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict' }); }

    const s = who(req);
    if (!s) {
      if (p.startsWith('/api/')) return send(res, 401, { err: 'Chưa đăng nhập' });
      if (/^\/(icon-192\.png|manifest\.webmanifest)$/.test(p) && fs.existsSync(path.join(DIR, 'app', p.slice(1)))) return fs.createReadStream(path.join(DIR, 'app', p.slice(1))).pipe(res);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', ...SEC });
      return fs.createReadStream(LOGIN).pipe(res);
    }
    if (p === '/api/me') { const us = findUser(db.data, s.phone); return send(res, 200, { phone: s.phone, role: s.role, uid: us && !us.off ? us.uid : s.uid, name: us && us.name || '', setup: !!s.setup }); }
    if (p === '/api/info') return send(res, 200, { hncs: 1, auth: 1, remote: remoteUrl, self: isSelf(req) });
    if (p === '/api/rev') return send(res, 200, { hncs: 1, rev: db.rev });
    if (p === '/api/state' && req.method === 'GET') return send(res, 200, { hncs: 1, auth: 1, rev: db.rev, data: redact(db.data, s) });
    if (p === '/api/state' && req.method === 'PUT') {
      if (s.role === 'customer') return send(res, 403, { err: 'Không có quyền' });
      const o = JSON.parse(await body(req, 80 * 1048576));
      if (!o || typeof o.data !== 'object' || !o.data) return send(res, 400, { err: 'Dữ liệu không hợp lệ' });
      if (!db.rev && !(o.data.cfg && o.data.cfg.real)) return send(res, 400, { err: 'Chưa cài đặt' });
      if (db.rev && o.base !== db.rev) return send(res, 409, { hncs: 1, rev: db.rev, data: redact(db.data, s) });
      const next = guard(db.data, o.data, s), why = shrink(db.data, next);
      if (why) {
        try { writeAtomic(path.join(REJ, 'bi-chan-' + hourTag() + '-' + Date.now() + '.json'), JSON.stringify({ by: s.phone, ip, why, data: next })); } catch (e) {}
        console.log('ĐÃ CHẶN một lần lưu từ ' + s.phone + ' (' + ip + '): ' + why);
        return send(res, 423, { err: why, rev: db.rev, data: redact(db.data, s) });
      }
      const prev = db.data;
      db = { rev: db.rev + 1, data: next, at: Date.now() };
      persist();
      if (s.setup) { // cài đặt xong: máy chủ cấp phiên đăng nhập cho quản lý vừa tạo
        const ow = (next.staff || []).find(x => x.role === 'owner');
        if (ow) newSession(req, res, { role: 'owner', uid: ow.id }, ow.phone);
        backup(JSON.stringify(db), true);
      } else dropStale(prev, next, s.tok);
      return send(res, 200, { hncs: 1, rev: db.rev });
    }
    if (p === '/api/cccd' && s.role !== 'customer') { // số CCCD đầy đủ để in phiếu cam kết; ghi lại ai xem
      const c = ((db.data || {}).cus || []).find(x => x.id === u.searchParams.get('id'));
      if (!c) return send(res, 404, { err: 'Không có khách này' });
      if (s.role !== 'owner') console.log('Xem CCCD đầy đủ để in: ' + c.name + ' · bởi ' + s.phone);
      return send(res, 200, { cccd: c.cccd || '' });
    }
    if (s.role === 'owner') {
      if (p === '/api/backups') return send(res, 200, { list: listBackups(), dir2: cfg.backupDir2 || '' });
      if (p === '/api/backup') {
        const f = u.searchParams.get('f'), fp = f ? bkPath(f) : DB;
        if (!fp || !fs.existsSync(fp)) return send(res, 404, { err: 'Không có bản sao lưu' });
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="hnclay-${f ? path.basename(fp, '.json') : 'hien-tai-' + hourTag()}.json"`, 'Cache-Control': 'no-store' });
        return fs.createReadStream(fp).pipe(res);
      }
      if (p === '/api/restore' && req.method === 'POST') {
        let o = {}; try { o = JSON.parse(await body(req, 4096)); } catch (e) {}
        const fp = bkPath(o.f), b = fp && readJ(fp, null);
        if (!b || !b.data) return send(res, 400, { err: 'Bản sao lưu không đọc được' });
        try { writeAtomic(path.join(BK, 'truoc-khoi-phuc-' + hourTag() + '-' + Date.now() % 1e5 + '.json'), JSON.stringify(db)); } catch (e) {}
        const prev = db.data; db = { rev: db.rev + 1, data: b.data, at: Date.now() }; persist(); dropStale(prev, b.data, s.tok);
        console.log('Đã khôi phục dữ liệu từ ' + o.f + ' (bởi ' + s.phone + ')');
        return send(res, 200, { ok: 1, rev: db.rev });
      }
      if (p === '/api/sessions') {
        const L = Object.entries(sessions).filter(([, v]) => v.exp > Date.now()).map(([t, v]) => { const us = findUser(db.data, v.phone); return { id: idOf(t), me: t === s.tok, phone: v.phone, name: us && us.name || v.phone, role: v.role, at: v.at, last: v.last, ip: v.ip, ua: v.ua }; }).sort((a, b) => b.last - a.last);
        return send(res, 200, { list: L, log: loginLog.slice(0, 60) });
      }
      if (p === '/api/revoke' && req.method === 'POST') {
        let o = {}; try { o = JSON.parse(await body(req, 4096)); } catch (e) {}
        let n = 0; for (const t of Object.keys(sessions)) if (t !== s.tok && (o.all || idOf(t) === o.id || (o.phone && sessions[t].phone === o.phone))) { delete sessions[t]; n++; }
        saveSes(); return send(res, 200, { ok: 1, n });
      }
    }
    if (p.startsWith('/api/')) return send(res, 403, { err: 'Không có quyền' });
    if (p === '/' || p === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache', ...SEC });
      return fs.createReadStream(APP).pipe(res);
    }
    if (/^\/(icon-192\.png|manifest\.webmanifest)$/.test(p) && fs.existsSync(path.join(DIR, 'app', p.slice(1)))) return fs.createReadStream(path.join(DIR, 'app', p.slice(1))).pipe(res);
    res.writeHead(404); res.end('Không có trang này');
  } catch (e) { console.log('Lỗi:', e.message); send(res, 500, { err: e.message }); }
});
srv.on('error', e => {
  if (e.code === 'EADDRINUSE') console.log('\nCổng ' + cfg.port + ' đang bị chương trình khác dùng (có thể máy chủ đang chạy ở cửa sổ khác).\nĐóng cửa sổ kia, hoặc đổi "port" trong config.json rồi chạy lại.');
  else console.log('Lỗi:', e.message);
});
srv.listen(cfg.port, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('\n=============================================');
  console.log(' MÁY CHỦ HÀ NỘI CLAY SHOOTING ĐANG CHẠY');
  console.log('=============================================');
  console.log(' Trên máy này:   http://localhost:' + cfg.port);
  for (const ip of ips) console.log(' Máy khác/điện thoại cùng wifi:  http://' + ip + ':' + cfg.port);
  console.log('\n Mỗi người đăng nhập bằng số điện thoại + mật khẩu của mình.');
  console.log(' Dữ liệu lưu tại: ' + DB);
  console.log(' Sao lưu mỗi giờ: ' + BKH + '  ·  mỗi ngày: ' + BK + (cfg.backupDir2 ? '  và  ' + cfg.backupDir2 : ''));
  if (!cfg.backupDir2) console.log(' NÊN cài "backupDir2" (USB, ổ khác, thư mục Google Drive) trong config.json để có bản sao lưu thứ hai.');
  console.log('\n ĐỪNG ĐÓNG CỬA SỔ NÀY. Đóng cửa sổ là máy chủ tắt.');
  console.log('=============================================\n');
  if (cfg.tuXa) startTunnel();
  if (process.platform === 'win32' && !process.env.NO_OPEN) require('child_process').exec('start "" http://localhost:' + cfg.port);
});
setInterval(() => { if (db.data) { const hr = path.join(BKH, 'db-' + hourTag() + '.json'); if (!fs.existsSync(hr)) backup(JSON.stringify(db)); } }, 5 * 60e3);
// địa chỉ dùng từ mọi mạng qua Cloudflare (miễn phí, đổi mỗi lần chạy lại)
let tun = null;
function parseTunnelUrl(text) { const m = String(text).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/); return m ? m[0] : ''; }
function startTunnel() {
  const exe = path.join(DIR, 'cloudflared', process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared');
  if (!fs.existsSync(exe)) { console.log(' (Không thấy cloudflared, chỉ dùng được trong cùng mạng.)'); return; }
  console.log(' Đang mở địa chỉ dùng từ xa (mất khoảng 10-20 giây)...');
  tun = require('child_process').spawn(exe, ['tunnel', '--no-autoupdate', '--url', 'http://localhost:' + cfg.port], { windowsHide: true });
  const onData = d => { if (remoteUrl) return; const url = parseTunnelUrl(d); if (!url) return; remoteUrl = url;
    console.log('\n*********************************************');
    console.log(' DÙNG TỪ MỌI MẠNG (wifi khác, 4G):');
    console.log('   ' + url);
    console.log(' Địa chỉ này ĐỔI mỗi lần chạy lại máy chủ.');
    console.log(' Trên máy chủ, vào app > Quản lý > Dữ liệu & sao lưu để lấy mã QR cho điện thoại.');
    console.log('*********************************************\n');
    try { fs.writeFileSync(path.join(DIR, 'DIA-CHI-TU-XA.txt'), 'Dùng từ mọi mạng: ' + url + '\r\n(Đổi mỗi lần chạy lại máy chủ. Mỗi người đăng nhập bằng tài khoản của mình.)\r\n'); } catch (e) {} };
  tun.stdout.on('data', onData); tun.stderr.on('data', onData);
  tun.on('exit', () => { const was = remoteUrl; remoteUrl = ''; tun = null;
    console.log(' Đường dùng từ xa bị ngắt' + (was ? '' : ' (kiểm tra Internet)') + ', thử lại sau 30 giây...');
    setTimeout(startTunnel, 30e3); });
}
function bye() { try { if (tun) tun.kill(); } catch (e) {} try { if (db.data) backup(JSON.stringify(db), true); } catch (e) {} process.exit(0); }
process.on('SIGINT', bye); process.on('SIGTERM', bye);
