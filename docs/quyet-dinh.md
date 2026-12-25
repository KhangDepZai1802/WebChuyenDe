# Các ý đã chốt — Web chuyên đề Xác suất thống kê

Cập nhật: 25/12/2026. Ghi chú **(đề xuất)** là ý Claude đưa ra, bạn chưa xác nhận riêng.

## Chung
- Học sinh lớp 4. Trọng tâm: kiểm đếm số lần một sự kiện lặp lại (vạch đếm và số lần). **(đề xuất)**
- Một giáo viên, một lớp. Quên mật khẩu thì giáo viên đặt mật khẩu mới, không xem lại mật khẩu cũ. Chỉ giáo viên thấy bảng xếp hạng.
- Hai vai trò: học sinh và giáo viên. Giáo viên có thêm trang thống kê và trang tạo tài khoản.
- Linh vật dẫn đường: nghé con **Tí Nghé**, dùng lại **dáng bản đầu** (bạn chọn, bỏ bản 2 và 3), thêm nón lá cờ Việt Nam, cặp da đeo chéo và chong chóng thay lá cờ. **Đã duyệt 24/12/2026.** File: `design/ti-nghe/xem-ti-nghe-v4.html`.
- Bản đồ hội chợ 3D 11 gian: `design/ban-do/xem-ban-do.html` **(đã duyệt 24/12/2026)**. Màn ngang và màn dọc có hai cách xếp riêng để luôn thấy đủ 11 gian. Mỗi gian có một bệ tròn kiểu Candy Crush ở chỗ các đường nét đứt nối nhau, Tí Nghé tới trạm nào thì đứng lên bệ trạm đó.
- Model 3D dựng bằng Blender. Web dùng Next.js và Three.js, chạy trên Vercel và Supabase gói miễn phí.
- Mọi trò chơi được trên cả điện thoại và laptop.
- Mỗi trò tối đa 3 huy chương may mắn, cả hội chợ tối đa 33.
- Xong một gian thì mở gian kế, kể cả khi được 0 huy chương. Xong cả 11 gian mới được chơi lại, giữ kết quả tốt nhất.
- Bằng huy chương thì ai chơi ít lượt hơn xếp trên.

- Trang chủ 3 màn, cổng đăng nhập 3D và hộp chat Tí Nghé **đã duyệt 25/12/2026**: `docs/superpowers/specs/2026-12-25-trang-chu-moi-design.md`.

## Lưu tiến độ và hướng dẫn
- Chơi xong gian nào lưu ngay gian đó vào tài khoản. Bị thoát giữa chừng thì chỉ chơi lại gian đang dở.
- Lần đầu chơi mỗi trò, Tí Nghé hướng dẫn từ đầu đến cuối kiểu tutorial game: cả màn hình mờ và xám, chỉ sáng chỗ cần bấm, có tay chỉ, lời nói hiện trong bong bóng chat cạnh Tí Nghé.
- Thiết kế khung web **đã duyệt 24/12/2026**: `docs/superpowers/specs/2026-12-24-khung-web-design.md`.

## Khu 1 — lớp học vui tươi (học sinh tự đánh dấu bảng, sai thì Tí Nghé nhắc)
Cùng phong cách nhưng không y hệt: vẫn một phòng học, mỗi trò là **một góc phòng khác** với đồ đạc riêng (trò 1 góc bảng xanh, trò 2 góc cửa sổ và kệ sách). Tên trò trên poster chữ trắng viền đỏ, không dùng chữ bong bóng. Bảng kiểm đếm kiểu trang vở ô ly, dùng chung.

| Trò | Số lượt | Huy chương |
|---|---|---|
| 1. Vòng Quay May Mắn | đủ 10 | Mỗi lần trúng ô may mắn +1, tối đa 3 |
| 2. Bốc Banh Hên Xui | đủ 10, trả banh lại sau mỗi lượt | Xanh, đỏ, tím mỗi màu giấu 1; mỗi huy chương nhận 1 lần |
| 3. Nhà Vô Địch Cuộc Đua Thỏ | đích 5 bước, nhiều nhất 9 lượt | Đoán đúng thỏ thắng: 3 |
| 4. Xí Ngầu Bí Ẩn | tối đa 10 | Chọn 1 số trước, mỗi lần ra số đó +1, tối đa 3 |
| 5. Vua Muôn Loài | **đích 5 bước, không giới hạn lượt tung** | Con chạm 5 trước thắng; đoán đúng: 3 |

Trò 5: capybara bồn tắm có bánh xe, cá sấu lướt ván, hươu cao cổ xe đạp một bánh, khỉ đột xe chuối, sư tử mô tô, rắn trượt ván.

## Khu 2 — dân gian (máy tự thống kê, chơi đủ 10 lượt)
| Trò | Cách chơi | Mốc 1/2/3 huy chương |
|---|---|---|
| 6. Sấp Ngửa Sân Đình | Đoán sấp hay ngửa | đúng 2/4/8 |
| 7. Oẳn Tù Tì Cùng Chú Tễu | Hòa thì ra lại, không tính lượt | thắng 2/4/8 |
| 8. Đĩa Sen Bí Ẩn | 5 cánh sen hai mặt, đoán đỏ hay trắng nhiều hơn | đúng 2/4/8 |

## Khu 3 — thể thao (máy tự thống kê, chơi đủ 10 lượt)
| Trò | Bảng | Huy chương |
|---|---|---|
| 9. Cung Thủ Hồng Tâm | điểm 6 đến 10, không trúng, tổng điểm | Mỗi lần trúng hồng tâm +1, tối đa 3 |
| 10. Loạt Sút Luân Lưu | trúng, không trúng | ghi 3/5/7 bàn |
| 11. Hội Ném Vòng | vịt, chai, cúp, trượt | Mỗi loại trúng lần đầu +1 |

Người dùng duyệt sáng 25/12/2026: trò 3, trò 6 (giữ mốc 2/4/8), trò 8 (bản đỏ hay trắng nhiều hơn), trò 10 chọn độ khó dễ. Trò 9 và 11 phải canh lực, canh góc bằng cách kéo ngược; trò 9 thêm hướng gió và khoảng cách ngẫu nhiên; độ khó vừa sức lớp 4.

Chiều 25/12/2026: **trò 4 và trò 10 đã duyệt**. Bốn trò sửa lần 2, chờ duyệt lại: trò 5 dời khay xí ngầu để không che làn 3; trò 7 làm lại chú Tễu cho sạch nét; trò 9 bỏ khoảng cách ngẫu nhiên (bia cố định 15 m) và đổi mốc huy chương thành **tổng 20, 40, 80 điểm**; trò 11 ném chai và cúp dễ hơn, có vòng đỏ chỉ chỗ rơi.

## Âm thanh (đề xuất, chờ duyệt)
- Bản thử trò 4 đến 11 có nút **Tiếng**, mặc định tắt. Tiếng ngắn cho từng việc: bấm nút, trống, bắn cung, sút bóng, ném vòng, khán giả reo, đoán đúng, đoán sai và pháo giấy. Không có nhạc nền, không có giọng nói.
- Tiếng do trình duyệt tự tạo, không dùng tệp của ai nên không vướng bản quyền: `design/chung/tieng.js`.
