# Nhật ký cập nhật – Hà Nội Clay Shooting (bản demo)

## 23/12/2026

### Đợt 59 – Gắn tên miền riêng app.vietclayshooting.com
- File `cloudflare/TEN-MIEN.txt` ghi tên miền; `1-DUA-LEN-CLOUDFLARE.bat` tự gắn tên miền (custom domain của Worker, có https).
- Tên miền chưa sẵn sàng thì tự lùi về đưa lên workers.dev như cũ, kèm hướng dẫn lý do.
- HUONG-DAN: mục "TÊN MIỀN RIÊNG".

### Đợt 58 – Rà soát, dọn mã, bộ kiểm tra tự động, sổ tay kỹ thuật
- Xóa 7 đoạn mã thừa không dùng đến (1 hàm nén zip bị trùng, 6 hàm cũ). Xuất Excel kiểm lại đủ 9 loại file vẫn mở được.
- Sửa chú thích sai (mật khẩu không phải bcrypt) và chữ "MUA ĐẠN" còn sót trong mã.
- Đăng ký chạy ngoại tuyến (service worker) chỉ chạy khi mở qua web, không báo lỗi khi mở file trực tiếp.
- Thêm thư mục `tests/`: 36 bài kiểm tra tự động, chạy một lệnh `node chay-test.js`; `tests/may-chu/` cho phần Cloudflare + Viettel giả lập.
- Thêm `SO-TAY-KY-THUAT.md`: bản đồ các phần của app, dữ liệu, quyền, quy trình phát hành, nợ kỹ thuật cần làm.

### Đợt 57 – Mã chuyển khoản riêng + VietQR thật + tra mã từ sao kê
- Mỗi đơn online và mỗi lần chuyển khoản tại quầy có mã riêng HNC + 6 ký tự (không trùng, bỏ ký tự dễ nhầm O/0, I/1).
- Mã VietQR thật (chuẩn NAPAS) tạo ngay trong app: có sẵn ngân hàng, số tài khoản, số tiền, nội dung.
- Quản lý → Báo cáo & doanh thu → Chuyển khoản & đối soát: cài tài khoản nhận tiền (chỉ quản lý, máy chủ chặn người khác đổi), QR thử 10.000 đ, tra mã, danh sách mã 30 ngày.
- Ô "Tra mã chuyển khoản": dán sao kê/tin nhắn ngân hàng (nhiều dòng, mã bị tách vẫn nhận) → biết ngay mã của ai, đang chờ/đã cộng/đã từ chối, bấm Xác nhận ngay tại đó.
- Mã lưu vào giao dịch, in trên phiếu thu ("Mã CK"); lưu cả các khoản đã từ chối.

### Đợt 56 – Hóa đơn điện tử Viettel S-Invoice (làm sẵn, bật khi cần)
- Quản lý → Báo cáo & doanh thu → Hóa đơn điện tử: cài mã số thuế, mẫu số, ký hiệu, thuế suất, loại hóa đơn, cách gửi (nháp / phát hành ngay), địa chỉ API; danh sách phiếu thu 60 ngày lọc Chưa xuất / Nháp / Đã xuất.
- Bán xong có nút "Xuất hóa đơn điện tử"; khách cá nhân hoặc công ty (MST, tên đơn vị, địa chỉ, email, nhớ cho lần sau); tách giá đã gồm thuế thành tiền chưa thuế + thuế.
- Bản Cloudflare: tài khoản API Viettel chỉ lưu trên máy chủ; máy chủ kiểm số tiền khớp phiếu thu, mỗi phiếu một hóa đơn, chỉ gửi tới *.viettel.vn, chỉ quản lý sửa cài đặt; tải PDF hóa đơn.
- Phiếu thu in ra ghi số hóa đơn; phiếu đã xuất hóa đơn không hủy được trong app.
- Bản demo chỉ giả lập. Đã chạy lại test toàn app: mọi màn hình, mọi nút, 4 vai trò, 3 cỡ màn hình, không lỗi.

### Đợt 55 – Đường link riêng cho khách hàng (/khach)
- Bản Cloudflare có thêm trang /khach: khách đăng nhập hoặc tự đăng ký (họ tên, số điện thoại, ngày sinh, mật khẩu).
- Máy chủ chỉ gửi cho khách dữ liệu của chính khách đó (ví, lượt bắn, lịch, hóa đơn), không gửi khách khác, sổ quỹ, kho, giá vốn, số điện thoại nhân viên.
- Khách chỉ được: đặt/hủy lịch của mình, báo đã chuyển khoản, đánh giá buổi bắn, sửa hồ sơ, đổi mật khẩu, đổi thẻ quà tặng (máy chủ kiểm tra). Không thể tự cộng gói.
- Quầy xác nhận chuyển khoản: app tính lại giá đúng, cảnh báo nếu khách báo sai số tiền; doanh thu ghi theo giá đúng.
- Mã QR link /khach trong Quản lý → Dữ liệu & sao lưu.

### Đợt 54 · Đường link riêng cho từng vai trò (bản Cloudflare)
- /quanly cho quản lý, /nhanvien cho nhân viên, /hlv cho huấn luyện viên. Trang đăng nhập ghi rõ "Dành cho …".
- Đăng nhập nhầm link hoặc gõ link của người khác: tự chuyển về link của mình. Đăng xuất quay về đúng trang đăng nhập đó.
- Quản lý → Dữ liệu & sao lưu: mã QR và nút chép cho từng link (nhân viên chỉ thấy link của mình).

### Đợt 53 · Sửa thanh bên trái bị cụt khi cuộn
- Bảng số liệu ẩn dưới biểu đồ (cho trình đọc màn hình) làm trang dài hơn khung, khiến thanh bên trái trôi lên khi cuộn xuống cuối. Đã sửa: thanh bên luôn kéo hết chiều cao màn hình.
- File .bat tự bù đường dẫn hệ thống khi máy thiếu System32 / Node.js trong PATH; trien-khai.js tự hỏi đặt tên miền workers.dev.

