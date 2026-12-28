# Sổ tay kỹ thuật – Hà Nội Clay Shooting

Tài liệu để **người sửa app sau này** (hoặc Claude ở phiên khác) đọc trước khi động vào mã.
Cập nhật lần cuối: Đợt 58.

---

## 1. App gồm những gì

| Thư mục / file | Là gì | Ghi chú |
|---|---|---|
| `index.html` | **Toàn bộ app** (giao diện + logic), một file duy nhất | ~3.800 dòng, ~700 KB. Bản demo chạy được khi mở thẳng file |
| `sw.js`, `manifest.webmanifest`, `icons/` | Cài app lên điện thoại (PWA) | Mỗi lần sửa `index.html` phải tăng tên bộ nhớ đệm trong `sw.js` (`ban-dia-vNN`) |
| `cloudflare/` | **Bản đang chạy thật** trên Cloudflare | Xem mục 4 |
| `may-chu/` | Bản máy chủ đặt tại quán (Node) | **Đã đóng băng**, chủ đã chọn "chỉ làm cloud" |
| `tests/` | Bộ kiểm tra tự động | Xem mục 6 |
| `tai-ve/` | File zip để chủ tải về cài | Tạo lại sau mỗi đợt |
| `CAP-NHAT.md` | Nhật ký thay đổi từng đợt | Thêm mục mới **lên trên cùng** |
| `KE-HOACH-BAN-CHINH-THUC.md` | Kế hoạch ra bản chính thức | |

Không có bước build: sửa `index.html` là xong, không cần npm.

## 2. Bên trong `index.html`

### Thứ tự các khối (tìm theo chú thích `/* ---------- TÊN ---------- */`)

1. **CSS**: các lớp giao diện chồng lên nhau theo thời gian (v2 → v6, "calm", v3, v4). Lớp **thắng** là **Theme v4 "Navy & cam"** (tìm `Theme v4 "Navy & cam"`) cùng 2 khối *máy tính bảng* và *điện thoại* ngay sau nó.
   - Muốn đổi màu hoặc khoảng cách: sửa ở **v4 hoặc thêm vào cuối CSS**, đừng sửa các lớp cũ.
   - CSS mới thêm trước `</style><script>/*! QR`.
2. **Thư viện QR** (Kazuhiko Arase, MIT): không sửa.
3. **Mã app**: nằm trong một khối `{ ... }` lớn. Các biến **không** ra ngoài `window`, nên test phải bấm nút ẩn (xem mục 6).

| Khối | Việc |
|---|---|
| `dữ liệu mẫu` | Hàm `seed()`: dữ liệu demo (khách, gói, kho…) |
| `tính toán` | Ví đạn, tồn kho, doanh thu, giá… các hàm thuần |
| `ĐĂNG NHẬP` / `MẬT KHẨU` | Đăng nhập nhanh demo, băm mật khẩu |
| `KHÁCH` / `KHÁCH MUA GÓI TẬP LUYỆN ONLINE` | Màn khách: ví, mua gói, thẻ QR |
| `BÁN HÀNG (POS)` | Quầy: giỏ hàng, thanh toán, phiếu thu |
| `NHÂN VIÊN` / `KHO` | Trạm bắn, xuất kho / đếm / hoàn kho |
| `CHỦ` | Màn quản lý, nhóm tab `CHUG` |
| `ĐẶT LỊCH`, `HLV`, `THUÊ HLV`, `ẢNH CLB` | |
| `IN BIỂU MẪU` | Toàn bộ biểu mẫu in (A4/80mm), danh sách `FORMS` |
| `DASHBOARD`, `biểu đồ`, `QUẢN LÝ KHÁCH HÀNG` | |
| `nhật ký, hủy phiếu…lãi lỗ` | Nhật ký, hủy phiếu thu, súng, vỏ, thuê, đánh giá |
| `tiếng Anh` | Bảng dịch cho phần khách |
| `SỔ QUỸ & NHÀ CUNG CẤP`, `THẺ HỘI VIÊN QR`, `THẺ QUÀ TẶNG` | |
| `XUẤT EXCEL` | Hàm `xlsx()` / `xlsxBlob()` / `zipStore()` tự viết, không cần thư viện |
| `máy chủ trong trường` | **Lớp đồng bộ** với máy chủ: `SRV`, `srvFetch`, `srvSet`… (dùng chung cho Cloudflare) |
| `HÓA ĐƠN ĐIỆN TỬ VIETTEL` | `EV0`, `evPayload`, `einvBox()`… |
| `CHUYỂN KHOẢN` | `BANKS`, `ckNew()`, `vietqr()`, `ckRes()`, `ckBox()` |
| `GIẢI ĐẤU`, `CHỜ XÁC NHẬN CHUYỂN KHOẢN`, `AN TOÀN, CHĂM SÓC, CHẤM CÔNG`, `SỬA CHỮ TRONG VĂN BẢN` | |
| `hộp thoại` | `dlg(html, fn)`: `fn` trả `false` thì hộp thoại không đóng |
| `thao tác` | **Mọi nút bấm và form**: một bộ bắt sự kiện chung |
| `khởi động` | |

