// Chạy toàn bộ bài kiểm tra giao diện (bản demo, mở thẳng file ../index.html).
// Cách dùng:  node chay-test.js            → chạy hết
//             node chay-test.js kho ck     → chỉ chạy bài có tên chứa "kho" hoặc "ck"
// Cần: Node 18+, Playwright có sẵn Chromium; trong thư mục này chạy "npm install" một lần (jsqr, pngjs).
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const only = process.argv.slice(2);
const LONG = { '00-moi-man-hinh.t.js': 900e3, '01-bam-moi-nut.t.js': 900e3 };
const CLICK = [['Quản lý', 1440], ['Nhân viên', 390], ['Khách hàng', 390], ['Huấn luyện viên', 820]];
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.t.js') && (!only.length || only.some(o => f.includes(o)))).sort()
  .flatMap(f => f === '01-bam-moi-nut.t.js' ? CLICK.map(a => ({ f, a: a.map(String), name: f + ' ' + a.join(' ') })) : [{ f, a: [], name: f }]);
const bad = out => /ERR \[\s*['"]/.test(out) || /VẤN ĐỀ \([1-9]/.test(out) || /lỗi [1-9]\d*/.test(out) || /(TypeError|ReferenceError|TimeoutError|SyntaxError)/.test(out);
const run = ({ f, a, name }) => new Promise(res => {
  const t0 = Date.now(), p = spawn(process.execPath, [path.join(__dirname, f), ...a], { cwd: path.join(__dirname, 'out') }); let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  const k = setTimeout(() => { out += '\n(quá thời gian)'; p.kill('SIGKILL') }, LONG[f] || 180e3);
  p.on('close', code => { clearTimeout(k); res({ f: name, ok: code === 0 && !bad(out), s: ((Date.now() - t0) / 1000).toFixed(0), out }) });
});
(async () => {
  fs.mkdirSync(path.join(__dirname, 'out', 'ui'), { recursive: true });
  const R = [], N = 3, q = [...files];
  await Promise.all(Array.from({ length: N }, async () => { while (q.length) { const f = q.shift(); const r = await run(f); R.push(r); console.log((r.ok ? 'ĐẠT  ' : 'LỖI  ') + r.f + ' (' + r.s + 's)') } }));
  const fail = R.filter(r => !r.ok);
  const log = R.sort((a, b) => a.f.localeCompare(b.f)).map(r => '===== ' + r.f + (r.ok ? ' · ĐẠT' : ' · LỖI') + '\n' + r.out).join('\n');
  fs.writeFileSync(path.join(__dirname, 'out', 'ket-qua.txt'), log);
  console.log(`\n${R.length - fail.length}/${R.length} bài đạt.` + (fail.length ? ' Bài lỗi: ' + fail.map(r => r.f).join(', ') + '. Chi tiết: out/ket-qua.txt' : ''));
  process.exit(fail.length ? 1 : 0);
})();