### Đợt 52 · Kho sao lưu riêng R2 trên Cloudflare
- Máy chủ tự chép dữ liệu sang kho R2 "hnclay-saoluu", tách khỏi cơ sở dữ liệu D1: bản mỗi ngày (giữ 1 năm) và bản cuối mỗi tháng (giữ mãi). Không cần máy tính ở quán bật.
- Quản lý → Dữ liệu & sao lưu có thêm "Kho sao lưu riêng (R2)": xem, tải, khôi phục từng bản. Chưa bật thì hiện hướng dẫn bật.
- 1-DUA-LEN-CLOUDFLARE.bat tự tạo kho R2 khi tài khoản đã bật R2.
- 2-SAO-LUU-VA-CUU-HO.bat có thêm mục 6: lấy bản từ kho R2 về máy khi cơ sở dữ liệu hỏng.
- HUONG-DAN.txt: thêm lớp 5 và mục "KHO SAO LƯU R2: CÁCH BẬT".

### Đợt 51 · Danh mục giấy tờ và lịch sử phiếu
- Quản lý → Văn bản & dữ liệu có thêm 2 mục: "Danh mục giấy tờ" và "Lịch sử phiếu".
- Danh mục giấy tờ: 31 phiếu xếp theo khâu (quầy, trạm bắn, an toàn, kho, tiền, giải đấu), mỗi phiếu ghi công dụng, ai lập, ai ký, khi nào dùng, số lần đã tạo. Lọc theo người phụ trách, tìm theo tên. Nút "Xem mẫu" mở để in, nút "Lịch sử" xem các lần đã in phiếu đó.
- Lịch sử phiếu: mọi phiếu app tự bật ra, bấm "In ngay" hoặc "Tải về để in" đều được ghi lại (ai, lúc nào, khách / lượt bắn nào, in hay tải, mấy lần). Lọc theo loại phiếu, người tạo, ngày, tìm theo tên khách. "In lại" mở đúng phiếu đó. Giữ 1.500 lần gần nhất.

### Đợt 50 · Bỏ CCCD, dùng ngày tháng năm sinh
- Hồ sơ khách không còn ô CCCD. Thông tin khách: họ tên, ngày tháng năm sinh, số điện thoại, địa chỉ.
- Thêm ô "Bản cam kết": Tiếng Việt hoặc khách nước ngoài (song ngữ Việt – Anh). Trước đây app đoán khách nước ngoài qua số hộ chiếu.
- Biểu mẫu in: BM-01, BM-02, BM-05, biên bản sự cố, hóa đơn bỏ dòng CCCD, thay bằng ngày sinh / số điện thoại / địa chỉ. BM-12 cột "Số CCCD" đổi thành "Số điện thoại".
- Tìm khách theo tên, số điện thoại hoặc ngày sinh (gõ dạng 15/07/1992).
- Xác minh tài khoản online và cấp lại mã PIN: đối chiếu họ tên, ngày sinh với số điện thoại.
- Dữ liệu cũ: app và máy chủ tự xóa số CCCD đã lưu (khách có số hộ chiếu được chuyển sang bản cam kết song ngữ). Bản sao lưu cũ trên Cloudflare tự hết hạn sau 30 ngày.

### Đợt 49 · Bảo vệ dữ liệu nhiều lớp (bản Cloudflare)
- File mới `2-SAO-LUU-VA-CUU-HO.bat`: tải bản sao lưu về máy tính; bật tự tải mỗi ngày lúc 22:41 (giữ 120 bản, chọn được thư mục Google Drive / OneDrive); quay lại bản app trước khi web lỗi sau cập nhật; khôi phục cơ sở dữ liệu về một thời điểm (Cloudflare Time Travel), luôn tải bản hiện tại về trước.
- Mỗi lần cập nhật app bằng `1-DUA-LEN-CLOUDFLARE.bat` tự tải một bản sao lưu về máy trước.
- Máy chủ từ chối dữ liệu sai định dạng hoặc thiếu tài khoản quản lý.
- "Khôi phục từ file sao lưu" trên bản Cloudflare: khôi phục thẳng lên máy chủ, giữ lại bản trước khi khôi phục. Sửa lỗi file tải từ máy chủ bị báo "không phải bản sao lưu của app này".
- "Cần chú ý" nhắc quản lý khi quá 7 ngày chưa tải bản sao lưu nào về máy.
- HUONG-DAN.txt có mục "Bảo vệ dữ liệu" và "Khi có sự cố".

### Đợt 48 · Ba giao diện: điện thoại, máy tính bảng, máy tính
- App tự nhận loại máy (kích thước màn hình và màn hình cảm ứng), không chỉ theo bề rộng cửa sổ.
- **Máy tính**: thanh bên đầy đủ, Dashboard 3 cột (như cũ).
- **Máy tính bảng** (đứng và ngang): thanh bên dạng biểu tượng có chữ, nút to dễ chạm, Dashboard 2 cột, "Cần chú ý" trải ngang (2 cột khi máy ngang). Trước đây máy tính bảng ngang bị dùng giao diện máy tính nên chật, đứng thì dùng giao diện điện thoại.
- **Điện thoại**: thanh dưới cùng tông xanh than, chữ đọc rõ (trước đây chữ bị mờ); điện thoại xoay ngang dùng thanh bên biểu tượng gọn.
- Menu tài khoản → "Giao diện": chọn tay nếu app nhận sai, chỉ áp dụng trên máy đó.

### Đợt 47 · Chỉ dùng bản Cloudflare
- Chọn chạy thật trên Cloudflare. Thư mục `may-chu/` và `tai-ve/HNClay-MayChu.zip` giữ lại để tham khảo, không cập nhật nữa.
- Cloudflare sao lưu mỗi giờ có thao tác (giữ 48 giờ) và bản cuối mỗi ngày (giữ 30 ngày). Trước đây bản của ngày chụp ở lần lưu đầu tiên trong ngày nên chưa có phần làm trong ngày.
- Danh sách sao lưu ghi rõ "Theo giờ", "Cuối ngày", "Trước khi khôi phục", kèm dung lượng.

