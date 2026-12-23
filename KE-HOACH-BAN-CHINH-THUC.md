# Kế hoạch bản chính thức – Hà Nội Clay Shooting

Những việc để dành cho lúc lên bản chính thức (có máy chủ riêng, tên miền riêng).

## 1. Máy chủ và dữ liệu
- Đưa dữ liệu lên máy chủ thay cho bộ nhớ trình duyệt. Máy tính và điện thoại dùng chung một dữ liệu.
- Tự sao lưu dữ liệu hằng ngày.
- Không lưu ảnh CCCD (chủ trường đã bỏ). Chỉ lưu số CCCD và thông tin cá nhân, bảo vệ theo Nghị định 13/2023.
- Thông báo đẩy miễn phí tới điện thoại khách và quản lý (Firebase).

## 2. Chữ ký số và hóa đơn điện tử (chủ trường đã chốt)
- Nối với nhà cung cấp hóa đơn điện tử, ví dụ VNPT Invoice, Viettel S-Invoice hoặc MISA meInvoice. Chủ trường sẽ chọn nhà cung cấp.
- Từ phiếu thu bấm **Xuất hóa đơn VAT**: app gửi dữ liệu sang nhà cung cấp, ký bằng chữ ký số của công ty (USB token hoặc ký từ xa trên điện thoại), có mã của cơ quan thuế thì gửi hóa đơn cho khách qua email.
- Lưu số hóa đơn và trạng thái (đã phát hành, đã gửi khách, hủy, điều chỉnh) ngay trong lần thu tiền.
- Cần chuẩn bị:
  - hợp đồng hóa đơn điện tử với nhà cung cấp;
  - chứng thư chữ ký số của công ty;
  - mã kết nối (API) do nhà cung cấp cấp.
- Thông tin khách cần để xuất hóa đơn: tên công ty hoặc tên người mua, mã số thuế, địa chỉ, email nhận hóa đơn.

## 3. Thanh toán
- Nối cổng thanh toán hoặc mã QR ngân hàng có tự báo khi tiền về, để khách mua gói online được cộng ví ngay.

## 4. Ứng dụng điện thoại
- Đóng gói thành app Android và iPhone, dùng chung dữ liệu với bản web.