### Cách một màn hình được vẽ
- `const V={…}` ánh xạ **tên trang → hàm vẽ** (`ban`, `kho`, `chu`, `kh`…). Hàm trả về chuỗi HTML, `render()` gắn vào trang.
- Trang quản lý `chu` = `vChu()+careBox()+attBox()+fmCat()+fmHist()+ftxBox()+ckBox()+einvBox()`. Các tab con được gom nhóm bằng mảng `CHUG`.
- Dữ liệu người dùng luôn qua `esc()` trước khi chèn vào HTML. **Thêm chỗ hiển thị mới thì nhớ `esc()`.**

### Thêm một nút mới
1. Viết nút: `<button type="button" data-a="tenViec" data-id="...">`.
2. Trong khối `thao tác`, thêm nhánh **trước** dòng `  else if(a==='hintT'){`:
   `else if(a==='tenViec'){ ... ; save(); render() }`
3. Form: `<form data-f="tenForm">`, nhánh xử lý thêm cạnh `  else if(f==='einvCfg'){`.
4. Việc cần quyền: kiểm tra `perm('kho')` hoặc `me.role==='owner'`. **Phía máy chủ cũng phải chặn** (mục 4).

### Dữ liệu (`D`, lưu localStorage `ban-dia-demo-v15`, trên Cloudflare lưu D1)
| Khóa | Nội dung |
|---|---|
| `cus` | Khách hàng (hồ sơ, ví, `inv` = thông tin xuất hóa đơn) |
| `buys` | **Mọi giao dịch bán** (gói, đạn lẻ, hàng, thuê HLV). Khóa phiếu = `ts+'|'+cus`. Có thể có `ref` (mã CK), `einv` (hóa đơn) |
| `ses` | Lượt bắn (trạm, số đạn, vỏ thu hồi) |
| `moves`, `imoves`, `counts`, `shells` | Nhập / xuất / hoàn kho, đếm cuối ngày, vỏ |
| `pk`, `items`, `icats`, `tiers`, `gifts`, `codes` | Gói tập luyện, hàng hóa, hạng hội viên, thẻ quà, mã |
| `staff`, `att`, `shifts` | Nhân viên, chấm công |
| `coaches`, `books` | HLV, lịch đặt |
| `pend` → `pendDone` | Khách báo đã chuyển khoản → đã xử lý (`st`: ok/no). Giữ 800 dòng gần nhất |
| `cash`, `ftx`, `sup`, `po`, `exp`, `inc` | Sổ quỹ, nhà cung cấp, chi phí |
| `voids`, `audit`, `prlog` | Hủy phiếu, nhật ký thao tác, nhật ký in |
| `cfg` | Cấu hình: `cfg.real` (đang dùng thật), `cfg.bank` = `{bin,acc,name}` |
| `einv` | Cấu hình hóa đơn điện tử. **Mật khẩu Viettel không nằm đây** (chỉ trên máy chủ) |
| `albums`, `tours`, `safe`, `quotes`, `org`, `guns`, `cw`, `gmv`, `spay` | Ảnh, giải đấu, an toàn, báo giá, thông tin trường, súng… |