### Đợt 46 · Bảo mật và chống mất dữ liệu
- **Máy chủ ở trường**: bỏ mã truy cập dùng chung. Mỗi người đăng nhập bằng số điện thoại + mật khẩu riêng, máy chủ tự kiểm tra (sai 8 lần phải đợi 10 phút). Máy lạ chưa đăng nhập không đọc được dữ liệu.
- Nhân viên, HLV chỉ nhận số CCCD đã che (4 số cuối). Số đầy đủ chỉ lấy khi in BM-01 / BM-12, máy chủ ghi lại ai xem. Mật khẩu người khác không gửi về máy nhân viên. Nhân viên không sửa được danh sách nhân viên, không xóa được hồ sơ khách.
- Quản lý → Văn bản & dữ liệu → Dữ liệu & sao lưu: **máy đang đăng nhập** (đăng xuất từng máy hoặc mọi máy khác), **nhật ký đăng nhập**. Đổi mật khẩu hoặc xóa tài khoản tự đăng xuất máy của người đó.
- **Chống mất dữ liệu**: sao lưu mỗi giờ (giữ 3 ngày) và mỗi ngày (giữ 90 ngày); máy chủ chặn lần lưu làm mất đột ngột nhiều dữ liệu; khôi phục từ bản sao lưu ngay trong app (giữ lại bản trước khi khôi phục); file chính hỏng thì tự mở bản dự phòng.
- Quên mật khẩu quản lý: đặt lại bằng config.json trên chính máy chủ (xem HUONG-DAN.txt).
- Bản Cloudflare cũng che CCCD, có máy đang đăng nhập, nhật ký đăng nhập, chặn xóa hàng loạt và khôi phục từ bản sao lưu.

### Đợt 45
- Khách hàng: đánh giá buổi bắn và góp ý chuyển sang tab riêng "Đánh giá & góp ý", có danh sách các đánh giá đã gửi. Trang Tài khoản & ví đạn chỉ còn dòng nhắc "Bạn có 1 buổi bắn chờ đánh giá".

### Đợt 44
- Hộp mở lượt bắn: bỏ dòng đỏ "trừ ví khi phát", chỉ còn ví hiện có và ví còn lại.

### Đợt 43
- Kho đạn/đĩa → Nhập & kiểm kê: thêm danh sách "Các lần nhập gần đây" với nút Sửa (số lượng, loại, ghi chú, bắt ghi lý do), In phiếu, Xóa. Kho tổng tự tính lại; không cho sửa/xóa nếu làm kho tổng âm. Mọi lần sửa, xóa ghi vào nhật ký thao tác.
- Sửa menu tài khoản (góc dưới trái) bị mất chữ sau khi đổi màu.

### Đợt 42
- Nhập đạn, đĩa vào kho tổng giờ tự in **Phiếu nhập kho (PNK)** chỉ cho lần nhập đó (thay cho thẻ kho BM-04 cả tháng). Thẻ kho BM-04 vẫn in được ở mục Văn bản & biểu mẫu.

### Đợt 41
- Chốt ca: còn lượt đang bắn thì nút chốt bị khóa, ghi rõ trạm nào chưa kết thúc. Tránh đạn đang ở trạm bị tính thành hụt.
- Phiếu hoàn kho: cột "Đếm" đổi thành "Đếm được" (cộng các lần chốt trong ngày), để Hụt = Phải còn theo sổ − Đếm được nhìn là thấy khớp.

### Đợt 40
- Menu bên trái: bấm lại mục đang mở (VD "Kho") để thu gọn hoặc mở lại menu con; bấm lại mục con đang chọn (VD "Xuất ngày & hoàn kho") để thu gọn phần con của nó. Có mũi tên chỉ trạng thái mở/đóng.

### Đợt 39
- Kho → Ví đạn khách: chỉ còn số đạn, đĩa trong ví khách và số khách còn ví. Bỏ các ô kho tổng, đạn/đĩa trống, trung bình bắn và cảnh báo thiếu kho.

### Đợt 38
- BM-02: bảng bàn giao thêm 2 cột ký tay "Ký nhận" và "Ký bàn giao" cho từng dòng.

### Đợt 37
- Phối màu mới "Navy & cam" cho toàn bộ ứng dụng: thanh bên xanh đậm, logo giữ màu cam, nền xanh xám nhạt, thẻ trắng, mục đang chọn xanh đậm, nút hành động màu cam. Giấy in không đổi.

### Đợt 36
- Ví khách có thêm lượt dùng súng: mua gói kèm súng nào thì ví cộng 1 lượt súng đó; mở lượt bắn lấy súng thì trừ 1 lượt. Súng chưa mua bị khóa trong hộp mở lượt.
- Hộp mở lượt bắn: số đạn, số đĩa còn trong ví hiện ngay dưới ô loại đạn, loại đĩa.
- Khung khách ở quầy: bỏ lịch sử mua/dùng, chỉ còn ví và nút mở lượt bắn.
- Dashboard: nút "Báo cáo doanh thu" trên ô doanh thu hôm nay. Mẫu BC-DT: tiền mặt / chuyển khoản, hàng đã bán, đạn đĩa tiêu hao, súng bán kèm và đã dùng.
- Tải Excel giờ ra file .xlsx thật: chia cột, số có dấu chấm, dòng tiêu đề tô màu.
- Quản lý: 26 mục gom thành 6 nhóm (Nhân viên, Bảng giá & dịch vụ, Khuyến mãi & quà tặng, Khách hàng, Báo cáo & doanh thu, Văn bản & dữ liệu).

### Đợt 35
- Quầy & trạm bắn: khung thông tin khách bên trái không còn giữ khách cũ. Chỉ hiện khi vừa tìm/chọn khách, hoặc khách vừa mua gói trong 30 phút gần nhất (bấm "Mở phiên bắn ngay" sau khi bán).

### Đợt 34
- Hộp mở lượt bắn: thay dòng "Trạm đang có khách: …" bằng "Đang có N người bắn".

### Đợt 33
- Sửa lỗi kho ngày: đã chốt & hoàn kho rồi xuất thêm thì số "còn ở quầy" vẫn báo 0. Nay cộng đúng số xuất thêm, và chốt lại được lần nữa trong ngày (chỉ đếm phần xuất thêm), số hụt tính đúng cho từng lần chốt.

