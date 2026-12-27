// Sao lưu về máy và cứu hộ cho app Hà Nội Clay Shooting trên Cloudflare.
// Chạy bằng file 2-SAO-LUU-VA-CUU-HO.bat (cần đã chạy 1-DUA-LEN-CLOUDFLARE.bat ít nhất một lần trên máy này).
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), rl = require('readline');
const W = process.env.HN_W || 'npx --yes wrangler@4', REM = process.env.HN_LOCAL ? '--local' : '--remote', DIR0 = __dirname, CFG = path.join(DIR0, 'cuu-ho.json'), TASK = 'HNClay sao luu hang ngay';
const run = (c, o = {}) => spawnSync(c, { shell: true, encoding: 'utf8', cwd: DIR0, maxBuffer: 1 << 29, ...o });
const ask = q => new Promise(res => { const i = rl.createInterface({ input: process.stdin, output: process.stdout }); i.question(q, a => { i.close(); res(a.trim()) }) });
const cfg = () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')) } catch (e) { return {} } };
const bkDir = () => cfg().dir || path.join(DIR0, 'sao-luu');
const p2 = n => String(n).padStart(2, '0');
const vnNow = () => { const d = new Date(Date.now() + 7 * 3600e3); return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) + '_' + p2(d.getUTCHours()) + '-' + p2(d.getUTCMinutes()) };
function log(t) { try { fs.mkdirSync(bkDir(), { recursive: true }); fs.appendFileSync(path.join(bkDir(), 'nhat-ky.txt'), vnNow() + '  ' + t + '\r\n') } catch (e) { } }

// Tải dữ liệu hiện tại từ Cloudflare về thành file .json (khôi phục được trong app: Quản lý → Dữ liệu & sao lưu → Khôi phục từ file sao lưu)
function backup(quiet) {
  const r = run(W + ` d1 execute hnclay ${REM} --json --command "SELECT i, part FROM chunks ORDER BY i"`);
  let rows;
  try { const j = JSON.parse(r.stdout); rows = (Array.isArray(j) ? j[0] : j).results } catch (e) { }
  if (!rows) { const m = 'LỖI: không tải được dữ liệu từ Cloudflare. ' + ((r.stderr || r.stdout || '').split('\n').filter(Boolean).slice(-3).join(' ')); log(m); if (!quiet) console.log('\n' + m); return null }
  const txt = rows.map(x => x.part).join('');
  let D; try { D = JSON.parse(txt) } catch (e) { }
  if (!D || !Array.isArray(D.cus)) { const m = 'LỖI: dữ liệu trên Cloudflare trống hoặc hỏng, KHÔNG ghi đè bản sao lưu cũ.'; log(m); if (!quiet) console.log('\n' + m); return null }
  const dir = bkDir(); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, 'hnclay-' + vnNow() + '.json'), tmp = f + '.tmp';
  fs.writeFileSync(tmp, txt); fs.renameSync(tmp, f);
  run(W + ` d1 execute hnclay ${REM} --command "INSERT INTO meta(k,v) VALUES('lastDl','${Date.now()}') ON CONFLICT(k) DO UPDATE SET v=excluded.v"`);
  // giữ 120 bản mới nhất
  const L = fs.readdirSync(dir).filter(x => /^hnclay-[\d_-]+\.json$/.test(x)).sort();
  for (const x of L.slice(0, Math.max(0, L.length - 120))) try { fs.unlinkSync(path.join(dir, x)) } catch (e) { }
  const m = `Đã lưu ${path.basename(f)} (${Math.round(txt.length / 1024)} KB · ${D.cus.length} khách, ${(D.buys || []).length} giao dịch, ${(D.ses || []).length} lượt bắn)`;
  log(m); if (!quiet) console.log('\n' + m + '\n   Thư mục: ' + dir);
  return f;
}
module.exports = { backup };

