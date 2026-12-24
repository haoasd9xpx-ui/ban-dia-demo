// Máy chủ chạy thử cho app Hà Nội Clay Shooting.
// Dữ liệu lưu ở thư mục data/ trên ổ cứng máy này. Không cần cài thêm gì ngoài Node.js.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const DIR = __dirname;
const CFG_FILE = path.join(DIR, 'config.json');
const DEF = { port: 8080, backupDir2: '', keepDays: 90 };
let cfg = DEF;
try { cfg = { ...DEF, ...JSON.parse(fs.readFileSync(CFG_FILE, 'utf8')) }; }
catch (e) { fs.writeFileSync(CFG_FILE, JSON.stringify(DEF, null, 2)); }
const DATA = path.join(DIR, 'data'), BK = path.join(DIR, 'backups');
fs.mkdirSync(DATA, { recursive: true }); fs.mkdirSync(BK, { recursive: true });
const DB = path.join(DATA, 'db.json');
const APP = path.join(DIR, 'app', 'index.html');

let db = { rev: 0, data: null };
try { db = JSON.parse(fs.readFileSync(DB, 'utf8')); console.log('Đã mở dữ liệu cũ (phiên bản ' + db.rev + ').'); }
catch (e) { console.log('Chưa có dữ liệu, máy đầu tiên mở app sẽ tạo dữ liệu.'); }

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

const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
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
  console.log('\n ĐỪNG ĐÓNG CỬA SỔ NÀY. Đóng cửa sổ là máy chủ tắt.');
  console.log('=============================================\n');
  if (process.platform === 'win32' && !process.env.NO_OPEN) require('child_process').exec('start "" http://localhost:' + cfg.port);
});
function bye() { try { if (db.data) backup(JSON.stringify(db)); } catch (e) {} process.exit(0); }
process.on('SIGINT', bye); process.on('SIGTERM', bye);
