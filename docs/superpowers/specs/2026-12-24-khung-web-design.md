# Thiết kế khung web, đăng nhập và trang giáo viên

Ngày: 24/12/2026. Trạng thái: **đã duyệt 24/12/2026**, có bổ sung mục 3.7 theo yêu cầu lúc duyệt.
Đây là bước 2 trong 5 bước. Bước 1 (Tí Nghé và bản đồ) đã duyệt. Bước 3, 4, 5 là các trò của khu 1, 2, 3.

Ghi chú **(mình chọn)** là điểm Claude tự quyết, bạn chưa nói tới. Bạn thấy không hợp thì sửa.

## 1. Để làm gì

Học sinh lớp 4 đăng nhập bằng tài khoản thầy cô phát, vào hội chợ, chơi lần lượt 11 gian và gom huy chương may mắn. Thầy cô nhìn vào biết em nào tới đâu, được bao nhiêu huy chương.

Bước này làm xong **khung**: đăng nhập, trang chủ có bản đồ đã duyệt, vỏ của một gian, hai trang giáo viên, lưu kết quả. Các trò chơi thật sẽ lắp dần vào khung ở bước 3 đến 5.

## 2. Bạn đã chốt

- Một giáo viên, một lớp.
- Học sinh quên mật khẩu thì giáo viên đặt mật khẩu mới. Không ai xem lại được mật khẩu cũ.
- Chỉ giáo viên thấy bảng xếp hạng.
- Phải chơi theo thứ tự. Xong một gian thì mở gian kế, kể cả khi được 0 huy chương.
- Xong cả 11 gian mới được chơi lại từng gian, giữ kết quả tốt nhất.
- Mỗi gian tối đa 3 huy chương, cả hội chợ tối đa 33.
- Bằng huy chương thì ai chơi ít lượt hơn xếp trên.
- Chạy trên Vercel và Supabase gói miễn phí, dùng tốt trên điện thoại và laptop.

## 3. Các trang

| Trang | Ai vào được | Có gì |
|---|---|---|
| Đăng nhập | Mọi người | Tí Nghé vẫy tay, ô tên đăng nhập, ô mật khẩu |
| Trang chủ | Học sinh, giáo viên | Giới thiệu, bài học, bản đồ hội chợ |
| Gian 1 đến 11 | Học sinh, giáo viên | Vỏ chung của trò chơi |
| Thống kê | Giáo viên | Bảng xếp hạng cả lớp |
| Tài khoản | Giáo viên | Thêm, sửa, xóa tài khoản học sinh |

Chưa đăng nhập mà mở trang khác thì được đưa về trang đăng nhập. Học sinh mở trang giáo viên thì được đưa về trang chủ.

### 3.1 Đăng nhập

```
 ┌──────────────────────────────┐
 │        [Tí Nghé vẫy tay]     │
 │  "Chào em! Mình là Tí Nghé"  │
 │  Tên đăng nhập [__________]  │
 │  Mật khẩu      [______] (mắt)│
 │        [ Vào hội chợ ]       │
 │  Quên mật khẩu? Nhờ thầy cô  │
 │  đặt lại giúp em nhé.        │
 └──────────────────────────────┘
```

- Tên đăng nhập không phân biệt chữ hoa, chữ thường, bỏ qua khoảng trắng thừa. Có nút con mắt để xem mật khẩu đang gõ. **(mình chọn)**
- Sai thì Tí Nghé nói: "Tên hoặc mật khẩu chưa đúng, em thử lại nhé." Không nói rõ sai ô nào.
- Máy nhớ đăng nhập. Trang chủ luôn hiện tên em và nút **Đổi bạn khác**, vì nhiều em có thể chung một máy. **(mình chọn)**
- Cả lớp bấm cùng lúc mà bị hệ thống chặn tạm thời thì trang tự thử lại sau vài giây, Tí Nghé nói: "Đông bạn quá, chờ mình một xíu." **(mình chọn)**

### 3.2 Trang chủ

> Phần này đã được thay bằng `2026-12-25-trang-chu-moi-design.md`.