async function menu() {
  const has = run(`schtasks /Query /TN "${TASK}"`).status === 0;
  console.log('\n=== HÀ NỘI CLAY SHOOTING · SAO LƯU VÀ CỨU HỘ ===');
  console.log('Thư mục lưu bản sao: ' + bkDir());
  console.log('Tự sao lưu mỗi ngày: ' + (has ? 'ĐANG BẬT (22:41 hằng ngày)' : 'chưa bật') + '\n');
  console.log(' 1. Tải bản sao lưu về máy này ngay');
  console.log(' 2. ' + (has ? 'Tắt' : 'Bật') + ' tự tải bản sao lưu mỗi ngày (máy này phải đang bật lúc 22:41)');
  console.log(' 3. Đổi thư mục lưu (nên chọn thư mục Google Drive / OneDrive trên máy)');
  console.log(' 4. Web bị lỗi sau khi cập nhật: QUAY LẠI bản app trước đó');
  console.log(' 5. Dữ liệu bị sai/mất: KHÔI PHỤC cơ sở dữ liệu về một thời điểm trước');
  console.log(' 6. Lấy bản sao lưu từ kho R2 về máy (khi cơ sở dữ liệu D1 hỏng)');
  console.log(' 0. Thoát');
  const c = await ask('\nChọn số: ');
  if (c === '1') backup();
  else if (c === '2') {
    if (has) { run(`schtasks /Delete /TN "${TASK}" /F`); console.log('Đã tắt tự sao lưu.') }
    else {
      const tr = `\\"${process.execPath}\\" \\"${path.join(DIR0, 'cuu-ho.js')}\\" --tu-dong`;
      const r = run(`schtasks /Create /SC DAILY /ST 22:41 /TN "${TASK}" /TR "${tr}" /F`);
      console.log(r.status === 0 ? 'Đã bật: mỗi ngày 22:41 máy này tự tải bản sao lưu về ' + bkDir() + '\n(Máy cần bật và đăng nhập Windows lúc đó. Xem kết quả trong file nhat-ky.txt ở thư mục lưu.)' : 'Không bật được: ' + (r.stderr || r.stdout));
      if (r.status === 0) backup();
    }
  }
  else if (c === '3') {
    const d = await ask('Dán đường dẫn thư mục (ví dụ G:\\My Drive\\SaoLuuHNClay), để trống = thư mục sao-luu cạnh file này: ');
    const o = cfg(); if (d) o.dir = d.replace(/^"|"$/g, ''); else delete o.dir;
    try { fs.mkdirSync(bkDir(), { recursive: true }); fs.writeFileSync(CFG, JSON.stringify(o, null, 2)); console.log('Đã đổi. Bản sao lưu sẽ lưu vào: ' + bkDir()) } catch (e) { console.log('Không tạo được thư mục đó: ' + e.message) }
  }
  else if (c === '4') {
    console.log('\nQuay lại bản app (giao diện, máy chủ) đưa lên lần trước. DỮ LIỆU KHÔNG BỊ ẢNH HƯỞNG.');
    console.log('Wrangler sẽ hỏi xác nhận, gõ y rồi Enter.\n');
    run(W + ' rollback', { stdio: 'inherit' });
  }
  else if (c === '5') {
    console.log('\nKHÔI PHỤC CƠ SỞ DỮ LIỆU VỀ MỘT THỜI ĐIỂM (Cloudflare D1 Time Travel).');
    console.log('- Cloudflare giữ lịch sử trong một số ngày gần nhất (gói miễn phí thường 7 ngày, gói trả phí 30 ngày).');
    console.log('- MỌI THAO TÁC SAU thời điểm đó sẽ mất. Mọi máy phải đăng nhập lại.');
    console.log('- Nếu chỉ cần lấy lại một bản cũ, nên dùng trong app: Quản lý → Văn bản & dữ liệu → Dữ liệu & sao lưu → Khôi phục.\n');
    const t = await ask('Giờ Việt Nam muốn quay về, dạng 27/12/2026 14:30 (để trống = hủy): ');
    const m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/);
    if (!m) { console.log('Đã hủy.'); return }
    const ts = Math.floor((Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]) - 7 * 3600e3) / 1000);
    if (ts * 1000 > Date.now()) { console.log('Thời điểm ở tương lai, đã hủy.'); return }
    const ok = await ask(`Gõ KHOI PHUC để quay dữ liệu về ${t}: `);
    if (ok !== 'KHOI PHUC') { console.log('Đã hủy.'); return }
    console.log('\nTrước tiên tải bản hiện tại về máy để giữ lại...');
    if (!backup()) { const g = await ask('Không tải được bản hiện tại. Vẫn khôi phục? Gõ CO để tiếp tục: '); if (g !== 'CO') return }
    run(W + ` d1 time-travel restore hnclay --timestamp=${ts}`, { stdio: 'inherit' });
  }
  else if (c === '6') {
    const p2d = (x) => x.toISOString().slice(0, 10), now = new Date(Date.now() + 7 * 3600e3);
    const t = await ask(`Ngày cần lấy, dạng 27/12/2026 (để trống = hôm nay ${p2d(now).split('-').reverse().join('/')}; gõ 12/2026 = bản cuối tháng): `);
    let k;
    if (!t) k = 'ngay/' + p2d(now) + '.json';
    else { let m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (m) k = `ngay/${m[3]}-${p2(m[2])}-${p2(m[1])}.json`; else if ((m = t.match(/^(\d{1,2})\/(\d{4})$/))) k = `thang/${m[2]}-${p2(m[1])}.json` }
    if (!k) { console.log('Không hiểu ngày đó, đã hủy.'); return }
    const dir = bkDir(); fs.mkdirSync(dir, { recursive: true });
    const f = path.join(dir, 'hnclay-R2-' + k.replace(/^\w+\/|\.json$/g, '') + '.json');
    const r = run(W + ` r2 object get "hnclay-saoluu/${k}" ${REM} --file "${f}"`);
    let ok = false; try { ok = Array.isArray(JSON.parse(fs.readFileSync(f, 'utf8')).cus) } catch (e) { }
    if (ok) { log('Lấy từ R2: ' + k); console.log('\nĐã lưu: ' + f + '\nKhôi phục trong app: Quản lý → Dữ liệu & sao lưu → Khôi phục từ file sao lưu.') }
    else { try { fs.unlinkSync(f) } catch (e) { } console.log('\nKhông lấy được ' + k + ' (chưa bật kho R2 hoặc ngày đó không có bản).\n' + (r.stderr || r.stdout || '').split('\n').filter(Boolean).slice(-2).join(' ')) }
  }
}
if (require.main === module) {
  if (process.argv.includes('--tu-dong')) backup(true);
  else menu().then(() => { }, e => console.log('Lỗi: ' + e.message));
}