Đổi cấu trúc dữ liệu thì phải viết **chuyển đổi cho dữ liệu cũ** (hàm khởi động có sẵn các bước `D.x=D.x||[]`). Dữ liệu thật của quán đang ở dạng cũ.

## 3. Vai trò & cổng vào
| Vai trò | Cổng (Cloudflare) | Thấy gì |
|---|---|---|
| Quản lý (owner) | `/quanly` | Tất cả. Duy nhất được đổi nhân viên, `cfg.real`, hóa đơn điện tử, tài khoản ngân hàng |
| Nhân viên | `/nhanvien` | Theo quyền `PERMS` chủ cấp |
| Huấn luyện viên | `/hlv` | Lịch dạy của mình |
| Khách | `/khach` | **Chỉ dữ liệu của mình** (máy chủ lọc qua `custView`) |

## 4. Cloudflare (`cloudflare/`)
- `src/worker.js`: máy chủ (~360 dòng, 38 hàm). Tất cả dữ liệu là **một tài liệu** chia mảnh trong D1; bảng `meta` giữ khóa/giá trị riêng (mật khẩu Viettel, chống gửi trùng hóa đơn).
- API: `/api/login`, `logout`, `register` (khách tự đăng ký), `setup`, `me`, `rev`, `state` (GET/PUT), `redeem`, `info`, `sessions`, `revoke`, `backup(s)`, `restore`, `/api/einv/{status,setup,test,pdf,send}`.
- **Chốt an toàn**, khi sửa phải giữ:
  - `guard()`: người không phải quản lý gửi dữ liệu lên thì giữ nguyên `staff`, `cfg.real`, `einv`, `cfg.bank` của máy chủ.
  - `custView()` / `custMerge()`: khách chỉ đọc được của mình, chỉ được ghi một danh sách việc cho phép.
  - Đăng nhập sai nhiều lần bị khóa tạm (`tooMany`), đăng ký giới hạn theo IP.
  - Gửi hóa đơn: kiểm tra phiếu có thật, đúng tổng tiền, chưa xuất, chống trùng theo `uuid`.
- `public/index.html` = bản sao của `index.html` gốc. **Không sửa trực tiếp.**
- `public/dang-nhap.html`: trang đăng nhập 4 cổng + đăng ký khách.
- `1-DUA-LEN-CLOUDFLARE.bat` → `trien-khai.js`: đưa lên. `2-SAO-LUU-VA-CUU-HO.bat` → `cuu-ho.js`: sao lưu về máy hoặc Drive.
- Không bao giờ commit: `.dev.vars`, `.da-dat-ma`, `sao-luu/`, `cuu-ho.json`, `DIA-CHI-APP.txt` (đã có trong `.gitignore`).

## 5. Quy trình phát hành một đợt
1. Sửa `index.html` (bản demo không có phần đăng ký PWA ở `<head>` và cuối `<body>`; bản trong repo có).
2. Tăng `ban-dia-vNN` trong `sw.js`. Thêm mục `### Đợt NN` lên đầu `CAP-NHAT.md`.
3. Chép `index.html` → `cloudflare/public/index.html`.
4. Chạy `tests/` (mục 6). Nếu đụng máy chủ thì chạy cả `tests/may-chu`.
5. Đóng `tai-ve/HNClay-Cloudflare.zip` và gửi chủ `cap-nhat.zip` (gồm `public/index.html`, `public/dang-nhap.html`, `src/worker.js`, `HUONG-DAN.txt`).
6. Chủ: giải nén vào `D:\HNClay-Cloudflare` (Replace) → chạy `1-DUA-LEN-CLOUDFLARE.bat` → Ctrl+F5.

