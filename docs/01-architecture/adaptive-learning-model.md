# Mô hình học tập thích ứng V8.1.0

Hệ thống kết hợp Gemini API tùy chọn cho tác vụ ngôn ngữ, HTM Neural Learning Predictor (mạng neural nội bộ 8–6–1) cho dự đoán thích ứng, các quy tắc học có thể kiểm tra và tiến độ lưu trong MongoDB. HTM Neural không phải mô hình ngôn ngữ lớn; mô hình khởi đầu chưa huấn luyện và chỉ bật dự đoán sau khi có đủ kết quả học thật cùng chỉ số kiểm định. Quyền mở bài, phạm vi đề kiểm tra và điểm đạt do backend quyết định. Xem `htm-ai-ml-v1.md` để biết kiến trúc và giới hạn.

## Vòng học tập

1. Người học chọn lớp 1–12, bộ sách và môn học.
2. Hệ thống tìm bài học đúng chương trình, lớp, môn và chủ điểm.
3. Bài học chia thành bốn phần; học sinh thực hiện checkpoint của phần hiện tại trước khi đi tiếp.
4. Khi mọi phần đạt ngưỡng, người học làm bài kiểm tra bài học.
5. Đạt ngưỡng `LEARNING_UNLOCK_SCORE` thì mở bài tiếp theo.
6. Điểm và lần làm được lưu để gợi ý bước học kế tiếp và giảm lặp câu hỏi.

## AI và Machine Learning

- Gemini (nếu được cấu hình) trả lời câu hỏi theo ngữ cảnh bài và hỗ trợ chấm tự luận theo rubric.
- HTM Neural học online từ kết quả bài kiểm tra; tập huấn luyện chỉ gồm vector đặc trưng số đã ẩn danh và nhãn đạt/chưa đạt.
- Khi đủ dữ liệu, mô hình đưa ra ước lượng tham khảo để điều chỉnh mức ôn tập/luyện tập; không quyết định điểm, trạng thái đạt hoặc quyền mở bài.
- Fallback theo quy tắc được đánh dấu rõ là sơ bộ, không giả danh AI.
- AI không được thay đổi `grade`, `programCode`, `subjectCode`, `lessonId` hoặc `topicTag` của câu hỏi.

## Phạm vi nội dung

Khung lớp 1–5 và 6–9 được biên soạn mới theo các mạch năng lực của Chương trình GDPT 2018. Nội dung chưa phải bản mục lục hay nội dung nguyên văn của các nhà xuất bản; cần thẩm định theo SGK và kế hoạch giáo dục thật trước khi công bố.

## Bảo vệ người học

- Câu hỏi gửi ra trình duyệt không bao gồm đáp án, accepted answers, rubric hoặc giải thích chấm.
- Bản đề và IDs câu được lưu vào `AssessmentSession` để làm mới trang không làm thay đổi đề.
- `AssessmentAttempt` lưu đáp án nộp và kết quả để phục vụ lịch sử và chính sách chống lặp.
- Cần thực hiện đầy đủ chính sách bảo vệ dữ liệu trẻ em, quyền của phụ huynh và thời hạn lưu dữ liệu trước khi phát hành rộng.
