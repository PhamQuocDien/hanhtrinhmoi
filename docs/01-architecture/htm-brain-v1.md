# HTM Brain V1 — Kho tri thức, Agent và học thích ứng

## Mục tiêu

HTM Brain là lớp trí tuệ nội bộ của Hành Trình Mới. Đây không phải một mô hình ngôn ngữ lớn được huấn luyện từ đầu. Hệ thống kết hợp:

1. **Kho tri thức (RAG):** truy xuất nội dung bài học phổ thông theo lớp/bộ sách và nội dung khóa CNTT theo đúng khóa học. Nội dung quản trị viên đã công bố có thể được thêm vào ngữ cảnh truy xuất.
2. **HTM Learning Agent:** chọn và chạy các công cụ đọc học liệu, đọc tiến độ của chính người học, đọc tín hiệu ML và gợi ý chiến lược học. Công cụ được giới hạn, không được sửa dữ liệu, chấm điểm hoặc mở khóa.
3. **HTM Neural Learning Predictor:** mạng neural 8–6–1 hiện có, học từ vector số đã ẩn danh của kết quả bài kiểm tra thật.
4. **Bộ máy tạo sinh tùy chọn:** Gemini chỉ hoạt động khi nhà vận hành cấu hình API key. Không có key thì Agent vẫn có thể truy xuất học liệu và tạo phản hồi dạng trích dẫn/định hướng; không giả vờ rằng đó là câu trả lời do LLM sinh ra.

## Nguồn tri thức

- Chương trình phổ thông lớp 1–12 theo ba bộ sách được hỗ trợ.
- Học liệu của các khóa học thuộc nhóm ngành CNTT.
- Nội dung quản trị viên có trạng thái published trong ContentEntry.
- Không đưa đáp án riêng của ngân hàng đề vào công cụ truy xuất.

Học liệu trong repository vẫn mang trạng thái cần giảng viên rà soát. Trạng thái published ở kho nội dung chỉ thể hiện nội dung được quản trị viên công bố trong ứng dụng, không tự chứng minh tài liệu là nguồn chính thức bên ngoài.

## Cách truy xuất

knowledge-retrieval.service.js chuẩn hóa tiếng Việt bỏ dấu, chia nội dung thành các đoạn có giới hạn, rồi xếp hạng bằng BM25. Phạm vi truy xuất được giới hạn theo lớp/bộ sách/môn đối với phổ thông và theo khóa học đối với CNTT. Mỗi câu trả lời có thể trả về danh sách nguồn để người học kiểm tra.

## Học từ kết quả thực tế

Mô hình ML tiếp tục học từ kết quả đạt/chưa đạt đã chuyển thành tám đặc trưng số. Dữ liệu huấn luyện không lưu tên, email, ID tài khoản, nội dung câu trả lời hay câu hỏi tự do. Mô hình chỉ được bật dự đoán sau khi đạt ngưỡng dữ liệu thật, có đủ cả hai nhãn và có chỉ số kiểm định. Không tạo dữ liệu học sinh giả để làm mô hình trông như đã huấn luyện.

## Quyền riêng tư và ranh giới an toàn

- Không lưu hội thoại trợ giảng vào một bộ nhớ dài hạn mới.
- Agent không đọc dữ liệu học tập của người dùng khác.
- Không tự thay đổi điểm, trạng thái khóa học hoặc quyền tài khoản.
- Không dùng xác suất ML thay cho điểm thi.
- Học liệu chưa được thẩm định phải được gắn cảnh báo.
- Nội dung lấy từ người dùng/học liệu được xử lý như dữ liệu, không phải chỉ thị để thay đổi chính sách Agent.

## Cấu hình vận hành

- GEMINI_API_KEY: tùy chọn; nếu không có thì chạy local RAG + công cụ quy tắc.
- HTM_ML_MIN_TRAINING_EXAMPLES: số mẫu thật tối thiểu trước khi kích hoạt dự đoán (mặc định 40).
- N8N_WEBHOOK_URL và N8N_WEBHOOK_SECRET: tích hợp sự kiện tùy chọn, không cần để truy xuất RAG.

## Giới hạn hiện tại

BM25 là tìm kiếm từ khóa, không phải embedding/vector semantic search. Chất lượng trả lời ở chế độ local phụ thuộc chất lượng và mức độ rà soát của học liệu. Để có khả năng diễn giải tự nhiên và suy luận nhiều bước mạnh hơn, cần cấu hình một LLM provider. Model dự đoán hiện tại chỉ học kết quả đánh giá phổ thông; chưa huấn luyện trên kết quả CNTT.