### Đợt 32
- Bán gói xong có nút "Mở phiên bắn ngay →": chuyển sang Quầy & trạm bắn và mở luôn hộp mở lượt bắn cho khách vừa mua.
- Thanh bên quản lý: Dashboard → Bán hàng → Quầy & trạm bắn → Quản lý → Kho → Sổ quỹ → Khách hàng → Giải đấu → An toàn → Ảnh CLB.

### Đợt 31
- Sửa lỗi xem trước phiếu thu: dòng "TỔNG THANH TOÁN" bị chữ khổng lồ, nay về đúng cỡ chữ như trên giấy in. Đã rà cả 29 mẫu in, không còn chỗ nào bị chữ to bất thường.

### Đợt 30
- Ô Kho ngày trên Dashboard có 2 nút: "+ Xuất thêm ra quầy" (mở hộp xuất ngay tại chỗ, in phiếu BM-06) và "Chốt & hoàn kho".

### Đợt 29
- Thanh bên của quản lý: "Bán hàng" đưa lên ngay dưới Dashboard.

### Đợt 28
- BM-06: các ô "Mục đích sử dụng" để trống cho tự tích; còn 3 người ký (Người yêu cầu, Tổng giám đốc, Thủ kho vũ khí), bỏ RSO.
- Mọi biểu mẫu: dòng ký tên các cột luôn thẳng hàng dù chữ chức danh dài ngắn khác nhau.

### Đợt 27
- Phối màu lại toàn bộ ứng dụng: nền xám ấm, thẻ trắng viền nhẹ, mục đang chọn ở thanh bên màu đen (biểu tượng cam), nút hành động màu cam, giá gói màu chữ đậm thay vì cam, ảnh đại diện nền đen chữ cam, ô nhập viền cam khi đang gõ.
- Dashboard: ô "Chưa xuất kho" bấm là mở luôn hộp xuất ra quầy ngay tại chỗ (đạn, đĩa, súng), xác nhận xong in phiếu BM-06.

### Đợt 26
- Bỏ 4 nút lớn trên Dashboard. Phối lại màu theo tông của app: ô doanh thu nền đen chữ cam, ô kho ngày nền trắng điểm cam, cột biểu đồ màu cam.
- Sửa: sau khi đăng nhập trang tự cuộn xuống giữa, nay luôn mở từ đầu trang.

### Đợt 25
- Dashboard quản lý bố cục mới: trên cùng 2 ô to "Doanh thu hôm nay" (tách tiền mặt / chuyển khoản) và "Kho ngày · ở quầy" (kho tổng chỉ xem trong mục Kho); "Cần chú ý" thành cột nhỏ bên phải.
- Biểu đồ cột doanh thu xem theo ngày / tuần / tháng, chọn được từ ngày – đến ngày, rê chuột vào cột xem tiền mặt, chuyển khoản, số giao dịch; bên phải là giao dịch gần đây; dưới cùng là lịch đặt hôm nay và khách đang sử dụng dịch vụ.

### Đợt 24
- Bản cam kết BM-01 tự chọn ngôn ngữ: khách dùng hộ chiếu (số không phải CCCD 9/12 chữ số) hoặc khách chọn tiếng Anh thì tự in song ngữ Việt – Anh. Trong hộp in có nút chuyển "Tiếng Việt / Song ngữ Việt – Anh", lựa chọn được nhớ cho khách đó.

### Đợt 23
- Bản chạy trên Cloudflare (Workers + D1): thư mục `cloudflare/`, gói `tai-ve/HNClay-Cloudflare.zip`. Không cần bật máy, địa chỉ cố định, đăng nhập bằng số điện thoại + mật khẩu do máy chủ kiểm tra, nhân viên không nhận mật khẩu người khác và không đổi được quyền, tự sao lưu mỗi ngày giữ 30 ngày.
- App hỏi máy chủ Cloudflare thưa hơn khi không ai thao tác (3 giây khi đang dùng, 15 giây khi rảnh, 60 giây khi ẩn) để nằm trong mức miễn phí.

### Đợt 22
- Sửa văn bản: thêm được dòng mới, điều khoản mới (+ Dòng, + Điều khoản ngay dưới dòng đang chọn) và xóa dòng; dòng xóa nhầm bấm "Hiện lại". Thêm trong danh sách gạch đầu dòng thì dòng mới cũng là gạch đầu dòng.

### Đợt 21
- **Quản lý → Văn bản & biểu mẫu**: danh sách mọi mẫu in; bấm "Mở & sửa" rồi "Sửa chữ" để bấm thẳng vào chữ trên giấy mà sửa (nội quy, cam kết, điều khoản, tiêu đề, chỗ ký…), lưu là các lần in sau dùng chữ mới; phần app tự điền vẫn tự động; "Khôi phục mẫu gốc" khi cần. Sửa tên công ty, liên đoàn, địa danh ngay trong mục này. Chỉ quản lý sửa được.

### Đợt 20 (tối ưu giao diện)
- Tổng quan: 4 nút việc nhanh to ở đầu trang (nhân viên: Bán hàng, Mở lượt bắn, Khách hàng, An toàn; quản lý: Xuất kho/Đếm & hoàn kho, Bán hàng, Trạm bắn, Báo cáo); "Cần chú ý" ngay sau; Đang bắn và Lịch đặt lên trước giao dịch.
- Trạm bắn: ô tìm khách và các trạm đang bắn lên đầu; lịch đặt, đồ thuê, số liệu ca xuống dưới.
- Chấm công gọn một dòng; ở Trạm bắn chỉ nhắc khi chưa vào ca.
- Điện thoại, máy tính bảng: mọi nút cao tối thiểu 40px cho dễ bấm; nhãn thanh dưới một dòng, chữ to hơn; tab danh mục ở Bán hàng vuốt ngang, không đè nhau.

