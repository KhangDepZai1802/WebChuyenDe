# Nhạc nền

Web có sẵn chỗ phát hai bài, chép tệp nhạc vào thư mục `web/public/music` là chạy, không cần sửa mã:

| Tên tệp | Phát ở đâu | Bài đã chọn |
|---|---|---|
| `quang-truong.mp3` | Trang chủ và bản đồ | Quảng Trường, Gunny OST |
| `phong.mp3` | Trong cả 11 trò | Phòng, Gunny OST |

- Tên tệp phải đúng như trên, không dấu. Đuôi `.mp3`, `.m4a`, `.ogg` hay `.wav` đều được.
- Chép xong thì tải lại trang, bấm nút hình loa. Chưa có tệp thì trang chủ không hiện nút loa, còn trong gian nút Tiếng vẫn bật tiếng của trò.
- Nhạc tự lặp lại và nhỏ hơn tiếng của trò. Chỉnh độ to ở số `MUSIC` trong `web/src/sound/sound.ts`.
- Git bỏ qua mọi tệp nhạc trong thư mục này. Hai bài trên không kèm giấy phép dùng lại nên không đưa lên kho công khai. Muốn đưa web lên mạng thì cần xin phép chủ bản nhạc hoặc đổi sang bài được phép dùng.