## 6. Kiểm tra tự động (`tests/`)
```
cd tests
npm install          # lần đầu (jsqr, pngjs); cần Node 18+ và Playwright + Chromium
node chay-test.js    # chạy hết (~10 phút), kết quả chi tiết: out/ket-qua.txt
node chay-test.js kho ck   # chỉ chạy bài có tên chứa "kho" hoặc "ck"
```
| Bài | Kiểm |
|---|---|
| `00-moi-man-hinh` | Mở **mọi màn hình** × 4 vai trò × 3 cỡ (điện thoại 390, máy tính bảng 820, máy tính 1440): lỗi JS, tràn ngang, chữ đè |
| `01-bam-moi-nut` | **Bấm mọi nút** của quản lý / nhân viên / khách / HLV |
| `kho-nhap-xuat-ban-hoan` | Nhập → xuất → bán → hoàn kho, đối chiếu số |
| `chuyen-khoan-vietqr` | Đọc lại mã QR (đúng ngân hàng, số tiền, nội dung, CRC), tra mã |
| `hoa-don-dien-tu` | Hóa đơn điện tử (chế độ mô phỏng) |
| `xuat-excel` | Tải 9 loại file Excel |
| các bài ngắn khác | Từng tính năng (thẻ QR, giải đấu, tiếng Anh, biểu mẫu…) |

Bài **máy chủ** (`tests/may-chu/`) cần chạy Cloudflare tại máy:
```
cd cloudflare && npx wrangler dev --port 8788      # cửa sổ 1
node tests/may-chu/viettel-gia-lap.js               # cửa sổ 2 (Viettel giả, cổng 8799)
# thêm EINV_TEST_BASE="http://localhost:8799" vào cloudflare/.dev.vars (CHỈ trên máy thử)
node tests/may-chu/ma-chuyen-khoan.t.js             # v.v.
```
Tài khoản thử: chủ `0988123456 / matkhau123`, nhân viên `0911000111 / nv123456`.

Test bấm nút ẩn để điều hướng (vì biến nằm trong khối kín):
```js
const go=(p,a,id)=>p.evaluate(([a,id])=>{const x=document.createElement('button');x.type='button';x.dataset.a=a;x.dataset.id=id;x.hidden=true;document.body.appendChild(x);x.click();x.remove()},[a,id]);
await go(page,'goto','chu'); await go(page,'chuGo','Chuyển khoản & đối soát');
```

## 7. Nợ kỹ thuật, nên làm khi nâng cấp
| # | Việc | Vì sao |
|---|---|---|
| 1 | **Mật khẩu**: đổi băm FNV sang **PBKDF2** (Web Crypto có sẵn trên Cloudflare) | FNV yếu nếu lộ dữ liệu. Phải giữ đăng nhập được bằng mật khẩu cũ rồi tự nâng cấp |
| 2 | **Ảnh album** đang lưu base64 trong dữ liệu chung → chuyển sang **R2** | Dữ liệu phình to, chậm. Cần chủ bật R2 |
| 3 | **Lưu trữ năm cũ**: tách `buys`/`ses`/`moves` năm trước ra bản lưu trữ | Ước tính tăng ~5 MB/năm |
| 4 | **CSS chồng lớp** (v2…v6): gộp về một bộ | Khó đoán quy tắc nào thắng |
| 5 | Đồng bộ đang hỏi máy chủ định kỳ (3 / 15 / 60 giây) | Gói miễn phí Cloudflare 100k lượt/ngày. Nhiều máy mở cả ngày thì nên giãn ra |
| 6 | Tự xác nhận chuyển khoản (SePay / Casso) | Hiện quầy phải dán sao kê để đối soát |
| 7 | Tên miền riêng | Đang chờ chủ cung cấp |

## 8. Quy ước bắt buộc
- Viết **"gói tập luyện"**, không viết "mua đạn" trên giao diện.
- Giao diện tiếng Việt, ba cỡ màn hình đều phải dùng được.
- Không đưa dữ liệu khách thật lên GitHub (repo công khai qua GitHub Pages).
- Mật khẩu / khóa API chỉ nằm phía máy chủ (D1 `meta` hoặc biến môi trường), không trong `D`.
