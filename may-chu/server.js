// Máy chủ chạy thử cho app Hà Nội Clay Shooting.
// Dữ liệu lưu ở thư mục data/ trên ổ cứng máy này. Không cần cài thêm gì ngoài Node.js.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DIR = __dirname;
const CFG_FILE = path.join(DIR, 'config.json');
const DEF = { port: 8080, backupDir2: '', keepDays: 90, matKhau: '', tuXa: true, secret: '' };
let cfg = DEF;
try { cfg = { ...DEF, ...JSON.parse(fs.readFileSync(CFG_FILE, 'utf8')) }; }
catch (e) {}
// mã truy cập máy chủ: tự tạo lần đầu, đổi được trong config.json
const AL = 'abcdefghjkmnpqrstuvwxyz23456789';
const rnd = n => Array.from(crypto.randomBytes(n), b => AL[b % AL.length]).join('');
let cfgNew = false;
if (!cfg.matKhau) { cfg.matKhau = rnd(4) + '-' + rnd(4) + '-' + rnd(4); cfgNew = true; }
if (!cfg.secret) { cfg.secret = crypto.randomBytes(24).toString('hex'); cfgNew = true; }
if (cfgNew || !fs.existsSync(CFG_FILE)) fs.writeFileSync(CFG_FILE, JSON.stringify(cfg, null, 2));
const TOKEN = crypto.createHmac('sha256', cfg.secret).update(String(cfg.matKhau)).digest('hex');
const LOGIN = path.join(DIR, 'app', 'dang-nhap.html');
let remoteUrl = '';
const DATA = path.join(DIR, 'data'), BK = path.join(DIR, 'backups');
fs.mkdirSync(DATA, { recursive: true }); fs.mkdirSync(BK, { recursive: true });
const DB = path.join(DATA, 'db.json');
const APP = path.join(DIR, 'app', 'index.html');

let db = { rev: 0, data: null };
try { db = JSON.parse(fs.readFileSync(DB, 'utf8')); console.log('Đã mở dữ liệu cũ (phiên bản ' + db.rev + ').'); }
catch (e) { console.log('Chưa có dữ liệu. Mở app trên máy này, điền mục "Bắt đầu dùng thật" để tạo tài khoản quản lý.'); }

const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function writeAtomic(file, text) { const tmp = file + '.tmp'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, file); }
function backup(text) {
  const name = 'db-' + today() + '.json';
  try { writeAtomic(path.join(BK, name), text); } catch (e) { console.log('Lỗi sao lưu:', e.message); }
  if (cfg.backupDir2) {
    try { fs.mkdirSync(cfg.backupDir2, { recursive: true }); writeAtomic(path.join(cfg.backupDir2, name), text); }
    catch (e) { console.log('Không chép được sang ổ sao lưu thứ hai (' + cfg.backupDir2 + '):', e.message); }
  }
  try { // xóa bản sao lưu quá cũ
    const lim = Date.now() - cfg.keepDays * 864e5;
    for (const f of fs.readdirSync(BK)) if (/^db-\d{4}-\d\d-\d\d\.json$/.test(f) && fs.statSync(path.join(BK, f)).mtimeMs < lim) fs.unlinkSync(path.join(BK, f));
  } catch (e) {}
}
let lastBk = 0;
function persist() {
  const text = JSON.stringify(db);
  try { if (fs.existsSync(DB)) fs.copyFileSync(DB, DB + '.bak'); } catch (e) {}
  writeAtomic(DB, text);
  if (Date.now() - lastBk > 10 * 60e3) { lastBk = Date.now(); backup(text); } // tối đa 10 phút 1 lần
}

function send(res, code, obj) {
  const b = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(b);
}
function body(req, lim) {
  return new Promise((ok, no) => { let n = 0; const ch = [];
    req.on('data', c => { n += c.length; if (n > lim) { no(new Error('too big')); req.destroy(); } else ch.push(c); });
    req.on('end', () => ok(Buffer.concat(ch).toString('utf8'))); req.on('error', no); });
}

function cookies(req) { const o = {}; for (const p of String(req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); } return o; }
const viaTunnel = req => !!req.headers['cf-connecting-ip'];
const clientIp = req => req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '';
const isSelf = req => !viaTunnel(req) && /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress || '');
function authed(req) {
  if (isSelf(req)) return true; // chính máy chủ
  const t = cookies(req).hnk || '';
  return t.length === TOKEN.length && crypto.timingSafeEqual(Buffer.from(t), Buffer.from(TOKEN));
}
// chống dò mã: mỗi địa chỉ 8 lần sai / 10 phút, toàn máy chủ 40 lần sai / 10 phút
const fails = new Map(); let failAll = [];
function blocked(ip) { const now = Date.now(), lim = now - 10 * 60e3; failAll = failAll.filter(t => t > lim);
  const f = (fails.get(ip) || []).filter(t => t > lim); fails.set(ip, f); return f.length >= 8 || failAll.length >= 40; }