### Đợt 19
- **Mục "An toàn" mới**: kiểm tra an toàn đầu ngày (tích từng mục, mục không đạt báo quản lý; in BM-16), sổ sự cố an toàn (ghi và in BM-15 có chữ ký người lập, người liên quan, nhân chứng, quản lý), danh sách khách bị cấm bắn, báo nghỉ đột xuất (hủy lịch ngày đó, danh sách gọi khách, tin nhắn mẫu), thiết lập các mục kiểm tra.
- **Cấm bắn**: cấm ở hồ sơ khách (có lý do, thời hạn); quầy không bán đạn, đĩa, gói và không mở lượt cho khách bị cấm; chỉ quản lý bỏ cấm.
- **Hướng dẫn an toàn khách mới**: chưa hướng dẫn thì không mở được lượt bắn; tích "đã hướng dẫn, khách đã ký" là mở tiếp. Khách cũ coi như đã hướng dẫn.
- **Tỷ lệ thiếu vỏ theo nhân viên** ở Quản lý, báo đỏ khi vượt mức đặt.
- **Chăm sóc khách**: lọc "Còn ví, 60 ngày chưa đến", "Sinh nhật 7 ngày tới", "Giới thiệu chờ thưởng", "Đang cấm bắn"; ghi đã gọi khách; tặng quà sinh nhật và thưởng giới thiệu cộng thẳng vào ví (0 đồng, không tính doanh thu); mức quà đặt ở Quản lý.
- **Chấm công & lương**: nhân viên bấm Vào ca / Ra ca; quản lý xem ngày công, giờ, lương theo giờ + phụ cấp, sửa ca quên bấm, tải Excel.

### Đợt 18 (rà soát)
- **Sửa lỗi**: khi dùng thật, khách mua gói hoặc thuê HLV online không còn tự cộng gói được nữa. Khách bấm "Tôi đã chuyển khoản", quầy xem app ngân hàng rồi bấm Xác nhận (hoặc Từ chối) ở đầu trang Bán hàng; Tổng quan có nhắc.
- Khi dùng thật, tên tab trình duyệt bỏ chữ "demo".

### Đợt 17
- **Giải đấu nội bộ** (mục "Giải đấu"): tạo giải, tự đặt số đĩa mỗi loạt và số loạt, chia bảng tùy ý (mẫu: không chia, nhóm khách, trình độ, nam/nữ), ghi danh khách hoặc người ngoài, nhập điểm từng loạt (Enter xuống người sau), bảng xếp hạng từng bảng có hạng 1–3, hòa thì nhập điểm bắn loại. Thu lệ phí ghi thẳng vào Sổ quỹ. Ô lệ phí, đạn, đĩa để trống cho quản lý tự điền. In GĐ-01 danh sách & ghi điểm (có chỗ ký), GĐ-02 bảng xếp hạng. Bảng xếp hạng tích lũy cả năm. Khách thấy giải và hạng của mình ở trang Ví đạn. Nhân viên có quyền "Giải đấu" (bật/tắt ở Tài khoản nhân viên).

### Đợt 16
- **Thiếu vỏ đạn**: kết thúc lượt mà thiếu vỏ thì hiện cảnh báo đỏ, ghi lý do, tự mở **BM-13 Biên bản thiếu vỏ đạn** (khách, nhân viên, quản lý ký). Có **BM-14 tổng hợp thiếu vỏ trong ngày** (mỗi khách một dòng, ký từng dòng). Nhân viên thấy nhắc in và nộp ở Tổng quan; quản lý thấy số biên bản chưa nộp, bấm "Đã nhận" khi nhận bản giấy (Quản lý > Biên bản thiếu vỏ).
- Bỏ nhắc "Ví HLV chưa chi trả" ở Tổng quan của quản lý.

### Đợt 15
- Bỏ nút "Đăng xuất" để riêng: bấm vào ảnh đại diện (hoặc tên) mở menu có Đổi mật khẩu và Đăng xuất.
- Sửa lỗi: trang ví của khách hiện đè lên các trang quản lý (không bấm được) sau khi đổi tài khoản trên cùng máy.
- **Gọn giao diện**: chữ hướng dẫn dài thu vào nút (i) cạnh tiêu đề, bỏ ô SP/GÓI/HLV và nhãn "Tại quầy" ở danh sách giao dịch, nhãn ô số liệu ngắn lại, thanh bên bỏ tiêu đề nhóm, khung "Chốt ngày" nhẹ hơn. Điện thoại: menu dưới còn 4 mục chính + "Thêm". Khách: ví đạn lên đầu.
- **Bản máy chủ dùng thật**: lần đầu có ô "Bắt đầu dùng thật" để xóa dữ liệu và tài khoản mẫu, tạo tài khoản quản lý. Sau đó không còn nút đăng nhập nhanh, chữ "bản demo" hay "Làm lại dữ liệu mẫu".

### Đợt 14
- **Máy chủ dùng được từ mọi mạng** (wifi khác, 4G): máy chủ tự mở địa chỉ https miễn phí qua Cloudflare, có mã QR trong Quản lý > Dữ liệu & sao lưu. Thêm **mã truy cập máy chủ**: máy lạ phải nhập mã một lần mới xem được dữ liệu, chặn dò mã. Địa chỉ đổi mỗi lần chạy lại máy chủ (muốn cố định cần tên miền).

### Đợt 13
- **Máy chủ chạy thử trên máy ở trường** (thư mục `may-chu/`, bản Windows tải ở `tai-ve/HNClay-MayChu.zip`): bấm đúp là chạy, dữ liệu lưu trên ổ cứng máy đó, các máy cùng wifi dùng chung một dữ liệu, tự sao lưu mỗi ngày. Hai máy ghi cùng lúc được gộp lại, máy mất mạng lưu tạm rồi tự gửi lên. Bản trên GitHub Pages vẫn chạy như cũ.

### Đợt 12
- **Bố cục mới cho màn hình vừa**: máy tính bảng (đứng) dùng thanh trên + menu dưới đáy giống điện thoại, nội dung rộng hết màn hình. Điện thoại xoay ngang giữ thanh biểu tượng bên trái, đủ mọi mục, nút đăng xuất gọn. Hàng mục bán hàng tự xuống dòng, không bị chồng chữ. Sửa khoảng trắng thừa ở đầu trang khi trang ngắn.

