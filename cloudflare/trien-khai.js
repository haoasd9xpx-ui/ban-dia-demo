// Đưa app Hà Nội Clay Shooting lên Cloudflare (Workers + D1). Chạy bằng file 1-DUA-LEN-CLOUDFLARE.bat
const { execSync, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), rl = require('readline');
process.chdir(__dirname);
const W = 'npx --yes wrangler@4';
const run = (c, show) => { const r = spawnSync(c, { shell: true, encoding: 'utf8', stdio: show ? 'inherit' : 'pipe' }); if (r.status !== 0 && !show) { console.log(r.stdout || '', r.stderr || '') } return r };
const ask = q => new Promise(res => { const i = rl.createInterface({ input: process.stdin, output: process.stdout }); i.question(q, a => { i.close(); res(a.trim()) }) });
(async () => {
  console.log('\n=== HÀ NỘI CLAY SHOOTING · ĐƯA LÊN CLOUDFLARE ===\n');
  console.log('Bước 1/5: Đăng nhập Cloudflare (trình duyệt sẽ mở, bấm "Allow").');
  let who = run(W + ' whoami');
  if (!/You are logged in|associated with the email/i.test(who.stdout || '')) { run(W + ' login', true); who = run(W + ' whoami') }
  if (!/logged in|associated/i.test(who.stdout || '')) { console.log('\nChưa đăng nhập được Cloudflare. Chạy lại file này.'); return }
  let toml = fs.readFileSync('wrangler.toml', 'utf8');
  if (!/workers_dev/.test(toml)) { toml = toml.replace(/^(compatibility_date[^\n]*\n)/m, '$1workers_dev = true\n'); fs.writeFileSync('wrangler.toml', toml) } // luôn giữ địa chỉ workers.dev
  if (/DIEN-ID-SAU-KHI-TAO/.test(toml)) {
    console.log('\nBước 2/5: Tạo cơ sở dữ liệu D1 "hnclay" (khu vực châu Á).');
    let r = run(W + ' d1 create hnclay --location apac'), out = (r.stdout || '') + (r.stderr || '');
    let m = out.match(/database_id\s*=\s*"([0-9a-f-]{36})"/) || out.match(/"database_id":\s*"([0-9a-f-]{36})"/);
    if (!m) { const l = run(W + ' d1 list --json'); try { const x = JSON.parse(l.stdout).find(d => d.name === 'hnclay'); if (x) m = [0, x.uuid] } catch (e) { } }
    if (!m) { console.log('Không tạo được cơ sở dữ liệu:\n' + out); return }
    toml = toml.replace('DIEN-ID-SAU-KHI-TAO', m[1]); fs.writeFileSync('wrangler.toml', toml); console.log('   Đã tạo: ' + m[1]);
  } else console.log('\nBước 2/5: Đã có cơ sở dữ liệu, bỏ qua.');
  console.log('\nBước 3/5: Tạo bảng dữ liệu.');
  if (run(W + ' d1 execute hnclay --remote --yes --file schema.sql').status !== 0) { console.log('Lỗi tạo bảng.'); return }
  if (!/r2_buckets/.test(toml)) { // kho sao lưu riêng R2
    console.log('\nThêm: tạo kho sao lưu riêng R2 "hnclay-saoluu" (máy chủ tự chép dữ liệu sang mỗi ngày).');
    const r = run(W + ' r2 bucket create hnclay-saoluu --location apac'), o2 = (r.stdout || '') + (r.stderr || '');
    if (r.status === 0 || /already exists|10004/i.test(o2)) { toml += '\n[[r2_buckets]]\nbinding = "BK"\nbucket_name = "hnclay-saoluu"\n'; fs.writeFileSync('wrangler.toml', toml); console.log('   Đã tạo kho R2.') }
    else console.log('   CHƯA tạo được kho R2 (thường do tài khoản chưa bật R2). Làm theo mục "KHO SAO LƯU R2" trong HUONG-DAN.txt rồi chạy lại file này.\n   App vẫn chạy bình thường, chỉ thiếu kho sao lưu riêng.');
  } else console.log('\nKho sao lưu riêng R2: đã có.');
  if (!/DIEN-ID/.test(toml)) { // đã dùng thật: tải một bản sao lưu về máy trước khi cập nhật
    try { const f = require('./cuu-ho.js').backup(true); console.log(f ? '\n   Đã tải bản sao lưu về máy trước khi cập nhật: ' + f : '\n   (Chưa có dữ liệu để sao lưu.)') } catch (e) { }
  }
  console.log('\nBước 4/5: Đưa app lên mạng.');
  // Tên miền riêng: ghi trong TEN-MIEN.txt (vd app.vietclayshooting.com). Không được thì vẫn chạy ở workers.dev.
  let dom = ''; try { dom = fs.readFileSync('TEN-MIEN.txt', 'utf8').trim().toLowerCase() } catch (e) { }
  if (dom && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(dom)) { console.log('   TEN-MIEN.txt ghi sai: "' + dom + '" – bỏ qua tên miền.'); dom = '' }
  let d, o, domOk = false;
  if (dom) {
    console.log('   Gắn tên miền: ' + dom);
    const t2 = toml.replace(/^(compatibility_date[^\n]*\n)/m, '$1preview_urls = true\nroutes = [ { pattern = "' + dom + '", custom_domain = true } ]\n');
    fs.writeFileSync('wrangler.ten-mien.toml', t2);
    d = run(W + ' deploy -c wrangler.ten-mien.toml'); o = (d.stdout || '') + (d.stderr || '');
    try { fs.unlinkSync('wrangler.ten-mien.toml') } catch (e) { }
    if (d.status === 0) domOk = true;
    else if (!/workers\.dev subdomain/i.test(o)) {
      const why = (o.split(/Custom domains:/)[1] || o).split('\n').map(x => x.trim()).filter(x => x && !/^[-─━=]+$/.test(x)).slice(0, 6).join('\n      ');
      console.log('\n   Cloudflare báo:\n      ' + why);
      console.log('\n   CHƯA gắn được tên miền ' + dom + '. Thường do:');
      console.log('   - Tên miền chưa nằm trong tài khoản Cloudflare này (chưa Add domain / nameserver chưa đổi xong), hoặc');
      console.log('   - Đã có sẵn bản ghi DNS "' + dom.split('.')[0] + '" trỏ chỗ khác: xóa bản ghi đó trong Cloudflare > DNS rồi chạy lại.');
      console.log('   App vẫn được đưa lên địa chỉ workers.dev như cũ.\n');
      d = run(W + ' deploy'); o = (d.stdout || '') + (d.stderr || '');
    }
  } else { d = run(W + ' deploy'); o = (d.stdout || '') + (d.stderr || '') }
  if (d.status !== 0 && /workers\.dev subdomain/i.test(o)) {
    console.log('\n=============================================');
    console.log(' Tài khoản chưa có tên miền workers.dev (chỉ đặt 1 lần).');
    console.log(' Ngay sau đây Cloudflare sẽ hỏi bằng tiếng Anh:');
    console.log('   "Would you like to register a workers.dev subdomain now?"  → gõ  y  rồi Enter');
    console.log('   "What would you like your workers.dev subdomain to be?"   → gõ một tên ngắn, chữ thường không dấu,');
    console.log('       ví dụ  hnclayshooting  rồi Enter (nếu báo trùng thì gõ tên khác)');
    console.log('   Nếu hỏi thêm câu nào khác: gõ  y  rồi Enter.');
    console.log('=============================================\n');
    const r2 = run(W + ' deploy', true);
    if (r2.status !== 0) { console.log('\nChưa đưa lên được. Chụp màn hình cửa sổ này gửi người hỗ trợ.'); return }
    console.log('\nĐã đặt tên miền. Đợi vài giây để lấy địa chỉ app...');
    d = run(W + ' deploy'); o = (d.stdout || '') + (d.stderr || '');
  }
  if (d.status !== 0) { console.log(o); return }
  if (!fs.existsSync('.da-dat-ma')) {
    console.log('\nBước 5/5: Đặt MÃ CÀI ĐẶT (dùng 1 lần khi mở app lần đầu để tạo tài khoản quản lý).');
    let code = await ask('   Gõ mã cài đặt (ít nhất 8 ký tự, ghi lại): ');
    while (code.length < 8) code = await ask('   Mã quá ngắn, gõ lại: ');
    const r = spawnSync(W + ' secret put SETUP_CODE', { shell: true, input: code + '\n', encoding: 'utf8' });
    if (r.status !== 0) { console.log(r.stdout, r.stderr, '\nKhông đặt được mã. Chạy lại file này.'); return }
    fs.writeFileSync('.da-dat-ma', '1');
  } else console.log('\nBước 5/5: Đã đặt mã cài đặt từ trước, bỏ qua.');
  const u = domOk ? 'https://' + dom : (o.match(/https:\/\/[^\s]+workers\.dev/) || [])[0];
  if (domOk) console.log('\n   Đã gắn tên miền. Lần đầu có thể mất 5–15 phút để có ổ khóa https.');
  console.log('\n=============================================');
  console.log(' XONG! Địa chỉ app của trường: ' + (u || '(xem dòng workers.dev ở trên)'));
  console.log(' Mở địa chỉ này, nhập mã cài đặt, tạo tài khoản quản lý.');
  if (u) console.log(' Link riêng: ' + u + '/quanly (quản lý) · ' + u + '/nhanvien (nhân viên) · ' + u + '/hlv (HLV)');
  console.log(' Lần sau cập nhật app: chép index.html mới vào thư mục public rồi chạy lại file này.');
  console.log(' NÊN chạy 2-SAO-LUU-VA-CUU-HO.bat > chọn 2 để máy này tự tải bản sao lưu mỗi ngày.');
  if (!/r2_buckets/.test(toml)) console.log(' CHƯA có kho sao lưu R2: xem mục "KHO SAO LƯU R2" trong HUONG-DAN.txt.');
  console.log(' Web lỗi sau khi cập nhật: chạy 2-SAO-LUU-VA-CUU-HO.bat > chọn 4 để quay lại bản trước.');
  console.log('=============================================\n');
  if (u) try { fs.writeFileSync('DIA-CHI-APP.txt', u + '\r\n') } catch (e) { }
})();
