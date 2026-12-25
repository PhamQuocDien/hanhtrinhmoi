'use strict';

const subjectLessonContent = require('./ute-subject-lesson-content');

// Curated self-study roadmaps for the 85 subjects in ute-subject-directory.js.
// These are project-authored learning plans, not official HCMUTE syllabi.
const SPECS = {
  'political-philosophy': {
    weeks: '4 tuần', prerequisite: 'Không yêu cầu; nên có kỹ năng đọc và ghi chú.',
    outcomes: ['Nắm các khái niệm triết học và thế giới quan duy vật biện chứng.', 'Phân tích được mối liên hệ và sự vận động của sự vật bằng lập luận có căn cứ.', 'Vận dụng phương pháp luận vào một tình huống học tập hoặc đời sống.'],
    phases: [
      ['Nhập môn triết học', ['Triết học và vấn đề cơ bản của triết học', 'Chủ nghĩa duy vật và chủ nghĩa duy tâm', 'Phép biện chứng và tư duy siêu hình'], 'Lập bảng so sánh các trường phái và nêu ví dụ minh họa.', 'Bảng thuật ngữ và sơ đồ khái quát chương mở đầu.'],
      ['Chủ nghĩa duy vật biện chứng', ['Vật chất, ý thức và mối quan hệ giữa chúng', 'Nguồn gốc, bản chất và kết cấu của ý thức', 'Nguyên lý về mối liên hệ phổ biến và sự phát triển'], 'Phân tích một hiện tượng dưới góc nhìn quan hệ và phát triển.', 'Bài phân tích ngắn có luận điểm và ví dụ.'],
      ['Các quy luật và nhận thức', ['Quy luật lượng – chất và bước nhảy', 'Quy luật mâu thuẫn và phủ định của phủ định', 'Thực tiễn, nhận thức và chân lý'], 'Giải một tình huống học tập bằng các quy luật và nguyên tắc nhận thức.', 'Bộ sơ đồ quy luật kèm ví dụ tự xây dựng.'],
      ['Phương pháp luận và tổng kết', ['Các cặp phạm trù cơ bản của phép biện chứng', 'Quan điểm toàn diện, lịch sử – cụ thể và phát triển', 'Ôn tập khái niệm, luận điểm và lập luận'], 'Viết bài vận dụng phương pháp luận vào một vấn đề thực tế.', 'Bài tổng hợp và đề tự kiểm tra cuối môn.']
    ],
    capstone: 'Hồ sơ phân tích một vấn đề thực tiễn bằng ít nhất hai nguyên lý hoặc quy luật đã học.',
    assessment: ['Trắc nghiệm thuật ngữ và khái niệm: 30%.', 'Câu hỏi giải thích – phân biệt: 30%.', 'Bài phân tích tình huống và lập luận: 40%.']
  },
  'political-economics': {
    weeks: '4 tuần', prerequisite: 'Đọc hiểu văn bản học thuật và kiến thức toán cơ bản.',
    outcomes: ['Hiểu hàng hóa, tiền tệ, giá trị và các quy luật kinh tế cơ bản.', 'Giải thích được vận động của tư bản, thị trường và quan hệ lợi ích.', 'Đọc một tình huống kinh tế bằng khái niệm phù hợp, tránh suy diễn.'],
    phases: [
      ['Cơ sở của kinh tế chính trị', ['Đối tượng, phương pháp và chức năng của kinh tế chính trị', 'Sản xuất hàng hóa và hai thuộc tính của hàng hóa', 'Lao động cụ thể, lao động trừu tượng và lượng giá trị'], 'Phân tích một sản phẩm quen thuộc theo giá trị sử dụng và giá trị.', 'Bản đồ khái niệm hàng hóa – lao động – giá trị.'],
      ['Tiền tệ và thị trường', ['Nguồn gốc, bản chất và chức năng của tiền tệ', 'Quy luật giá trị và tác động của quy luật giá trị', 'Cạnh tranh, cung cầu và biến động giá'], 'Dùng ví dụ thị trường để giải thích biến động giá và cạnh tranh.', 'Bài phân tích tình huống cung – cầu.'],
      ['Tư bản và giá trị thặng dư', ['Công thức chung của tư bản và hàng hóa sức lao động', 'Quá trình sản xuất giá trị thặng dư', 'Tư bản bất biến, tư bản khả biến và tỷ suất giá trị thặng dư'], 'Làm bài tập khái niệm và tính toán đơn giản theo dữ kiện giả định.', 'Bộ bài tập có lời giải và bảng thuật ngữ.'],
      ['Tích lũy và kinh tế hiện đại', ['Tích lũy tư bản và các hình thức biểu hiện', 'Các hình thức tư bản và lợi nhuận', 'Liên hệ quy luật kinh tế với bối cảnh đương đại'], 'Viết bài phân tích có dẫn chứng, chỉ rõ giới hạn của ví dụ.', 'Bài tổng kết học phần và đề tự kiểm tra.']
    ],
    capstone: 'Bài phân tích một thị trường hoặc sản phẩm, sử dụng đúng các khái niệm hàng hóa, giá cả, cạnh tranh và lợi ích.',
    assessment: ['Khái niệm và thuật ngữ: 25%.', 'Bài tập và câu hỏi vận dụng: 35%.', 'Phân tích tình huống: 40%.']
  },
  'scientific-socialism': {
    weeks: '4 tuần', prerequisite: 'Nắm kiến thức lý luận chính trị đại cương; đối chiếu đề cương lớp đang học.',
    outcomes: ['Hệ thống hóa đối tượng, phương pháp và các phạm trù cơ bản của CNXHKH.', 'Giải thích được những vấn đề về thời kỳ quá độ, cơ cấu xã hội và dân chủ.', 'Trình bày có cấu trúc về gia đình, dân tộc, tôn giáo và vai trò của nhà nước.'],
    phases: [
      ['Nhập môn và hình thành học thuyết', ['Đối tượng, phương pháp và ý nghĩa nghiên cứu CNXHKH', 'Điều kiện kinh tế – xã hội và tiền đề tư tưởng', 'Vai trò của C. Mác, Ph. Ăngghen và V. I. Lênin'], 'Lập sơ đồ nguồn gốc, đối tượng và phương pháp nghiên cứu.', 'Sơ đồ hệ thống chương mở đầu.'],
      ['Sứ mệnh và thời kỳ quá độ', ['Giai cấp công nhân và sứ mệnh lịch sử', 'Cách mạng xã hội chủ nghĩa và các giai đoạn phát triển', 'Đặc điểm, bản chất và phương hướng của thời kỳ quá độ'], 'Phân loại luận điểm và ghép luận điểm với ví dụ minh họa.', 'Bảng so sánh các khái niệm cốt lõi.'],
      ['Cơ cấu xã hội và dân chủ', ['Cơ cấu xã hội – giai cấp trong thời kỳ quá độ', 'Liên minh giai cấp, tầng lớp và vấn đề dân tộc', 'Dân chủ xã hội chủ nghĩa và nhà nước xã hội chủ nghĩa'], 'Phân tích một tình huống xã hội theo đúng phạm trù của bài học.', 'Bản đồ quan hệ khái niệm và bài tự luận ngắn.'],
      ['Các vấn đề xã hội và ôn tập', ['Vấn đề tôn giáo trong thời kỳ quá độ', 'Vấn đề gia đình và xây dựng gia đình trong bối cảnh mới', 'Hệ thống hóa luận điểm, khái niệm và câu hỏi vận dụng'], 'Tạo đề ôn tập theo chương và viết câu trả lời có luận điểm – luận cứ.', 'Hồ sơ ôn tập 7 chương và bài đánh giá tổng hợp.']
    ],
    capstone: 'Bản đồ kiến thức 7 chương kèm bài tự luận liên hệ một vấn đề xã hội, dùng đúng thuật ngữ và luận điểm.',
    assessment: ['Nhận biết và hiểu khái niệm: 30%.', 'Phân biệt, giải thích luận điểm: 30%.', 'Vận dụng và tự luận: 40%.']
  },
  'ho-chi-minh-thought': {
    weeks: '4 tuần', prerequisite: 'Kỹ năng đọc tài liệu lịch sử và ghi nhớ theo chủ đề.',
    outcomes: ['Nhận diện các cơ sở hình thành và quá trình phát triển tư tưởng Hồ Chí Minh.', 'Trình bày được các hệ thống quan điểm lớn theo chủ đề.', 'Vận dụng quan điểm phù hợp để phân tích tình huống học tập và công dân.'],
    phases: [
      ['Cơ sở và quá trình hình thành', ['Khái niệm, đối tượng và phương pháp nghiên cứu', 'Cơ sở thực tiễn và lý luận hình thành tư tưởng', 'Các giai đoạn phát triển tư tưởng Hồ Chí Minh'], 'Lập dòng thời gian và phân loại các yếu tố hình thành.', 'Timeline có chú giải và bảng thuật ngữ.'],
      ['Độc lập dân tộc và chủ nghĩa xã hội', ['Tư tưởng về độc lập dân tộc', 'Mối quan hệ giữa độc lập dân tộc và chủ nghĩa xã hội', 'Quan điểm về Đảng và nhà nước'], 'Phân tích luận điểm theo bối cảnh lịch sử và ý nghĩa.', 'Bài giải thích luận điểm có dẫn chứng.'],
      ['Đại đoàn kết và văn hóa', ['Đại đoàn kết dân tộc và đoàn kết quốc tế', 'Dân chủ, nhà nước của dân, do dân, vì dân', 'Văn hóa, đạo đức và con người'], 'Liên hệ một hoạt động cộng đồng bằng các nguyên tắc đã học.', 'Bảng hệ thống quan điểm và ví dụ.'],
      ['Đạo đức, phong cách và vận dụng', ['Các chuẩn mực đạo đức cách mạng', 'Phong cách tư duy, làm việc và ứng xử', 'Ôn tập theo chủ đề và luyện câu hỏi tình huống'], 'Viết kế hoạch rèn luyện cá nhân gắn với một chuẩn mực cụ thể.', 'Bài vận dụng tổng hợp và bộ câu hỏi tự kiểm tra.']
    ],
    capstone: 'Bài trình bày một chủ đề tư tưởng, nêu bối cảnh, luận điểm chính, ý nghĩa và một liên hệ có căn cứ.',
    assessment: ['Nhận biết khái niệm và mốc nội dung: 25%.', 'Giải thích, phân biệt quan điểm: 35%.', 'Tình huống và bài liên hệ: 40%.']
  },
  'party-history': {
    weeks: '3–4 tuần', prerequisite: 'Kỹ năng đọc dòng thời gian và nhận diện bối cảnh lịch sử.',
    outcomes: ['Sắp xếp được các giai đoạn lịch sử theo mốc và bối cảnh.', 'Giải thích được đường lối, quyết sách và kết quả ở mức khái quát.', 'Viết được câu trả lời lịch sử có mốc, sự kiện và ý nghĩa.'],
    phases: [
      ['Bối cảnh và sự ra đời', ['Việt Nam và thế giới cuối thế kỷ XIX – đầu thế kỷ XX', 'Các phong trào yêu nước trước khi Đảng ra đời', 'Sự thành lập Đảng và cương lĩnh chính trị đầu tiên'], 'Lập timeline các sự kiện và xác định quan hệ nguyên nhân – kết quả.', 'Dòng thời gian giai đoạn hình thành.'],
      ['Đấu tranh giành chính quyền', ['Đường lối cách mạng trong giai đoạn 1930–1945', 'Các phong trào cách mạng và chuyển hướng chiến lược', 'Cách mạng Tháng Tám và việc thành lập nhà nước mới'], 'Phân tích một bước ngoặt với bối cảnh, chủ trương và kết quả.', 'Bảng sự kiện – chủ trương – ý nghĩa.'],
      ['Kháng chiến và thống nhất', ['Đường lối kháng chiến và xây dựng hậu phương', 'Các bước phát triển của cuộc kháng chiến', 'Giải phóng miền Nam và thống nhất đất nước'], 'So sánh bối cảnh và nhiệm vụ của các giai đoạn.', 'Sơ đồ tiến trình lịch sử giai đoạn 1945–1975.'],
      ['Đổi mới và tổng kết', ['Đất nước sau 1975 và những vấn đề đặt ra', 'Đường lối đổi mới và các thành tựu, hạn chế', 'Bài học kinh nghiệm và phương pháp ôn tập lịch sử'], 'Viết câu trả lời tổng hợp sử dụng mốc thời gian chính xác.', 'Hồ sơ timeline và đề tự đánh giá cuối môn.']
    ],
    capstone: 'Timeline có chú giải cho các giai đoạn chính, kèm bài phân tích một quyết sách lịch sử.',
    assessment: ['Mốc thời gian và sự kiện: 30%.', 'Bối cảnh, đường lối và diễn biến: 35%.', 'Ý nghĩa và bài học lịch sử: 35%.']
  },
  'general-law': {
    weeks: '3 tuần', prerequisite: 'Không yêu cầu; cần kỹ năng đọc tình huống.',
    outcomes: ['Hiểu khái niệm cơ bản về nhà nước, pháp luật và quy phạm pháp luật.', 'Nhận diện quan hệ pháp luật, vi phạm và trách nhiệm pháp lý.', 'Biết tìm văn bản pháp luật chính thống và phân tích tình huống ở mức nhập môn.'],
    phases: [
      ['Nhà nước và pháp luật', ['Nguồn gốc, bản chất và chức năng của nhà nước', 'Nguồn gốc, bản chất và vai trò của pháp luật', 'Quy phạm pháp luật và văn bản quy phạm pháp luật'], 'Phân loại ví dụ thành quy tắc pháp luật, quy tắc đạo đức và nội quy.', 'Bảng thuật ngữ nhà nước – pháp luật.'],
      ['Quan hệ và thực hiện pháp luật', ['Quan hệ pháp luật và các yếu tố cấu thành', 'Thực hiện pháp luật và áp dụng pháp luật', 'Vi phạm pháp luật và các loại trách nhiệm'], 'Phân tích tình huống giả định để xác định chủ thể, hành vi và trách nhiệm.', 'Phiếu phân tích tình huống.'],
      ['Các ngành luật cơ bản', ['Khái quát luật hiến pháp và luật hành chính', 'Khái quát luật dân sự và luật lao động', 'Khái quát luật hình sự và pháp luật kinh doanh'], 'Tìm văn bản hiện hành trên nguồn chính thống cho một tình huống.', 'Danh mục văn bản kèm ghi chú phạm vi áp dụng.'],
      ['Ứng dụng pháp luật và tổng kết', ['Quyền, nghĩa vụ và trách nhiệm của công dân', 'Kỹ năng tra cứu, đọc điều khoản và xác định hiệu lực', 'Ôn tập và giải quyết tình huống tổng hợp'], 'Trình bày cách tra cứu một vấn đề, nêu rõ ngày tra cứu và văn bản.', 'Bài tập tình huống và checklist tra cứu pháp luật.']
    ],
    capstone: 'Hồ sơ phân tích một tình huống pháp lý đơn giản với nguồn văn bản chính thống và ngày tra cứu.',
    assessment: ['Khái niệm và cấu trúc pháp luật: 30%.', 'Nhận diện ngành luật và trách nhiệm: 30%.', 'Phân tích tình huống, tra cứu văn bản: 40%.']
  },
  'algebra': {
    weeks: '4 tuần', prerequisite: 'Ôn số thực, phân thức và biến đổi đại số phổ thông.',
    outcomes: ['Thực hiện chính xác phép biến đổi đại số và giải hệ phương trình.', 'Hiểu vector, ma trận và các phép toán liên quan.', 'Chọn phương pháp giải phù hợp và kiểm tra kết quả.'],
    phases: [
      ['Ôn nền tảng và biểu thức', ['Tập hợp số, biểu thức và phép biến đổi', 'Phương trình, bất phương trình và hệ phương trình', 'Số phức và biểu diễn đại số nếu thuộc đề cương'], 'Giải bộ bài tập biến đổi có bước kiểm tra điều kiện.', 'Bộ lời giải chuẩn hóa từng bước.'],
      ['Vector và không gian', ['Vector, tổ hợp tuyến tính và độc lập tuyến tính', 'Không gian vector, cơ sở và số chiều', 'Tọa độ và phép biến đổi cơ sở'], 'Kiểm tra độc lập tuyến tính và tìm cơ sở cho tập vector.', 'Bài giải vector và bảng công thức.'],
      ['Ma trận và hệ tuyến tính', ['Phép toán ma trận và ma trận nghịch đảo', 'Định thức và hạng ma trận', 'Giải hệ phương trình tuyến tính bằng khử Gauss'], 'Giải các hệ có nghiệm duy nhất, vô số nghiệm và vô nghiệm.', 'Bộ bài tập ma trận có kiểm chứng.'],
      ['Ứng dụng và ôn tập', ['Ánh xạ tuyến tính và biểu diễn ma trận', 'Ứng dụng đại số trong mô hình dữ liệu đơn giản', 'Chiến lược giải bài và lỗi thường gặp'], 'Mô hình hóa một bài toán nhỏ bằng hệ tuyến tính.', 'Đề tổng hợp và bảng lỗi cần tránh.']
    ],
    capstone: 'Giải một bài toán mô hình hóa bằng ma trận/hệ tuyến tính, trình bày giả thiết và kiểm tra nghiệm.',
    assessment: ['Tính toán và biến đổi: 35%.', 'Lập luận và phương pháp giải: 35%.', 'Bài toán tổng hợp: 30%.']
  },
  'calculus-1': {
    weeks: '4–5 tuần', prerequisite: 'Đại số, hàm số, lượng giác và giới hạn ở mức phổ thông.',
    outcomes: ['Tính giới hạn, đạo hàm và tích phân cơ bản.', 'Hiểu ý nghĩa hình học và ứng dụng của đạo hàm, tích phân.', 'Chọn đúng định lý và công thức theo dạng bài.'],
    phases: [
      ['Hàm số và giới hạn', ['Ôn hàm số, miền xác định và đồ thị', 'Giới hạn dãy số và hàm số', 'Tính liên tục và các định lý cơ bản'], 'Tính giới hạn theo biến đổi đại số và định lý phù hợp.', 'Bảng dạng giới hạn và phương pháp xử lý.'],
      ['Đạo hàm', ['Định nghĩa đạo hàm và ý nghĩa hình học', 'Quy tắc tính đạo hàm và đạo hàm hàm hợp', 'Vi phân và đạo hàm cấp cao'], 'Giải bài tập đạo hàm và kiểm tra bằng biểu thức tương đương.', 'Bộ bài tập đạo hàm có lời giải.'],
      ['Ứng dụng đạo hàm và tích phân', ['Khảo sát hàm số và cực trị', 'Nguyên hàm và phương pháp tính tích phân', 'Tích phân xác định và ứng dụng diện tích'], 'Giải bài toán tối ưu hoặc diện tích có mô hình hóa.', 'Bài toán ứng dụng có lời giải đầy đủ.'],
      ['Tổng hợp và chiến lược giải', ['Tích phân suy rộng nếu thuộc phạm vi học phần', 'Nhận dạng dạng bài và lựa chọn công cụ', 'Ôn tập liên kết giới hạn – đạo hàm – tích phân'], 'Làm đề hỗn hợp có giới hạn thời gian và phân tích lỗi.', 'Bộ công thức cá nhân và đề tổng hợp.']
    ],
    capstone: 'Giải một bài toán ứng dụng đạo hàm/tích phân, nêu rõ mô hình, điều kiện và diễn giải kết quả.',
    assessment: ['Giới hạn và liên tục: 20%.', 'Đạo hàm và ứng dụng: 35%.', 'Tích phân và bài toán tổng hợp: 45%.']
  },
  'calculus-2': {
    weeks: '4–5 tuần', prerequisite: 'Hoàn thành Giải tích 1 và nắm đạo hàm, tích phân một biến.',
    outcomes: ['Nắm các chủ đề giải tích nâng cao theo đề cương như chuỗi và hàm nhiều biến.', 'Tính đạo hàm riêng, tích phân nhiều lớp hoặc chuỗi ở mức học phần.', 'Diễn giải điều kiện hội tụ và áp dụng phương pháp giải phù hợp.'],
    phases: [
      ['Chuỗi và hội tụ', ['Dãy số và tiêu chuẩn hội tụ', 'Chuỗi số và các tiêu chuẩn hội tụ thường dùng', 'Chuỗi lũy thừa và miền hội tụ'], 'Phân loại chuỗi và chứng minh hội tụ/phân kỳ bằng tiêu chuẩn phù hợp.', 'Bảng so sánh tiêu chuẩn hội tụ.'],
      ['Hàm nhiều biến', ['Hàm hai biến và miền xác định', 'Giới hạn, liên tục và đạo hàm riêng', 'Vi phân toàn phần và quy tắc dây chuyền'], 'Tính đạo hàm riêng và phân tích biến thiên của hàm.', 'Bộ bài tập đạo hàm riêng.'],
      ['Cực trị và tích phân nhiều biến', ['Cực trị tự do và có điều kiện', 'Tích phân kép và đổi thứ tự tích phân', 'Tích phân ba lớp hoặc ứng dụng theo đề cương'], 'Giải một bài toán cực trị hoặc tích phân miền phẳng.', 'Bài giải ứng dụng có hình miền tích phân.'],
      ['Chủ đề bổ sung và tổng kết', ['Đổi biến và tọa độ thích hợp', 'Ứng dụng giải tích trong mô hình kỹ thuật', 'Ôn tập liên kết chuỗi và hàm nhiều biến'], 'Giải đề liên chương, ghi lại điều kiện áp dụng công thức.', 'Đề tổng hợp và sổ tay phương pháp.']
    ],
    capstone: 'Mô hình hóa một bài toán nhiều biến hoặc chuỗi, trình bày điều kiện và giải thích phương pháp.',
    assessment: ['Chuỗi và hội tụ: 30%.', 'Đạo hàm nhiều biến và cực trị: 35%.', 'Tích phân nhiều biến/ứng dụng: 35%.']
  },
  'applied-statistics': {
    weeks: '4 tuần', prerequisite: 'Đại số cơ bản; biết đọc bảng và biểu đồ.',
    outcomes: ['Tóm tắt dữ liệu bằng thống kê mô tả và trực quan hóa.', 'Hiểu xác suất, phân phối và lấy mẫu.', 'Thực hiện ước lượng, kiểm định cơ bản và diễn giải kết quả thận trọng.'],
    phases: [
      ['Mô tả dữ liệu', ['Tổng thể, mẫu, biến và thang đo', 'Bảng tần số, biểu đồ và phân phối', 'Trung bình, trung vị, phương sai và độ lệch chuẩn'], 'Tóm tắt bộ dữ liệu nhỏ và chọn biểu đồ phù hợp.', 'Báo cáo thống kê mô tả.'],
      ['Xác suất và biến ngẫu nhiên', ['Quy tắc xác suất và xác suất có điều kiện', 'Biến ngẫu nhiên rời rạc và liên tục', 'Các phân phối thường gặp và kỳ vọng'], 'Tính xác suất theo tình huống lấy mẫu và phân phối.', 'Bộ bài tập xác suất có diễn giải.'],
      ['Lấy mẫu và suy luận', ['Phân phối mẫu và định lý giới hạn trung tâm', 'Ước lượng điểm và khoảng tin cậy', 'Kiểm định giả thuyết và p-value'], 'Thực hiện kiểm định mẫu và viết kết luận đúng ngôn ngữ thống kê.', 'Bảng kết quả suy luận thống kê.'],
      ['Phân tích dữ liệu ứng dụng', ['Tương quan và hồi quy tuyến tính nhập môn', 'Đọc kết quả và nhận diện giới hạn dữ liệu', 'Thiết kế báo cáo và trình bày kết luận'], 'Phân tích bộ dữ liệu thực hành bằng bảng tính hoặc Python.', 'Báo cáo phân tích dữ liệu có biểu đồ và kết luận.']
    ],
    capstone: 'Báo cáo phân tích một bộ dữ liệu nhỏ: câu hỏi, phương pháp, kết quả, giới hạn và kết luận.',
    assessment: ['Thống kê mô tả và xác suất: 30%.', 'Suy luận thống kê: 35%.', 'Phân tích và báo cáo: 35%.']
  },
  'discrete-mathematics': {
    weeks: '4 tuần', prerequisite: 'Đại số cơ bản và tư duy lập luận.',
    outcomes: ['Sử dụng logic mệnh đề, vị từ và kỹ thuật chứng minh.', 'Phân tích tập hợp, quan hệ, hàm, đếm và truy hồi.', 'Mô hình hóa đồ thị và cấu trúc rời rạc trong CNTT.'],
    phases: [
      ['Logic và chứng minh', ['Mệnh đề, phép toán logic và bảng chân trị', 'Logic vị từ và lượng từ', 'Các phương pháp chứng minh trực tiếp, phản chứng và quy nạp'], 'Chứng minh một tập hợp mệnh đề và kiểm tra tính tương đương.', 'Bộ chứng minh có chú giải.'],
      ['Tập hợp, quan hệ và hàm', ['Phép toán tập hợp và tích Descartes', 'Quan hệ tương đương, thứ tự và bao đóng', 'Hàm, đơn ánh, toàn ánh và song ánh'], 'Phân tích tính chất của quan hệ trên tập hữu hạn.', 'Bảng quan hệ và sơ đồ ánh xạ.'],
      ['Tổ hợp và truy hồi', ['Quy tắc cộng, nhân và nguyên lý Dirichlet', 'Hoán vị, chỉnh hợp, tổ hợp và nhị thức Newton', 'Hệ thức truy hồi và giải bài toán đếm'], 'Xây dựng công thức đếm và giải truy hồi đơn giản.', 'Bộ bài tập tổ hợp – truy hồi.'],
      ['Đồ thị và ứng dụng CNTT', ['Đồ thị, đường đi, chu trình và liên thông', 'Cây, cây khung và duyệt đồ thị', 'Ứng dụng đồ thị trong mạng và thuật toán'], 'Mô hình hóa một mạng nhỏ và tìm đường đi/cây bao trùm.', 'Bài toán đồ thị kèm lời giải và mã giả.']
    ],
    capstone: 'Mô hình hóa bài toán mạng hoặc phụ thuộc công việc bằng đồ thị, trình bày thuật toán và chứng minh cơ bản.',
    assessment: ['Logic và chứng minh: 25%.', 'Quan hệ, tổ hợp và truy hồi: 40%.', 'Đồ thị và ứng dụng: 35%.']
  },
  'general-physics': {
    weeks: '3–4 tuần', prerequisite: 'Toán phổ thông, vector và đổi đơn vị.',
    outcomes: ['Hiểu các đại lượng vật lý, đơn vị và nguyên lý cơ bản theo đề cương.', 'Giải bài tập định lượng với công thức và đơn vị đúng.', 'Liên hệ hiện tượng vật lý với hệ thống kỹ thuật thông dụng.'],
    phases: [
      ['Đo lường và cơ học', ['Đại lượng, đơn vị SI và sai số đo', 'Động học chất điểm và các định luật Newton', 'Công, năng lượng và động lượng'], 'Giải bài toán chuyển động và kiểm tra thứ nguyên.', 'Bảng công thức cơ học kèm ví dụ.'],
      ['Dao động, sóng và nhiệt', ['Dao động cơ và con lắc', 'Sóng cơ, giao thoa và các đại lượng sóng', 'Nhiệt học và các nguyên lý cơ bản'], 'Phân tích một hiện tượng dao động/sóng bằng dữ liệu giả định.', 'Báo cáo bài tập có đồ thị.'],
      ['Điện và từ', ['Điện tích, điện trường và điện thế', 'Dòng điện, mạch điện và định luật cơ bản', 'Từ trường và cảm ứng điện từ'], 'Tính toán mạch đơn giản và giải thích đại lượng vật lý.', 'Sơ đồ mạch và bài giải có đơn vị.'],
      ['Quang học và tổng hợp', ['Quang hình học và các hiện tượng cơ bản', 'Chọn mô hình vật lý cho tình huống thực tế', 'Ôn tập công thức, đơn vị và sai số'], 'Giải đề tổng hợp và tự kiểm tra thứ nguyên, dấu và đơn vị.', 'Đề tổng hợp và sổ tay công thức.']
    ],
    capstone: 'Báo cáo giải thích một hiện tượng vật lý/kỹ thuật bằng mô hình, công thức, dữ liệu và sai số.',
    assessment: ['Hiểu khái niệm và đơn vị: 25%.', 'Bài toán định lượng: 45%.', 'Phân tích hiện tượng: 30%.']
  },
  'physics-lab': {
    weeks: '2–3 tuần', prerequisite: 'Đã học hoặc đang học Vật lý đại cương; tuân thủ an toàn phòng thí nghiệm.',
    outcomes: ['Sử dụng đúng dụng cụ đo trong phạm vi bài thực hành.', 'Ghi dữ liệu, tính sai số và biểu diễn kết quả.', 'Viết báo cáo thí nghiệm có phương pháp, số liệu và nhận xét.'],
    phases: [
      ['An toàn và đo lường', ['Nội quy, an toàn và kiểm tra dụng cụ', 'Độ chia, độ chính xác và sai số dụng cụ', 'Phép đo trực tiếp và gián tiếp'], 'Thực hành ghi số liệu mẫu và xác định sai số.', 'Phiếu chuẩn bị và bảng dữ liệu đo.'],
      ['Thí nghiệm cơ học', ['Đo chiều dài, thời gian và khối lượng', 'Khảo sát chuyển động hoặc dao động', 'Xử lý số liệu và đường biểu diễn'], 'Lặp phép đo và so sánh độ phân tán kết quả.', 'Bảng số liệu và đồ thị thí nghiệm.'],
      ['Thí nghiệm điện – quang', ['Đo đại lượng điện trong mạch an toàn điện áp thấp', 'Khảo sát một hiện tượng quang học', 'Đối chiếu thực nghiệm với mô hình lý thuyết'], 'Lập bảng đo, vẽ đồ thị và nhận xét sai khác.', 'Báo cáo thí nghiệm có kết quả.'],
      ['Báo cáo và đánh giá', ['Ước lượng sai số và chữ số có nghĩa', 'Cấu trúc báo cáo và cách trình bày hình/bảng', 'Đánh giá độ tin cậy và nguồn sai số'], 'Rà soát một báo cáo theo checklist và sửa lỗi.', 'Báo cáo hoàn chỉnh kèm phụ lục dữ liệu.']
    ],
    capstone: 'Một báo cáo thí nghiệm hoàn chỉnh, giữ lại dữ liệu gốc, phép tính sai số và nhận xét trung thực.',
    assessment: ['Chuẩn bị và an toàn: 20%.', 'Thao tác, ghi số liệu: 35%.', 'Phân tích sai số và báo cáo: 45%.']
  },
  'basic-electronics': {
    weeks: '3–4 tuần', prerequisite: 'Vật lý điện cơ bản, định luật Ohm và toán đại số.',
    outcomes: ['Nhận diện linh kiện và đọc thông số cơ bản.', 'Phân tích mạch điện tử một chiều nhập môn.', 'Hiểu chức năng diode, transistor và mạch khuếch đại cơ bản.'],
    phases: [
      ['Nền tảng mạch điện', ['Điện áp, dòng điện, điện trở và công suất', 'Định luật Ohm và các định luật Kirchhoff', 'Đọc sơ đồ và quy ước ký hiệu linh kiện'], 'Tính mạch điện trở nối tiếp/song song và kiểm tra công suất.', 'Bộ bài tập phân tích mạch DC.'],
      ['Linh kiện bán dẫn', ['Cấu tạo và đặc tuyến diode', 'Mạch chỉnh lưu và lọc nguồn cơ bản', 'Transistor BJT/MOSFET ở mức khái niệm nhập môn'], 'Phân tích trạng thái hoạt động của linh kiện qua sơ đồ.', 'Bảng so sánh linh kiện và mạch mẫu.'],
      ['Mạch tương tự và số', ['Transistor như công tắc và khuếch đại', 'Op-amp và một số cấu hình cơ bản', 'Cổng logic và tín hiệu số nhập môn'], 'Mô phỏng một mạch an toàn bằng phần mềm phù hợp.', 'Tệp mô phỏng và giải thích hoạt động.'],
      ['Thiết kế và kiểm tra', ['Nguồn, cảm biến và mạch giao tiếp đơn giản', 'Đọc datasheet và giới hạn linh kiện', 'Quy tắc an toàn khi cấp nguồn và đo mạch'], 'Thiết kế sơ đồ nguyên lý mạch cảm biến đơn giản.', 'Sơ đồ mạch, BOM và checklist kiểm tra.']
    ],
    capstone: 'Thiết kế trên mô phỏng một mạch cảm biến/đèn báo điện áp thấp, kèm sơ đồ và giải thích linh kiện.',
    assessment: ['Lý thuyết và linh kiện: 30%.', 'Phân tích mạch: 35%.', 'Thiết kế và giải thích: 35%.']
  },
  'basic-electronics-practice': {
    weeks: '2–3 tuần', prerequisite: 'Đã học Điện tử căn bản và biết quy tắc an toàn điện.',
    outcomes: ['Nhận diện linh kiện và sử dụng đồng hồ đo đúng cách.', 'Lắp ráp và kiểm tra mạch điện áp thấp theo sơ đồ.', 'Ghi nhận lỗi, khoanh vùng nguyên nhân và lập báo cáo.'],
    phases: [
      ['Dụng cụ và thao tác', ['Nhận diện breadboard, nguồn DC và đồng hồ đo', 'Đọc mã linh kiện và kiểm tra linh kiện', 'Quy trình ngắt nguồn trước khi thay đổi mạch'], 'Thực hành đo linh kiện thụ động ở trạng thái an toàn.', 'Phiếu kiểm tra dụng cụ và linh kiện.'],
      ['Lắp ráp mạch cơ bản', ['Lắp mạch LED và điện trở hạn dòng', 'Lắp mạch chia áp và đo điện áp nút', 'Đối chiếu sơ đồ với bố trí thực tế'], 'Lắp mạch DC điện áp thấp và đo các điểm kiểm tra.', 'Ảnh/sơ đồ mạch và bảng đo.'],
      ['Mạch bán dẫn và cảm biến', ['Lắp mạch diode chỉnh lưu ở mức an toàn', 'Dùng transistor điều khiển tải nhỏ', 'Đọc tín hiệu cảm biến và xử lý kết nối'], 'Lắp mạch cảm biến/đèn báo theo sơ đồ đã duyệt.', 'Mạch hoạt động và bảng kiểm tra.'],
      ['Debug và báo cáo', ['Nhận diện lỗi hở mạch, chập và sai cực', 'Đo kiểm có hệ thống và thay đổi từng yếu tố', 'Viết báo cáo thực hành và rút kinh nghiệm'], 'Tìm và khắc phục lỗi được cài trong mạch mô phỏng hoặc mạch điện áp thấp.', 'Hồ sơ thực hành và biên bản debug.']
    ],
    capstone: 'Lắp và kiểm tra một mạch điện áp thấp, có sơ đồ, bảng đo, ảnh sản phẩm và nhật ký lỗi.',
    assessment: ['An toàn và chuẩn bị: 20%.', 'Lắp ráp, đo kiểm: 45%.', 'Debug và báo cáo: 35%.']
  },
  'intro-programming': {
    weeks: '4 tuần', prerequisite: 'Không yêu cầu; cần tư duy logic và khả năng làm việc với máy tính.',
    outcomes: ['Viết chương trình dùng biến, kiểu dữ liệu, điều kiện, vòng lặp và hàm.', 'Phân rã bài toán thành thuật toán và kiểm thử bằng dữ liệu.', 'Đọc lỗi, sửa lỗi và trình bày lời giải rõ ràng.'],
    phases: [
      ['Tư duy thuật toán và công cụ', ['Quy trình giải bài toán và pseudocode', 'Biến, hằng, kiểu dữ liệu và nhập/xuất', 'Toán tử và biểu thức'], 'Viết thuật toán cho bài toán tính toán đời sống.', 'Bộ pseudocode và chương trình đầu tiên.'],
      ['Rẽ nhánh và lặp', ['Cấu trúc if/else và điều kiện logic', 'Vòng lặp for/while và điều khiển vòng lặp', 'Lồng cấu trúc và kiểm tra biên'], 'Giải bài tập phân loại, tính tổng và xử lý dãy.', 'Bộ chương trình có test mẫu.'],
      ['Hàm và cấu trúc dữ liệu', ['Hàm, tham số, giá trị trả về và phạm vi biến', 'Mảng/list và thao tác duyệt dữ liệu', 'Chuỗi và xử lý dữ liệu đầu vào'], 'Tách chương trình thành hàm và kiểm thử từng hàm.', 'Ứng dụng console nhỏ có cấu trúc hàm.'],
      ['Debug và mini project', ['Đọc thông báo lỗi và debug có hệ thống', 'Kiểm thử trường hợp thường, biên và bất thường', 'Tổ chức mã, chú thích và hướng dẫn chạy'], 'Xây dựng ứng dụng quản lý danh sách hoặc tính toán.', 'Mini project, source code và README.']
    ],
    capstone: 'Ứng dụng console giải quyết một bài toán cụ thể, có phân rã chức năng, kiểm thử và hướng dẫn sử dụng.',
    assessment: ['Khái niệm và đọc mã: 20%.', 'Bài tập thuật toán: 40%.', 'Mini project và kiểm thử: 40%.']
  },
  'programming-techniques': {
    weeks: '4 tuần', prerequisite: 'Đã biết ít nhất một ngôn ngữ lập trình và cấu trúc điều khiển.',
    outcomes: ['Viết mã có cấu trúc, dễ đọc và dễ bảo trì.', 'Sử dụng hàm, cấu trúc dữ liệu và kỹ thuật xử lý lỗi phù hợp.', 'Debug, kiểm thử và cải tiến chương trình dựa trên tiêu chí rõ ràng.'],
    phases: [
      ['Tổ chức chương trình', ['Phân rã yêu cầu và thiết kế thuật toán', 'Hàm, module và nguyên tắc một trách nhiệm', 'Quy ước đặt tên, định dạng và chú thích'], 'Refactor một chương trình dài thành các hàm có trách nhiệm riêng.', 'Bản thiết kế chức năng và mã đã refactor.'],
      ['Kỹ thuật xử lý dữ liệu', ['Chuỗi, mảng và collection', 'Đọc/ghi file và xử lý ngoại lệ', 'Tìm kiếm, sắp xếp và xử lý dữ liệu'], 'Xây dựng pipeline đọc – kiểm tra – xử lý dữ liệu.', 'Chương trình xử lý file có validation.'],
      ['Debug và kiểm thử', ['Chiến lược debug và tái hiện lỗi', 'Unit test và test theo trường hợp biên', 'Độ phức tạp và tối ưu ở mức phù hợp'], 'Viết test cho module và sửa các lỗi có sẵn.', 'Bộ test tự động và báo cáo lỗi.'],
      ['Tích hợp và chất lượng mã', ['Git, commit và quản lý phiên bản', 'Tách cấu hình, log và xử lý lỗi', 'Code review và tài liệu kỹ thuật'], 'Hoàn thiện một chương trình nhỏ theo quy trình review.', 'Sản phẩm có lịch sử Git, test và README.']
    ],
    capstone: 'Ứng dụng xử lý dữ liệu có module hóa, kiểm thử tự động, xử lý lỗi và hướng dẫn triển khai.',
    assessment: ['Chất lượng thuật toán: 25%.', 'Cấu trúc và khả năng đọc mã: 25%.', 'Kiểm thử, debug và sản phẩm: 50%.']
  },
  'python-programming': {
    weeks: '4–5 tuần', prerequisite: 'Tư duy lập trình cơ bản; có thể bắt đầu từ số 0.',
    outcomes: ['Sử dụng Python, kiểu dữ liệu, hàm và module.', 'Xử lý file, collection, ngoại lệ và thư viện chuẩn.', 'Xây dựng một chương trình Python có cấu trúc và kiểm thử.'],
    phases: [
      ['Python nền tảng', ['Cài đặt môi trường, REPL và chạy script', 'Biến, kiểu dữ liệu, toán tử và ép kiểu', 'Điều kiện, vòng lặp và xử lý chuỗi'], 'Viết chương trình console giải bộ bài tập cơ bản.', 'Bộ bài Python nền tảng.'],
      ['Hàm và cấu trúc dữ liệu', ['Hàm, scope, lambda và comprehension', 'List, tuple, set, dictionary', 'Module, package và pip'], 'Xây dựng module xử lý danh sách và từ điển.', 'Thư viện mini có ví dụ sử dụng.'],
      ['File, ngoại lệ và thư viện', ['Đọc ghi text, CSV và JSON', 'Exception handling và logging cơ bản', 'Lập trình hướng đối tượng trong Python'], 'Xây dựng ứng dụng lưu dữ liệu JSON có kiểm tra đầu vào.', 'Ứng dụng CRUD console và tệp dữ liệu.'],
      ['Phân tích và dự án', ['Virtual environment và quản lý phụ thuộc', 'Testing cơ bản với unittest/pytest', 'Đọc tài liệu thư viện và tổ chức project'], 'Chọn bài toán nhỏ: quản lý chi tiêu, thư viện hoặc phân tích file.', 'Python project có test, requirements và README.']
    ],
    capstone: 'Ứng dụng Python hoàn chỉnh có lưu dữ liệu, chia module, xử lý lỗi và kiểm thử.',
    assessment: ['Python fundamentals: 25%.', 'Bài tập dữ liệu/hàm/OOP: 35%.', 'Project và test: 40%.']
  },
  'object-oriented-programming': {
    weeks: '4–5 tuần', prerequisite: 'Nắm biến, hàm, điều kiện, vòng lặp và kiểu dữ liệu.',
    outcomes: ['Mô hình hóa bài toán bằng class và object.', 'Áp dụng encapsulation, inheritance, polymorphism và abstraction.', 'Thiết kế quan hệ đối tượng và viết chương trình hướng đối tượng có kiểm thử.'],
    phases: [
      ['Lớp và đối tượng', ['Từ mô hình bài toán đến class/object', 'Field, method, constructor và access modifier', 'Encapsulation và validation dữ liệu'], 'Thiết kế class cho một miền bài toán quen thuộc.', 'Class diagram đơn giản và chương trình khởi đầu.'],
      ['Quan hệ và kế thừa', ['Association, aggregation và composition', 'Inheritance và overriding', 'Abstract class và interface'], 'Mô hình hóa quan hệ đối tượng và chọn composition/kế thừa.', 'Sơ đồ lớp có giải thích lựa chọn.'],
      ['Đa hình và xử lý', ['Polymorphism và dynamic dispatch', 'Exception, generic và collection cơ bản', 'Tách lớp, phụ thuộc và trách nhiệm'], 'Refactor chương trình dùng nhiều điều kiện thành đa hình.', 'Ứng dụng OOP nhiều lớp.'],
      ['Thiết kế và kiểm thử', ['Nguyên tắc SOLID ở mức nhập môn', 'Unit test và kiểm thử hành vi đối tượng', 'Đọc UML và tài liệu hóa project'], 'Hoàn thiện ứng dụng có nhiều use case và test.', 'OOP project, UML, test và README.']
    ],
    capstone: 'Ứng dụng quản lý một miền nghiệp vụ bằng OOP, có UML, validation, xử lý ngoại lệ và test.',
    assessment: ['Khái niệm OOP: 25%.', 'Thiết kế class và quan hệ: 35%.', 'Project, test và giải thích: 40%.']
  },
  'data-structures-algorithms': {
    weeks: '5–6 tuần', prerequisite: 'Lập trình cơ bản, hàm, mảng và con trỏ/tham chiếu tùy ngôn ngữ.',
    outcomes: ['Lựa chọn cấu trúc dữ liệu theo thao tác và yêu cầu.', 'Phân tích độ phức tạp thời gian/bộ nhớ.', 'Cài đặt và đánh giá các thuật toán tìm kiếm, sắp xếp, cây và đồ thị.'],
    phases: [
      ['Phân tích thuật toán', ['Mô tả bài toán, pseudocode và correctness', 'Big-O, Big-Theta và phân tích vòng lặp', 'Đệ quy và recurrence cơ bản'], 'Phân tích độ phức tạp của các đoạn mã và thuật toán.', 'Bảng phân tích complexity.'],
      ['Cấu trúc tuyến tính', ['Array, linked list và thao tác cơ bản', 'Stack, queue và deque', 'Hash table và xử lý collision'], 'Cài đặt và so sánh cấu trúc theo use case.', 'Thư viện cấu trúc dữ liệu có test.'],
      ['Cấu trúc phi tuyến và thuật toán', ['Tree, BST, heap và traversal', 'Graph, BFS và DFS', 'Sorting, searching và greedy nhập môn'], 'Giải bài toán cây/đồ thị với phân tích độ phức tạp.', 'Bộ giải thuật có minh họa và test.'],
      ['Thiết kế và tối ưu', ['Dynamic programming nhập môn', 'Backtracking và chia để trị', 'Benchmark, edge cases và chọn cấu trúc'], 'Tối ưu một bài toán bằng cách thay đổi thuật toán/cấu trúc.', 'Portfolio bài giải và báo cáo so sánh.']
    ],
    capstone: 'Bộ công cụ giải bài toán thực tế, có ít nhất hai cấu trúc dữ liệu, phân tích Big-O và test edge cases.',
    assessment: ['Phân tích độ phức tạp: 20%.', 'Cài đặt cấu trúc/thuật toán: 40%.', 'Giải quyết bài toán tổng hợp: 40%.']
  },
  'software-engineering': {
    weeks: '4 tuần', prerequisite: 'Biết lập trình cơ bản và làm việc nhóm ở mức nhập môn.',
    outcomes: ['Thu thập và đặc tả yêu cầu phần mềm.', 'Thiết kế kiến trúc, lập kế hoạch và kiểm soát thay đổi.', 'Tổ chức kiểm thử, triển khai và bảo trì theo quy trình.'],
    phases: [
      ['Quy trình và yêu cầu', ['SDLC và các mô hình phát triển', 'Stakeholder, elicitation và user story', 'Functional/non-functional requirements và acceptance criteria'], 'Phỏng vấn giả lập và viết backlog cho một ứng dụng.', 'SRS rút gọn và product backlog.'],
      ['Phân tích và thiết kế', ['Use case, activity và domain model', 'Kiến trúc phân lớp và module boundary', 'UML, database design và API contract'], 'Tạo mô hình hệ thống từ yêu cầu đã đặc tả.', 'UML package và thiết kế dữ liệu/API.'],
      ['Triển khai và kiểm thử', ['Git workflow, code review và coding standard', 'Test strategy, unit/integration/system testing', 'CI/CD và quản lý cấu hình nhập môn'], 'Thiết kế test plan và pipeline kiểm tra mã.', 'Test plan, test cases và pipeline mẫu.'],
      ['Bảo trì và dự án', ['Quản lý lỗi, thay đổi và technical debt', 'Ước lượng, sprint, risk và communication', 'Release, monitoring và retrospective'], 'Mô phỏng một sprint từ yêu cầu đến phát hành.', 'Hồ sơ dự án phần mềm từ yêu cầu đến release.']
    ],
    capstone: 'Bộ hồ sơ kỹ thuật của một dự án phần mềm gồm SRS, UML, backlog, test plan và release plan.',
    assessment: ['Yêu cầu và phân tích: 25%.', 'Thiết kế và quy trình: 30%.', 'Kiểm thử, quản lý và hồ sơ dự án: 45%.']
  },
  'web-programming': {
    weeks: '5–6 tuần', prerequisite: 'Tin học cơ bản; nên biết HTML/CSS/JavaScript ở mức nhập môn.',
    outcomes: ['Xây dựng giao diện web responsive và tương tác.', 'Thiết kế backend/API và kết nối cơ sở dữ liệu.', 'Triển khai ứng dụng web có xác thực, kiểm thử và bảo mật cơ bản.'],
    phases: [
      ['Nền tảng web', ['HTTP, browser, client-server và URL', 'HTML semantic, form và accessibility', 'CSS layout, responsive và design system'], 'Dựng website nhiều trang cho một chủ đề cụ thể.', 'Frontend tĩnh responsive.'],
      ['JavaScript và tương tác', ['DOM, event và form validation', 'ES modules, async/await và fetch', 'State UI, error handling và loading states'], 'Tạo dashboard nhỏ đọc dữ liệu từ API công khai/giả lập.', 'Giao diện JavaScript tương tác.'],
      ['Backend và dữ liệu', ['Node/PHP backend và routing', 'REST API, validation và status code', 'Database CRUD, query và migration cơ bản'], 'Xây dựng API CRUD và tích hợp giao diện.', 'Full-stack CRUD có API contract.'],
      ['Bảo mật và triển khai', ['Authentication, authorization và session/token', 'Input sanitization, CSRF/XSS/SQL injection cơ bản', 'Testing, deployment và logging'], 'Triển khai ứng dụng nhỏ với biến môi trường và checklist bảo mật.', 'Web project chạy production/staging, README và test.']
    ],
    capstone: 'Ứng dụng web full-stack có giao diện responsive, API, database, xác thực và tài liệu triển khai.',
    assessment: ['Frontend và UX: 25%.', 'Backend/API/database: 35%.', 'Bảo mật, test và deploy: 40%.']
  },
  'windows-programming': {
    weeks: '4 tuần', prerequisite: 'OOP và lập trình cơ bản; dùng Windows development environment.',
    outcomes: ['Hiểu kiến trúc ứng dụng desktop và event-driven programming.', 'Xây dựng giao diện, xử lý sự kiện và lưu trữ dữ liệu.', 'Đóng gói ứng dụng và kiểm thử luồng người dùng.'],
    phases: [
      ['Môi trường và giao diện', ['Thiết lập IDE, project và cấu trúc solution', 'Form/window, control và layout', 'Event handler và vòng đời ứng dụng'], 'Dựng giao diện quản lý dữ liệu cơ bản.', 'Ứng dụng desktop có các màn hình chính.'],
      ['Xử lý nghiệp vụ', ['Validation và data binding', 'Tách UI, business logic và data access', 'Tìm kiếm, lọc và phân trang dữ liệu'], 'Xây dựng luồng thêm/sửa/xóa và kiểm tra dữ liệu.', 'Ứng dụng desktop CRUD có phân lớp.'],
      ['Lưu trữ và tích hợp', ['File/JSON hoặc database local', 'Async operation và xử lý lỗi', 'Cấu hình, logging và quản lý tài nguyên'], 'Tích hợp lưu trữ bền vững cho ứng dụng.', 'Bản ứng dụng có dữ liệu sau khi khởi động lại.'],
      ['Kiểm thử và phát hành', ['Unit test và kiểm thử UI cơ bản', 'Đóng gói, installer và versioning', 'Accessibility, usability và tài liệu hướng dẫn'], 'Kiểm thử các kịch bản người dùng và tạo bản phát hành.', 'Bản cài đặt, test checklist và hướng dẫn sử dụng.']
    ],
    capstone: 'Ứng dụng desktop quản lý một nghiệp vụ, có CRUD, lưu trữ, validation và gói cài đặt.',
    assessment: ['Giao diện và event: 25%.', 'Nghiệp vụ và dữ liệu: 40%.', 'Kiểm thử và đóng gói: 35%.']
  },
  'mobile-programming': {
    weeks: '5 tuần', prerequisite: 'Lập trình cơ bản, OOP và kiến thức API/JSON.',
    outcomes: ['Hiểu vòng đời ứng dụng và kiến trúc mobile.', 'Xây dựng giao diện, điều hướng, trạng thái và lưu dữ liệu.', 'Kết nối API, xử lý offline/error và đóng gói ứng dụng.'],
    phases: [
      ['Nền tảng mobile', ['Nền tảng Android/iOS và môi trường phát triển', 'Activity/screen lifecycle và navigation', 'Layout, component và responsive UI'], 'Tạo ứng dụng nhiều màn hình có điều hướng.', 'Mobile app skeleton.'],
      ['State và dữ liệu', ['State management và form validation', 'Local storage và dữ liệu có cấu trúc', 'Danh sách, tìm kiếm và thao tác người dùng'], 'Xây dựng chức năng ghi chú hoặc quản lý công việc offline.', 'Ứng dụng mobile có local persistence.'],
      ['API và thiết bị', ['HTTP client, JSON và API integration', 'Permission, camera/location ở mức phù hợp', 'Loading, error, retry và offline state'], 'Tích hợp một API và xử lý đầy đủ các trạng thái.', 'Ứng dụng kết nối API ổn định.'],
      ['Chất lượng và phát hành', ['Test giao diện, logic và thiết bị', 'Performance, accessibility và bảo mật lưu trữ', 'Build, signing và release checklist'], 'Tạo bản build thử nghiệm và kiểm tra trên thiết bị/emulator.', 'APK/build thử nghiệm, test report và README.']
    ],
    capstone: 'Ứng dụng di động có nhiều màn hình, dữ liệu bền vững, API và quy trình build thử nghiệm.',
    assessment: ['UI và navigation: 25%.', 'State, local data và API: 40%.', 'Test, quality và build: 35%.']
  },
  'object-oriented-software-design': {
    weeks: '3–4 tuần', prerequisite: 'OOP, UML cơ bản và khả năng đọc yêu cầu.',
    outcomes: ['Chuyển yêu cầu thành mô hình đối tượng và trách nhiệm.', 'Thiết kế quan hệ, interface và ranh giới module hợp lý.', 'Đánh giá thiết kế qua cohesion, coupling và nguyên tắc SOLID.'],
    phases: [
      ['Phân tích miền bài toán', ['Tìm entity, value object và domain concept', 'Xác định actor, use case và luồng nghiệp vụ', 'Phân bổ responsibility cho object'], 'Tạo domain model cho hệ thống nhỏ.', 'Domain model và use case.'],
      ['Thiết kế cấu trúc', ['Association, aggregation, composition và dependency', 'Interface, abstract class và dependency inversion', 'Package, layer và module boundary'], 'Thiết kế sơ đồ lớp và sequence cho một use case.', 'UML class/sequence diagram.'],
      ['Nguyên tắc thiết kế', ['SOLID và dấu hiệu thiết kế khó bảo trì', 'Cohesion, coupling và encapsulation', 'Refactoring và code smell cơ bản'], 'Refactor mô hình lớp có trách nhiệm chồng chéo.', 'Bản thiết kế trước/sau refactor.'],
      ['Đánh giá và triển khai', ['Mapping thiết kế sang code', 'Unit test theo hành vi và boundary', 'Design review và tài liệu hóa quyết định'], 'Triển khai một lát cắt chức năng từ mô hình đã thiết kế.', 'Prototype hướng đối tượng kèm design notes.']
    ],
    capstone: 'Thiết kế và hiện thực một phân hệ nghiệp vụ với UML, nguyên tắc SOLID và unit tests.',
    assessment: ['Phân tích miền: 25%.', 'Chất lượng mô hình và nguyên tắc: 40%.', 'Prototype và test: 35%.']
  },
  'software-design-patterns': {
    weeks: '3–4 tuần', prerequisite: 'OOP vững và hiểu interface, composition, inheritance.',
    outcomes: ['Nhận diện vấn đề thiết kế lặp lại và chọn pattern phù hợp.', 'Cài đặt một số creational, structural và behavioral patterns.', 'Đánh giá trade-off và tránh lạm dụng pattern.'],
    phases: [
      ['Tư duy pattern', ['Mục đích, cấu trúc và hệ quả của design pattern', 'SOLID, composition và dependency', 'Cách đọc UML của một pattern'], 'Nhận diện vấn đề thiết kế trong mã ví dụ.', 'Bảng vấn đề – pattern – trade-off.'],
      ['Creational và structural', ['Factory Method, Abstract Factory và Builder', 'Singleton và các lưu ý về trạng thái dùng chung', 'Adapter, Facade, Decorator và Composite'], 'Cài đặt hai pattern cho bài toán có yêu cầu rõ.', 'Mã mẫu và sơ đồ lớp.'],
      ['Behavioral patterns', ['Strategy, Observer và State', 'Command, Template Method và Iterator', 'Dependency Injection và event-driven design'], 'Thay chuỗi điều kiện bằng Strategy hoặc State.', 'Prototype có test so sánh.'],
      ['Lựa chọn và tổng kết', ['So sánh pattern gần nhau và tiêu chí lựa chọn', 'Refactor code và đo độ phức tạp bảo trì', 'Anti-pattern và dấu hiệu overengineering'], 'Viết quyết định thiết kế giải thích vì sao dùng/không dùng pattern.', 'Pattern catalog cá nhân và mini project.']
    ],
    capstone: 'Refactor một ứng dụng nhỏ bằng ít nhất ba pattern phù hợp, kèm sơ đồ, test và trade-off.',
    assessment: ['Nhận diện pattern: 25%.', 'Cài đặt đúng cấu trúc: 35%.', 'Lựa chọn, giải thích và kiểm thử: 40%.']
  },
  'software-testing': {
    weeks: '3–4 tuần', prerequisite: 'Có thể đọc code và hiểu yêu cầu phần mềm.',
    outcomes: ['Phân biệt test levels, test types và test techniques.', 'Thiết kế test case có dữ liệu, bước và expected result.', 'Thực hiện kiểm thử, ghi bug và đánh giá mức bao phủ.'],
    phases: [
      ['Nền tảng kiểm thử', ['Mục tiêu, nguyên tắc và quy trình testing', 'Verification, validation và test levels', 'Test plan, test case và test data'], 'Viết test case từ yêu cầu chức năng.', 'Test plan và test case set.'],
      ['Kỹ thuật thiết kế test', ['Equivalence partitioning và boundary value analysis', 'Decision table và state transition testing', 'Exploratory testing và risk-based testing'], 'Thiết kế bộ test giảm trùng lặp nhưng bao phủ biên.', 'Ma trận coverage và dữ liệu test.'],
      ['Kiểm thử tự động', ['Unit test và mock/stub', 'API testing và assertion', 'UI automation khái niệm và CI test'], 'Tự động hóa test cho một module/API nhỏ.', 'Test suite chạy lặp lại được.'],
      ['Bug management và báo cáo', ['Bug lifecycle, severity và priority', 'Regression, smoke và acceptance testing', 'Test report, coverage và exit criteria'], 'Ghi bug có bước tái hiện và đánh giá rủi ro.', 'Test summary report và defect log.']
    ],
    capstone: 'Bộ hồ sơ kiểm thử cho một ứng dụng gồm test plan, test cases, automation và báo cáo lỗi.',
    assessment: ['Kiến thức test: 20%.', 'Thiết kế test case: 35%.', 'Thực thi, bug report và automation: 45%.']
  },
  'modern-software-technology': {
    weeks: '3 tuần', prerequisite: 'Công nghệ phần mềm và kiến thức lập trình/web cơ bản.',
    outcomes: ['Nhận diện các xu hướng và công nghệ phát triển phần mềm hiện đại.', 'Đánh giá công nghệ bằng tiêu chí kỹ thuật thay vì chỉ theo xu hướng.', 'Làm prototype nhỏ và trình bày trade-off.'],
    phases: [
      ['Khảo sát bối cảnh công nghệ', ['Kiến trúc monolith, modular và microservices', 'Cloud-native, container và serverless overview', 'Developer experience và platform engineering overview'], 'Lập ma trận nhu cầu hệ thống và công nghệ phù hợp.', 'Bản đồ công nghệ theo bài toán.'],
      ['Tự động hóa và cộng tác', ['CI/CD, Infrastructure as Code và GitOps khái niệm', 'Observability: logs, metrics và traces', 'API-first và event-driven architecture'], 'Thiết kế pipeline phát hành có kiểm soát.', 'Sơ đồ quy trình delivery.'],
      ['AI và công cụ tăng năng suất', ['AI-assisted development và giới hạn kiểm chứng', 'Secure software supply chain', 'Đánh giá chất lượng, chi phí và rủi ro công nghệ'], 'Thử nghiệm một công cụ trong phạm vi an toàn, kiểm chứng đầu ra.', 'Báo cáo so sánh công cụ.'],
      ['Prototype và quyết định kỹ thuật', ['Xác định tiêu chí chọn công nghệ', 'Thiết kế prototype tối thiểu', 'ADR và trình bày trade-off'], 'Xây dựng prototype và ghi quyết định kiến trúc.', 'Prototype kèm Architecture Decision Record.']
    ],
    capstone: 'Prototype kỹ thuật nhỏ cùng báo cáo đánh giá công nghệ, lợi ích, chi phí, rủi ro và giới hạn.',
    assessment: ['Hiểu kiến trúc/công nghệ: 25%.', 'Phân tích trade-off: 35%.', 'Prototype và ADR: 40%.']
  },
  'advanced-programming-languages': {
    weeks: '4 tuần', prerequisite: 'Đã lập trình với ít nhất một ngôn ngữ và hiểu OOP/functional basics.',
    outcomes: ['So sánh mô hình lập trình, hệ kiểu và cơ chế runtime.', 'Đọc cú pháp và viết chương trình nhỏ ở ngôn ngữ mới.', 'Chọn ngôn ngữ theo môi trường, hiệu năng và khả năng bảo trì.'],
    phases: [
      ['Mô hình và hệ kiểu', ['Imperative, object-oriented và functional paradigms', 'Static/dynamic typing và type inference', 'Memory model, runtime và compilation overview'], 'So sánh cùng một bài toán bằng hai mô hình.', 'Bảng so sánh ngôn ngữ và paradigm.'],
      ['Ngôn ngữ và trừu tượng', ['Generic, higher-order function và closure', 'Pattern matching và algebraic data types', 'Module, package và dependency management'], 'Viết chương trình dùng abstraction của ngôn ngữ đã chọn.', 'Bộ ví dụ minh họa tính năng ngôn ngữ.'],
      ['Concurrency và hiệu năng', ['Thread, async và concurrency primitives', 'Memory safety và resource management', 'Profiling và benchmark cơ bản'], 'Đo thời gian thực thi và kiểm tra lỗi đồng thời ở ví dụ an toàn.', 'Báo cáo benchmark.'],
      ['So sánh và ứng dụng', ['Interoperability và hệ sinh thái thư viện', 'Testing, build và packaging', 'Tiêu chí lựa chọn ngôn ngữ theo bài toán'], 'Triển khai cùng một tác vụ nhỏ bằng hai ngôn ngữ.', 'Bài so sánh có mã nguồn và kết luận.']
    ],
    capstone: 'Hai bản triển khai một bài toán có chung test suite, kèm đánh giá cú pháp, runtime, hiệu năng và bảo trì.',
    assessment: ['Khái niệm ngôn ngữ: 25%.', 'Vận dụng tính năng: 35%.', 'So sánh và project: 40%.']
  },
  'web-security': {
    weeks: '3–4 tuần', prerequisite: 'Lập trình Web, HTTP, API, database và authentication cơ bản.',
    outcomes: ['Nhận diện rủi ro phổ biến trong ứng dụng web.', 'Áp dụng kiểm soát xác thực, phân quyền, input và session.', 'Kiểm thử bảo mật trong môi trường được phép và đề xuất khắc phục.'],
    phases: [
      ['Mô hình đe dọa và bề mặt tấn công', ['Security principles, assets và trust boundary', 'Threat modeling và attack surface', 'OWASP Top 10 ở mức nhận biết và phòng ngừa'], 'Lập threat model cho ứng dụng web giả lập.', 'Threat model và danh sách kiểm soát.'],
      ['Xác thực và dữ liệu đầu vào', ['Authentication, authorization và session security', 'Input validation, output encoding và injection prevention', 'Password storage, MFA concepts và secrets management'], 'Rà soát luồng đăng nhập và phân quyền trên ứng dụng lab.', 'Checklist bảo mật xác thực/đầu vào.'],
      ['Browser, API và cấu hình', ['XSS, CSRF, CORS và security headers', 'API access control, rate limiting và error handling', 'Dependency, TLS và cấu hình bảo mật'], 'Thực hiện checklist kiểm tra trên localhost/lab được cấp phép.', 'Báo cáo phát hiện và bằng chứng an toàn.'],
      ['Khắc phục và kiểm chứng', ['Secure coding và bản vá theo mức rủi ro', 'Regression tests cho lỗi bảo mật', 'Security review và báo cáo cuối'], 'Khắc phục lỗi mẫu rồi chạy lại kiểm thử hồi quy.', 'Bản vá, test và báo cáo trước/sau.']
    ],
    capstone: 'Security review cho ứng dụng lab của chính mình, chỉ kiểm tra tài sản được phép, kèm bản vá và regression tests.',
    assessment: ['Threat modeling: 25%.', 'Nhận diện và kiểm tra an toàn: 35%.', 'Khắc phục và báo cáo: 40%.']
  },
  'software-project-management': {
    weeks: '3 tuần', prerequisite: 'Biết các giai đoạn phát triển phần mềm và làm việc nhóm.',
    outcomes: ['Xác định phạm vi, mục tiêu và stakeholder.', 'Lập kế hoạch tiến độ, nguồn lực, chi phí và rủi ro.', 'Theo dõi sprint, thay đổi và báo cáo trạng thái dự án.'],
    phases: [
      ['Khởi tạo và phạm vi', ['Project charter, mục tiêu và success criteria', 'Stakeholder, scope và requirement baseline', 'WBS và phân rã deliverables'], 'Lập charter và WBS cho dự án nhỏ.', 'Project charter và WBS.'],
      ['Ước lượng và kế hoạch', ['Ước lượng effort và nguồn lực', 'Schedule, dependency và milestone', 'Risk register, assumption và constraint'], 'Lập lịch dự án và ma trận rủi ro.', 'Project plan và risk register.'],
      ['Điều hành thực hiện', ['Agile/Scrum roles, events và artifacts', 'Theo dõi tiến độ, blockers và thay đổi', 'Communication plan và quản lý nhóm'], 'Mô phỏng sprint planning và daily progress.', 'Sprint board và status report.'],
      ['Kiểm soát và kết thúc', ['Quality gate, acceptance và change control', 'Theo dõi chi phí, tiến độ và earned value overview', 'Retrospective, bàn giao và lessons learned'], 'Tạo báo cáo kết thúc và đánh giá sai lệch kế hoạch.', 'Project closure report.']
    ],
    capstone: 'Bộ hồ sơ quản lý dự án phần mềm từ charter đến kế hoạch, sprint board, risk register và closure.',
    assessment: ['Phạm vi và kế hoạch: 35%.', 'Theo dõi/điều hành: 30%.', 'Kiểm soát và tổng kết: 35%.']
  },
  'web-services-applications': {
    weeks: '4 tuần', prerequisite: 'Lập trình Web, HTTP, JSON và database cơ bản.',
    outcomes: ['Thiết kế RESTful API và hợp đồng dữ liệu rõ ràng.', 'Tích hợp dịch vụ, xác thực và xử lý lỗi.', 'Kiểm thử, tài liệu hóa và triển khai dịch vụ web.'],
    phases: [
      ['Kiến trúc dịch vụ', ['Client-server, HTTP methods và status codes', 'REST resource, URI và idempotency', 'JSON schema và API contract'], 'Thiết kế API cho một nghiệp vụ có CRUD.', 'OpenAPI/API specification rút gọn.'],
      ['Triển khai API', ['Routing, controller và service layer', 'Validation, pagination, filtering và sorting', 'Error model, versioning và documentation'], 'Xây dựng API nhiều endpoint có validation.', 'Backend API chạy local có tài liệu.'],
      ['Tích hợp dịch vụ', ['Authentication và service-to-service basics', 'Webhook, retry, timeout và idempotency', 'Third-party API integration và secrets'], 'Tích hợp một dịch vụ thử nghiệm với timeout/retry an toàn.', 'Integration flow và test cases.'],
      ['Chất lượng và vận hành', ['API testing và contract testing', 'Logging, metrics và rate limiting', 'Deployment, environment và API lifecycle'], 'Triển khai API và kiểm tra health/error/latency cơ bản.', 'Dịch vụ deploy kèm API docs và test report.']
    ],
    capstone: 'Dịch vụ web có API contract, xác thực, tích hợp ngoài, test tự động và hướng dẫn deploy.',
    assessment: ['Thiết kế API: 25%.', 'Triển khai và tích hợp: 40%.', 'Test, tài liệu và deploy: 35%.']
  },
  'computer-architecture': {
    weeks: '4 tuần', prerequisite: 'Toán rời rạc cơ bản và kiến thức số nhị phân.',
    outcomes: ['Mô tả được các thành phần CPU, bộ nhớ và hệ thống bus.', 'Giải thích chu trình lệnh, ngắt và phân cấp bộ nhớ.', 'Đọc được các chỉ số hiệu năng và liên hệ với chương trình.'],
    phases: [
      ['Biểu diễn và cấu trúc máy tính', ['Hệ đếm, phép toán và biểu diễn dữ liệu', 'Các thành phần CPU, memory, I/O và bus', 'Chu kỳ lệnh và vai trò của bộ điều khiển'], 'Chuyển đổi số và vẽ sơ đồ luồng thực thi lệnh.', 'Sơ đồ datapath/chu trình lệnh ở mức khái niệm.'],
      ['CPU và tập lệnh', ['Thanh ghi, ALU và control unit', 'Instruction set, addressing modes và format lệnh', 'Interrupt, exception và polling'], 'Mô phỏng từng bước một chương trình ngắn.', 'Bảng trace lệnh và trạng thái thanh ghi.'],
      ['Bộ nhớ và I/O', ['Memory hierarchy, cache và locality', 'RAM, ROM, secondary storage và memory mapping', 'I/O, DMA và cơ chế giao tiếp'], 'Phân tích tình huống cache hit/miss và luồng I/O.', 'Bài phân tích bộ nhớ và I/O.'],
      ['Hiệu năng và tổng hợp', ['Pipelining và hazards ở mức nhập môn', 'CPI, clock rate và benchmark', 'Ôn tập kiến trúc và liên hệ phần mềm'], 'So sánh hai cấu hình giả định bằng chỉ số hiệu năng.', 'Bản đồ kiến thức và đề tự đánh giá.']
    ],
    capstone: 'Bản mô tả luồng thực thi một chương trình: lệnh, thanh ghi, bộ nhớ, I/O và các chỉ số liên quan.',
    assessment: ['Biểu diễn dữ liệu và thành phần: 25%.', 'CPU, lệnh và bộ nhớ: 45%.', 'Hiệu năng và vận dụng: 30%.']
  },
  'assembly-language': {
    weeks: '4 tuần', prerequisite: 'Kiến trúc máy tính, hệ đếm và tư duy lập trình cơ bản.',
    outcomes: ['Đọc được thanh ghi, toán hạng và cú pháp lệnh Assembly của kiến trúc học.', 'Viết chương trình nhỏ dùng rẽ nhánh, vòng lặp và thủ tục.', 'Theo dõi stack, bộ nhớ và debug chương trình mức thấp.'],
    phases: [
      ['Môi trường và lệnh cơ bản', ['Kiến trúc đích, assembler và simulator', 'Thanh ghi, hằng, biến và addressing modes', 'Lệnh chuyển dữ liệu, số học và logic'], 'Viết chương trình số học nhỏ và trace từng lệnh.', 'Source Assembly có chú thích.'],
      ['Điều khiển luồng', ['So sánh và cờ trạng thái', 'Conditional branch và loop', 'Mảng, địa chỉ và truy cập bộ nhớ'], 'Viết chương trình tìm min/max hoặc xử lý dãy.', 'Bài Assembly xử lý mảng.'],
      ['Stack và thủ tục', ['Stack frame và calling convention ở mức học phần', 'Procedure/function và tham số', 'Lưu/khôi phục thanh ghi và đệ quy nếu phù hợp'], 'Tách chương trình thành thủ tục có hợp đồng rõ.', 'Chương trình nhiều thủ tục.'],
      ['Debug và tích hợp', ['Đọc memory/register view và debug từng bước', 'Giao tiếp mức thấp với I/O giả lập nếu có', 'Tối ưu đơn giản và viết tài liệu chương trình'], 'Hoàn thiện bài toán tổng hợp trên simulator.', 'Assembly project, test input/output và README.']
    ],
    capstone: 'Chương trình Assembly xử lý một bài toán có dữ liệu vào/ra, thủ tục, kiểm thử và giải thích trạng thái thanh ghi.',
    assessment: ['Đọc lệnh và addressing: 25%.', 'Điều khiển luồng và bộ nhớ: 35%.', 'Project, debug và giải thích: 40%.']
  },
  'operating-systems': {
    weeks: '4–5 tuần', prerequisite: 'Cấu trúc dữ liệu, C/C++ cơ bản và Kiến trúc máy tính.',
    outcomes: ['Giải thích tiến trình, luồng, lập lịch và đồng bộ.', 'Phân tích quản lý bộ nhớ, hệ thống tệp và I/O.', 'Thực hành các lệnh hệ điều hành trong môi trường lab an toàn.'],
    phases: [
      ['Cấu trúc và tiến trình', ['Kernel, system call và user/kernel mode', 'Process, thread và context switch', 'Process state và inter-process communication'], 'Theo dõi tiến trình và mô tả vòng đời trong Linux/Windows.', 'Sơ đồ trạng thái tiến trình và nhật ký lab.'],
      ['CPU scheduling và đồng bộ', ['FCFS, SJF, Priority và Round Robin', 'Race condition, critical section và mutex', 'Semaphore, deadlock và cách phòng tránh'], 'Mô phỏng lịch CPU và phân tích tình huống race/deadlock.', 'Bộ mô phỏng scheduling và đồng bộ.'],
      ['Bộ nhớ và lưu trữ', ['Phân trang, segmentation và virtual memory', 'Page replacement và working set', 'File system, directory và disk scheduling overview'], 'Tính page fault trên chuỗi tham chiếu và quan sát file system.', 'Bài tập quản lý bộ nhớ.'],
      ['I/O và hệ thống thực hành', ['Device driver và I/O management overview', 'Shell, permissions và process tools', 'Ôn tập và giải quyết tình huống hệ điều hành'], 'Thực hiện bài lab process/file/permission trong máy ảo.', 'Lab report và đề tổng hợp.']
    ],
    capstone: 'Báo cáo lab mô phỏng tiến trình, lịch CPU, quyền truy cập và bộ nhớ với dữ liệu kiểm chứng.',
    assessment: ['Process/thread và scheduling: 30%.', 'Đồng bộ và bộ nhớ: 40%.', 'Lab và phân tích hệ thống: 30%.']
  },
  'computer-networks': {
    weeks: '5 tuần', prerequisite: 'Kiến thức máy tính cơ bản; nên nắm hệ nhị phân.',
    outcomes: ['Hiểu mô hình OSI/TCP-IP và các giao thức phổ biến.', 'Tính subnet, cấu hình LAN/VLAN và định tuyến cơ bản.', 'Phân tích lỗi kết nối bằng công cụ và quy trình troubleshooting.'],
    phases: [
      ['Nền tảng và mô hình mạng', ['Network components, topology và media', 'OSI, TCP/IP và encapsulation', 'Ethernet, MAC, ARP và switching'], 'Vẽ topology LAN và trace luồng dữ liệu theo tầng.', 'Sơ đồ mạng và bảng giao thức.'],
      ['Địa chỉ IP và dịch vụ', ['IPv4, subnet mask, CIDR và VLSM', 'IPv6 overview và quy tắc địa chỉ', 'DHCP, DNS, ICMP và dịch vụ ứng dụng'], 'Chia subnet cho một văn phòng và kiểm tra địa chỉ.', 'IP plan và bảng subnet.'],
      ['Switching và routing', ['VLAN, trunk, STP và inter-VLAN routing', 'Static routing và default route', 'RIP/OSPF/EIGRP overview theo phạm vi học phần'], 'Dựng lab nhiều router/VLAN và kiểm tra bảng định tuyến.', 'Topology lab và cấu hình được chú thích.'],
      ['Troubleshooting và bảo mật', ['TCP/UDP và phân tích kết nối', 'ACL, SSH và nguyên tắc bảo vệ thiết bị mạng', 'Ping, traceroute, show commands và phương pháp xử lý sự cố'], 'Xử lý các lỗi cấu hình được cài trong lab.', 'Báo cáo lab mạng và checklist troubleshooting.']
    ],
    capstone: 'Thiết kế và mô phỏng mạng doanh nghiệp nhỏ có VLAN, routing, DHCP/DNS giả lập và hồ sơ kiểm thử.',
    assessment: ['Lý thuyết mô hình/giao thức: 25%.', 'IP/subnet và cấu hình: 40%.', 'Lab tổng hợp và troubleshooting: 35%.']
  },
  'database-fundamentals': {
    weeks: '4 tuần', prerequisite: 'Tư duy logic, bảng dữ liệu và lập trình cơ bản.',
    outcomes: ['Mô hình hóa dữ liệu bằng ERD và mô hình quan hệ.', 'Xác định khóa, ràng buộc và chuẩn hóa dữ liệu.', 'Viết truy vấn SQL cơ bản và kiểm tra tính toàn vẹn.'],
    phases: [
      ['Khái niệm và mô hình dữ liệu', ['Database, DBMS và data modeling', 'Entity, attribute, relationship và cardinality', 'ERD và chuyển sang mô hình quan hệ'], 'Thiết kế ERD cho một hệ thống quản lý nhỏ.', 'ERD và lược đồ quan hệ.'],
      ['Khóa và chuẩn hóa', ['Primary key, foreign key và constraints', 'Functional dependency và anomaly', '1NF, 2NF, 3NF và nguyên tắc chuẩn hóa'], 'Phân rã bảng chưa chuẩn hóa và giải thích lựa chọn.', 'Lược đồ sau chuẩn hóa.'],
      ['SQL thao tác dữ liệu', ['CREATE, ALTER và constraint', 'INSERT, UPDATE, DELETE và SELECT', 'JOIN, GROUP BY, HAVING và subquery'], 'Viết truy vấn trả lời các câu hỏi nghiệp vụ.', 'SQL script tạo dữ liệu và truy vấn.'],
      ['Giao dịch và thiết kế', ['Transaction và ACID overview', 'View, index và query plan khái niệm', 'Backup, integrity và thiết kế database project'], 'Tạo schema, dữ liệu mẫu và truy vấn tổng hợp.', 'Database mini project có ERD và SQL.']
    ],
    capstone: 'Thiết kế database cho một nghiệp vụ, có ERD, chuẩn hóa, constraints, dữ liệu mẫu và truy vấn SQL.',
    assessment: ['Mô hình hóa: 30%.', 'Chuẩn hóa và SQL: 45%.', 'Database project: 25%.']
  },
  'database-management-systems': {
    weeks: '4 tuần', prerequisite: 'Cơ sở dữ liệu và SQL cơ bản.',
    outcomes: ['Sử dụng hệ quản trị cơ sở dữ liệu trong ứng dụng.', 'Hiểu transaction, concurrency, index và backup.', 'Thực hiện một số tác vụ quản trị và tối ưu truy vấn an toàn.'],
    phases: [
      ['DBMS và vận hành', ['Kiến trúc DBMS và thành phần server', 'Database/schema/user và quyền cơ bản', 'Import, export và quản lý dữ liệu'], 'Thiết lập database lab và phân quyền theo vai trò.', 'Database lab có user/role.'],
      ['SQL nâng cao và transaction', ['Join nâng cao, CTE và window function theo DBMS', 'Transaction, commit/rollback và isolation', 'Lock, concurrency và deadlock overview'], 'Mô phỏng transaction và quan sát xung đột dữ liệu.', 'Bộ truy vấn và transaction demo.'],
      ['Index và hiệu năng', ['B-tree/index concept và selectivity', 'EXPLAIN/query plan và tối ưu truy vấn', 'Connection pool và cấu hình tài nguyên cơ bản'], 'Đo truy vấn trước/sau khi thêm index.', 'Báo cáo benchmark query.'],
      ['Bảo trì và khôi phục', ['Backup/restore và recovery overview', 'Monitoring, logs và maintenance tasks', 'Security, least privilege và audit'], 'Thực hành backup/restore trên database lab.', 'Runbook quản trị DBMS.']
    ],
    capstone: 'Triển khai một DBMS lab, tối ưu truy vấn, phân quyền và chứng minh backup/restore thành công.',
    assessment: ['SQL và transaction: 30%.', 'Index/tuning: 30%.', 'Quản trị và recovery lab: 40%.']
  },
  'embedded-systems': {
    weeks: '4–5 tuần', prerequisite: 'C/C++ cơ bản, điện tử nhập môn và kiến trúc máy tính.',
    outcomes: ['Hiểu kiến trúc vi điều khiển, GPIO và ngoại vi cơ bản.', 'Đọc cảm biến, điều khiển cơ cấu chấp hành qua firmware.', 'Thiết kế chương trình nhúng chú ý bộ nhớ, thời gian và độ tin cậy.'],
    phases: [
      ['Kiến trúc và toolchain', ['Microcontroller, CPU, memory và peripheral', 'GPIO, clock và sơ đồ chân', 'Toolchain, build, flash và debug overview'], 'Thiết lập mô phỏng hoặc board được hỗ trợ.', 'Firmware skeleton và sơ đồ kết nối.'],
      ['I/O và thời gian', ['Digital input/output và debounce', 'Timer, interrupt và polling', 'PWM và điều khiển tín hiệu cơ bản'], 'Điều khiển LED/nút nhấn bằng interrupt hoặc timer.', 'Firmware I/O có kiểm thử.'],
      ['Cảm biến và giao tiếp', ['ADC và đọc cảm biến analog', 'UART, I2C và SPI overview', 'Đóng gói dữ liệu và xử lý lỗi giao tiếp'], 'Đọc cảm biến và gửi dữ liệu qua giao tiếp phù hợp.', 'Bản ghi telemetry và sơ đồ giao tiếp.'],
      ['Tích hợp và độ tin cậy', ['State machine và tổ chức firmware', 'Watchdog, power và resource constraints', 'Test, logging và tài liệu phần cứng/phần mềm'], 'Tích hợp cảm biến và hành động trong một ứng dụng nhỏ.', 'Embedded project có sơ đồ, firmware và test.']
    ],
    capstone: 'Prototype nhúng đọc cảm biến và phản hồi bằng LED/còi/mô phỏng, kèm firmware và tài liệu đấu nối.',
    assessment: ['Kiến trúc và I/O: 25%.', 'Firmware và giao tiếp: 40%.', 'Tích hợp, test và tài liệu: 35%.']
  },
  'data-communications': {
    weeks: '3–4 tuần', prerequisite: 'Toán cơ bản, sóng và kiến thức mạng nhập môn.',
    outcomes: ['Giải thích tín hiệu, băng thông và các tham số truyền dữ liệu.', 'Phân biệt mã hóa, điều chế, multiplexing và môi trường truyền.', 'Đánh giá chất lượng truyền thông bằng ví dụ và thông số.'],
    phases: [
      ['Tín hiệu và môi trường', ['Tín hiệu analog/digital và miền thời gian/tần số', 'Bandwidth, bit rate, baud rate và noise', 'Cáp đồng, quang và môi trường vô tuyến'], 'Đọc đồ thị tín hiệu và đổi đơn vị cơ bản.', 'Bảng tham số và môi trường truyền.'],
      ['Mã hóa và truyền dẫn', ['Line coding và block coding overview', 'Digital/analog modulation khái niệm', 'Sampling, quantization và PCM overview'], 'So sánh sơ đồ mã hóa/điều chế qua ví dụ.', 'Bản tóm tắt kỹ thuật truyền dẫn.'],
      ['Chia sẻ kênh và kiểm soát lỗi', ['Multiplexing: FDM, TDM và WDM', 'Framing, error detection và CRC', 'Flow control và error control overview'], 'Tính bài tập CRC hoặc hiệu suất truyền theo dữ kiện.', 'Bộ bài tập truyền dữ liệu.'],
      ['Hiệu năng và ứng dụng', ['Link budget/noise khái niệm theo đề cương', 'Đánh giá throughput, delay và reliability', 'Liên hệ với Ethernet, Wi-Fi và mạng viễn thông'], 'Phân tích lựa chọn môi trường cho một tình huống.', 'Báo cáo so sánh phương án truyền.']
    ],
    capstone: 'Thiết kế phương án truyền dữ liệu cho một tình huống giả định, so sánh băng thông, nhiễu, lỗi và chi phí.',
    assessment: ['Tín hiệu và tham số: 25%.', 'Mã hóa/điều chế: 35%.', 'Phân tích hệ thống truyền: 40%.']
  },
  'advanced-computer-networks': {
    weeks: '4 tuần', prerequisite: 'Mạng máy tính căn bản, subnetting, VLAN và routing cơ bản.',
    outcomes: ['Thiết kế mạng nhiều lớp và lựa chọn giao thức định tuyến.', 'Phân tích routing, redundancy, QoS và khả năng mở rộng.', 'Thực hành troubleshooting và tài liệu hóa topology nâng cao.'],
    phases: [
      ['Kiến trúc mạng nâng cao', ['Hierarchical network design và segmentation', 'Routing table, longest prefix match và route selection', 'Redundancy, convergence và high availability'], 'Thiết kế topology campus nhỏ theo yêu cầu.', 'Sơ đồ kiến trúc và IP plan.'],
      ['Routing và switching chuyên sâu', ['OSPF areas, adjacency và route summarization', 'EIGRP concepts và metric overview nếu thuộc lab', 'STP variants, EtherChannel và Layer 3 switching'], 'Mô phỏng định tuyến và dự phòng trên lab cô lập.', 'Cấu hình lab có sơ đồ và lệnh kiểm chứng.'],
      ['Dịch vụ và chất lượng', ['DHCP relay, DNS và network services', 'ACL, NAT và policy routing concepts', 'QoS, latency và traffic classification'], 'Thiết kế policy kiểm soát lưu lượng cho topology lab.', 'Bảng policy và kết quả test.'],
      ['Vận hành và sự cố', ['Monitoring, syslog, SNMP và telemetry overview', 'Troubleshooting theo tầng và packet capture', 'Change management và network documentation'], 'Chẩn đoán lỗi lab theo triệu chứng và bằng chứng.', 'Network operations runbook.']
    ],
    capstone: 'Mạng campus giả lập có VLAN, routing, redundancy, dịch vụ và báo cáo kiểm thử.',
    assessment: ['Thiết kế và IP plan: 25%.', 'Cấu hình nâng cao: 40%.', 'Troubleshooting và tài liệu: 35%.']
  },
  'unix-network-operating-systems': {
    weeks: '4 tuần', prerequisite: 'Hệ điều hành cơ bản và command line nhập môn.',
    outcomes: ['Sử dụng shell, filesystem, process và quyền Unix/Linux.', 'Cấu hình dịch vụ mạng trong máy ảo/lab.', 'Viết script và áp dụng nguyên tắc quản trị hệ thống an toàn.'],
    phases: [
      ['Unix/Linux và shell', ['Filesystem hierarchy và lệnh điều hướng', 'Shell, pipe, redirection và text processing', 'Users, groups và permissions'], 'Tạo cấu trúc thư mục và phân quyền cho nhóm người dùng.', 'Shell command notebook.'],
      ['Process và automation', ['Process, signal, job và service manager', 'Shell scripting, variable và condition', 'Cron/timer và log rotation concepts'], 'Viết script kiểm tra trạng thái và lưu log.', 'Bộ script quản trị cơ bản.'],
      ['Dịch vụ mạng', ['SSH và key-based access trong lab', 'DNS, web server và firewall overview', 'Network tools và service troubleshooting'], 'Cấu hình dịch vụ trên máy ảo và giới hạn truy cập.', 'Linux server lab có checklist.'],
      ['Bảo trì và bảo mật', ['Package management và updates', 'Logs, monitoring và backup', 'Least privilege, hardening cơ bản và incident notes'], 'Viết runbook cài đặt/khôi phục cho máy lab.', 'System administration report.']
    ],
    capstone: 'Triển khai máy chủ Linux lab có SSH an toàn, một dịch vụ mạng, backup và runbook.',
    assessment: ['Linux CLI và permissions: 30%.', 'Dịch vụ và scripting: 35%.', 'Hardening, backup và runbook: 35%.']
  },
  'network-design': {
    weeks: '3–4 tuần', prerequisite: 'Mạng máy tính căn bản, IP addressing và switching/routing.',
    outcomes: ['Thu thập yêu cầu và xác định quy mô mạng.', 'Thiết kế topology, địa chỉ, phân đoạn và dự phòng.', 'Lập BOM khái quát, kế hoạch triển khai và nghiệm thu.'],
    phases: [
      ['Khảo sát và yêu cầu', ['Số lượng người dùng, ứng dụng và lưu lượng', 'Site survey và ràng buộc vật lý', 'Availability, security và growth requirements'], 'Viết yêu cầu cho mạng một văn phòng nhiều phòng ban.', 'Network requirement brief.'],
      ['Thiết kế logic', ['Topology core/distribution/access', 'VLAN, IP plan, subnetting và routing', 'Wireless coverage và network services'], 'Vẽ logical topology và bảng địa chỉ.', 'Logical network design.'],
      ['Thiết kế vật lý và bảo mật', ['Thiết bị, cổng, cáp và lựa chọn media', 'Redundancy, power và capacity planning', 'Segmentation, ACL và guest access'], 'Lập sơ đồ kết nối và danh mục thiết bị tham khảo.', 'Physical diagram và BOM dự thảo.'],
      ['Triển khai và nghiệm thu', ['Implementation plan và change window', 'Test plan, acceptance criteria và rollback', 'Tài liệu vận hành và bàn giao'], 'Mô phỏng hoặc trình bày phương án nghiệm thu.', 'Hồ sơ thiết kế mạng hoàn chỉnh.']
    ],
    capstone: 'Hồ sơ thiết kế mạng cho doanh nghiệp nhỏ: yêu cầu, topology, IP plan, BOM, security và acceptance test.',
    assessment: ['Khảo sát yêu cầu: 20%.', 'Thiết kế logic/vật lý: 45%.', 'Kế hoạch triển khai và nghiệm thu: 35%.']
  },
  'network-security': {
    weeks: '4 tuần', prerequisite: 'TCP/IP, routing, switching, Linux và kiến thức bảo mật cơ bản.',
    outcomes: ['Nhận diện tài sản, mối đe dọa và bề mặt rủi ro mạng.', 'Áp dụng phân đoạn, ACL, firewall và giám sát trong lab.', 'Xây dựng quy trình phát hiện, ứng phó và khắc phục sự cố.'],
    phases: [
      ['Nền tảng phòng thủ mạng', ['CIA, threat, vulnerability và risk', 'Network attack surface và trust zones', 'Security policy và defense in depth'], 'Lập sơ đồ vùng tin cậy cho một mạng lab.', 'Network threat model.'],
      ['Kiểm soát truy cập', ['VLAN segmentation và ACL', 'Firewall policy và least privilege', 'VPN concepts, secure remote access và MFA overview'], 'Viết policy cho luồng được phép/từ chối trong lab.', 'Bộ rule và ma trận luồng.'],
      ['Giám sát và phát hiện', ['Logs, flow data và packet capture', 'IDS/IPS concepts và alert triage', 'Baseline, anomaly và false positive'], 'Phân tích log/pcap mẫu để xác định dấu hiệu bất thường.', 'Incident observation report.'],
      ['Ứng phó và củng cố', ['Incident response lifecycle', 'Containment, eradication và recovery concepts', 'Vulnerability management và security review'], 'Diễn tập tabletop với tình huống giả lập.', 'Incident response playbook.']
    ],
    capstone: 'Thiết kế bộ kiểm soát phòng thủ cho topology lab, kèm policy, bằng chứng giám sát và playbook.',
    assessment: ['Threat/risk modeling: 25%.', 'Cấu hình phòng thủ: 35%.', 'Giám sát và ứng phó: 40%.']
  },
  'ethical-network-testing': {
    weeks: '3–4 tuần', prerequisite: 'TCP/IP, Linux và nguyên tắc bảo mật. Chỉ thực hành trên lab/đích được cấp quyền.',
    outcomes: ['Hiểu quy trình đánh giá bảo mật có phạm vi và sự cho phép.', 'Đọc kết quả kiểm tra và phân loại rủi ro ở mức nhập môn.', 'Viết khuyến nghị khắc phục, không tác động hệ thống ngoài phạm vi.'],
    phases: [
      ['Phạm vi và đạo đức', ['Authorization, scope, rules of engagement', 'Asset inventory và threat modeling', 'Evidence handling và responsible reporting'], 'Soạn phạm vi kiểm thử cho mạng mô phỏng.', 'Rules of engagement và checklist pháp lý/đạo đức.'],
      ['Quan sát và kiểm kê lab', ['Network discovery concepts trong lab cô lập', 'Service inventory và cấu hình lộ diện', 'Đọc banner/version và giới hạn suy luận'], 'Kiểm kê các máy lab do mình kiểm soát.', 'Asset/service inventory.'],
      ['Đánh giá và xác minh', ['Vulnerability classification và CVSS concepts', 'Xác minh cấu hình sai bằng kiểm tra an toàn', 'Phân biệt false positive và mức độ ảnh hưởng'], 'Đánh giá một bộ cấu hình yếu được cung cấp sẵn.', 'Finding log có bằng chứng và mức rủi ro.'],
      ['Báo cáo và khắc phục', ['Ưu tiên remediation theo rủi ro', 'Hardening và regression verification', 'Executive summary và technical report'], 'Sửa cấu hình lab và xác nhận rủi ro đã giảm.', 'Báo cáo kiểm thử và kế hoạch khắc phục.']
    ],
    capstone: 'Đánh giá bảo mật một lab do người học sở hữu/được cấp quyền, chỉ dùng thao tác an toàn, kèm remediation report.',
    assessment: ['Phạm vi và quy trình: 25%.', 'Phân tích phát hiện: 35%.', 'Khắc phục và báo cáo: 40%.']
  },
  'network-programming': {
    weeks: '4 tuần', prerequisite: 'Lập trình cơ bản, TCP/IP và cách dùng terminal.',
    outcomes: ['Hiểu socket, địa chỉ và port.', 'Xây dựng ứng dụng client-server đơn giản.', 'Xử lý đồng thời, timeout, lỗi kết nối và giao thức ứng dụng.'],
    phases: [
      ['Socket và giao thức', ['IP, port, TCP/UDP và socket API', 'Client-server lifecycle và byte stream', 'Framing, encoding và message format'], 'Vẽ luồng trao đổi giữa client và server.', 'Protocol sketch.'],
      ['TCP client-server', ['TCP server và client cơ bản', 'Read/write loop và xử lý disconnect', 'Timeout, retry và error handling'], 'Xây dựng echo server/client trong localhost.', 'TCP demo có test.'],
      ['UDP và đồng thời', ['UDP datagram và trade-off', 'Concurrent clients bằng thread/async', 'Synchronization, resource limits và graceful shutdown'], 'Mở rộng server xử lý nhiều client trong môi trường local.', 'Server concurrent có test.'],
      ['Giao thức ứng dụng', ['Thiết kế request/response và serialization', 'Authentication concept và input validation', 'Logging, packet capture và tài liệu giao thức'], 'Xây dựng ứng dụng chat/status service trong localhost.', 'Network application và protocol document.']
    ],
    capstone: 'Ứng dụng client-server chạy localhost, có giao thức rõ ràng, nhiều client, timeout và test.',
    assessment: ['Socket và giao thức: 25%.', 'Triển khai client-server: 40%.', 'Độ tin cậy và tài liệu: 35%.']
  },
  'wireless-networking': {
    weeks: '3–4 tuần', prerequisite: 'Mạng căn bản và kiến thức tín hiệu nhập môn.',
    outcomes: ['Hiểu kiến trúc WLAN và các khái niệm Wi-Fi.', 'Đánh giá kênh, vùng phủ và bảo mật truy cập.', 'Đề xuất phương án WLAN theo nhu cầu và môi trường.'],
    phases: [
      ['Nền tảng vô tuyến', ['RF basics, frequency, channel và interference', 'Wi-Fi generations và chuẩn IEEE 802.11 overview', 'Access point, client và roaming concepts'], 'Đọc thông số một AP và lập sơ đồ khu vực mẫu.', 'Bản đồ kiến trúc WLAN.'],
      ['Thiết kế vùng phủ', ['Channel planning và channel width', 'RSSI, SNR và throughput factors', 'Antenna, placement và roaming'], 'Thiết kế vị trí AP giả định cho một tầng văn phòng.', 'Wireless coverage plan.'],
      ['Bảo mật WLAN', ['WPA2/WPA3 và authentication concepts', 'Guest network, segmentation và access policy', 'Rogue AP concepts và quản lý thiết bị'], 'Thiết kế cấu hình WLAN theo vai trò người dùng.', 'Wireless security matrix.'],
      ['Triển khai và xử lý sự cố', ['Survey, configuration và acceptance test', 'Troubleshooting interference/authentication', 'Monitoring và documentation'], 'Phân tích bộ dữ liệu signal/connection mẫu.', 'WLAN design report và checklist.']
    ],
    capstone: 'Đề xuất thiết kế WLAN cho một không gian cụ thể, có sơ đồ AP, kênh, bảo mật và kế hoạch nghiệm thu.',
    assessment: ['Kiến thức RF/Wi-Fi: 25%.', 'Thiết kế và bảo mật: 40%.', 'Troubleshooting và báo cáo: 35%.']
  },
  'cryptography': {
    weeks: '4 tuần', prerequisite: 'Toán rời rạc, modular arithmetic và lập trình cơ bản.',
    outcomes: ['Phân biệt mã hóa đối xứng, bất đối xứng, hash và chữ ký số.', 'Hiểu vai trò của nonce, key management và certificate.', 'Sử dụng thư viện mật mã chuẩn thay vì tự thiết kế thuật toán.'],
    phases: [
      ['Toán và nguyên lý mật mã', ['Modular arithmetic và số nguyên tố', 'Confidentiality, integrity và authenticity', 'Threat model và nguyên tắc Kerckhoffs'], 'Giải bài tập modulo và phân loại mục tiêu bảo mật.', 'Bảng thuật ngữ mật mã.'],
      ['Mã hóa và trao đổi khóa', ['Mã hóa đối xứng và authenticated encryption', 'Mã hóa bất đối xứng và key pair', 'Key exchange và TLS overview'], 'Dùng thư viện chuẩn để mã hóa/giải mã dữ liệu thử nghiệm.', 'Demo mã hóa có lưu ý quản lý khóa.'],
      ['Hash, MAC và chữ ký', ['Cryptographic hash và password hashing', 'MAC/HMAC và integrity check', 'Digital signature, certificate và PKI'], 'Kiểm tra toàn vẹn file và xác minh chữ ký mẫu.', 'Bộ demo hash/signature.'],
      ['Ứng dụng an toàn', ['Randomness, nonce và key rotation', 'Common crypto mistakes và misuse resistance', 'Thiết kế luồng bảo vệ dữ liệu'], 'Rà soát một luồng dữ liệu và chọn primitive phù hợp.', 'Crypto design note và mã demo có test.']
    ],
    capstone: 'Prototype bảo vệ dữ liệu bằng thư viện mật mã chuẩn, có mã hóa xác thực, kiểm tra toàn vẹn và tài liệu key handling.',
    assessment: ['Nguyên lý/toán nền: 25%.', 'Primitive và PKI: 35%.', 'Thiết kế ứng dụng an toàn: 40%.']
  },
  'distributed-databases': {
    weeks: '4 tuần', prerequisite: 'Database, SQL, transaction và network basics.',
    outcomes: ['Hiểu kiến trúc và các chiến lược phân tán dữ liệu.', 'Phân tích replication, partitioning và consistency.', 'Đánh giá trade-off giữa availability, latency và consistency.'],
    phases: [
      ['Kiến trúc phân tán', ['Distributed database và use case', 'Homogeneous/heterogeneous architecture overview', 'Data fragmentation và allocation'], 'Thiết kế phân mảnh dữ liệu cho ứng dụng nhiều chi nhánh.', 'Sơ đồ phân bố dữ liệu.'],
      ['Replication và consistency', ['Replication models và replication lag', 'Consistency models và CAP theorem', 'Conflict resolution và synchronization'], 'Mô phỏng đọc/ghi trên hai bản sao dữ liệu.', 'Bảng kịch bản consistency.'],
      ['Truy vấn và transaction', ['Distributed query processing overview', 'Distributed transaction và two-phase commit concepts', 'Sharding key và data locality'], 'Thiết kế shard key cho workload mẫu.', 'Sharding/transaction design note.'],
      ['Độ tin cậy và đánh giá', ['Failure modes và recovery', 'Backup, monitoring và data migration', 'Đánh giá trade-off theo workload'], 'Đề xuất kiến trúc cho hệ thống có nhiều vùng dữ liệu.', 'Distributed data architecture report.']
    ],
    capstone: 'Thiết kế kiến trúc dữ liệu phân tán cho tình huống nhiều chi nhánh, nêu chiến lược partition/replication và failure handling.',
    assessment: ['Kiến trúc và phân mảnh: 25%.', 'Consistency/transaction: 40%.', 'Thiết kế và phân tích trade-off: 35%.']
  },
  'database-security': {
    weeks: '3 tuần', prerequisite: 'SQL, DBMS và authentication/authorization cơ bản.',
    outcomes: ['Thiết lập quyền tối thiểu cho người dùng và ứng dụng.', 'Nhận diện rủi ro injection, lộ dữ liệu và cấu hình sai.', 'Thiết kế backup, audit và bảo vệ dữ liệu trong DB lab.'],
    phases: [
      ['Threat model dữ liệu', ['Data classification và sensitive fields', 'Database attack surface và trust boundary', 'Least privilege và separation of duties'], 'Lập ma trận vai trò – quyền cho database mẫu.', 'Data access matrix.'],
      ['Kiểm soát truy cập và truy vấn', ['Users, roles, grants và revocation', 'Parameterized query và SQL injection prevention', 'Encryption in transit/at rest concepts'], 'Rà soát API/database lab để loại truy vấn ghép chuỗi.', 'Bản vá truy vấn và test.'],
      ['Audit và bảo vệ', ['Audit log, monitoring và anomaly', 'Backup encryption, restore test và retention', 'Secrets management và patching'], 'Thiết lập audit/backup trong môi trường thử nghiệm.', 'DB security checklist.'],
      ['Đánh giá và khắc phục', ['Security review và privilege audit', 'Incident response và data breach basics', 'Remediation plan và verification'], 'Kiểm tra quyền dư thừa rồi thu hẹp quyền.', 'Security assessment report.']
    ],
    capstone: 'Bảo vệ database lab bằng RBAC, truy vấn tham số hóa, audit và backup/restore đã kiểm chứng.',
    assessment: ['Phân quyền: 30%.', 'Ngăn ngừa rủi ro truy vấn: 30%.', 'Audit, backup và review: 40%.']
  },
  'artificial-intelligence': {
    weeks: '4 tuần', prerequisite: 'Python cơ bản, toán rời rạc và xác suất nhập môn.',
    outcomes: ['Phân biệt các nhánh AI và cách biểu diễn bài toán.', 'Hiểu tìm kiếm, tri thức, suy luận và đánh giá hệ thống AI.', 'Xây dựng prototype AI nhỏ và phân tích giới hạn.'],
    phases: [
      ['Tổng quan và biểu diễn bài toán', ['AI, intelligent agent và task environment', 'State space, search problem và heuristic', 'Uninformed search: BFS, DFS và UCS'], 'Mô hình hóa bài toán tìm đường và so sánh chiến lược.', 'Bộ mô phỏng search nhỏ.'],
      ['Tìm kiếm và suy luận', ['Heuristic search và A*', 'Logic mệnh đề/vị từ và knowledge representation', 'Rule-based reasoning và inference overview'], 'Xây dựng hệ luật nhỏ hoặc bộ giải tìm kiếm.', 'Prototype search/rule engine.'],
      ['Học từ dữ liệu và AI ứng dụng', ['Machine learning overview và phân biệt supervised/unsupervised', 'Evaluation, bias và data quality', 'NLP/vision/recommender use cases overview'], 'Chọn bài toán và xác định dữ liệu/metric phù hợp.', 'AI problem brief và baseline.'],
      ['Prototype và trách nhiệm', ['Tích hợp mô hình hoặc dịch vụ AI', 'Explainability, privacy và human oversight', 'Testing, failure analysis và documentation'], 'Tạo demo AI nhỏ và ghi nhận trường hợp thất bại.', 'AI prototype và model card rút gọn.']
    ],
    capstone: 'Prototype AI giải quyết một bài toán hẹp, có baseline, metric, ví dụ lỗi và phần giới hạn/trách nhiệm.',
    assessment: ['Mô hình hóa và search: 30%.', 'Suy luận/kiến thức: 25%.', 'Prototype và đánh giá: 45%.']
  },
  'machine-learning': {
    weeks: '5 tuần', prerequisite: 'Python, đại số tuyến tính, xác suất thống kê cơ bản.',
    outcomes: ['Chuẩn bị dữ liệu và tạo baseline ML.', 'Huấn luyện mô hình supervised/unsupervised cơ bản.', 'Đánh giá, tránh data leakage và trình bày giới hạn mô hình.'],
    phases: [
      ['Data và ML workflow', ['Problem framing, target và feature', 'Train/validation/test split và leakage', 'EDA, missing values và preprocessing'], 'Khám phá dataset nhỏ và tạo data pipeline.', 'EDA notebook và data dictionary.'],
      ['Supervised learning', ['Linear/logistic regression', 'Decision tree, random forest và k-NN overview', 'Regularization và feature engineering'], 'Huấn luyện baseline và so sánh hai mô hình.', 'Notebook supervised learning.'],
      ['Unsupervised và evaluation', ['Clustering: K-means và đánh giá cụm', 'Dimensionality reduction overview', 'Metrics, cross-validation và threshold'], 'Chọn metric phù hợp theo mục tiêu bài toán.', 'Bảng so sánh mô hình/metric.'],
      ['Tuning và triển khai', ['Hyperparameter tuning và error analysis', 'Pipeline, reproducibility và model persistence', 'Model monitoring, fairness và limitations'], 'Đóng gói pipeline dự đoán có kiểm tra đầu vào.', 'ML project có notebook, pipeline và model report.']
    ],
    capstone: 'Dự án ML từ EDA đến baseline, so sánh mô hình, error analysis và báo cáo giới hạn.',
    assessment: ['Dữ liệu và preprocessing: 25%.', 'Huấn luyện và đánh giá: 40%.', 'Tuning, phân tích và báo cáo: 35%.']
  },
  'internet-of-things': {
    weeks: '4–5 tuần', prerequisite: 'Lập trình cơ bản, mạng máy tính và điện tử nhập môn.',
    outcomes: ['Mô tả kiến trúc IoT từ device đến application.', 'Thu thập, truyền và lưu telemetry.', 'Xây dựng prototype mô phỏng có bảo mật và xử lý lỗi cơ bản.'],
    phases: [
      ['Kiến trúc IoT', ['Device, gateway, platform và application layers', 'Sensor, actuator và telemetry', 'Power, connectivity và device constraints'], 'Vẽ kiến trúc IoT cho một bài toán giám sát.', 'IoT system diagram.'],
      ['Thiết bị và dữ liệu', ['Đọc dữ liệu cảm biến hoặc mô phỏng', 'Payload, timestamp và data quality', 'MQTT/HTTP và giao thức telemetry overview'], 'Tạo thiết bị mô phỏng gửi dữ liệu định kỳ.', 'Device simulator và sample telemetry.'],
      ['Nền tảng và ứng dụng', ['Message broker và topic structure', 'Lưu trữ, dashboard và alert rules', 'Device identity và fleet management concepts'], 'Nối telemetry với backend/dashboard thử nghiệm.', 'IoT dashboard có dữ liệu.'],
      ['Bảo mật và tích hợp', ['Secure onboarding và credential handling', 'Network segmentation và update strategy', 'Reliability, retry và monitoring'], 'Kiểm thử mất kết nối và phục hồi trong simulator.', 'IoT prototype và test report.']
    ],
    capstone: 'Hệ thống IoT mô phỏng từ thiết bị đến dashboard, có telemetry, cảnh báo và checklist bảo mật.',
    assessment: ['Kiến trúc và thiết bị: 25%.', 'Giao thức và dữ liệu: 35%.', 'Tích hợp, độ tin cậy và bảo mật: 40%.']
  },
  'cloud-computing': {
    weeks: '4 tuần', prerequisite: 'Linux/CLI, mạng căn bản, Git và kiến thức web cơ bản.',
    outcomes: ['Phân biệt IaaS, PaaS, SaaS và mô hình triển khai cloud.', 'Triển khai ứng dụng với cấu hình, container và dịch vụ quản lý.', 'Theo dõi, bảo mật và ước lượng chi phí ở mức nhập môn.'],
    phases: [
      ['Nền tảng cloud', ['Cloud characteristics và shared responsibility', 'IaaS, PaaS, SaaS và deployment models', 'Region, zone, compute, storage và network'], 'Thiết kế sơ đồ cloud cho một ứng dụng web nhỏ.', 'Cloud architecture diagram.'],
      ['Compute và dữ liệu', ['Virtual machine, image và autoscaling overview', 'Object/block/file storage concepts', 'Managed database và backup concepts'], 'Triển khai thử ứng dụng và database trong môi trường miễn phí/lab.', 'Bản triển khai cloud lab.'],
      ['Container và delivery', ['Docker image, container và registry', 'Environment, secret và deployment configuration', 'CI/CD và infrastructure concepts'], 'Containerize ứng dụng và tạo pipeline kiểm tra.', 'Dockerfile và pipeline mẫu.'],
      ['Vận hành và tối ưu', ['IAM, network security và least privilege', 'Logs, metrics, tracing và alert', 'Cost estimation, reliability và disaster recovery overview'], 'Tạo checklist vận hành và đánh giá chi phí giả định.', 'Cloud operations runbook.']
    ],
    capstone: 'Triển khai ứng dụng containerized trên nền tảng cloud/lab, có database, monitoring, secret handling và hướng dẫn vận hành.',
    assessment: ['Cloud concepts: 25%.', 'Triển khai và container: 40%.', 'Security, observability và cost: 35%.']
  },
  'digital-image-processing': {
    weeks: '4 tuần', prerequisite: 'Python cơ bản, đại số tuyến tính và toán ma trận.',
    outcomes: ['Biểu diễn ảnh số và hiểu pixel, color space, sampling.', 'Áp dụng biến đổi, lọc và phân đoạn cơ bản.', 'Đánh giá kết quả xử lý qua hình ảnh và chỉ số phù hợp.'],
    phases: [
      ['Biểu diễn ảnh', ['Image, pixel, resolution và bit depth', 'RGB, grayscale và color spaces', 'Sampling, quantization và histogram'], 'Đọc ảnh và thống kê histogram bằng Python.', 'Notebook khám phá ảnh.'],
      ['Biến đổi và cải thiện ảnh', ['Brightness, contrast và histogram equalization', 'Spatial filtering và convolution', 'Noise reduction và edge detection'], 'So sánh các bộ lọc trên tập ảnh thử nghiệm.', 'Bộ ảnh trước/sau có chú giải.'],
      ['Phân tích và phân đoạn', ['Geometric transformations', 'Thresholding và morphology', 'Segmentation và feature extraction nhập môn'], 'Tách đối tượng trong ảnh với phương pháp phù hợp.', 'Pipeline xử lý ảnh có metric đơn giản.'],
      ['Ứng dụng và đánh giá', ['Image classification overview', 'Metrics, confusion matrix và error cases', 'Tối ưu pipeline và tài liệu hóa'], 'Xây dựng demo xử lý một loại ảnh cụ thể.', 'Image processing mini project.']
    ],
    capstone: 'Pipeline xử lý ảnh từ đầu vào đến kết quả, có so sánh tham số, ví dụ thất bại và đánh giá.',
    assessment: ['Biểu diễn và biến đổi: 25%.', 'Lọc/phân đoạn: 40%.', 'Project và đánh giá: 35%.']
  },
  'speech-processing': {
    weeks: '4 tuần', prerequisite: 'Python, đại số và kiến thức tín hiệu cơ bản.',
    outcomes: ['Hiểu tín hiệu tiếng nói ở miền thời gian và tần số.', 'Trích xuất đặc trưng âm thanh cơ bản.', 'Xây dựng thử nghiệm nhận dạng/ phân loại tiếng nói và đánh giá giới hạn.'],
    phases: [
      ['Tín hiệu tiếng nói', ['Sampling rate, amplitude và waveform', 'Framing, windowing và spectrogram', 'Noise, silence và preprocessing'], 'Đọc và trực quan hóa một file âm thanh.', 'Audio exploration notebook.'],
      ['Đặc trưng âm thanh', ['Energy, zero-crossing rate và spectrum', 'MFCC và đặc trưng phổ cơ bản', 'Feature normalization và dataset preparation'], 'Trích xuất đặc trưng từ một tập âm thanh nhỏ.', 'Bảng feature và notebook.'],
      ['Nhận dạng và phân loại', ['Speech activity detection', 'Phân loại từ khóa/âm thanh đơn giản', 'ASR/TTS overview và pipeline'], 'Xây dựng baseline phân loại âm thanh hoặc từ khóa.', 'Speech prototype baseline.'],
      ['Đánh giá và ứng dụng', ['WER/accuracy và error analysis', 'Accent, noise, privacy và dataset bias', 'Demo, latency và documentation'], 'Đánh giá model trên nhóm mẫu khác nhau.', 'Báo cáo thử nghiệm xử lý tiếng nói.']
    ],
    capstone: 'Demo xử lý âm thanh hoặc nhận dạng từ khóa, có dataset note, baseline, metric và phân tích lỗi.',
    assessment: ['Tín hiệu và tiền xử lý: 25%.', 'Feature và mô hình: 40%.', 'Đánh giá và báo cáo: 35%.']
  },
  'information-theory': {
    weeks: '3–4 tuần', prerequisite: 'Xác suất thống kê, logarit và toán rời rạc.',
    outcomes: ['Tính entropy, conditional entropy và mutual information.', 'Hiểu mã hóa nguồn và các giới hạn nén.', 'Phân tích dung lượng kênh và ý nghĩa của nhiễu.'],
    phases: [
      ['Lượng tin và entropy', ['Lượng tin và xác suất sự kiện', 'Entropy nguồn rời rạc', 'Joint/conditional entropy và mutual information'], 'Tính entropy cho nguồn có phân phối xác suất cho trước.', 'Bảng bài tập entropy.'],
      ['Mã hóa nguồn', ['Mã prefix và instantaneous code', 'Huffman coding', 'Hiệu suất mã và giới hạn mã hóa'], 'Xây dựng mã Huffman và tính độ dài trung bình.', 'Mã nguồn và bảng mã.'],
      ['Kênh có nhiễu', ['Discrete memoryless channel', 'Channel capacity và mutual information', 'Error probability và coding intuition'], 'Tính capacity cho kênh mẫu và diễn giải.', 'Bài giải kênh truyền.'],
      ['Ứng dụng và tổng hợp', ['Source/channel coding trade-off', 'Liên hệ nén dữ liệu và truyền thông', 'Ôn công thức và điều kiện áp dụng'], 'Phân tích một hệ thống truyền tin từ nguồn đến kênh.', 'Sơ đồ hệ thống và đề tổng hợp.']
    ],
    capstone: 'Phân tích một nguồn tin và kênh truyền giả định, tính entropy, mã hóa và capacity.',
    assessment: ['Entropy và xác suất: 30%.', 'Mã hóa nguồn: 35%.', 'Kênh và ứng dụng: 35%.']
  },
  'data-mining': {
    weeks: '4 tuần', prerequisite: 'Python, SQL và xác suất thống kê nhập môn.',
    outcomes: ['Chuẩn bị dữ liệu cho quá trình khai phá.', 'Áp dụng classification, clustering và association rules ở mức cơ bản.', 'Đánh giá chất lượng mẫu và giải thích kết quả.'],
    phases: [
      ['Quy trình khai phá dữ liệu', ['KDD/CRISP-DM và problem framing', 'Data cleaning, integration và transformation', 'Feature selection và sampling'], 'Chuẩn hóa bộ dữ liệu và ghi data profiling.', 'Data preparation notebook.'],
      ['Classification và prediction', ['Decision tree và rule-based classifier', 'k-NN/naive Bayes overview', 'Evaluation metrics và class imbalance'], 'Huấn luyện baseline và đánh giá confusion matrix.', 'Classification report.'],
      ['Clustering và association', ['K-means và phân cụm phân cấp overview', 'Distance/similarity và cluster evaluation', 'Association rules, support và confidence'], 'Phân cụm dữ liệu và trích luật kết hợp mẫu.', 'Clustering/association notebook.'],
      ['Diễn giải và ứng dụng', ['Outlier/anomaly detection overview', 'Pattern interpretation và visualization', 'Privacy, bias và reproducibility'], 'Trình bày phát hiện dữ liệu và giới hạn.', 'Data mining mini project.']
    ],
    capstone: 'Dự án khai phá một dataset có câu hỏi rõ ràng, preprocessing, ít nhất hai phương pháp và đánh giá.',
    assessment: ['Chuẩn bị dữ liệu: 25%.', 'Thuật toán khai phá: 40%.', 'Diễn giải và báo cáo: 35%.']
  },
  'data-warehousing': {
    weeks: '3–4 tuần', prerequisite: 'SQL, database design và thống kê cơ bản.',
    outcomes: ['Phân biệt OLTP, OLAP và mục tiêu kho dữ liệu.', 'Thiết kế fact, dimension và schema phân tích.', 'Xây dựng luồng ETL/ELT và kiểm tra chất lượng dữ liệu.'],
    phases: [
      ['Kiến trúc kho dữ liệu', ['OLTP vs OLAP và data warehouse concepts', 'Data mart, lake và lakehouse overview', 'Architecture layers và metadata'], 'Vẽ kiến trúc kho dữ liệu cho tổ chức giả định.', 'Warehouse architecture diagram.'],
      ['Mô hình chiều', ['Fact table, dimension và grain', 'Star schema và snowflake schema', 'Slowly changing dimensions overview'], 'Thiết kế star schema cho dữ liệu bán hàng.', 'Dimensional model và data dictionary.'],
      ['ETL/ELT và chất lượng', ['Extract, transform, load và orchestration', 'Incremental load và data validation', 'Data lineage, profiling và quality checks'], 'Xây pipeline nạp dữ liệu mẫu và kiểm tra lỗi.', 'ETL pipeline có log.'],
      ['Phân tích và vận hành', ['OLAP operations và aggregate', 'Performance, partition và refresh strategy', 'Governance, access control và reporting'], 'Tạo báo cáo phân tích từ mô hình chiều.', 'Data warehouse mini project.']
    ],
    capstone: 'Kho dữ liệu mini từ dữ liệu nguồn đến star schema, ETL, kiểm tra chất lượng và dashboard.',
    assessment: ['Kiến trúc và dimensional modeling: 35%.', 'ETL/ELT và quality: 35%.', 'Phân tích và vận hành: 30%.']
  },
  'systems-analysis-design': {
    weeks: '4 tuần', prerequisite: 'Tin học cơ bản, database và kỹ năng giao tiếp.',
    outcomes: ['Khảo sát quy trình và xác định yêu cầu stakeholder.', 'Mô hình hóa chức năng, dữ liệu và tương tác hệ thống.', 'Đề xuất thiết kế logic và đánh giá giải pháp theo tiêu chí.'],
    phases: [
      ['Khảo sát và đặc tả', ['Problem statement, stakeholder và scope', 'Interview, observation và document analysis', 'Use case và functional/non-functional requirements'], 'Phỏng vấn giả lập và viết SRS rút gọn.', 'SRS và stakeholder map.'],
      ['Mô hình hóa quy trình', ['BPMN/activity diagram và business process', 'Use case diagram và use case specification', 'Data flow và domain model overview'], 'Mô hình hóa quy trình hiện tại và quy trình đề xuất.', 'As-is/to-be process diagrams.'],
      ['Thiết kế hệ thống', ['ERD và data dictionary', 'UML class, sequence và component diagrams', 'Architecture, interface và API design'], 'Thiết kế một phân hệ từ use case đến dữ liệu.', 'System design package.'],
      ['Đánh giá và bàn giao', ['Prototype và usability feedback', 'Traceability, acceptance criteria và change control', 'Feasibility, risk và solution evaluation'], 'Trình bày giải pháp trước stakeholder giả lập.', 'Hồ sơ phân tích – thiết kế hoàn chỉnh.']
    ],
    capstone: 'Bộ hồ sơ phân tích và thiết kế một hệ thống nhỏ gồm SRS, BPMN, UML, ERD và prototype.',
    assessment: ['Khảo sát/đặc tả: 30%.', 'Mô hình hóa và thiết kế: 40%.', 'Đánh giá và trình bày: 30%.']
  },
  'management-information-systems': {
    weeks: '3 tuần', prerequisite: 'Tin học văn phòng và kiến thức quản trị đại cương.',
    outcomes: ['Giải thích vai trò của dữ liệu và hệ thống thông tin trong tổ chức.', 'Phân biệt các loại hệ thống hỗ trợ tác nghiệp, quản lý và quyết định.', 'Đánh giá một giải pháp thông tin theo giá trị, rủi ro và quy trình.'],
    phases: [
      ['Tổ chức và thông tin', ['Dữ liệu, thông tin, tri thức và quy trình', 'Thành phần của hệ thống thông tin', 'Vai trò MIS trong cơ cấu tổ chức'], 'Vẽ dòng dữ liệu của một quy trình nghiệp vụ.', 'Sơ đồ thông tin tổ chức.'],
      ['Các loại hệ thống', ['TPS, MIS, DSS và ESS overview', 'ERP, CRM và SCM concepts', 'Business intelligence và dashboard'], 'Ghép bài toán quản trị với loại hệ thống phù hợp.', 'Bảng use case hệ thống.'],
      ['Dữ liệu và quyết định', ['Data quality, governance và master data', 'KPI, reporting và decision support', 'Tích hợp hệ thống và quy trình'], 'Thiết kế dashboard cho một quyết định quản lý.', 'KPI dashboard prototype.'],
      ['Triển khai và quản trị', ['Business-IT alignment và project lifecycle', 'Security, privacy và change management', 'Đánh giá lợi ích, chi phí và rủi ro'], 'Lập business case ngắn cho dự án MIS.', 'MIS proposal.']
    ],
    capstone: 'Đề xuất một hệ thống thông tin quản lý cho tổ chức giả định, có quy trình, KPI, lợi ích và rủi ro.',
    assessment: ['Khái niệm và hệ thống: 30%.', 'Phân tích quy trình/dữ liệu: 35%.', 'Đề xuất giải pháp: 35%.']
  },
  'ecommerce': {
    weeks: '4 tuần', prerequisite: 'Web programming, database và kiến thức kinh doanh cơ bản.',
    outcomes: ['Mô tả mô hình và quy trình thương mại điện tử.', 'Thiết kế catalog, giỏ hàng, đơn hàng và luồng thanh toán giả lập.', 'Đánh giá UX, bảo mật và chỉ số hiệu quả bán hàng.'],
    phases: [
      ['Mô hình kinh doanh số', ['B2C, B2B, C2C và marketplace', 'Value proposition, customer journey và business model', 'Catalog, pricing và inventory concepts'], 'Phân tích hành trình mua hàng của một cửa hàng mẫu.', 'Business model canvas và customer journey.'],
      ['Trải nghiệm mua hàng', ['Product listing, search/filter và product detail', 'Cart, checkout và order lifecycle', 'Responsive UI, accessibility và conversion basics'], 'Thiết kế giao diện cửa hàng và luồng checkout giả lập.', 'Storefront prototype.'],
      ['Backend và vận hành', ['Product, inventory, customer và order data model', 'Order API, notification và payment sandbox concepts', 'Shipping, refund và customer support workflow'], 'Xây dựng CRUD sản phẩm/đơn hàng trong môi trường demo.', 'Commerce backend prototype.'],
      ['Phân tích và bảo mật', ['Analytics funnel, conversion và retention', 'Fraud awareness, privacy và secure checkout', 'SEO, content và operations dashboard'], 'Phân tích dữ liệu bán hàng mẫu và đề xuất cải thiện.', 'E-commerce mini project và dashboard.']
    ],
    capstone: 'Cửa hàng demo có catalog, cart, checkout giả lập, quản lý đơn hàng và dashboard chỉ số.',
    assessment: ['Mô hình và UX: 25%.', 'Chức năng/ dữ liệu: 40%.', 'Analytics, security và báo cáo: 35%.']
  },
  'information-retrieval': {
    weeks: '3–4 tuần', prerequisite: 'Python cơ bản, cấu trúc dữ liệu và xác suất nhập môn.',
    outcomes: ['Hiểu biểu diễn văn bản, tokenization và inverted index.', 'Xây truy vấn tìm kiếm và xếp hạng tài liệu đơn giản.', 'Đánh giá chất lượng truy hồi bằng precision/recall và phân tích lỗi.'],
    phases: [
      ['Văn bản và indexing', ['Document collection và text preprocessing', 'Tokenization, normalization và stopwords', 'Inverted index và term frequency'], 'Xây inverted index cho tập tài liệu nhỏ.', 'Search index prototype.'],
      ['Truy vấn và xếp hạng', ['Boolean retrieval và query processing', 'TF-IDF và cosine similarity', 'BM25 concept và relevance ranking'], 'Xây search engine mini cho tài liệu văn bản.', 'Search engine baseline.'],
      ['Đánh giá và cải thiện', ['Precision, recall, F1 và MAP overview', 'Relevance judgment và test query set', 'Synonym, stemming và query expansion'], 'Đánh giá kết quả trên bộ truy vấn mẫu.', 'Evaluation report.'],
      ['Ứng dụng và mở rộng', ['Metadata, filters và faceted search', 'Vector search/semantic retrieval overview', 'Latency, index update và privacy'], 'Bổ sung tìm kiếm theo metadata hoặc semantic baseline.', 'Information retrieval mini project.']
    ],
    capstone: 'Công cụ tìm kiếm tài liệu có index, ranking, bộ truy vấn đánh giá và báo cáo precision/recall.',
    assessment: ['Index và truy vấn: 30%.', 'Ranking: 30%.', 'Evaluation và project: 40%.']
  },
  'search-engine-optimization': {
    weeks: '2–3 tuần', prerequisite: 'HTML, web publishing và kiến thức nội dung cơ bản.',
    outcomes: ['Hiểu crawling, indexing và ranking ở mức khái quát.', 'Tối ưu cấu trúc kỹ thuật và nội dung cho khả năng tìm kiếm.', 'Đo hiệu quả bằng dữ liệu và tránh kỹ thuật spam.'],
    phases: [
      ['Nền tảng tìm kiếm', ['Crawl, index, rank và search intent', 'Keyword research và topic mapping', 'SERP, snippet và search appearance'], 'Xây topic map cho một website mẫu.', 'SEO keyword/topic map.'],
      ['On-page và nội dung', ['Title, heading, meta description và URL', 'Search intent, helpful content và internal link', 'Image alt, structured data overview và accessibility'], 'Tối ưu một trang nội dung theo checklist.', 'Bản before/after on-page.'],
      ['Technical SEO', ['Robots.txt, sitemap và canonical', 'Mobile friendliness, performance và Core Web Vitals concepts', 'Redirect, duplicate content và crawl issues'], 'Kiểm tra website thử nghiệm bằng công cụ phù hợp.', 'Technical SEO audit.'],
      ['Đo lường và cải thiện', ['Search Console/analytics concepts', 'Impressions, clicks, CTR và position', 'Content refresh và ethical SEO'], 'Lập kế hoạch cải thiện dựa trên dữ liệu giả lập.', 'SEO action plan và dashboard mẫu.']
    ],
    capstone: 'SEO audit cho website cá nhân/lab, có technical checks, on-page revisions và kế hoạch đo lường.',
    assessment: ['Search fundamentals: 20%.', 'On-page/technical audit: 45%.', 'Đo lường và kế hoạch: 35%.']
  },
  'general-economics': {
    weeks: '3 tuần', prerequisite: 'Toán phổ thông và khả năng đọc biểu đồ.',
    outcomes: ['Hiểu cung cầu, giá cả và cân bằng thị trường.', 'Phân biệt các chỉ tiêu kinh tế vi mô/vĩ mô cơ bản.', 'Đọc dữ liệu kinh tế và nêu giới hạn của kết luận.'],
    phases: [
      ['Kinh tế học và lựa chọn', ['Khan hiếm, chi phí cơ hội và đường giới hạn khả năng sản xuất', 'Cung, cầu và cân bằng thị trường', 'Độ co giãn và tác động chính sách'], 'Vẽ đồ thị cung cầu và phân tích cú sốc thị trường.', 'Bộ đồ thị vi mô.'],
      ['Doanh nghiệp và thị trường', ['Sản xuất, chi phí và doanh thu', 'Cạnh tranh hoàn hảo và các cấu trúc thị trường', 'Thất bại thị trường và ngoại tác'], 'So sánh hành vi doanh nghiệp trong hai cấu trúc thị trường.', 'Bài phân tích doanh nghiệp.'],
      ['Kinh tế vĩ mô', ['GDP, tăng trưởng và chu kỳ kinh tế', 'Lạm phát, thất nghiệp và chỉ số giá', 'Tiền tệ, tài khóa và tổng cầu overview'], 'Đọc bộ chỉ tiêu kinh tế và diễn giải biến động.', 'Bảng chỉ tiêu và ghi chú phân tích.'],
      ['Ứng dụng và tổng kết', ['Thương mại quốc tế và tỷ giá khái quát', 'Phân phối thu nhập và phát triển', 'Đánh giá chính sách và lập luận kinh tế'], 'Viết bài phân tích ngắn dùng dữ liệu được cung cấp.', 'Bài tổng hợp kinh tế học.']
    ],
    capstone: 'Bản phân tích một vấn đề kinh tế bằng đồ thị và chỉ tiêu, nêu giả định và giới hạn dữ liệu.',
    assessment: ['Khái niệm vi mô: 30%.', 'Khái niệm vĩ mô: 30%.', 'Phân tích dữ liệu/tình huống: 40%.']
  },
  'management-introduction': {
    weeks: '2–3 tuần', prerequisite: 'Không yêu cầu; nên có ví dụ từ hoạt động nhóm.',
    outcomes: ['Giải thích chức năng hoạch định, tổ chức, lãnh đạo và kiểm soát.', 'Phân tích môi trường và cơ cấu tổ chức cơ bản.', 'Lập kế hoạch và chỉ số theo dõi cho một hoạt động nhỏ.'],
    phases: [
      ['Tổng quan quản trị', ['Khái niệm, vai trò và cấp quản trị', 'Môi trường bên trong và bên ngoài tổ chức', 'Các trường phái tư tưởng quản trị overview'], 'Phân tích môi trường của một tổ chức quen thuộc.', 'Sơ đồ tổ chức và môi trường.'],
      ['Hoạch định và tổ chức', ['Mục tiêu SMART và chiến lược cơ bản', 'Ra quyết định và lập kế hoạch', 'Cơ cấu tổ chức, phân quyền và phối hợp'], 'Lập kế hoạch một sự kiện hoặc dự án nhóm.', 'Kế hoạch và ma trận trách nhiệm.'],
      ['Lãnh đạo và kiểm soát', ['Động lực, giao tiếp và phong cách lãnh đạo', 'Làm việc nhóm và giải quyết xung đột', 'KPI, kiểm soát và cải tiến'], 'Thiết kế KPI và quy trình kiểm tra tiến độ.', 'Bảng KPI và nhịp review.'],
      ['Ứng dụng quản trị', ['Quản trị thay đổi và văn hóa tổ chức', 'Đạo đức và trách nhiệm xã hội', 'Tổng kết bốn chức năng quản trị'], 'Phân tích một tình huống quản trị và đề xuất giải pháp.', 'Management case report.']
    ],
    capstone: 'Kế hoạch quản trị một hoạt động/dự án nhỏ, có mục tiêu, phân công, KPI và rủi ro.',
    assessment: ['Khái niệm và môi trường: 25%.', 'Hoạch định/tổ chức: 35%.', 'Tình huống và kế hoạch: 40%.']
  },
  'quality-management-introduction': {
    weeks: '2–3 tuần', prerequisite: 'Kiến thức quy trình và quản trị đại cương.',
    outcomes: ['Hiểu khái niệm chất lượng, khách hàng và cải tiến liên tục.', 'Sử dụng một số công cụ chất lượng cơ bản.', 'Đề xuất hành động cải tiến có dữ liệu và tiêu chí đo.'],
    phases: [
      ['Chất lượng và hệ thống', ['Khái niệm chất lượng và voice of customer', 'Chi phí chất lượng và sự hài lòng', 'Quality management system overview'], 'Xác định yêu cầu chất lượng cho một dịch vụ.', 'Bảng CTQ và stakeholder.'],
      ['Công cụ chất lượng', ['PDCA và continuous improvement', 'Pareto, fishbone và 5 Whys', 'Check sheet, histogram và control chart concepts'], 'Phân tích nguyên nhân một lỗi lặp lại bằng công cụ phù hợp.', 'Bộ công cụ phân tích lỗi.'],
      ['Đo lường và cải tiến', ['KPI, defect rate và process capability overview', 'Process mapping và standard work', 'Audit và corrective/preventive action'], 'Thiết kế chỉ số và kế hoạch cải tiến quy trình.', 'Improvement plan.'],
      ['Ứng dụng và đánh giá', ['Risk-based thinking và customer feedback', 'Quản lý thay đổi và duy trì cải tiến', 'Trình bày kết quả và bài học'], 'Mô phỏng một chu trình PDCA bằng dữ liệu giả lập.', 'Báo cáo cải tiến chất lượng.']
    ],
    capstone: 'Đề án cải tiến một quy trình nhỏ bằng dữ liệu, phân tích nguyên nhân, PDCA và chỉ số đánh giá.',
    assessment: ['Nguyên lý chất lượng: 25%.', 'Công cụ và phân tích: 35%.', 'Đề án cải tiến: 40%.']
  },
  'english-1': {
    weeks: '4 tuần', prerequisite: 'Làm bài kiểm tra đầu vào ngắn để xác định trình độ.',
    outcomes: ['Củng cố từ vựng và cấu trúc câu tiếng Anh nền tảng.', 'Đọc hiểu thông tin ngắn và nghe ý chính.', 'Viết câu/đoạn ngắn và giao tiếp tình huống thường gặp.'],
    phases: [
      ['Nền tảng ngôn ngữ', ['Phát âm âm cơ bản và trọng âm từ', 'Từ loại, đại từ, mạo từ và số ít/số nhiều', 'Present simple, be và have'], 'Mô tả bản thân, lịch học và thói quen bằng câu đúng.', 'Hồ sơ từ vựng và đoạn giới thiệu.'],
      ['Cấu trúc câu và giao tiếp', ['Present continuous và past simple nhập môn', 'Câu hỏi, phủ định và giới từ thông dụng', 'Giao tiếp lớp học, thời gian và địa điểm'], 'Thực hiện hội thoại ngắn theo tình huống.', 'Audio/viết hội thoại ngắn.'],
      ['Đọc và nghe', ['Đọc thông báo, email và đoạn văn ngắn', 'Nghe từ khóa, con số và thông tin cụ thể', 'Skimming, scanning và note-taking'], 'Trả lời câu hỏi đọc/nghe theo bằng chứng trong văn bản.', 'Reading/listening log.'],
      ['Viết và đánh giá', ['Viết câu ghép đơn giản và đoạn văn ngắn', 'Mô tả người, nơi chốn và hoạt động', 'Ôn tập ngữ pháp và kiểm tra tiến bộ'], 'Viết đoạn 80–100 từ và tự sửa lỗi phổ biến.', 'Portfolio Anh văn 1.']
    ],
    capstone: 'Portfolio gồm bài giới thiệu, email ngắn, đoạn mô tả và bản ghi luyện nghe/nói.',
    assessment: ['Từ vựng/ngữ pháp: 30%.', 'Đọc/nghe: 30%.', 'Nói/viết: 40%.']
  },
  'english-2': {
    weeks: '4 tuần', prerequisite: 'Đạt chuẩn đầu ra hoặc hoàn thành nội dung Anh văn 1.',
    outcomes: ['Mở rộng cấu trúc câu và vốn từ theo chủ đề.', 'Trao đổi thông tin, kể sự kiện và nêu ý kiến cơ bản.', 'Đọc văn bản vừa và viết đoạn có liên kết.'],
    phases: [
      ['Mở rộng ngữ pháp', ['Past simple/continuous và future forms', 'Comparatives, superlatives và quantifiers', 'Modal verbs và infinitive/gerund cơ bản'], 'Viết câu mô tả, so sánh và kể trải nghiệm.', 'Grammar practice portfolio.'],
      ['Giao tiếp theo chủ đề', ['Study, work, travel và daily services vocabulary', 'Asking for information và making arrangements', 'Giving opinions and reasons'], 'Thực hành role-play theo tình huống học tập/công việc.', 'Bản ghi hội thoại và từ vựng.'],
      ['Đọc và nghe mở rộng', ['Đọc email, bài giới thiệu và hướng dẫn', 'Nghe hội thoại dài hơn và nhận diện ý chính', 'Inference và reference words'], 'Tóm tắt một văn bản/nghe đoạn bằng 3–5 ý.', 'Reading/listening summary.'],
      ['Viết có liên kết', ['Topic sentence và supporting details', 'Linking words và paragraph unity', 'Proofreading và lỗi ngữ pháp thường gặp'], 'Viết đoạn 120–150 từ theo chủ đề.', 'Portfolio Anh văn 2.']
    ],
    capstone: 'Bộ bài nói tình huống và đoạn văn có luận điểm, ví dụ, liên từ và bản tự sửa.',
    assessment: ['Grammar/vocabulary: 25%.', 'Reading/listening: 30%.', 'Speaking/writing: 45%.']
  },
  'english-3': {
    weeks: '4 tuần', prerequisite: 'Hoàn thành Anh văn 2 hoặc có trình độ tương đương.',
    outcomes: ['Sử dụng tiếng Anh ở mức độc lập hơn trong học tập và đời sống.', 'Trình bày quan điểm và giải thích bằng ví dụ.', 'Đọc/nghe tài liệu dài hơn và viết đoạn/bài có cấu trúc.'],
    phases: [
      ['Ngôn ngữ học thuật nhập môn', ['Complex sentences và clause connectors', 'Passive voice, relative clauses và conditionals', 'Collocations và word formation'], 'Chuyển đổi câu và viết lại câu giữ nguyên nghĩa.', 'Grammar transformation set.'],
      ['Thảo luận và trình bày', ['Agree/disagree và supporting reasons', 'Explaining processes and problems', 'Presentation structure and signposting'], 'Trình bày 2–3 phút về một chủ đề học tập.', 'Slide/outline và audio presentation.'],
      ['Đọc/nghe học thuật', ['Đọc bài giải thích và bài báo phổ thông', 'Nghe lecture-style audio và ghi chú', 'Distinguishing fact, opinion and inference'], 'Tạo note và tóm tắt nội dung bằng tiếng Anh.', 'Bản tóm tắt có dẫn ý chính.'],
      ['Viết và chuẩn hóa', ['Opinion paragraph/short essay structure', 'Examples, cohesion and conclusion', 'Editing for grammar, clarity and tone'], 'Viết bài 180–220 từ và sửa theo checklist.', 'Writing portfolio Anh văn 3.']
    ],
    capstone: 'Bài thuyết trình ngắn và bài viết có lập luận, ví dụ và kết luận rõ ràng.',
    assessment: ['Ngữ pháp/từ vựng: 20%.', 'Đọc/nghe: 30%.', 'Nói/viết: 50%.']
  },
  'english-follow-up': {
    weeks: 'Tùy chuẩn đầu ra', prerequisite: 'Làm placement test và xác định chứng chỉ/mức chuẩn cần đạt.',
    outcomes: ['Xác định khoảng cách giữa năng lực hiện tại và chuẩn đầu ra.', 'Phát triển kỹ năng nghe, nói, đọc, viết theo mục tiêu.', 'Theo dõi tiến bộ bằng bài kiểm tra định kỳ và portfolio.'],
    phases: [
      ['Chẩn đoán và lập kế hoạch', ['Placement test theo kỹ năng', 'Phân tích lỗi từ vựng, ngữ pháp và phát âm', 'Chọn mục tiêu CEFR/chuẩn đầu ra phù hợp'], 'Lập learning plan có mục tiêu đo được.', 'Bảng baseline và kế hoạch cá nhân.'],
      ['Ngôn ngữ và tiếp nhận', ['Vocabulary expansion và collocations', 'Listening for gist/detail/inference', 'Reading speed, structure và vocabulary in context'], 'Hoàn thành lịch nghe/đọc có ghi lỗi và từ mới.', 'Listening/reading log.'],
      ['Sản xuất ngôn ngữ', ['Speaking fluency, pronunciation và interaction', 'Writing organization, cohesion và accuracy', 'Paraphrase, summarize và explain'], 'Ghi âm bài nói và viết bài theo rubric.', 'Speaking/writing portfolio.'],
      ['Luyện đề và đánh giá', ['Timed practice và strategy', 'Error log và targeted review', 'Mock test và reflection'], 'Làm đề thử, phân tích theo từng kỹ năng.', 'Báo cáo tiến bộ và kế hoạch tiếp theo.']
    ],
    capstone: 'Hồ sơ năng lực ngoại ngữ gồm baseline, bài nói/viết, mock test và kế hoạch cải thiện theo chuẩn đầu ra.',
    assessment: ['Tiến bộ theo kỹ năng: 30%.', 'Bài thực hành có rubric: 30%.', 'Mock test và portfolio: 40%.']
  },
  'physical-education': {
    weeks: 'Theo học kỳ', prerequisite: 'Tự đánh giá thể trạng; thực hiện theo hướng dẫn của giảng viên và cơ sở y tế khi cần.',
    outcomes: ['Hiểu nguyên tắc khởi động, vận động và hồi phục an toàn.', 'Thực hành kỹ năng nền tảng của nội dung thể thao được chọn.', 'Theo dõi tiến bộ thể lực mà không vượt quá giới hạn cá nhân.'],
    phases: [
      ['Sức khỏe và an toàn', ['Đánh giá thể lực ban đầu và mục tiêu thực tế', 'Khởi động, tư thế và nguyên tắc an toàn', 'Dinh dưỡng, nước và nghỉ ngơi cơ bản'], 'Lập nhật ký vận động và mức gắng sức phù hợp.', 'Baseline và kế hoạch vận động.'],
      ['Kỹ năng vận động nền tảng', ['Phối hợp, thăng bằng và linh hoạt', 'Sức bền tim mạch ở mức phù hợp', 'Sức mạnh và kiểm soát chuyển động'], 'Thực hành bài tập nền theo hướng dẫn trực tiếp.', 'Nhật ký kỹ thuật và tự đánh giá.'],
      ['Kỹ năng môn học', ['Luật và kỹ thuật cơ bản của môn được phân công', 'Phối hợp nhóm và tinh thần thể thao', 'Chiến lược tham gia an toàn'], 'Thực hành kỹ năng theo rubric của giảng viên.', 'Bảng kỹ năng môn học.'],
      ['Đánh giá và duy trì', ['Kiểm tra tiến bộ theo tiêu chí môn học', 'Hồi phục và phòng tránh chấn thương', 'Thiết lập thói quen vận động bền vững'], 'So sánh kết quả trước/sau và điều chỉnh mục tiêu.', 'Portfolio vận động và tự đánh giá.']
    ],
    capstone: 'Hồ sơ vận động theo học kỳ với mục tiêu, nhật ký thực hành và tự đánh giá an toàn.',
    assessment: ['Tham gia và an toàn: 25%.', 'Kỹ thuật/kỹ năng môn học: 45%.', 'Tiến bộ và thái độ: 30%.']
  },
  'national-defense-security': {
    weeks: 'Theo học kỳ/tổ chức tập trung', prerequisite: 'Thực hiện đúng quy định của cơ sở đào tạo và giảng viên phụ trách.',
    outcomes: ['Nắm mục tiêu, nội dung giáo dục quốc phòng và an ninh ở mức học phần.', 'Hiểu trách nhiệm công dân, pháp luật và ý thức tổ chức kỷ luật.', 'Hoàn thành nội dung học thuật và thực hành theo quy định chính thức.'],
    phases: [
      ['Nhập môn và pháp luật', ['Mục tiêu, cấu trúc và yêu cầu học phần', 'Kiến thức quốc phòng – an ninh và trách nhiệm công dân', 'Quy định, kỷ luật và an toàn trong học tập'], 'Tóm tắt nội quy và các yêu cầu học phần.', 'Checklist chuẩn bị học phần.'],
      ['Kiến thức nền tảng', ['Các vấn đề quốc phòng, an ninh trong chương trình', 'Quan điểm và chính sách theo tài liệu được giảng dạy', 'Vai trò của công dân và cộng đồng'], 'Lập sơ đồ chủ đề và hệ thống thuật ngữ.', 'Bản đồ kiến thức học thuật.'],
      ['Tổ chức và thực hành theo quy định', ['Nội dung thực hành do đơn vị đào tạo tổ chức', 'An toàn, tác phong và tuân thủ hướng dẫn', 'Đánh giá kỹ năng theo tiêu chí chính thức'], 'Hoàn thành hoạt động được giảng viên hướng dẫn trực tiếp.', 'Phiếu xác nhận/nhật ký hoạt động.'],
      ['Ôn tập và hoàn thành', ['Hệ thống hóa kiến thức và quy định', 'Luyện câu hỏi theo phạm vi học phần', 'Tổng kết, tự đánh giá và hoàn thành yêu cầu'], 'Ôn tập theo giáo trình và đề cương chính thức.', 'Hồ sơ học phần và bài tự đánh giá.']
    ],
    capstone: 'Hồ sơ hoàn thành học phần theo nội dung và biểu mẫu của đơn vị đào tạo; không thay thế huấn luyện chính thức.',
    assessment: ['Kiến thức học thuật: theo đề cương.', 'Tham gia và kỷ luật: theo quy định.', 'Thực hành: do giảng viên/đơn vị đào tạo đánh giá.']
  },
  'logic-introduction': {
    weeks: '2–3 tuần', prerequisite: 'Khả năng đọc hiểu và lập luận bằng ngôn ngữ tự nhiên.',
    outcomes: ['Nhận diện mệnh đề, suy luận và cấu trúc lập luận.', 'Phân biệt suy luận hợp lệ, ngụy biện và bằng chứng.', 'Xây dựng lập luận mạch lạc trong bài viết và thảo luận.'],
    phases: [
      ['Mệnh đề và khái niệm', ['Khái niệm, định nghĩa và phân loại', 'Mệnh đề và quan hệ giữa các mệnh đề', 'Ngôn ngữ, ý nghĩa và tính chính xác'], 'Phân tích câu và sửa định nghĩa mơ hồ.', 'Bảng khái niệm và ví dụ.'],
      ['Suy luận và chứng minh', ['Suy luận diễn dịch và quy nạp', 'Tiền đề, kết luận và cấu trúc chứng minh', 'Điều kiện cần, đủ và tương đương'], 'Tách tiền đề/kết luận trong các đoạn lập luận.', 'Bộ bài tập suy luận.'],
      ['Ngụy biện và bằng chứng', ['Ngụy biện hình thức và phi hình thức', 'Tương quan và quan hệ nhân quả', 'Đánh giá nguồn và bằng chứng'], 'Phân tích lập luận truyền thông và nhận diện lỗi.', 'Bảng phân tích ngụy biện.'],
      ['Lập luận ứng dụng', ['Xây dựng luận điểm và phản biện', 'Lập luận bằng dữ kiện và ví dụ', 'Trình bày kết luận có giới hạn'], 'Viết bài lập luận ngắn có phản biện đối lập.', 'Bài luận logic và checklist đánh giá.']
    ],
    capstone: 'Bài phân tích một lập luận thực tế, đánh dấu tiền đề, kết luận, bằng chứng và lỗi suy luận nếu có.',
    assessment: ['Khái niệm và cấu trúc: 25%.', 'Suy luận và ngụy biện: 40%.', 'Bài lập luận: 35%.']
  },
  'creative-methodology': {
    weeks: '2–3 tuần', prerequisite: 'Không yêu cầu; nên có vấn đề thực tế để thực hành.',
    outcomes: ['Xác định vấn đề và mở rộng phương án giải quyết.', 'Sử dụng kỹ thuật phát sinh ý tưởng và đánh giá ý tưởng.', 'Tạo prototype nhỏ và kiểm chứng với tiêu chí.'],
    phases: [
      ['Tư duy sáng tạo', ['Sáng tạo, đổi mới và tư duy thiết kế', 'Quan sát, đồng cảm và xác định vấn đề', 'Đặt câu hỏi và tái định nghĩa vấn đề'], 'Viết problem statement có đối tượng và nhu cầu rõ.', 'Problem brief.'],
      ['Phát sinh ý tưởng', ['Brainstorming và quy tắc tạo ý tưởng', 'SCAMPER, mind mapping và analogies', 'Tránh fixation và đánh giá vội'], 'Tạo nhiều phương án cho một vấn đề cụ thể.', 'Idea bank và mind map.'],
      ['Lựa chọn và thử nghiệm', ['Ma trận tác động – khả thi', 'Prototype nhanh và giả thuyết', 'Feedback và iteration'], 'Làm prototype giấy/digital và thu phản hồi.', 'Prototype và feedback log.'],
      ['Hoàn thiện và trình bày', ['Chọn giải pháp và tiêu chí thành công', 'Kế hoạch triển khai và rủi ro', 'Pitch giải pháp và retrospective'], 'Trình bày giải pháp dựa trên bằng chứng thử nghiệm.', 'Innovation mini project.']
    ],
    capstone: 'Prototype cho một vấn đề thực tế, có problem statement, các ý tưởng đã cân nhắc và feedback.',
    assessment: ['Phân tích vấn đề: 25%.', 'Quá trình tạo/chọn ý tưởng: 35%.', 'Prototype và trình bày: 40%.']
  },
  'systems-thinking': {
    weeks: '2–3 tuần', prerequisite: 'Không yêu cầu; nên chọn một hệ thống quen thuộc.',
    outcomes: ['Xác định thành phần, ranh giới và quan hệ trong hệ thống.', 'Nhận diện vòng lặp phản hồi, độ trễ và hệ quả ngoài dự kiến.', 'Đề xuất can thiệp có tính đến tác động toàn hệ thống.'],
    phases: [
      ['Nhìn hệ thống', ['System, boundary, environment và subsystem', 'Stock, flow và variable', 'Quan hệ nhân quả và causal loop'], 'Vẽ sơ đồ thành phần và quan hệ của một hệ thống.', 'System map.'],
      ['Động lực hệ thống', ['Feedback loop tăng cường/cân bằng', 'Delay và hành vi theo thời gian', 'Leverage points và unintended consequences'], 'Phân tích một vấn đề có vòng lặp phản hồi.', 'Causal loop diagram.'],
      ['Mô hình và can thiệp', ['Giả định, biến và mô hình đơn giản', 'Kịch bản và sensitivity', 'Can thiệp ngắn hạn/dài hạn'], 'So sánh hai phương án can thiệp theo kịch bản.', 'Scenario matrix.'],
      ['Ứng dụng', ['Đánh giá hệ quả bậc hai', 'Stakeholder và ranh giới hệ thống', 'Trình bày đề xuất có giới hạn'], 'Viết đề xuất cải tiến cho hệ thống đã chọn.', 'Systems thinking report.']
    ],
    capstone: 'Phân tích hệ thống thực tế bằng system map, causal loop và đề xuất một điểm can thiệp.',
    assessment: ['Mô hình hệ thống: 30%.', 'Phân tích động lực: 35%.', 'Đề xuất can thiệp: 35%.']
  },
  'planning-skills': {
    weeks: '2 tuần', prerequisite: 'Không yêu cầu.',
    outcomes: ['Chuyển mong muốn thành mục tiêu SMART.', 'Phân rã công việc, ước lượng thời gian và nguồn lực.', 'Theo dõi tiến độ và điều chỉnh kế hoạch.'],
    phases: [
      ['Mục tiêu và ưu tiên', ['Mục tiêu SMART và tiêu chí thành công', 'Phân biệt quan trọng/khẩn cấp', 'Xác định ràng buộc và nguồn lực'], 'Chuyển một mục tiêu lớn thành mục tiêu đo được.', 'Goal sheet.'],
      ['Phân rã và lập lịch', ['Task decomposition và milestone', 'Ước lượng thời lượng và dependency', 'Calendar, time blocking và buffer'], 'Tạo lịch thực hiện với mốc kiểm tra.', 'Work breakdown và timeline.'],
      ['Theo dõi và điều chỉnh', ['Kanban và trạng thái công việc', 'Risk, blocker và contingency', 'Weekly review và progress metrics'], 'Theo dõi kế hoạch một tuần và ghi sai lệch.', 'Progress dashboard.'],
      ['Tổng kết và cải tiến', ['Đánh giá kết quả theo tiêu chí', 'Rút kinh nghiệm và tái lập kế hoạch', 'Thói quen duy trì kế hoạch'], 'Viết retrospective cho một mục tiêu.', 'Personal planning portfolio.']
    ],
    capstone: 'Kế hoạch 4 tuần cho một mục tiêu học tập/dự án có milestone, task board và review.',
    assessment: ['Mục tiêu và ưu tiên: 25%.', 'Kế hoạch khả thi: 40%.', 'Theo dõi và điều chỉnh: 35%.']
  },
  'presentation-skills': {
    weeks: '2–3 tuần', prerequisite: 'Có chủ đề muốn trình bày; không yêu cầu kinh nghiệm sân khấu.',
    outcomes: ['Xác định người nghe và mục tiêu bài trình bày.', 'Tổ chức nội dung thành thông điệp, luận điểm và bằng chứng.', 'Trình bày rõ ràng, quản lý thời gian và trả lời câu hỏi.'],
    phases: [
      ['Người nghe và thông điệp', ['Audience analysis và mục tiêu thuyết trình', 'Key message và cấu trúc mở – thân – kết', 'Chọn bằng chứng và ví dụ'], 'Viết outline 1 trang cho chủ đề.', 'Presentation outline.'],
      ['Thiết kế slide', ['Một slide – một thông điệp', 'Typography, contrast và visual hierarchy', 'Biểu đồ, hình ảnh và nguồn trích dẫn'], 'Thiết kế bộ slide ngắn theo checklist.', 'Slide deck.'],
      ['Kỹ năng trình bày', ['Giọng nói, tốc độ và ngắt nghỉ', 'Ngôn ngữ cơ thể và eye contact', 'Chuyển ý và quản lý thời lượng'], 'Ghi hình bài nói và tự đánh giá.', 'Video rehearsal và feedback.'],
      ['Q&A và hoàn thiện', ['Lắng nghe và trả lời có cấu trúc', 'Xử lý câu hỏi khó và chưa biết', 'Tổng duyệt và retrospective'], 'Thuyết trình thử và trả lời câu hỏi từ người nghe.', 'Bài trình bày hoàn chỉnh và rubric.']
    ],
    capstone: 'Bài thuyết trình 5–7 phút có slide, phần hỏi đáp và bản tự đánh giá theo rubric.',
    assessment: ['Cấu trúc/thông điệp: 25%.', 'Thiết kế slide: 20%.', 'Trình bày và Q&A: 55%.']
  },
  'technical-scientific-writing': {
    weeks: '3 tuần', prerequisite: 'Kỹ năng viết tiếng Việt và sử dụng công cụ soạn thảo.',
    outcomes: ['Tổ chức báo cáo kỹ thuật theo cấu trúc rõ ràng.', 'Trình bày bảng, hình, công thức và trích dẫn nhất quán.', 'Viết nội dung khách quan, có nguồn và có thể kiểm chứng.'],
    phases: [
      ['Cấu trúc văn bản', ['Mục tiêu, đối tượng và thể loại văn bản', 'Bố cục báo cáo và logic chương/mục', 'Câu chủ đề, đoạn văn và tính mạch lạc'], 'Lập outline cho báo cáo kỹ thuật.', 'Report outline.'],
      ['Bảng, hình và dữ liệu', ['Caption, numbering và cross-reference', 'Bảng, biểu đồ và đơn vị đo', 'Công thức, ký hiệu và chú giải'], 'Chuẩn hóa một báo cáo có bảng và hình.', 'Bộ bảng/hình chuẩn hóa.'],
      ['Nguồn và chuẩn trình bày', ['Trích dẫn, tài liệu tham khảo và liêm chính học thuật', 'Style, heading, page layout và mục lục', 'Abstract, executive summary và appendix'], 'Tạo tài liệu có mục lục tự động và danh mục tham khảo.', 'Bản thảo báo cáo định dạng chuẩn.'],
      ['Biên tập và hoàn thiện', ['Technical editing và proofreading', 'Độ chính xác, tái lập và hạn chế khẳng định', 'Peer review và version control'], 'Biên tập chéo báo cáo theo checklist.', 'Báo cáo kỹ thuật hoàn chỉnh.']
    ],
    capstone: 'Báo cáo kỹ thuật 5–8 trang có mục lục, hình/bảng, trích dẫn và phần kết luận.',
    assessment: ['Bố cục và logic: 25%.', 'Độ chính xác và trình bày: 35%.', 'Nguồn, biên tập và hoàn thiện: 40%.']
  },
  'vietnamese-culture': {
    weeks: '2–3 tuần', prerequisite: 'Kỹ năng đọc hiểu văn bản xã hội – nhân văn.',
    outcomes: ['Nhận diện các khái niệm, thành tố và đặc trưng văn hóa.', 'Phân tích biểu hiện văn hóa trong lịch sử và đời sống.', 'Trình bày một chủ đề văn hóa có bối cảnh và dẫn chứng.'],
    phases: [
      ['Khái niệm và nền tảng', ['Văn hóa, văn minh và bản sắc', 'Các thành tố và chức năng của văn hóa', 'Điều kiện tự nhiên, lịch sử và xã hội'], 'Lập sơ đồ thành tố của một không gian văn hóa.', 'Cultural concept map.'],
      ['Không gian và lịch sử văn hóa', ['Các vùng văn hóa và đặc trưng khái quát', 'Tín ngưỡng, phong tục và lễ hội', 'Gia đình, làng xã và cộng đồng'], 'So sánh hai thực hành văn hóa theo bối cảnh.', 'Bảng so sánh có dẫn chứng.'],
      ['Văn hóa vật thể và phi vật thể', ['Di sản, kiến trúc và nghệ thuật', 'Ngôn ngữ, văn học và tri thức dân gian', 'Ẩm thực, trang phục và sinh hoạt'], 'Lập hồ sơ một di sản hoặc thực hành văn hóa.', 'Cultural case profile.'],
      ['Biến đổi và hội nhập', ['Giao lưu, tiếp biến và toàn cầu hóa', 'Bảo tồn và phát huy di sản', 'Văn hóa số và ứng xử đương đại'], 'Đề xuất cách giới thiệu/bảo tồn một giá trị văn hóa.', 'Bài trình bày chủ đề văn hóa.']
    ],
    capstone: 'Hồ sơ giới thiệu một giá trị văn hóa Việt Nam có nguồn, bối cảnh, ý nghĩa và đề xuất bảo tồn.',
    assessment: ['Khái niệm và bối cảnh: 25%.', 'Phân tích dẫn chứng: 40%.', 'Trình bày và đề xuất: 35%.']
  },
  'sociology-introduction': {
    weeks: '3 tuần', prerequisite: 'Kỹ năng đọc hiểu và quan sát hiện tượng xã hội.',
    outcomes: ['Hiểu đối tượng, phương pháp và các khái niệm xã hội học cơ bản.', 'Phân tích xã hội hóa, thiết chế, phân tầng và biến đổi xã hội.', 'Thiết kế quan sát/khảo sát nhỏ có đạo đức và giới hạn rõ.'],
    phases: [
      ['Nhập môn xã hội học', ['Đối tượng, phương pháp và lịch sử hình thành', 'Cấu trúc xã hội, địa vị và vai trò', 'Văn hóa, chuẩn mực và kiểm soát xã hội'], 'Phân tích một hành vi xã hội qua chuẩn mực và vai trò.', 'Bản đồ khái niệm xã hội học.'],
      ['Cá nhân và thiết chế', ['Xã hội hóa và nhóm xã hội', 'Gia đình, giáo dục, kinh tế và tôn giáo như thiết chế', 'Tổ chức và quyền lực'], 'Vẽ sơ đồ ảnh hưởng của thiết chế tới một vấn đề.', 'Institution map.'],
      ['Phân tầng và biến đổi', ['Giai cấp, địa vị và bất bình đẳng', 'Giới, dân số và đô thị hóa', 'Biến đổi xã hội và truyền thông'], 'Phân tích một xu hướng xã hội dựa trên số liệu được cung cấp.', 'Bài phân tích dữ liệu xã hội.'],
      ['Phương pháp và ứng dụng', ['Quan sát, phỏng vấn và khảo sát', 'Mẫu, câu hỏi và sai lệch nghiên cứu', 'Đạo đức, bảo mật và trình bày kết quả'], 'Thiết kế khảo sát nhỏ không thu thập dữ liệu nhạy cảm.', 'Research brief và bảng hỏi mẫu.']
    ],
    capstone: 'Đề cương nghiên cứu xã hội học quy mô nhỏ có câu hỏi, phương pháp, mẫu và nguyên tắc đạo đức.',
    assessment: ['Khái niệm xã hội học: 25%.', 'Phân tích hiện tượng: 35%.', 'Đề cương nghiên cứu: 40%.']
  },
  'it-project': {
    weeks: '6–8 tuần', prerequisite: 'Có nền tảng lập trình, database, Git và làm việc nhóm.',
    outcomes: ['Chọn đề tài, xác định phạm vi và tiêu chí nghiệm thu.', 'Thiết kế, xây dựng và kiểm thử sản phẩm CNTT.', 'Quản lý tiến độ, trình bày demo và bàn giao tài liệu.'],
    phases: [
      ['Đề xuất và phạm vi', ['Xác định vấn đề, người dùng và giá trị', 'Khảo sát giải pháp hiện có và tính khả thi', 'Scope, requirement và acceptance criteria'], 'Viết proposal và backlog ưu tiên.', 'Project proposal và requirement baseline.'],
      ['Phân tích và thiết kế', ['Use case, data model và architecture', 'UI/UX prototype và API contract', 'Risk, milestone và task assignment'], 'Duyệt thiết kế trước khi triển khai.', 'Design package và project plan.'],
      ['Phát triển và kiểm thử', ['Incremental implementation và Git workflow', 'Unit/integration testing và code review', 'Bug tracking và quality gate'], 'Tích hợp các module và chạy test theo sprint.', 'Sản phẩm beta và test report.'],
      ['Hoàn thiện và bảo vệ', ['Deployment, demo và user guide', 'Technical report và source code handover', 'Presentation, Q&A và retrospective'], 'Tổng duyệt sản phẩm, minh chứng và báo cáo.', 'Sản phẩm cuối, báo cáo và slide bảo vệ.']
    ],
    capstone: 'Một sản phẩm CNTT chạy được, có source code, test, tài liệu kỹ thuật, demo và báo cáo.',
    assessment: ['Phân tích và thiết kế: 25%.', 'Chất lượng sản phẩm: 40%.', 'Báo cáo, demo và bảo vệ: 35%.']
  },
  'specialized-essay': {
    weeks: '3–4 tuần', prerequisite: 'Đã học kiến thức nền của chuyên ngành và biết tìm tài liệu.',
    outcomes: ['Xác định câu hỏi và phạm vi tiểu luận.', 'Tổng hợp tài liệu và xây dựng lập luận có trích dẫn.', 'Viết, chỉnh sửa và trình bày kết quả đúng chuẩn học thuật.'],
    phases: [
      ['Chọn chủ đề và câu hỏi', ['Chọn vấn đề chuyên ngành có phạm vi vừa sức', 'Research question và mục tiêu', 'Tìm nguồn học thuật và đánh giá độ tin cậy'], 'Viết đề cương một trang và danh sách nguồn.', 'Topic proposal.'],
      ['Tổng quan và phương pháp', ['Tìm kiếm, sàng lọc và ghi chú tài liệu', 'Tổng quan nghiên cứu và khoảng trống', 'Phương pháp phân tích phù hợp'], 'Tạo ma trận tài liệu và phương pháp.', 'Literature matrix và methodology.'],
      ['Phân tích và viết', ['Xây dựng luận điểm và cấu trúc chương', 'Phân tích dữ liệu/nguồn và thảo luận', 'Trích dẫn và tránh đạo văn'], 'Viết bản nháp theo outline và gắn nguồn.', 'Draft tiểu luận.'],
      ['Biên tập và trình bày', ['Kiểm tra logic, bằng chứng và giới hạn', 'Format, citation và references', 'Tóm tắt và thuyết trình kết quả'], 'Peer review và sửa bản cuối.', 'Tiểu luận hoàn chỉnh và slide tóm tắt.']
    ],
    capstone: 'Tiểu luận chuyên ngành có câu hỏi rõ, tổng quan tài liệu, phương pháp, phân tích và trích dẫn.',
    assessment: ['Đề cương và nguồn: 20%.', 'Phân tích và lập luận: 40%.', 'Văn bản, trích dẫn và trình bày: 40%.']
  },
  'enterprise-internship': {
    weeks: 'Theo thời gian thực tập', prerequisite: 'Đáp ứng điều kiện thực tập của khoa/doanh nghiệp và có người hướng dẫn.',
    outcomes: ['Hiểu quy trình, vai trò và văn hóa làm việc tại đơn vị.', 'Tham gia nhiệm vụ phù hợp dưới sự hướng dẫn.', 'Ghi nhật ký, minh chứng và báo cáo trung thực, bảo mật.'],
    phases: [
      ['Chuẩn bị và hội nhập', ['Mục tiêu, vị trí và phạm vi thực tập', 'Quy định, bảo mật và an toàn thông tin', 'Tìm hiểu tổ chức, nhóm và quy trình'], 'Thống nhất kế hoạch với người hướng dẫn.', 'Internship plan và checklist onboarding.'],
      ['Quan sát và nhận nhiệm vụ', ['Quy trình công việc và công cụ sử dụng', 'Đọc tài liệu, tiêu chuẩn và coding/process conventions', 'Chia task và tiêu chí hoàn thành'], 'Ghi nhật ký công việc và câu hỏi cần hỗ trợ.', 'Nhật ký tuần và task log.'],
      ['Thực hiện và phản hồi', ['Hoàn thành nhiệm vụ theo phạm vi được giao', 'Kiểm thử, review và cập nhật tiến độ', 'Nhận feedback và cải thiện'], 'Bàn giao từng đầu việc có minh chứng được phép chia sẻ.', 'Deliverable đã được người hướng dẫn xác nhận.'],
      ['Tổng kết và báo cáo', ['Đối chiếu mục tiêu và kết quả', 'Bài học chuyên môn và kỹ năng', 'Bảo mật, trích dẫn và trình bày báo cáo'], 'Hoàn thiện báo cáo theo mẫu chính thức của khoa.', 'Internship report và presentation.']
    ],
    capstone: 'Báo cáo thực tập có nhật ký, nhiệm vụ, minh chứng được phép công bố và xác nhận của người hướng dẫn.',
    assessment: ['Kỷ luật và tham gia: theo đơn vị.', 'Kết quả nhiệm vụ: theo mentor.', 'Báo cáo và phản tư: theo khoa.']
  },
  'graduation-thesis': {
    weeks: 'Theo kế hoạch khóa luận', prerequisite: 'Đáp ứng điều kiện tốt nghiệp và được phân công/duyệt đề tài theo quy định.',
    outcomes: ['Xác định đề tài, câu hỏi và phương pháp phù hợp.', 'Thực hiện nghiên cứu hoặc phát triển sản phẩm có minh chứng.', 'Viết luận văn, bảo vệ và bàn giao kết quả đúng quy định.'],
    phases: [
      ['Đề tài và đề cương', ['Xác định vấn đề, mục tiêu và phạm vi', 'Khảo sát công trình liên quan và khoảng trống', 'Phương pháp, tiêu chí đánh giá và kế hoạch'], 'Trình bày đề cương để nhận góp ý từ người hướng dẫn.', 'Thesis proposal được duyệt.'],
      ['Nghiên cứu và thiết kế', ['Tổng quan tài liệu và cơ sở lý thuyết', 'Thiết kế phương pháp, dữ liệu hoặc kiến trúc', 'Đạo đức nghiên cứu và quản lý tài liệu'], 'Xây dựng kế hoạch thí nghiệm/triển khai có thể kiểm chứng.', 'Research/design package.'],
      ['Thực hiện và đánh giá', ['Triển khai, thu thập dữ liệu hoặc xây dựng sản phẩm', 'Kiểm thử, phân tích kết quả và so sánh baseline', 'Thảo luận hạn chế và độ tin cậy'], 'Ghi lại kết quả, log, dữ liệu và phiên bản.', 'Kết quả nghiên cứu/sản phẩm có minh chứng.'],
      ['Viết và bảo vệ', ['Cấu trúc luận văn và quy cách trích dẫn', 'Biên tập, kiểm tra tính nhất quán và đạo văn', 'Slide, demo, Q&A và bàn giao'], 'Tổng duyệt bảo vệ theo rubric và quy định chính thức.', 'Luận văn, source/artifacts và slide bảo vệ.']
    ],
    capstone: 'Khóa luận hoàn chỉnh theo mẫu chính thức, có kết quả kiểm chứng, minh chứng và phần trình bày bảo vệ.',
    assessment: ['Đề cương và tiến độ: theo quy định.', 'Chất lượng nghiên cứu/sản phẩm: theo hội đồng.', 'Luận văn và bảo vệ: theo rubric chính thức.']
  }
};