function fail(ip) { const now = Date.now(); failAll.push(now); fails.set(ip, [...(fails.get(ip) || []), now]); }

const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (u.pathname === '/api/login' && req.method === 'POST') {
      const ip = clientIp(req);
      if (blocked(ip)) return send(res, 429, { err: 'Nhập sai quá nhiều lần. Đợi 10 phút rồi thử lại.' });
      let o = {}; try { o = JSON.parse(await body(req, 4096)); } catch (e) {}
      const k = String(o.key || '').trim().toLowerCase().replace(/\s+/g, '');
      if (k !== String(cfg.matKhau).toLowerCase().replace(/\s+/g, '')) { fail(ip); console.log('Nhập sai mã truy cập từ ' + ip); return send(res, 401, { err: 'Mã truy cập không đúng' }); }
      const https = viaTunnel(req) || /https/.test(String(req.headers['x-forwarded-proto'] || ''));
      res.setHeader('Set-Cookie', 'hnk=' + TOKEN + '; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax' + (https ? '; Secure' : ''));
      console.log('Một máy mới đã vào bằng mã truy cập (' + ip + ')');
      return send(res, 200, { ok: 1 });
    }
    if (!authed(req)) {
      if (u.pathname.startsWith('/api/')) return send(res, 401, { err: 'Cần mã truy cập máy chủ' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return fs.createReadStream(LOGIN).pipe(res);
    }
    if (u.pathname === '/api/info') return send(res, 200, { hncs: 1, remote: remoteUrl, self: isSelf(req), key: cfg.matKhau });
    if (u.pathname === '/api/rev') return send(res, 200, { hncs: 1, rev: db.rev });
    if (u.pathname === '/api/state' && req.method === 'GET') return send(res, 200, { hncs: 1, rev: db.rev, data: db.data });
    if (u.pathname === '/api/state' && req.method === 'PUT') {
      const o = JSON.parse(await body(req, 80 * 1048576));
      if (!o || typeof o.data !== 'object' || !o.data) return send(res, 400, { err: 'Dữ liệu không hợp lệ' });
      if (o.base !== db.rev) return send(res, 409, { hncs: 1, rev: db.rev, data: db.data });
      db = { rev: db.rev + 1, data: o.data, at: Date.now() };
      persist();
      return send(res, 200, { hncs: 1, rev: db.rev });
    }
    if (u.pathname === '/' || u.pathname === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      return fs.createReadStream(APP).pipe(res);
    }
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
  console.log('\n Dữ liệu lưu tại: ' + DB);
  console.log(' Sao lưu hằng ngày: ' + BK + (cfg.backupDir2 ? '  và  ' + cfg.backupDir2 : ''));
  console.log('\n MÃ TRUY CẬP cho máy khác: ' + cfg.matKhau + '   (đổi trong config.json)');
  console.log('\n ĐỪNG ĐÓNG CỬA SỔ NÀY. Đóng cửa sổ là máy chủ tắt.');
  console.log('=============================================\n');
  if (cfg.tuXa) startTunnel();
  if (process.platform === 'win32' && !process.env.NO_OPEN) require('child_process').exec('start "" http://localhost:' + cfg.port);
});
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
    console.log(' Mã truy cập: ' + cfg.matKhau);
    console.log(' Địa chỉ này ĐỔI mỗi lần chạy lại máy chủ.');
    console.log(' Trên máy chủ, vào app > Quản lý > Dữ liệu & sao lưu để lấy mã QR cho điện thoại.');
    console.log('*********************************************\n');
    try { fs.writeFileSync(path.join(DIR, 'DIA-CHI-TU-XA.txt'), 'Dùng từ mọi mạng: ' + url + '\r\nMã truy cập: ' + cfg.matKhau + '\r\n(Đổi mỗi lần chạy lại máy chủ)\r\n'); } catch (e) {} };
  tun.stdout.on('data', onData); tun.stderr.on('data', onData);
  tun.on('exit', c => { const was = remoteUrl; remoteUrl = ''; tun = null;
    console.log(' Đường dùng từ xa bị ngắt' + (was ? '' : ' (kiểm tra Internet)') + ', thử lại sau 30 giây...');
    setTimeout(startTunnel, 30e3); });
}
function bye() { try { if (tun) tun.kill(); } catch (e) {} try { if (db.data) backup(JSON.stringify(db)); } catch (e) {} process.exit(0); }
process.on('SIGINT', bye); process.on('SIGTERM', bye);

