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

# Oops! Speaking – chấm AI bằng giọng nói

## Thành phần
- `ielts-speaking.html`: chọn Part 1 / Part 2 / Part 3 / Full mock test và chủ đề.
- `speaking-practice.html`: phòng luyện nói – ghi âm bằng micro (MediaRecorder, ~32 kbps), nghe lại, ghi lại (trừ khi thi thử), Part 2 có 1 phút chuẩn bị, tự dừng khi hết giờ.
- `speaking-data.js`: ngân hàng câu hỏi (10 chủ đề Part 1, 8 thẻ Part 2 kèm câu hỏi Part 3).
- `worker.js`: cùng Worker với Writing. Yêu cầu có `"mode": "speaking"` được chấm bằng Gemini (nghe trực tiếp file âm thanh để chấm cả Pronunciation); yêu cầu Writing giữ nguyên định dạng cũ.
- Kết quả lưu trong `localStorage` khóa `oopsSpeakingResults` (không lưu file ghi âm) và hiển thị ở trang Tiến độ.

## Bước cần làm để bật Speaking
1. Dán lại toàn bộ `worker.js` mới vào Worker `oops-writing-ai` và Deploy. Không cần thêm Secret mới.
2. Mở URL Worker bằng trình duyệt: phản hồi phải có `"modes": ["writing", "speaking"]`.
3. Rà soát rate-limiting: một bài thi thử gửi khoảng 3–5 MB âm thanh và tốn nhiều token hơn bài viết.

## Giới hạn
- Tối đa 16 câu trả lời và 12 MB âm thanh mỗi lần chấm; thời gian chờ phía trình duyệt 180 giây.
- Band từng tiêu chí là số nguyên; band tổng do Worker tính = trung bình 4 tiêu chí, làm tròn xuống 0,5.
- Micro chỉ hoạt động trên HTTPS (GitHub Pages) hoặc `http://localhost`, không chạy khi mở file trực tiếp.
- Nếu dùng gói Cloudflare Workers Free, việc đọc JSON vài MB có thể chạm giới hạn CPU 10 ms; nếu gặp lỗi 1102 hãy chuyển sang gói Paid hoặc chấm từng Part.

## Kiểm thử
- Part 1: ghi 4 câu, nghe lại, ghi lại 1 câu, nộp bài; kiểm tra bản ghi lời nói, nhận xét, câu trả lời tham khảo và nút 🔊.
- Part 2: thử đếm ngược chuẩn bị tự chuyển sang ghi âm; thử nói dưới 1 phút để thấy cảnh báo.
- Mock test: không thể bỏ qua câu hoặc ghi lại; kết quả hiện trong trang Tiến độ.
- Thử trên Chrome/Edge (webm) và Safari iPhone (mp4).
