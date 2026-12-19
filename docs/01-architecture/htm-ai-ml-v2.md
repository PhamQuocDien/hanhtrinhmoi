# HTM AI / Machine Learning Architecture V2

## Mục tiêu

HTM Neural V2 là mô hình Machine Learning riêng của nền tảng Hành Trình Mới. Nó dự đoán mức sẵn sàng đạt bài kiểm tra kế tiếp để hỗ trợ đề xuất ôn tập. Đây là mô hình phân loại nhị phân chuyên biệt, không phải mô hình ngôn ngữ lớn (LLM).

## Các thành phần

1. **Trợ giảng ngôn ngữ** — Gemini vẫn là tùy chọn cho hội thoại và phản hồi tự luận; khi không được cấu hình, các cơ chế trợ giảng theo quy tắc hiện có tiếp tục hoạt động.
2. **HTM Neural V2** — mạng neural truyền thẳng 8–16–8–1, hai lớp ẩn dùng tanh và đầu ra sigmoid.
3. **Model registry** — collection `LearningMLModel` lưu trọng số V2, revision và chỉ số kiểm định dưới key `htm-mastery-predictor-v2`. Bản ghi V1 được giữ riêng.
4. **Training examples** — collection `LearningMLExample` lưu tám đặc trưng số đã chuẩn hóa, nhãn đạt/chưa đạt và thời gian hết hạn. Các ví dụ V1 tương thích cùng feature contract có thể được dùng lại.

## Hợp đồng đặc trưng

V2 tiếp tục sử dụng đúng tám đặc trưng số:

1. Điểm trung bình của tối đa 10 lần kiểm tra gần nhất trong khóa học đích.
2. Tỷ lệ lần kiểm tra đạt.
3. Số lần thử được chuẩn hóa về 0–1.
4. Tỷ lệ bài học đã hoàn thành trong khóa học.
5. Xu hướng điểm gần đây.
6. Độ mới của lần kiểm tra gần nhất.
7. Lớp học được chuẩn hóa về 0–1.
8. Cờ cho biết bài kiểm tra đích có phải bài kiểm tra bài học hay không.

Không có mã học sinh, tên, email, câu trả lời tự luận, nội dung câu hỏi hoặc ID tài khoản trong vector huấn luyện.

## Huấn luyện và đánh giá

- Cập nhật online sau khi backend đã lưu thành công kết quả bài kiểm tra.
- Huấn luyện lại khi đủ ít nhất 60 ví dụ thật theo mặc định và tập huấn luyện có cả nhãn đạt lẫn chưa đạt.
- Chia tập theo thứ tự thời gian 80/20 để giữ phần dữ liệu mới hơn làm tập kiểm định.
- Cân bằng trọng số hai nhãn để giảm ảnh hưởng của dữ liệu lệch lớp.
- Áp dụng L2 regularization và early stopping dựa trên Log Loss của tập kiểm định.
- Đánh giá Accuracy, Precision, Recall, F1, Balanced Accuracy và Log Loss.

Không tạo mẫu tổng hợp để lấp ngưỡng tối thiểu. Một mạng có nhiều tầng hơn không tự động có độ chính xác cao hơn; chất lượng phải được xác nhận bằng dữ liệu kiểm định thực tế.

## Luồng tích hợp

Sau khi người học nộp bài:
1. Backend xác thực đề và câu trả lời, chấm theo cơ chế hiện hành và lưu kết quả.
2. Backend tạo vector đặc trưng từ lịch sử học tập trước lần nộp bài và nhãn kết quả vừa xác minh.
3. HTM Neural V2 cập nhật trọng số online; lỗi ML không làm mất kết quả bài kiểm tra đã lưu.
4. API gợi ý học tập dùng mô hình đã qua kiểm định để ước lượng xác suất đạt và chọn chế độ ôn tập.
5. Khi mô hình chưa sẵn sàng, website hiển thị trạng thái tích lũy dữ liệu, không đưa ra xác suất giả.

## Quản trị

- `GET /api/admin/ai/ml-model` — trạng thái V2 và số liệu kiểm định.
- `POST /api/admin/ai/ml-model/retrain` — huấn luyện lại, chỉ qua middleware `requireAdmin`.
- `HTM_ML_MIN_TRAINING_EXAMPLES` — ngưỡng mẫu tối thiểu, mặc định 60.

## Ranh giới an toàn

Dự đoán của HTM Neural V2 chỉ là gợi ý tham khảo. Nó không thay điểm chấm, rubric, điều kiện đạt, quyền truy cập, tiến độ bắt buộc hoặc quyết định của giáo viên. Không đưa dữ liệu nhận dạng trẻ em vào tập huấn luyện; tuân thủ thời hạn lưu trữ của collection ví dụ ML. Gemini hoặc bất kỳ dịch vụ ngôn ngữ bên ngoài nào không phải điều kiện để mô hình ML chạy.
