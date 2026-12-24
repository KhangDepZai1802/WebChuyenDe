# Quyết định kỹ thuật khi dựng khung web

Những chỗ bản kế hoạch không nói rõ hoặc không hợp thực tế, đã tự quyết khi làm. Mỗi dòng: quyết định — lý do — cái giá nếu sai.

- Việc 8: phần Tí Nghé trong hướng dẫn để thành một chỗ cắm, việc 9 mới gắn bản 3D vào — giữ nguyên thứ tự việc — nối lại một chút
- Việc 1: tắt cacheComponents/partialPrefetching mà create-next-app bật sẵn — mọi trang phụ thuộc người đăng nhập, tránh đệm nhầm dữ liệu học sinh — trang chủ không được dựng sẵn, chậm hơn chút
- Việc 1: npm test chỉ chạy unit, thêm test:db và e2e — test db cần Docker đang chạy — phải nhớ chạy đủ ba lệnh
- Việc 3: cổng Supabase 5532x và project_id hoi-cho-toan — máy đang chạy một dự án Supabase khác — không ảnh hưởng bản trên mạng
- Việc 3: CLI mới dùng config.jsonc, tên migration theo mốc thời gian — công cụ yêu cầu — không
- Việc 3: leaderboard thêm cột best (huy chương từng gian) — trang thống kê khỏi đọc cả bảng plays (giới hạn 1000 dòng) — không
- Việc 3: tài khoản không có vai trò thì không có hồ sơ; chỉ một giáo viên bằng unique index — nếu lỡ mở tự đăng ký thì người lạ vẫn không vào được — muốn thêm giáo viên phải sửa migration
- Việc 4: Playwright dùng Chrome có sẵn (channel chrome) thay vì tải Chromium riêng — khỏi tải thêm ~150 MB — máy không có Chrome thì phải cài
- Việc 4: 429 lẫn lỗi máy chủ 5xx đều chờ và thử lại, có lệch ngẫu nhiên dưới 1 giây — tránh cả lớp gửi lại cùng lúc — chờ lâu hơn chút
- Việc 4: đăng nhập khi đã đăng nhập thì trang tự về trang chủ — không cần thiết hỏi lại — không
- Việc 5: một ô dán tên dùng chung cho thêm một em và cả lớp — một em chỉ là danh sách một dòng, giao diện gọn hơn — không
- Việc 5: tạo theo nhóm 5 em một lần gửi — cả lớp 45 em không bị máy chủ cắt vì quá giờ, có hiện tiến độ — không
- Việc 5: đặt mật khẩu mới xong cũng hiện phiếu — thầy cô cần đưa mật khẩu cho em — không
- Việc 7: chỉ gửi khi phiên hiện tại đúng là chủ của kết quả — bạn khác có thể đăng nhập ở thẻ bên cạnh — không
- Việc 7: máy chủ báo dữ liệu sai quy định (lỗi 22/23) thì bỏ, coi như 'forbidden' — gửi lại mãi cũng vô ích, chỉ xảy ra khi trò có lỗi lập trình — mất kết quả lần chơi đó
- Việc 8: chặn bấm ngoài chỗ sáng bằng cách bắt sự kiện ở cả trang, không chỉ nhờ lỗ khoét — bàn phím và vật thể 3D cũng phải bị chặn — không
- Việc 8: chế độ đi cùng nằm trong dòng chảy trang thay vì nổi lên trên — không che trò chơi — mỗi trò chừa một dải trên cùng
- Việc 8: TutorialStep thêm art 'medal'; <Tutorial> nhận stage (createStage) — thiết kế 3.7 cần hình huy chương, và cần chỗ nối trò với hướng dẫn — không
- Việc 9: nén bằng thư viện gltf-transform trong scripts/build-models.mjs thay lệnh optimize — optimize đổi tỉ lệ nút có tên làm lệch tâm xoay — không
- Việc 9: tách fairMap thành fairLand/fairStalls/fairMap/fairTypes, thêm FairMapView và trang /dev/ban-do (404 khi lên mạng) — file quá dài, cần chỗ thử trước trang chủ — không
- Việc 9: đo rò bộ nhớ bằng số bối cảnh đồ họa còn sống sau dọn rác thay renderer.info — mỗi lần dựng là renderer mới nên renderer.info luôn về 0 — không
- Việc 10: không có (hoc)/layout, Intro và Lesson gộp trong Home/page — chỉ dùng một chỗ và vỏ gian không có thanh trên giống trang chủ — không
- Việc 10: hướng dẫn trang chủ có 4 bước, bắt đầu từ nút Tới hội chợ — em mới chưa biết cuộn xuống — khi có mục bài học thì bước này nhảy qua bài học, cần xem lại lúc đó
- Việc 11: nút ? khi đang chơi thật chỉ bật lại lời nhắc; xem lại hướng dẫn đầy đủ nằm ở poster — mở hướng dẫn giữa chừng sẽ mất ván đang chơi — không
- Việc 11: bản đồ nhỏ nằm trong một dải dưới cùng (cột bên khi điện thoại xoay ngang) thay vì nổi đè lên trò — không bao giờ che nút — trò mất khoảng 85px chiều cao trên điện thoại
- Việc 11: gian thử chiếm gian 1 đến 10 trên máy phát triển — để đi hết khung web, gian 11 thử màn đang dựng — không
- Việc 11: uuid() tự ghép khi thiếu crypto.randomUUID — mở thử trên điện thoại qua địa chỉ mạng nội bộ không phải https — không
- Việc 12: hướng dẫn đưa lên mạng bằng chữ, không có ảnh chụp — chưa có tài khoản Supabase/Vercel để chụp — người dùng có thể phải tự tìm nút nếu giao diện khác
- Việc 12: đăng nhập dồn cùng một giây với giới hạn mặc định chỉ 38/45, nên nâng lên 600 là bước bắt buộc trong hướng dẫn — đạt tiêu chí 45/45 khi rải 60 giây — quên nâng thì vài em phải bấm lại
- Việc 12: create-teacher kiêm đặt lại mật khẩu giáo viên, thêm thu-dien-thoai và tai-khoan-thu — giáo viên quên mật khẩu thì không ai mở khóa được; điện thoại không gọi được 127.0.0.1 — không
- Việc 12: bước 5 (Supabase thật) và 6 (điện thoại thật) chờ người dùng — cần tài khoản và máy của họ — đuôi .invalid có thể bị từ chối, đổi một dòng
- Việc 12: thêm lối ra ở góc trong lúc hướng dẫn (Đổi bạn khác ở trang chủ, Thoát trong gian) — em đăng nhập nhầm bị kẹt; đây không phải nút bỏ qua, lần sau vẫn xem hướng dẫn từ đầu — không
- Lượt soát cuối: đồng ý với danh sách "Declined to judge" của người soát — đều là điều bạn đã chấp nhận trong thiết kế hoặc cần thiết bị/tài khoản thật để kiểm — Back khi đang chơi dở thoát ra không hỏi
- Trò 1: vỏ gian đưa bản đồ nhỏ và lời nhắc cho trò tự đặt chỗ (`PlayFrame`) — bản duyệt đặt nút Quay cạnh bản đồ nhỏ — thay cho dải riêng ở việc 8 và 11
- Trò 1: poster không có bản đồ nhỏ — đúng như bản duyệt, bản đồ nhỏ chỉ cần lúc chơi — không
- Trò 1: lời nhắc nằm ở đáy khung cảnh, không kèm Tí Nghé thứ hai — trong cảnh đã có Tí Nghé — trò sau đừng để thứ quan trọng sát đáy cảnh
- Trò 1: hướng dẫn có thêm bước chỉ để xem (`watch`) — không có bước này thì vòng quay bị mờ lúc đang quay — thêm một câu so với bản duyệt
- Trò 1: có vòng quay phẳng dự phòng khi không dựng được 3D, mất cảnh giữa chừng hoặc tải quá 20 giây — gian 1 khóa các gian sau nên không được kẹt — kém đẹp hơn
- Trò 1: poster, lượt thử, chơi thật dùng chung một cảnh, giữ lại 1 giây sau khi gỡ — khỏi dựng lại ba lần — không
- Trò 1: màu kim chỉ được đọc cho phần mềm đọc màn hình — em khiếm thị vẫn chơi được, bài kiểm tra cũng dựa vào đó — không

## Lỗi nhỏ còn để lại

- kết quả gửi trễ mà gian đã chơi ở máy khác thì lời báo ở trang chủ biến mất, không giải thích
- tạo cả lớp mà mất mạng giữa chừng thì có em đã tạo xong nhưng báo chưa tạo được, thử lại báo trùng tên
- nút ? khi đang chơi thật luôn nhắc lại từ câu đầu, có thể không khớp lượt hiện tại