Cuộn từ trên xuống:
1. **Mở đầu:** tên bài, câu giới thiệu, Tí Nghé dẫn đường, nút **Tới hội chợ** nhảy thẳng xuống bản đồ.
2. **Nội dung bài học:** chừa sẵn chỗ. Khi chưa có nội dung thì ẩn hẳn, không hiện khung trống.
3. **Bản đồ 11 gian** đã duyệt, dưới là bảng tên gian. Bỏ ba nút thử "Giả lập chơi xong", "Mở hết", "Làm lại từ đầu".

Tên bài và câu giới thiệu để trong một file riêng cho dễ đổi. Tên tạm: "Xác suất thống kê".

Bấm vào gian đang tới lượt thì vào chơi. Bấm gian chưa mở thì Tí Nghé nhắc chơi gian trước. Bấm gian đã chơi thì hiện số huy chương; nếu đã xong cả 11 gian thì có thêm nút **Chơi lại**.

Mỗi gian có một **bệ tròn** ở chỗ các đường nét đứt gặp nhau. Tí Nghé đứng trên bệ của gian đang tới lượt. Bệ vàng là đã chơi, bệ màu theo khu là đang tới lượt, bệ tím nhạt là chưa mở. Bấm vào bệ cũng như bấm vào gian.

Chơi xong quay về, Tí Nghé ăn mừng, nhảy khỏi bệ, đi theo đường nét đứt rồi nhảy lên bệ gian kế như bản mẫu. Xong cả 11 gian thì đứng ở bệ 11.

### 3.3 Vỏ của một gian

Trình tự: **poster → Tí Nghé hướng dẫn (mục 3.7) → chơi → kết quả → về bản đồ**.

- Hướng dẫn tự chạy khi em chưa từng chơi xong gian đó. Những lần sau có nút **?** để xem lại.
- **Mini-map** ở góc dưới bên phải: hình thu nhỏ của bản đồ, có số gian, huy chương và vị trí Tí Nghé. Bấm để phóng to, bấm lần nữa để thu lại. Mini-map là hình phẳng chứ không phải cảnh 3D thứ hai, để điện thoại không bị chậm. **(mình chọn)**
- Màn kết quả: pháo giấy, lời chúc mừng, hình huy chương. Nếu 0 huy chương thì có lời động viên.
- **Lưu tiến độ:** chơi xong gian nào là lưu ngay gian đó vào tài khoản, gồm số huy chương và lượt chơi. Tắt máy, đổi máy hay đăng xuất thì các gian đã xong và huy chương vẫn còn nguyên. **(bạn chốt)**
- **Thoát giữa chừng:** chỉ gian đang chơi dở là phải chơi lại từ đầu, không ảnh hưởng gian nào khác. Bấm thoát thì có hỏi lại. **(bạn chốt)** Kẽ hở đã biết và chấp nhận: em nào thấy sắp thua có thể thoát ra chơi lại.

Ở bước này chưa có trò thật. Gian chưa làm xong sẽ hiện "Gian này đang dựng, hẹn em lần sau nhé". Mỗi trò sau này chỉ cần báo cho vỏ: số huy chương và bảng số liệu của lần chơi.

### 3.4 Thống kê (giáo viên)

```
 Cả lớp: 38 em   Đã xong 11 gian: 12   Chưa bắt đầu: 3     [Tìm tên...]

 Hạng  Tên               Huy chương  Đã qua   Lượt chơi  Chơi gần nhất
 1     Minh An             27/33     11/11       14       hôm nay 9:20
 2     Bảo Ngọc            27/33     11/11       17       hôm qua
 3     Gia Huy             21/33      9/11        9       23/12
       └ bấm vào tên: huy chương từng gian  1:●●○  2:●●●  3:○○○ ...
```

- Xếp theo: nhiều huy chương hơn, rồi ít lượt chơi hơn. Bằng cả hai thì cùng hạng.
- **"Lượt chơi" là số lần chơi xong một gian, tính cả chơi lại. (mình chọn)** Không đếm số lần quay hay tung bên trong trò, vì đa số trò đều cố định 10 lần nên ai cũng gần như nhau.
- Em chưa chơi vẫn hiện ở cuối bảng, để thầy cô biết ai chưa vào.
- Trên điện thoại, mỗi em là một thẻ, không bắt kéo ngang.