### Đợt 11
- Sửa: màn hình hẹp (điện thoại xoay ngang, máy tính bảng) thanh bên chỉ còn biểu tượng nên danh sách mục con bị bóp méo; nay dùng nút bấm mở bảng chọn dọc như trên điện thoại.
- **Thẻ quà tặng**: Bán hàng → Thẻ quà tặng (bán gói làm quà, in thẻ có mã và QR, hạn đổi mặc định 365 ngày). Khách online tích "Mua làm quà tặng". Người nhận đổi mã ở quầy hoặc trong app (Mua gói → Đổi thẻ quà tặng), mỗi mã dùng một lần. Quản lý xem danh sách thẻ, số chưa đổi.
- **Xuất Excel cho kế toán**: Sổ quỹ → "Xuất Excel cho kế toán" (file .xlsx theo kỳ đang chọn, 9 trang: doanh thu chi tiết, theo ngày, theo nhóm; nhập xuất tồn kho tổng; sổ kho tổng; kho ngày; sổ quỹ; công nợ NCC; phiếu nhập hàng).
- **Đánh giá sau buổi bắn**: khách chấm riêng dịch vụ của trường và HLV/người hướng dẫn; Quản lý xem điểm từng phần, từng HLV.

### Đợt 10
- **Phân quyền nhân viên**: Quản lý → Tài khoản nhân viên, tích quyền riêng cho từng người (tổng quan, bán hàng, phát đạn ra trạm, hồ sơ khách, xuất kho ngày/hoàn kho/xuất súng, sổ quỹ). Nhân viên chỉ thấy mục được tích; thay đổi ghi vào nhật ký.
- **Thẻ hội viên mã QR**: khách xem thẻ trong Tài khoản & ví đạn (phóng to để quét). Quầy bấm "Quét thẻ" (camera trên Android/Chrome, hoặc máy quét cầm tay, hoặc gõ số thẻ) → ra hồ sơ, ví đạn, đĩa. Cấp lại thẻ khi mất.
- **Sổ quỹ & nhà cung cấp** (tab mới): sổ thu chi tự cộng bán hàng, chi phí, trả ví HLV, trả NCC; ghi thu chi khác; tồn tiền mặt; CSV. Nhà cung cấp: phiếu nhập hàng (tự cộng kho tổng, cập nhật giá vốn), trả nợ, sổ công nợ từng NCC.
- **Tab dọc trên điện thoại**: hàng tab ngang thành nút bấm mở bảng chọn dọc (2 cấp).

### Đợt 9
- **Mở lượt bắn với 2 khẩu súng**: chọn tối đa 2 khẩu khi phát đạn ra trạm (hoặc không lấy súng). Khẩu đang ở trạm khác không chọn được. Kết thúc lượt thì nhập số phát của khẩu 1 (để trống = chia đôi). BM-02 in từng khẩu và số phát; số phát từng súng dùng để tính bảo dưỡng.
- **Đặt lịch theo 5 làn**: khách không chọn làn, mỗi khung 1 tiếng tối đa 5 người đặt ("Còn N chỗ" / "Hết chỗ"). Số làn sửa được trong Quản lý.
- **Kho đạn ngày chỉ trừ khi khách bắn xong**: phát ra trạm thì trừ ví ngay, kho ngày chỉ trừ số đã bắn thật lúc kết thúc lượt. Kho ngày hiện thêm "Đang ở trạm, chưa trừ".
- **Kho → Ví đạn khách**: tổng đạn, đĩa trong ví khách so với tồn kho, số trống sau khi trừ ví, đủ dùng khoảng bao nhiêu ngày, cảnh báo thiếu; danh sách ví từng khách (tìm, sắp xếp, tải CSV).

### Đợt 8
- **Bản tiếng Anh cho khách**: nút 🇬🇧 English ở trang đăng nhập và trong menu tài khoản khách. Dịch đăng nhập, đăng ký, ví, mua gói, đặt lịch, thuê HLV, ảnh, thông báo, hộp thoại. Ngôn ngữ được nhớ theo tài khoản khách.
- Nhân viên, quản lý, HLV giữ tiếng Việt.
- **BM-01 song ngữ Việt – Anh** cho khách nước ngoài (trong In biểu mẫu); bán xong cho khách dùng tiếng Anh thì nút "Tiếp" tự mở bản song ngữ.

### Đợt 7
- **Chọn súng không bắt buộc** (online và tại quầy): mặc định không chọn khẩu nào; khách cần thì bấm chọn (tối đa 2 khẩu), bấm lại để bỏ. Gói không lấy súng ghi "Không lấy súng của trường".
- **Nút trừ "−" ngay trên ô gói, hàng hóa, HLV ở quầy bán hàng**: ô nào đã thêm vào giỏ thì hiện nút đỏ "−" ở góc, bấm để bớt 1, không phải cuộn xuống giỏ hàng.

### Đợt 6
- **Mua gói online**: thêm nút chọn số lượng gói (− / +), hiện luôn tổng số viên, số đĩa.
- **Chọn được 2 khẩu súng** cho mỗi gói (online và tại quầy). Bấm lần nữa để bỏ. Phụ phí súng cộng theo từng khẩu, nhân với số gói. Phiếu thu ghi đủ tên 2 khẩu.
- Thẻ súng đang chọn có viền đậm và nhãn "✓ Đã chọn".

### Đợt 5
- **Tab dọc ở thanh bên (máy tính)**: bấm Quản lý, Kho hay Khách hàng thì danh sách mục của trang đó xổ xuống ngay dưới, xếp dọc. Kho có 2 tầng (VD Kho đạn → Tổng quan, Nhập & kiểm kê, Vỏ đạn…). Hàng tab ngang ở trên tự ẩn.
- Trên điện thoại giữ hàng tab ngang vuốt được như cũ (không có thanh bên).

### Đợt 4
- **Ẩn số CCCD trên mọi màn hình** (cả tài khoản quản lý): chỉ hiện `xxxx xxxx` và 4 số cuối. Ô sửa hồ sơ không hiện số cũ, để trống là giữ nguyên, nhập số mới để đổi.
  - Đủ 12 số chỉ còn in ra trên **Bản cam kết (BM-01)** và **Sổ tập luyện hằng ngày (BM-12)**. Các phiếu in khác (BM-02, BM-08) cũng che.
