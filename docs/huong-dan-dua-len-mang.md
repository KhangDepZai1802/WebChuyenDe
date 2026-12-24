# Đưa web lên mạng

Làm khi các trò đã xong và bạn đã duyệt. Bạn tự tạo tài khoản, tự dán khóa và tự đặt mật khẩu; đừng gửi khóa hay mật khẩu cho ai, kể cả vào khung chat.

Tên nút dưới đây lấy theo tài liệu tháng 12/2026. Mình chưa vào được trang quản lý thật nên tên có thể lệch chút ít.

## Đọc trước: gói miễn phí

- **Vercel (gói Hobby)** chỉ dành cho mục đích cá nhân hoặc phi thương mại. Web cho một lớp học, không thu tiền, có vẻ hợp với câu chữ đó, nhưng Vercel không nói riêng về trường học và có quyền tắt dự án miễn phí. Nếu bạn được trả tiền để làm web này, hãy hỏi Vercel trước hoặc dùng gói trả phí.
- Vercel cho 100 GB tải mỗi tháng. Một em vào lần đầu tốn khoảng 1,1 MB (chưa tính các trò), nên còn dư rất nhiều.
- **Supabase miễn phí** tạm dừng dự án khi ít hoạt động trong 7 ngày. Web tự đọc dữ liệu mỗi ngày để giảm khả năng này, nhưng Supabase không cam kết là luôn đủ. Nếu bị dừng thì có email báo; vào trang quản lý bấm **Resume project**, làm được trong vòng 1 năm.

## Bước 1. Tạo cơ sở dữ liệu ở Supabase

1. Vào [supabase.com](https://supabase.com), tạo tài khoản, bấm **New project**.
2. Vùng (Region) chọn **Singapore**. Đặt mật khẩu cơ sở dữ liệu và cất kỹ.
3. Chờ dự án tạo xong. Mã dự án là đoạn 20 chữ cái nằm trong địa chỉ trang.

## Bước 2. Chỉnh phần đăng nhập

Trong mục **Authentication**:

1. **Tắt** "Allow new users to sign up". Bỏ sót bước này thì người lạ tự tạo tài khoản được (dù họ vẫn không xem hay sửa được dữ liệu của lớp).
2. Vào **Rate Limits**, tìm mức 150 lượt mỗi 5 phút cho đăng nhập, nâng lên **600**. Mình đã thử 45 em bấm cùng một giây với mức mặc định: chỉ 38 em vào được ngay, 7 em phải bấm lại. Rải trong một phút thì cả 45 em đều vào được.
3. Mức mật khẩu tối thiểu để là **6** ký tự.

## Bước 3. Tạo bảng

Trong cửa sổ lệnh ở thư mục `WebChuyenDe\web`, chạy từng dòng:

```powershell
npx supabase login
npx supabase link --workdir .. --project-ref MA_DU_AN
npx supabase db push --workdir .. --remote --dry-run
npx supabase db push --workdir .. --remote
```

Dòng thứ ba chỉ xem trước, phải thấy đúng một mục `20261224000000_init.sql`. Đừng tự sửa bảng trong trang quản lý, lần cập nhật sau sẽ bị lỗi.

## Bước 4. Tạo tài khoản giáo viên

1. Chép `web\.env.example` thành `web\.env.mang`.
2. Trong Supabase vào **Settings > API Keys**, chép địa chỉ dự án, khóa **publishable** và khóa **secret** vào file đó. File này không vào git và không được gửi lên Vercel.
3. Dòng `CRON_SECRET`: tự gõ một chuỗi dài bất kỳ, ít nhất 32 chữ cái và số.
4. Chạy và làm theo câu hỏi (mật khẩu không hiện khi gõ):

```powershell
npm run tao-giao-vien -- .env.mang
```

Báo lỗi có chữ "email" thì nhắn mình: Supabase không nhận đuôi địa chỉ nội bộ `@tinghe.invalid`, chỉ cần đổi một dòng trong `web/src/lib/account.ts`. Phần này mình mới thử được trên máy, chưa thử với Supabase thật.

**Sau này quên mật khẩu giáo viên:** chạy lại đúng lệnh trên, gõ tên đăng nhập giáo viên để xác nhận, rồi đặt mật khẩu mới.

## Bước 5. Đưa web lên Vercel

1. Tạo tài khoản ở [vercel.com](https://vercel.com) (gói Hobby).
2. Ở thư mục `WebChuyenDe\web`, chạy `npx vercel` và trả lời các câu hỏi, để mặc định.
3. Trên trang quản lý của dự án, vào **Settings > Environment Variables**, thêm bốn dòng giống hệt file `.env.mang`.
4. Chạy `npx vercel --prod`.
5. Địa chỉ để phát cho lớp là địa chỉ cố định trong **Settings > Domains**, dạng `ten-du-an.vercel.app`. Đừng dùng địa chỉ dài mà lệnh in ra: nó đổi sau mỗi lần đưa lên và có thể đòi đăng nhập Vercel.

Đổi bất kỳ khóa nào ở mục 3 thì phải chạy lại mục 4 mới có tác dụng.

## Bước 6. Kiểm tra trước khi phát cho lớp

- [ ] Đăng nhập giáo viên được.
- [ ] Tạo một em thử, đăng nhập em đó trên điện thoại, chơi xong một gian, thấy ở trang Thống kê.
- [ ] Đổi tên đăng nhập và mật khẩu của em thử, đăng nhập lại được bằng tên mới. (Nếu Supabase đòi xác nhận qua email thì báo mình.)
- [ ] Xóa em thử.
- [ ] Ở Vercel, mục **Settings > Cron Jobs**, thấy `/api/giu-am` chạy mỗi ngày.