### 3.5 Tài khoản (giáo viên)

- **Thêm một em:** gõ tên hiển thị. Web gợi ý tên đăng nhập không dấu (Nguyễn Minh An thành `minhan`, trùng thì `minhan2`) và mật khẩu dễ nhớ. Sửa được trước khi lưu.
- **Thêm cả lớp:** dán danh sách tên, mỗi dòng một em. Xem trước và sửa, rồi tạo một lượt. Em nào lỗi thì báo riêng em đó, các em còn lại vẫn được tạo. **(mình chọn)**
- **Phiếu tài khoản:** ngay sau khi tạo, hiện phiếu tên đăng nhập và mật khẩu để in cắt phát cho các em. Rời trang là không xem lại được.
- **Sửa:** đổi tên hiển thị, tên đăng nhập, đặt mật khẩu mới. Kết quả chơi giữ nguyên.
- **Xóa:** có hỏi lại và nói rõ là mất luôn kết quả của em đó. **(mình chọn)**
- Quy định: tên đăng nhập dài 3 đến 20 ký tự, gồm chữ thường không dấu, số và dấu chấm. Mật khẩu ít nhất 6 ký tự.

### 3.6 Giáo viên vào chơi

Giáo viên thấy cùng trang chủ, có thêm hai nút Thống kê và Tài khoản. Giáo viên được mở mọi gian theo thứ tự tùy ý để chiếu cho lớp xem. Trên bản đồ của giáo viên, cả 11 gian đều sáng màu và không hiện huy chương. Kết quả không lưu và không tính vào xếp hạng. **(mình chọn)**

### 3.7 Tí Nghé hướng dẫn lần đầu (bạn yêu cầu)

Làm như tutorial trong game: vừa chỉ vừa cho em tự bấm, từ đầu đến cuối một gian.

```
 ┌───────────────────────────────┐
 │▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│  ▒ = mờ và xám, bấm không ăn
 │▒▒▒▒▒▒▒▒ ╭───────────╮ ▒▒▒▒▒▒▒▒│
 │▒▒▒▒▒▒▒▒ │   QUAY    │ ▒▒▒▒▒▒▒▒│  chỉ chỗ này sáng và bấm được
 │▒▒▒▒▒▒▒▒ ╰─────☝─────╯ ▒▒▒▒▒▒▒▒│  bàn tay nhấp nhô chỉ vào nút
 │▒▒ ╭──────────────────────╮ ▒▒▒│
 │▒▒ │ Em bấm nút QUAY nhé! │ ▒▒▒│  bong bóng chat, chữ chạy ra dần
 │ 🐃 ◁─────────────────────╯ ▒▒▒│  như Tí Nghé đang nói
 └───────────────────────────────┘
```

**Trình tự lần đầu ở mỗi gian:**
1. **Chào và nói mục tiêu:** "Gom được huy chương thì thắng", kèm hình huy chương.
2. **Chơi thử một lượt**, không tính điểm. Kết quả sắp sẵn để em thấy đủ mọi việc, kể cả lúc trúng huy chương. **(mình chọn)** Mỗi bước chỉ sáng đúng một chỗ: nút cần bấm, rồi chỗ xem kết quả, rồi ô cần đánh dấu trong bảng.
3. **Chơi thật:** hết mờ màn hình. Tí Nghé vẫn đi cùng tới hết gian, nhắc nhẹ bằng bong bóng chat. Em ngồi yên 6 giây thì bàn tay chỉ lại nút cần bấm.
4. **Kết thúc:** chỉ vào số huy chương nhận được, rồi chỉ nút về bản đồ.