- **Sổ tập luyện hằng ngày (BM-12)**: mỗi ngày 1 tờ, ghi rõ thứ, ngày tháng năm. Gồm STT, họ tên, ngày tháng năm sinh, số CCCD, giờ bắn, ghi chú (số viên). Khách bắn nhiều lượt chỉ ghi 1 dòng. Có sẵn dòng trống để viết tay.
  - In ngay sau phiếu hoàn kho cuối ngày hoặc phiếu chốt ca (nút "Tiếp: in sổ tập luyện ngày"), hoặc ở Kho → Xuất ngày & hoàn kho, chọn ngày bất kỳ để in lại.

### Đợt 3: bổ sung cho vận hành thật
- **Hủy phiếu thu** (Quản lý → Hủy phiếu thu): chỉ quản lý, bắt buộc ghi lý do. Ví đạn, đĩa và kho hàng tự trừ lại. Không cho hủy khi khách đã dùng đạn của phiếu, gói HLV đã dùng hoặc đặt lịch, hay giao dịch online. Phiếu đã hủy vẫn lưu để đối chiếu.
- **Đếm tiền mặt khi chốt ca**: nhân viên nhập số tiền đếm được, app so với số thu theo máy, ra thừa hoặc thiếu, in phiếu chốt ca và bàn giao tiền (BG-CA). Quản lý thấy cột "Đếm được / Lệch" và cảnh báo khi lệch.
- **Số phát và bảo dưỡng từng khẩu súng** (Kho súng): ước tính số phát theo ngày súng ra quầy, nhắc bảo dưỡng sau mỗi 3.000 phát (đổi được), nút "Ghi bảo dưỡng".
- **Vỏ đạn** (Kho đạn → Vỏ đạn): tổng vỏ thu về, đã xử lý, đang tồn. Ghi bán phế liệu, tiêu hủy hoặc trả nhà cung cấp và in **Biên bản xử lý vỏ đạn (BM-11)**.
- **Nhật ký thao tác** (Quản lý): tự ghi ai bán hàng, mở và kết thúc lượt, xuất nhập kho, sửa giá, hủy phiếu, chi trả HLV, chốt ca… Lọc theo người, tìm theo chữ. Không ai sửa hay xóa được.
- **Đồ cho thuê chưa trả**: kính, áo… thuê xong hiện ở Trạm bắn tới khi bấm "Đã trả"; nhắc khi chốt ca; cảnh báo nếu từ hôm trước chưa trả.
- **Ngày nghỉ** (Quản lý → Đặt lịch): khách không đặt được ngày nghỉ; lịch đã đặt tự hủy, khách được báo trong app, buổi HLV được trả lại.
- **Khách đánh giá buổi bắn**: chấm 1–5 sao và góp ý trong 7 ngày sau lượt bắn. Quản lý xem điểm theo HLV, theo nhân viên; cảnh báo khi có đánh giá 1–2 sao.
- **Sinh nhật khách**: khách nhận lời chúc trong app; quản lý thấy cảnh báo "Hôm nay sinh nhật".
- **Báo giá cho đoàn** (Quản lý): chọn số người, gói, súng, HLV, nước, giảm giá %; in báo giá có logo; lưu danh sách để in lại.
- **Lãi lỗ theo tháng** (Quản lý): doanh thu trừ giá vốn đạn, đĩa, hàng hóa, tiền HLV, hoa hồng liên đoàn và chi phí khác. Có chỗ ghi chi phí và nhập giá vốn.

### Đợt 2
- **Bán đạn lẻ, đĩa lẻ tại quầy**:
  - Ở tab Gói tập có mục "3. Hoặc bán lẻ theo viên, theo đĩa": nhập số viên hoặc số đĩa rồi bấm Thêm.
  - Quản lý đặt giá ở Quản lý → Gói tập luyện (mặc định 45.000 đ/viên, 15.000 đ/đĩa). Đặt 0 là tắt.
  - Đạn, đĩa lẻ cộng vào ví khách như gói. Phiếu thu ghi riêng dòng "Đạn lẻ", "Đĩa lẻ"; báo cáo bán hàng có nhóm riêng.
- **Ví HLV tính theo giá khách thực trả**: HLV nhận = giá khách trả mỗi buổi (sau giảm giá hạng, mã giảm) − phần trường giữ. Các buổi cũ tự tính lại. Lịch sử ví và phiếu chi ghi rõ "khách trả … /buổi".

### Đợt 1

#### Tính năng mới
- **Thông báo trong app cho khách**: thanh toán, lượt bắn xong, lịch đặt, nhắc lịch, ví sắp hết.
- **Bỏ ảnh CCCD**: chỉ lưu số CCCD 12 số (nhân viên thấy 4 số cuối, quản lý thấy đủ). Ảnh cũ tự xóa.
- **Nút Đăng xuất** luôn hiện (máy tính: góc dưới thanh bên; điện thoại: góc trên).
- **In bản cam kết ngay sau phiếu thu**: nút "Tiếp: in bản cam kết (BM-01)".
- **Ví huấn luyện viên**:
  - Quản lý đặt "Trường giữ / buổi"; mỗi buổi dạy ví HLV tự cộng phần còn lại.
  - Chi trả, cộng thêm, trừ bớt; lịch sử ví.
  - HLV tự xem ví khi đăng nhập.
  - **Phiếu chi tiền dạy HLV (PC-HLV)** tự bật khi chi trả, in lại được từ lịch sử ví.
  - Cảnh báo ở Tổng quan khi ví HLV còn tiền mà hơn 30 ngày chưa chi trả.
- **Báo cáo doanh thu theo nhóm khách (BM-10)**: Tất cả, HV liên đoàn, HV công ty, Khách lẻ; in A4 và tải Excel. Nhóm "Tất cả" có thêm bảng tổng hợp 3 nhóm.

