# MY-GAME

## Chạy game

Mở [index.html](index.html) trực tiếp trong trình duyệt, hoặc chạy máy chủ tĩnh:

```bash
python3 -m http.server 4173
```

Sau đó truy cập `http://localhost:4173`.

## Điều khiển

- `WASD` hoặc các phím mũi tên: di chuyển.
- Chuột trái: đánh thường.
- Giữ `1`, `2`, `3`, `4`: tích lực rồi thả để dùng kỹ năng.
- Nút **Kho**: mở kho và thay kỹ năng đang trang bị.
- Trên điện thoại: dùng cần điều hướng bên trái để di chuyển; nút bên phải để đánh thường và chạm/giữ bốn nút kỹ năng để tung chiêu.

## Tiến triển trong trận

- Quái xuất hiện liên tục trên đồng cỏ; bản đồ rộng gấp 5 lần theo mỗi chiều. Boss xuất hiện định kỳ.
- Boss rơi vật phẩm khi bị hạ: trang bị tăng chỉ số hoặc kỹ năng **Ngưng Đọng Thời Gian**. Nhặt bằng cách đi lại gần vật phẩm.
- Vật phẩm Ngưng Đọng Thời Gian cho một lượt dùng, đóng băng quái trong 6 giây; bấm nút trên màn hình hoặc nhấn `T`.
- Mỗi lần hạ quái nhận kinh nghiệm. Lên cấp, chọn một trong các thẻ: tăng cấp kỹ năng, cất skill mới vào kho để giữ bộ đang dùng, hoặc cải thiện chỉ số.
- Kỹ năng có tối đa 5 cấp. Mỗi cấp tăng sức mạnh và tầm đánh, đồng thời mở hiệu ứng hình thái mới.
- Trong kho, chọn ô muốn thay rồi bấm **Trang bị**; skill cũ cũng được cất lại.
- Đánh trúng và hạ quái sẽ tích nộ; boss cho nhiều nộ hơn. Đầy nộ tự kích hoạt hình thái thức tỉnh trong 60 giây: sát thương gấp 3, kỹ năng mạnh hơn và hồi chiêu nhanh hơn.
- Trên điện thoại, bàn chơi tự mở toàn màn hình để tận dụng chiều cao và chiều rộng thiết bị.
