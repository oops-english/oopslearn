# Oops! Writing – triển khai chấm AI

## Đã cập nhật trên GitHub
- Thư viện đề Task 1 và Task 2 hiện có trong `writing.html`.
- Phòng luyện viết riêng cho từng đề; đồng hồ Task 1 20 phút, Task 2 40 phút, có thể bắt đầu và tạm dừng.
- Đếm từ, đếm đoạn, tự lưu bản nháp, hoàn tác/làm lại, ẩn đề và chế độ tập trung.
- Task 1 hỗ trợ tải ảnh đề PNG/JPG/WEBP tối đa 4 MB.
- Kết quả gồm band tổng, bốn tiêu chí, điểm mạnh, ưu tiên cải thiện, chữa lỗi và bản viết tham khảo.
- Kết quả được lưu trong trình duyệt và hiển thị ở trang Tiến độ.

## Bước còn cần chủ tài khoản thực hiện: triển khai backend
1. Đăng nhập Cloudflare → Workers & Pages → tạo Worker tên `oops-writing-ai`.
2. Dán toàn bộ `worker.js` trong repository vào Worker và Deploy.
3. Trong Settings → Variables and Secrets, tạo Secret tên `GEMINI_API_KEY`. Không đưa API key vào GitHub hoặc gửi trong tin nhắn.
4. Giữ `ALLOWED_ORIGIN` là `https://oops-english.github.io` nếu đó là origin của website.
5. Tạo Cloudflare rate-limiting rule cho endpoint Worker trước khi chia sẻ công khai; CORS không thay thế cơ chế giới hạn truy cập.
6. Sao chép URL Worker dạng `https://...workers.dev`.

## Kết nối website
Trong `writing-practice.html`, tìm dòng `const API_URL=...` và thay `PASTE_CLOUDFLARE_WORKER_URL_HERE` bằng URL Worker. Commit thay đổi để GitHub Pages cập nhật.

## Kiểm thử
- Task 2: nộp bài thử, kiểm tra bốn tiêu chí, nhận xét, chữa lỗi và bản viết tham khảo.
- Task 1: tải ảnh đề hợp lệ và kiểm tra khả năng đọc hình.
- Kiểm tra sao chép nhận xét, tải TXT, tự lưu bản nháp và lịch sử ở trang Tiến độ.
- Thử trên máy tính và điện thoại.

## Lưu ý
- API key chỉ lưu trong Cloudflare Secret, không commit lên GitHub.
- Band do AI ước tính để tự học, không phải kết quả chấm IELTS chính thức.
- Không nhập thông tin cá nhân vào bài viết. Việc sử dụng API có thể chịu giới hạn hoặc phát sinh chi phí; nên nhờ giáo viên/người giám hộ hỗ trợ thiết lập tài khoản.
- Bật giới hạn tần suất và theo dõi mức sử dụng trước khi mở cho nhiều người dùng.