**Quy tắc:**
- Mỗi bong bóng một ý, tối đa 90 ký tự. Chạm vào bong bóng thì hiện hết chữ ngay.
- Bước cần bấm thì em phải tự bấm đúng chỗ mới qua. Bấm chỗ mờ thì chỗ sáng rung nhẹ để nhắc.
- Tí Nghé và bong bóng tự né sang phía không che chỗ cần bấm. Xoay màn hình thì vùng sáng đi theo nút.
- Lần đầu không có nút bỏ qua. Em đã xem hết hướng dẫn nhưng bị thoát giữa chừng thì lần sau có nút **Bỏ qua**. Giáo viên luôn có nút này. **(mình chọn)**
- Trang chủ không có hướng dẫn kiểu này (đổi ngày 2026-12-25).

Bước này làm bộ công cụ hướng dẫn dùng chung và thử với gian thử. Lời thoại từng trò viết cùng lúc làm trò đó.

## 4. Các cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Next.js, dùng phần đăng nhập có sẵn của Supabase** (chọn) | Mật khẩu được mã hóa và bảo vệ sẵn; phân quyền đặt ngay trong cơ sở dữ liệu; ít phải tự viết phần dễ sai | Supabase cần email, nên phải tự ghép tên đăng nhập với một đuôi nội bộ |
| B. Next.js, tự làm bảng tài khoản và đăng nhập | Dùng thẳng tên đăng nhập | Phải tự lo mã hóa, phiên đăng nhập, chặn dò mật khẩu; sai một chỗ là lộ dữ liệu học sinh |
| C. Trang tĩnh, gọi thẳng Supabase | Ít thành phần nhất | Tạo và đổi tài khoản cần khóa bí mật, không được để trong trình duyệt, nên vẫn phải có máy chủ riêng |

Bạn đã giao phần kỹ thuật cho mình nên mình chọn **A**.

## 5. Dữ liệu và quyền

**Hồ sơ** (`profiles`): mã người dùng, vai trò, tên đăng nhập, tên hiển thị, ngày tạo.

**Lần chơi** (`plays`): mã lần chơi, học sinh, số gian 1 đến 11, số huy chương 0 đến 3, bảng số liệu của lần chơi, lúc chơi xong.

Mọi thứ khác đều **tính ra** từ hai bảng này: huy chương tốt nhất từng gian, gian đang tới lượt, tổng huy chương, xếp hạng. Không lưu trùng nên không bị lệch số.

Quy tắc đặt ở cơ sở dữ liệu, không chỉ ở giao diện:
- Học sinh chỉ đọc được hồ sơ và lần chơi của chính mình. Giáo viên đọc được tất cả.
- Học sinh không ghi thẳng vào bảng. Chơi xong thì gọi một hàm lưu, hàm này kiểm tra: đúng người, số gian và huy chương hợp lệ, đúng thứ tự, chỉ được chơi lại khi đã xong 11 gian.
- Mỗi lần chơi có mã riêng tạo từ đầu ván. Gửi lại do mạng chập chờn thì không bị tính hai lần.
- Tạo, sửa, xóa tài khoản chạy trên máy chủ, kiểm tra đúng là giáo viên rồi mới làm. Khóa bí mật chỉ nằm trên máy chủ.
- Không ai tự đổi được vai trò của mình.

**Mất mạng lúc chơi xong:** kết quả giữ tạm trong máy và tự gửi lại. Tí Nghé báo "Chưa lưu được, mình đang thử lại". Kết quả giữ tạm gắn với đúng tài khoản, bạn khác đăng nhập trên cùng máy không gửi nhầm. Bấm Đổi bạn khác khi còn kết quả chưa gửi được thì trang nhắc chờ gửi xong.

**Riêng tư:** chỉ lưu tên hiển thị và tên đăng nhập. Không xin email, số điện thoại, ngày sinh của học sinh.

## 6. Giới hạn của gói miễn phí

