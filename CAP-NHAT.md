# Nhật ký cập nhật – Hà Nội Clay Shooting (bản demo)

## 22/12/2026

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
