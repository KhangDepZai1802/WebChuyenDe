# Trò 1: Vòng Quay May Mắn

**Trạng thái: ĐÃ DUYỆT ngày 24/12/2026.** Bản xem thử: `design/tro-01-vong-quay/xem-tro-1.html`. Bản chạy thật: `web/src/games/vong-quay/`

**(bạn chốt)** là ý bạn đã nói. **(đề xuất)** là ý Claude thêm vào, bạn đã đồng ý.

## Em học được gì
Kiểm đếm số lần một sự kiện lặp lại: nhìn kết quả, gạch vạch đếm, đổi vạch thành số. **(đề xuất)**

## Luật
- Vòng quay 6 ô bằng nhau: đỏ, vàng, xanh lá, mỗi màu 2 ô. **(bạn chốt)**
- Một trong 6 ô là ô may mắn. **(bạn chốt)** Đó là một ô vàng có hình cỏ bốn lá giống huy chương, thấy rõ từ đầu và không đổi chỗ. **(đề xuất)**
- Kim dừng ở ô may mắn: +1 huy chương, tối đa 3. **(bạn chốt)** Đủ 3 rồi mà trúng nữa thì vẫn đánh dấu vàng, không thêm huy chương.
- Phải quay đủ 10 lượt mới xong, luôn thấy còn mấy lượt. **(bạn chốt)**
- Mỗi lượt là ngẫu nhiên thật, ô nào cũng có cơ hội như nhau, không phụ thuộc lượt trước. Kim không bao giờ dừng sát vạch để khỏi cãi nhau. **(đề xuất)**

Với luật này, tính ra trung bình cứ 100 em thì khoảng 16 em không có huy chương, 32 em có 1, 29 em có 2 và 22 em đủ 3.

## Một lượt chơi
1. Em bấm **Quay**. Vòng quay khoảng 4,6 giây rồi chậm dần.
2. Trúng ô cỏ bốn lá thì ăn mừng trước.
3. Bảng nhấp nháy: "Kim chỉ màu nào?". Em **tự chạm vào màu** trong bảng, bảng gạch thêm một vạch. **(bạn chốt: học sinh tự đánh dấu)**
4. Chạm sai màu: nút lắc nhẹ, nhắc em nhìn lại kim. Không trừ gì, không gạch vạch.
5. Đánh dấu xong mới quay được lượt kế.

## Bảng kiểm đếm
Kiểu trang vở ô ly có lề đỏ, dùng chung cho mọi trò khu 1.


| Màu | Vạch đếm | Số lần |
|---|---|---|
| Đỏ, Vàng, Xanh lá | 4 vạch đứng, vạch thứ 5 gạch chéo | để trống tới cuối |

Hết 10 lượt, em **tự đếm vạch và điền số lần** bằng nút − và +, rồi bấm Kiểm tra. Sai màu nào thì nhắc đếm lại màu đó, làm lại thoải mái. Đúng hết thì hiện "Đỏ 3 + vàng 4 + xanh lá 3 = 10 lần quay" rồi qua màn kết quả. **(đề xuất)** Huy chương không phụ thuộc bước này.

## Phong cách
Lớp học vui tươi: bảng xanh có hình phấn, dây cờ, sàn gỗ, chồng sách và địa cầu, cốc bút chì khổng lồ, máy bay giấy lượn. Vòng quay viền tím có 24 bóng đèn. Tất cả là model 3D dựng bằng Blender.

## Bố cục
- Laptop: vòng quay bên trái, bảng bên phải.
- Điện thoại dọc: vòng quay trên, bảng dưới, nút Quay nằm cạnh bản đồ nhỏ vừa tầm ngón cái.
- Điện thoại ngang: như laptop, thu gọn. **(đề xuất)**

## Poster
Vòng quay đang quay thật, chậm dần rồi trúng ô cỏ bốn lá, pháo giấy nổ, huy chương bay ra; Tí Nghé đứng cạnh vẫy tay. Lặp lại khoảng 10 giây một lần. Chữ: số gian, tên trò, một câu luật, nút Vào chơi.

## Hiệu ứng
| Lúc | Hiệu ứng |
|---|---|
| Đứng chờ | Đèn viền chớp chậm, máy bay giấy lượn, chong chóng của Tí Nghé quay |
| Đang quay | Đèn chạy nhanh, kim nảy lách tách khi qua từng chốt |
| Trúng | Hai pháo giấy hai bên nổ, huy chương 3D xoay bay ra trước, chữ "Trúng huy chương!", Tí Nghé nhảy, huy chương hiện vào ô đếm |
| Đánh dấu đúng | Vạch được vẽ ra như viết phấn, Tí Nghé vẫy và khen |
| Bảng đúng hết | Pháo giấy lần nữa |

Máy bật chế độ giảm chuyển động thì vòng chỉ quay 1 giây. Âm thanh chưa có ở bước này.

## Tí Nghé hướng dẫn lần đầu
Một lượt thử không tính, vòng được sắp sẵn cho trúng:
1. "Chào em! Trúng ô cỏ bốn lá là có huy chương đó!" (kèm hình huy chương)
2. "Em bấm nút Quay nhé!" (sáng nút Quay)
3. "Xem vòng quay kìa! Kim sẽ dừng ở màu nào đây?" (sáng vòng quay, em chỉ ngồi xem; thêm khi dựng)
4. "Kim chỉ màu vàng. Em chạm vào màu vàng trong bảng nha!" (sáng ô Vàng)
5. "Bảng có thêm một vạch rồi. Mỗi vạch là một lần quay." (sáng hàng Vàng)
6. "Em giỏi lắm! Giờ mình quay thật 10 lượt nhé!"

Khi chơi thật lần đầu, Tí Nghé đi cùng và nhắc bước kế, kể cả lúc điền số lần.

## Máy không chạy được 3D
Vòng quay đổi sang bản phẳng cùng luật, để em vẫn chơi xong gian này và mở được gian sau.

## Lưu lại
Số huy chương, dãy 10 màu đã ra, số lần chạm sai màu. **(đề xuất, để sau này giáo viên xem em nào đếm còn nhầm)**