- **Cả lớp đăng nhập chung mạng trường:** Supabase mặc định cho mỗi địa chỉ mạng 150 lượt mỗi 5 phút, dồn dập tối đa 30 lượt. Lớp trên 30 em bấm cùng giây có thể bị chặn vài giây. Cách xử lý: nâng mức này trong phần cài đặt, và trang tự thử lại như mục 3.1. Trình duyệt đăng nhập thẳng với Supabase, không đi vòng qua máy chủ của web, để không dồn mọi người dùng vào một địa chỉ mạng.
- **Supabase tự ngủ:** ít hoạt động trong 7 ngày thì bị tạm dừng, ví dụ dịp nghỉ Tết. Mình đặt một tác vụ mỗi ngày đọc dữ liệu một lần để giảm khả năng này. Supabase không cam kết cách đó luôn đủ. Nếu vẫn bị dừng thì có email báo trước, và khôi phục được trong vòng 1 năm.
- **Dung lượng tải:** Vercel miễn phí 100 GB mỗi tháng. Mục tiêu dưới 5 MB cho lần vào đầu, các lần sau dùng lại bản đã lưu trong máy.
- **Điều khoản:** cần đọc lại điều khoản gói miễn phí của Vercel về mục đích sử dụng trước khi đưa lên mạng.

## 7. Phần 3D

- Dùng lại nguyên Tí Nghé bản 4 và bản đồ đã duyệt, không thiết kế lại. Tách model thành file riêng và nén lại, hiện bản đồ đang nặng 6,4 MB do gói chung một file.
- Chữ và nút hiện trước, phần 3D tải sau. Đăng nhập được ngay cả khi 3D chưa tải xong.
- Bản đồ chỉ chạy khi đang nhìn thấy. Máy yếu thì tự giảm độ nét.
- Máy không chạy được 3D vẫn chơi được: bảng tên 11 gian bên dưới bấm vào được như bản đồ.
- Máy bật chế độ giảm chuyển động thì giảm hiệu ứng.

## 8. Không làm ở bước này

- Luật, hình, poster và lời hướng dẫn riêng của 11 trò; giọng nói; nhạc.
- Nội dung bài học.
- Nhiều lớp, nhiều giáo viên, tài khoản phụ huynh.
- Học sinh tự đăng ký hoặc tự đổi mật khẩu.
- Xuất Excel.
- Chống gian lận triệt để. Kết quả bốc thăm chạy trong trình duyệt, nên người rành máy tính có thể gửi số giả. Máy chủ chỉ chặn số vô lý và sai thứ tự.

**Coi là hỏng nếu:** học sinh thấy được dữ liệu của bạn khác; mất huy chương đã đạt; bản đồ phải kéo mới thấy đủ 11 gian; điện thoại tầm trung giật tới mức không bấm được.

## 9. Cách kiểm tra

- **Tự động:** thứ tự mở gian, chơi lại, giữ kết quả tốt nhất, xếp hạng và đồng hạng, gợi ý tên đăng nhập có dấu và trùng, gửi trùng một lần chơi.
- **Quyền:** đăng nhập bằng tài khoản học sinh rồi thử đọc dữ liệu bạn khác, gọi chức năng giáo viên, lưu sai thứ tự. Tất cả phải bị từ chối.
- **Tải:** giả lập 45 em đăng nhập trong một phút.
- **Bằng mắt:** laptop và điện thoại thật, cả màn dọc lẫn màn ngang.

Xong bước này khi: bạn tạo được cả lớp từ danh sách tên, một em đăng nhập trên điện thoại và thấy bản đồ, một lần chơi thử được lưu, và bảng xếp hạng hiện đúng. Vì chưa có trò thật, mình dùng một gian thử chỉ có trên máy đang phát triển để kiểm tra luồng này.

## 10. Bạn cần chuẩn bị

Mình không tự tạo tài khoản hay đặt mật khẩu thay bạn. Lúc làm được bản chạy trên máy bạn, mình sẽ hướng dẫn từng bước:
1. Tạo tài khoản Supabase và Vercel, đều miễn phí.
2. Tự dán khóa bí mật vào phần cài đặt.
3. Tự đặt mật khẩu cho tài khoản giáo viên.

## 11. Để người làm tự quyết

Cách chia file, tên biến, thư viện nén model, cách chia nhỏ cảnh 3D, màu và khoảng cách chi tiết, miễn là theo phong cách của bản đồ đã duyệt: chữ Baloo 2, nền sáng, nút tròn to, màu cam, xanh lá, xanh dương theo khu.
