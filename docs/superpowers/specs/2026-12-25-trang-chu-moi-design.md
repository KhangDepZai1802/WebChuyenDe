# Trang chủ mới: ba cú cuộn, một chuyến hạ cánh

Trạng thái: **đã dựng, chờ duyệt**. Thay phần trang chủ trong `2026-12-24-khung-web-design.md`.

## Vì sao

Người dùng chê bản cũ: mới vào đã bị làm xám, chưa cuộn đã hé bản đồ, bản đồ không đủ 11 gian trong một màn laptop, cảnh sơ sài, chữ xấu, không phản ứng với chuột và cú cuộn, Tí Nghé đứng sai chỗ, bản đồ trong trò phóng to không có hiệu ứng.

## Ý tưởng

Trang chủ là một chuyến hạ cánh từ trên trời xuống. Mỗi cú lăn chuột hoặc mỗi cú vuốt là đúng một màn, không dừng ở lưng chừng.

| Màn | Thấy gì | Hiệu ứng khi tới | Hiệu ứng theo chuột |
|---|---|---|---|
| 1. Tên chuyên đề | Chữ "Xác suất thống kê" là bong bóng 3D giữa trời, xung quanh là hội chợ: đu quay, lều xiếc, tách xoay, khinh khí cầu, xí ngầu, dây cờ | Từng chữ rơi xuống, nảy lên | Rà tới đâu chữ nhún tới đó, rắc sao theo chuột, bấm vào xí ngầu thì đổ |
| 2. Bài học | Lớp học ngoài trời, bảng phấn lớn, bàn ghế, sách, quả địa cầu | Máy quay hạ xuyên qua tầng mây, bảng đung đưa, chữ phấn viết ra | Chuột thành viên phấn vẽ lên bảng, máy bay giấy bay theo |
| 3. Khu hội chợ | Bản đồ 11 gian đã duyệt | Mây khép lại rồi mở ra, 11 gian mọc lên lần lượt | Nước gợn theo chuột, gian nhún nhảy |

## Các cách đã cân nhắc

- **Ba màn cố định, một nhịp đổi màn cho mỗi cú cuộn (chọn).** Đúng yêu cầu "3 cú roll". Phải tự xử lý bánh xe, bàn di chuột, vuốt, bàn phím.
- Cuộn thường có điểm hít (CSS scroll snap). Ít mã hơn, nhưng cú lăn nhẹ hay bị kéo ngược về chỗ cũ và thanh địa chỉ điện thoại làm lệch màn.
- Cuộn dài có hiệu ứng theo thanh cuộn. Đẹp nhưng cần nhiều cú cuộn cho một màn.

## Quyết định

- Trang chủ không còn hướng dẫn làm mờ màn hình. Hướng dẫn từng thao tác chỉ có khi vào một trò lần đầu.
- Màn 1 chỉ có tên chuyên đề và dấu nhắc cuộn xuống.
- Bài học trên bảng (**bản nháp, chờ duyệt lời**): kiểm đếm, biểu đồ cột, điều có thể xảy ra. Bên cạnh là phần thử ngay: bốc banh, vạch phấn và cột phấn tự tăng.
- Màn 3 trên laptop có bảng tên đủ 11 gian ở bên trái, cùng một màn với bản đồ. Trên điện thoại, tên gian nằm ngay trên bản đồ, thêm nút mở danh sách.
- Tí Nghé luôn ở góc dưới bên phải: chào, giới thiệu từng màn, trả lời vài câu hỏi có sẵn, 12 giây không ai chạm thì nhắc, càng về sau càng thưa. Không gọi AI thật.
- Bản đồ nhỏ trong trò: bay từ góc ra giữa, nảy nhẹ, mây dạt ra, số gian bật lên lần lượt; thu nhỏ thì bay ngược về góc.
- Phông: Coiny cho tên và tiêu đề, Patrick Hand cho chữ phấn, Baloo 2 cho nút và chữ thường.
- Ai bật chế độ giảm chuyển động thì đổi màn tức thì, không có hạt bay. Máy không chạy 3D vẫn có đủ chữ, bảng và danh sách gian.
- Quay về từ một gian thì tới thẳng màn 3.

## Cỡ màn phải đạt

Mỗi màn nằm trọn trong khung nhìn, không cắt chữ, không che nút ở: 320×568, 360×640, 375×667, 390×844, 412×915, 430×932, 768×1024, 640×360, 844×390, 932×430, 1280×577, 1366×641, 1536×730, 1920×950.