#### Giao diện
- Giao diện mới: nền xám nhạt, khung trắng; **cam chỉ cho nút hành động chính**, mục đang chọn dùng màu đen.
- Tab chính là nút tròn một hàng; tab phụ là chữ gạch chân. Các hàng nút lọc vuốt ngang, mục đang chọn tự cuộn vào giữa.
- HLV trong Quản lý: chọn từng người, chia 4 mục (Thông tin & giá, Chia tiền & ví, Tài khoản, Hồ sơ).
- Trên điện thoại:
  - Bảng có ô nhập (gói tập, nhân viên…) thành thẻ có nhãn.
  - Bảng số liệu nhiều cột (báo cáo bán hàng, theo dõi nhân viên, xuất nhập theo kỳ, báo cáo kho hàng…) thành thẻ 3 cột, không còn tràn ngang.
  - Kho súng gọn còn một nửa chiều dài; thẻ súng ở trang Mua gói thu nhỏ (ảnh bên trái).
  - Lịch đặt hôm nay ở Trạm bắn không còn bị dồn chữ.

#### Tối ưu
- Trang Khách nhanh hơn khoảng 3 lần khi nhiều dữ liệu (thử với 400 khách, 6.000 giao dịch, 5.000 lượt bắn: 751 ms còn 239 ms).
- Dữ liệu 1 năm như trên chiếm khoảng 1,9 MB bộ nhớ trình duyệt (giới hạn khoảng 5 MB; app cảnh báo khi vượt 4 MB).

## 22/12/2026

### Đợt 2 (cùng đêm)

#### Phiếu thu khổ 80mm cho máy in nhiệt
- Hộp in phiếu thu có thêm ô **Khổ giấy**: A4 (máy in văn phòng) hoặc 80mm (máy in nhiệt ở quầy).
- App nhớ khổ giấy chọn lần trước. Từ đó, sau khi thu tiền phiếu tự bật đúng khổ đã chọn.
- Phiếu 80mm gồm: logo, số phiếu, khách, các món, giảm giá, tổng tiền, hình thức thanh toán, số cộng vào ví và ví còn.

#### Báo cáo bán hàng theo khoảng ngày (Quản lý → Báo cáo bán hàng)
- Chọn nhanh: Hôm nay, 7 ngày, Tháng này, Tháng trước. Hoặc tự sửa ô Từ ngày, Đến ngày.
- Có ô tổng: tổng thu, số lần thu tiền, số khách mua.
- Các bảng: theo nhóm hàng, **theo nhân viên thu** (tiền mặt, chuyển khoản) và **biểu đồ theo ngày**.
- File Excel có thêm phần **chi tiết từng giao dịch**: số phiếu, khách, nội dung, kênh, thanh toán, nhân viên.

#### Kho súng: hạn giấy phép
- Kho súng có thêm cột **Hạn giấy phép**.
- Giấy phép đã hết hạn thì viền đỏ, còn 30 ngày trở xuống thì báo "Sắp hết hạn".
- Dashboard có cảnh báo trong ô Cần chú ý.
- Sổ đăng ký súng in thêm cột Hạn GP.

#### Khác
- Hoàn kho xong trong ngày thì hiện nút **Tải file sao lưu** ngay tại đó.

### Đợt 1

### Kho
- Kho có tab riêng **Xuất ngày & hoàn kho**, bên trong chia 3 tab con:
  - Xuất ra quầy
  - Hết ca · hoàn kho
  - Phiếu đã tạo · in lại
- Kho đạn và Kho đĩa mỗi kho chia 5 tab con:
  - Tổng quan
  - Nhập & kiểm kê
  - Sổ kho tổng
  - Kho ngày (quầy)
  - Báo cáo theo kỳ
- Mỗi lần xuất ra một phiếu riêng (PYC-ngày-lần). Phiếu hoàn kho cuối ca (PHK) cộng tất cả các lần xuất trong ngày, trừ phần khách đã dùng, so với số đếm thực tế để ra số hụt.

### Loại đạn, loại đĩa
- Thêm, bớt, đổi tên loại trong Quản lý → Loại đạn, loại đĩa.
- Kho tổng, xuất, hoàn kho và phát cho khách đều tính riêng theo từng loại.
- Loại nào không xuất thì không hiện trên phiếu và trên bảng hoàn kho.

### Kho súng
- Mỗi khẩu súng có: tên, số hiệu, số giấy phép sử dụng, cơ quan sở hữu.
- Xuất súng cùng lúc với đạn và đĩa, ô chọn súng chỉ hiện tên và số hiệu.
- Hết ca nhận lại súng. Phiếu hoàn kho ghi khẩu nào chưa trả.
- Tìm súng theo tên, số hiệu hoặc giấy phép.
- Báo trùng số hiệu.
- Báo khẩu thiếu số hiệu hoặc thiếu giấy phép.
- In **Sổ đăng ký súng** khổ A4.

### Quản lý
- Mỗi mục là một tab riêng, không phải cuộn chung một trang.
- Mục mới **Dữ liệu & sao lưu**:
  - Tải file sao lưu (.json).
  - Khôi phục từ file. App hỏi lại trước khi thay dữ liệu.
  - Thanh đo dung lượng bộ nhớ trình duyệt đã dùng.

### Dashboard (quản lý)
- Ô **Cần chú ý** tự liệt kê các việc cần xử lý, mỗi dòng có nút đi thẳng tới chỗ cần sửa:
  - Kho tổng dưới mức cảnh báo, hoặc có loại đã hết.
  - Súng xuất từ hôm trước chưa trả kho.
  - Ngày nào trong 7 ngày gần nhất chưa đếm và hoàn kho.
  - Trạm mở quá 3 giờ (có thể quên kết thúc lượt).
  - Số hiệu súng bị trùng.
  - Hơn 2 ngày chưa sao lưu.
  - Bộ nhớ sắp đầy.
- Nút "Xuất kho" và "Đếm & hoàn kho" ở Dashboard mở đúng tab con tương ứng.

### Sửa lỗi
- Điện thoại: nhãn hội viên trong danh sách khách bị cắt chữ.
- Trang Quản lý: các ô số liệu luôn hiện ở mọi mục.

### Đã kiểm tra
- Đã mở tự động từng trang của cả 4 vai trò (khách, nhân viên, quản lý, HLV) trên máy tính và trên điện thoại, kể cả tất cả các tab con.
- Không có lỗi và không bị tràn màn hình.