const PHASE_NAMES = ['Nền tảng và định hướng', 'Kiến thức trọng tâm', 'Thực hành có hướng dẫn', 'Tổng hợp và đánh giá'];

function buildSubjectRoadmap(subject) {
  const spec = SPECS[subject.id];
  if (!spec) throw new Error('Missing roadmap for subject: ' + subject.id);
  const phases = spec.phases.map((phase, phaseIndex) => ({
    id: subject.id + '-phase-' + (phaseIndex + 1),
    number: phaseIndex + 1,
    title: phase[0],
    stage: PHASE_NAMES[phaseIndex],
    sessions: phase[1].map((title, sessionIndex) => ({
      id: subject.id + '-session-' + (phaseIndex + 1) + '-' + (sessionIndex + 1),
      number: phaseIndex * 3 + sessionIndex + 1,
      title,
      focus: 'Nắm nội dung trọng tâm, ghi lại thuật ngữ và tự kiểm tra bằng một ví dụ của chính bạn.'
    })),
    practice: phase[2],
    deliverable: phase[3]
  }));
  const roadmap = {
    subjectId: subject.id,
    title: subject.title,
    duration: spec.weeks,
    prerequisites: spec.prerequisite,
    outcomes: spec.outcomes,
    phaseCount: phases.length,
    sessionCount: phases.reduce((sum, phase) => sum + phase.sessions.length, 0),
    phases,
    capstone: spec.capstone,
    assessment: spec.assessment,
    studyAdvice: 'Học theo thứ tự từng buổi; sau mỗi buổi hãy tự giải thích lại bằng lời của mình, hoàn thành bài thực hành của chặng rồi mới chuyển tiếp.',
    notice: 'Lộ trình tự học do Hành Trình Mới biên soạn để định hướng. Hãy đối chiếu đề cương, tài liệu, chuẩn đầu ra và yêu cầu đánh giá của đúng lớp/khóa học trước khi xem đây là kế hoạch chính thức.'
  };
  return subjectLessonContent.buildEnrichedSubjectRoadmap(subject, spec, roadmap);
}

function getSubjectRoadmap(subjectId, subjectGroups) {
  for (const group of subjectGroups) {
    const subject = group.subjects.find((entry) => entry.id === subjectId);
    if (subject) return buildSubjectRoadmap(subject);
  }
  return null;
}

module.exports = { SPECS, buildSubjectRoadmap, getSubjectRoadmap, PHASE_NAMES };
