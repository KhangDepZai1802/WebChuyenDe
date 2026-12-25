# Chạy thử trên máy

Web và dữ liệu chỉ chạy trên máy, chưa ai mở được từ mạng. Mã nguồn lưu ở https://github.com/KhangDepZai1802/WebChuyenDe

Claude tự bật mọi thứ và mở sẵn trang để bạn chơi thử. Các bước dưới đây chỉ dùng khi muốn tự mở.

## Mở web

1. Mở **Docker Desktop**, chờ nó chạy xong.
2. Mở cửa sổ lệnh PowerShell trong thư mục `WebChuyenDe\web`.
3. Bật cơ sở dữ liệu: `npx supabase start --workdir ..`
4. Tạo tài khoản thử (chỉ cần một lần): `npm run tai-khoan-thu`
5. Mở web cho cả máy tính và điện thoại cùng Wi-Fi: `npm run thu-dien-thoai`

Cửa sổ lệnh sẽ in ra địa chỉ, dạng `http://192.168.x.x:3100`. Gõ địa chỉ đó trên điện thoại hoặc máy tính. Windows hỏi về tường lửa thì chọn cho phép ở **mạng riêng (Private)**. Chỉ nên làm ở Wi-Fi nhà, vì ai chung Wi-Fi cũng mở được. Bấm `Ctrl+C` để tắt.

## Tài khoản thử

Mật khẩu của tất cả: `matkhau-thu-1`

| Tên đăng nhập | Là ai | Để xem gì |
|---|---|---|
| `minhan` | Học sinh mới | Tí Nghé hướng dẫn từ đầu |
| `baongoc` | Đã qua 4 gian | Tí Nghé đi tiếp sang gian kế |
| `giahuy` | Đã xong 11 gian | Nút Chơi lại |
| `cogiao` | Giáo viên | Thống kê, Tài khoản, mở mọi gian |

Muốn `minhan` thành em mới tinh lần nữa: vào Tài khoản, xóa em đó, rồi chạy lại `npm run tai-khoan-thu`.

## Cần biết

- **Cả 11 gian đều là trò thật.** Muốn xem nhanh hết, đăng nhập giáo viên vì tài khoản này mở sẵn mọi gian.
- **Nút hình loa** ở góc trên bên phải mỗi gian bật tắt tiếng, lúc đầu đang tắt. Muốn có nhạc nền thì chép hai tệp nhạc theo [nhac-nen.md](nhac-nen.md).
- Chạy bộ kiểm tra tự động (`npm run test:db`, `npm run e2e`) sẽ **xóa hết tài khoản trên máy**. Chạy lại `npm run tai-khoan-thu` để có lại.

## Nhờ bạn thử trên điện thoại thật

- [ ] Đăng nhập `minhan`, đi theo Tí Nghé tới hết gian 1.
- [ ] Vòng quay có mượt không, nút Quay có vừa tầm ngón cái không, chữ trong bảng có dễ đọc không.
- [ ] Bản đồ có mượt không, có nóng máy không.
- [ ] Xoay ngang, xoay dọc giữa lúc chơi.
- [ ] Phóng to, thu nhỏ bản đồ ở góc dưới bên phải.
- [ ] Đang chơi dở thì tắt trình duyệt, mở lại: gian đã xong còn nguyên, gian dở chơi lại.
