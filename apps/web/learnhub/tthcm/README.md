# Tư tưởng Hồ Chí Minh · HCMUTE

Website tĩnh độc lập dành riêng cho học phần **Tư tưởng Hồ Chí Minh (6 chương)**.

## Chức năng
- Tổng quan và lộ trình 6 chương theo học phần HCMUTE.
- Ngân hàng câu hỏi có tìm kiếm, lọc theo chương và Level 1–20.
- Luyện tập theo chương: trộn câu hỏi, đảo thứ tự phương án, chấm từng câu và lưu lượt luyện.
- Thi thử tổng hợp cuối kỳ: 40 câu, 50 phút, Level đề 1–10; không hiển thị tên chương trong lúc làm bài.
- Tự lưu bài thi đang làm, tự nộp khi hết giờ, phân tích kết quả theo chương và Level, lưu lịch sử.

## Nguồn dữ liệu
- Ngân hàng câu hỏi nền tảng lấy từ PDF “Ngân hàng câu hỏi (80 câu) – năm 2026” của học phần Tư tưởng Hồ Chí Minh.
- Phân chương theo trình tự nội dung 6 chương của bộ học liệu HCMUTE.
- Level 1–20 là phân loại tham khảo phục vụ sinh đề và điều chỉnh độ khó, không phải thang điểm chính thức của giảng viên.
- Đáp án trong bộ 80 câu là đáp án tham khảo ban đầu đã được đối chiếu theo kiến thức học phần; chưa được xác minh độc lập toàn bộ. Không xem đây là đáp án chính thức. Cần đối chiếu với slide và tài liệu học phần khi cần xác nhận.
- Website không nạp câu hỏi hoặc nội dung của môn Chủ nghĩa xã hội khoa học.

## Lưu dữ liệu
Website hiện là static site. Tiến độ, câu trả lời và lịch sử thi được lưu bằng localStorage trong trình duyệt trên thiết bị đang sử dụng. Dữ liệu không tự đồng bộ sang thiết bị khác.

## Chạy local
Mở index.html bằng một static server, ví dụ:
\`\`\`bash
python -m http.server 8080
\`\`\`
Sau đó mở http://localhost:8080.

## Cấu trúc
- index.html: giao diện.
- styles.css: thiết kế responsive.
- app.js: logic học tập, luyện tập, thi thử.
- data/questions.json: ngân hàng 80 câu hỏi TTHCM.
