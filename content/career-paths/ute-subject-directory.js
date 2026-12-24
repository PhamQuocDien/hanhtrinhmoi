'use strict';

const subjectRoadmaps = require('./ute-subject-roadmaps');

// Subject directory compiled from the course names discussed for HCMUTE IT.
// It is a discovery/coverage map, not a claim that every subject is mandatory
// or that the entries reproduce the official curriculum for a particular cohort.
function subject(id, title, requirement, description, relatedCourseIds = [], toolLinks = []) {
  return { id, title, requirement, description, relatedCourseIds, toolLinks };
}

const GROUPS = [
  {
    id: 'general-sciences',
    title: 'Khoa học cơ bản và đại cương',
    description: 'Toán, khoa học tự nhiên, lý luận chính trị, pháp luật và học phần nền tảng chung.',
    subjects: [
      subject('political-philosophy', 'Triết học Mác – Lênin', 'core', 'Học phần lý luận chính trị trong khối kiến thức chung.'),
      subject('political-economics', 'Kinh tế chính trị Mác – Lênin', 'core', 'Các khái niệm và quy luật kinh tế chính trị.'),
      subject('scientific-socialism', 'Chủ nghĩa xã hội khoa học', 'core', 'Học phần lý luận chính trị; nội dung và tiến độ học do chương trình từng khóa quy định.'),
      subject('ho-chi-minh-thought', 'Tư tưởng Hồ Chí Minh', 'core', 'Học phần lý luận chính trị trong chương trình đại học.'),
      subject('party-history', 'Lịch sử Đảng Cộng sản Việt Nam', 'core', 'Học phần lịch sử và đường lối của Đảng.'),
      subject('general-law', 'Pháp luật đại cương', 'core', 'Kiến thức pháp luật nền tảng.'),
      subject('algebra', 'Đại số', 'core', 'Nền tảng đại số phục vụ các học phần toán và kỹ thuật.'),
      subject('calculus-1', 'Giải tích 1', 'core', 'Giới hạn, đạo hàm, tích phân và các nội dung giải tích cơ bản.'),
      subject('calculus-2', 'Giải tích 2', 'core', 'Các nội dung giải tích tiếp theo tùy đề cương học phần.'),
      subject('applied-statistics', 'Xác suất thống kê ứng dụng', 'core', 'Xác suất, thống kê mô tả và suy luận thống kê ứng dụng.'),
      subject('discrete-mathematics', 'Toán rời rạc', 'core', 'Logic, tập hợp, quan hệ, tổ hợp và cấu trúc rời rạc cho CNTT.'),
      subject('general-physics', 'Vật lý đại cương', 'program-dependent', 'Kiến thức vật lý nền tảng; phạm vi cụ thể phụ thuộc chương trình đào tạo.'),
      subject('physics-lab', 'Thí nghiệm Vật lý', 'program-dependent', 'Thực hành đo đạc và xử lý kết quả thí nghiệm vật lý.'),
      subject('basic-electronics', 'Điện tử căn bản', 'program-dependent', 'Kiến thức điện tử cơ bản và linh kiện.'),
      subject('basic-electronics-practice', 'Thực tập điện tử căn bản', 'program-dependent', 'Thực hành đo, lắp ráp và kiểm tra mạch điện tử cơ bản.')
    ]
  },
  {
    id: 'software-development',
    title: 'Lập trình và phát triển phần mềm',
    description: 'Từ tư duy lập trình, cấu trúc dữ liệu đến thiết kế, kiểm thử và phát triển ứng dụng.',
    subjects: [
      subject('intro-programming', 'Nhập môn lập trình', 'core', 'Biến, kiểu dữ liệu, rẽ nhánh, vòng lặp, hàm và bài toán lập trình đầu tiên.', ['INPR140285']),
      subject('programming-techniques', 'Kỹ thuật lập trình', 'core', 'Kỹ thuật tổ chức mã, xử lý dữ liệu, debug và kiểm thử.', ['PRTE230385']),
      subject('python-programming', 'Lập trình Python', 'core', 'Cú pháp Python, cấu trúc dữ liệu, hàm và ứng dụng thực hành.', ['ai-python-labs']),
      subject('object-oriented-programming', 'Lập trình hướng đối tượng (OOP)', 'core', 'Lớp, đối tượng, đóng gói, kế thừa, đa hình và thiết kế mô hình.', ['OOPR230279']),
      subject('data-structures-algorithms', 'Cấu trúc dữ liệu và giải thuật', 'core', 'Cấu trúc dữ liệu, thuật toán, phân tích độ phức tạp và bài toán thực tế.', ['DASA230179']),
      subject('software-engineering', 'Công nghệ phần mềm', 'core', 'Quy trình phát triển, yêu cầu, thiết kế, kiểm thử và bảo trì phần mềm.', ['SOEN330679']),
      subject('web-programming', 'Lập trình Web', 'core', 'HTML, CSS, JavaScript, giao diện, backend API và ứng dụng web.', ['web-frontend-foundations', 'web-frontend-interactive', 'web-backend-api', 'web-fullstack-project']),
      subject('windows-programming', 'Lập trình Windows', 'program-dependent', 'Phát triển ứng dụng Windows và các nội dung lập trình desktop.', ['WIPR230579']),
      subject('mobile-programming', 'Lập trình di động', 'program-dependent', 'Nền tảng phát triển ứng dụng di động và kiến trúc ứng dụng.', ['MOPR331279']),
      subject('object-oriented-software-design', 'Thiết kế phần mềm hướng đối tượng', 'elective', 'Phân tích trách nhiệm lớp, quan hệ đối tượng và kiến trúc hướng đối tượng.', ['OOPR230279', 'SOEN330679']),
      subject('software-design-patterns', 'Mẫu thiết kế phần mềm', 'elective', 'Các mẫu thiết kế và cách lựa chọn theo bối cảnh bài toán.', ['SOEN330679']),
      subject('software-testing', 'Kiểm thử phần mềm', 'elective', 'Thiết kế test case, kiểm thử đơn vị, tích hợp và kiểm thử hệ thống.', ['SOEN330679']),
      subject('modern-software-technology', 'Công nghệ phần mềm mới', 'elective', 'Khảo sát công nghệ và phương pháp phát triển phần mềm hiện đại.'),
      subject('advanced-programming-languages', 'Ngôn ngữ lập trình tiên tiến', 'elective', 'Mở rộng tư duy đa mô hình và lựa chọn ngôn ngữ theo yêu cầu kỹ thuật.'),
      subject('web-security', 'Bảo mật Web', 'elective', 'Các rủi ro ứng dụng web, xác thực, phân quyền và secure coding.', ['security-secure-coding']),
      subject('software-project-management', 'Quản lý dự án phần mềm', 'elective', 'Phạm vi, kế hoạch, tiến độ, rủi ro và phối hợp nhóm dự án.', ['SOEN330679']),
      subject('web-services-applications', 'Dịch vụ Web và ứng dụng', 'elective', 'Thiết kế API, tích hợp dịch vụ và trao đổi dữ liệu giữa các hệ thống.', ['web-backend-api', 'web-fullstack-project'])
    ]
  },
  {
    id: 'computer-systems-networks',
    title: 'Máy tính, hệ điều hành, mạng và dữ liệu',
    description: 'Kiến trúc máy tính, hệ thống, mạng, cơ sở dữ liệu và hạ tầng kỹ thuật.',
    subjects: [
      subject('computer-architecture', 'Kiến trúc máy tính', 'core', 'Tổ chức máy tính, CPU, bộ nhớ, bus và nguyên lý thực thi chương trình.', [], [{ href: '/linux-workspace.html', label: 'Mở Linux & Assembly Workspace' }]),
      subject('assembly-language', 'Hợp ngữ (Assembly)', 'core', 'Thanh ghi, lệnh máy, hợp ngữ và thực hành chương trình mức thấp.', [], [{ href: '/linux-workspace.html', label: 'Mở Linux & Assembly Workspace' }]),
      subject('operating-systems', 'Hệ điều hành', 'core', 'Tiến trình, luồng, lập lịch, bộ nhớ, hệ thống tệp và đồng bộ.'),
      subject('computer-networks', 'Mạng máy tính căn bản', 'core', 'Mô hình mạng, TCP/IP, địa chỉ IP, subnetting, routing và dịch vụ mạng.', ['network-fundamentals'], [{ href: '/network-lab.html', label: 'Mở Network Lab' }]),
      subject('database-fundamentals', 'Cơ sở dữ liệu', 'core', 'Mô hình dữ liệu, ERD, quan hệ, khóa và truy vấn dữ liệu.', ['data-relational-design', 'data-sql-foundations']),
      subject('database-management-systems', 'Hệ quản trị cơ sở dữ liệu', 'core', 'SQL, quản lý dữ liệu, giao dịch, chỉ mục và vận hành hệ quản trị.', ['data-sql-foundations', 'data-relational-design']),
      subject('embedded-systems', 'Hệ thống nhúng', 'program-dependent', 'Phần mềm gắn với phần cứng, firmware, cảm biến và giới hạn tài nguyên.', ['iot-embedded-cpp']),
      subject('data-communications', 'Kỹ thuật truyền số liệu', 'elective', 'Các nguyên lý truyền dữ liệu, tín hiệu, mã hóa và môi trường truyền.'),
      subject('advanced-computer-networks', 'Mạng máy tính nâng cao', 'elective', 'Định tuyến, thiết kế mạng và xử lý sự cố ở mức nâng cao.', ['network-automation'], [{ href: '/network-lab.html', label: 'Mở Network Lab' }]),
      subject('unix-network-operating-systems', 'Hệ điều hành mạng Unix', 'elective', 'Môi trường Unix/Linux, quản trị hệ thống và dịch vụ mạng.', ['systems-linux-admin'], [{ href: '/linux-workspace.html', label: 'Mở Linux Workspace' }]),
      subject('network-design', 'Thiết kế mạng', 'elective', 'Phân tích yêu cầu, thiết kế topology, phân hoạch địa chỉ và tài liệu mạng.', ['network-fundamentals', 'network-automation'], [{ href: '/network-lab.html', label: 'Mở Network Lab' }]),
      subject('network-security', 'An ninh mạng', 'elective', 'Phòng thủ mạng, quản lý truy cập, giám sát và ứng phó sự cố.', ['security-foundations', 'security-defensive-labs']),
      subject('ethical-network-testing', 'Tấn công mạng và kiểm thử an ninh', 'elective', 'Khái niệm threat modeling và kiểm thử trong môi trường lab được cho phép; ưu tiên phòng thủ và khắc phục.', ['security-foundations', 'security-defensive-labs']),
      subject('network-programming', 'Lập trình mạng', 'elective', 'Socket, giao thức ứng dụng và giao tiếp giữa các tiến trình.'),
      subject('wireless-networking', 'Công nghệ mạng không dây', 'elective', 'Nguyên lý và kiến trúc mạng không dây; thiết kế và bảo mật kết nối.'),
      subject('cryptography', 'Mật mã học', 'elective', 'Mã hóa, hàm băm, chữ ký số và nguyên tắc quản lý khóa.'),
      subject('distributed-databases', 'Cơ sở dữ liệu phân tán', 'elective', 'Phân mảnh, nhân bản, tính nhất quán và truy vấn dữ liệu phân tán.', ['data-relational-design']),
      subject('database-security', 'Bảo mật cơ sở dữ liệu', 'elective', 'Phân quyền, bảo vệ dữ liệu, audit và giảm thiểu rủi ro truy cập.', ['data-relational-design', 'security-secure-coding'])
    ]
  },
  {
    id: 'advanced-computing',
    title: 'AI, dữ liệu và công nghệ chuyên sâu',
    description: 'Trí tuệ nhân tạo, học máy, IoT, cloud và các hướng công nghệ chuyên sâu.',
    subjects: [
      subject('artificial-intelligence', 'Trí tuệ nhân tạo (AI)', 'specialization', 'Tổng quan AI, biểu diễn bài toán, tìm kiếm và ứng dụng AI.', ['ai-python-labs', 'ai-vision-nlp']),
      subject('machine-learning', 'Học máy (Machine Learning)', 'specialization', 'Dữ liệu, feature, baseline, huấn luyện và đánh giá mô hình.', ['ai-ml-foundations']),
      subject('internet-of-things', 'Internet vạn vật (IoT)', 'specialization', 'Thiết bị, cảm biến, telemetry, giao thức và dữ liệu IoT.', ['iot-embedded-cpp', 'iot-sensor-simulation', 'iot-protocols-security']),
      subject('cloud-computing', 'Điện toán đám mây (Cloud Computing)', 'specialization', 'Dịch vụ cloud, triển khai ứng dụng, container và vận hành hệ thống.', ['cloud-foundations', 'cloud-containers-observability']),
      subject('digital-image-processing', 'Xử lý ảnh số', 'specialization', 'Biểu diễn ảnh, biến đổi, lọc và các bài toán xử lý ảnh.', ['ai-vision-nlp']),
      subject('speech-processing', 'Xử lý tiếng nói', 'specialization', 'Tín hiệu tiếng nói, đặc trưng âm thanh và các bài toán nhận dạng/tổng hợp tiếng nói.'),
      subject('information-theory', 'Lý thuyết thông tin', 'specialization', 'Entropy, lượng tin, mã hóa nguồn và truyền thông tin.'),
      subject('data-mining', 'Khai phá dữ liệu', 'specialization', 'Khám phá mẫu, phân cụm, phân loại và khai thác dữ liệu.', ['data-analytics-python', 'ai-ml-foundations']),
      subject('data-warehousing', 'Kho dữ liệu', 'specialization', 'Mô hình dữ liệu phân tích, ETL/ELT và tổ chức dữ liệu phục vụ báo cáo.', ['data-analytics-python'])
    ]
  },
  {
    id: 'information-systems-business',
    title: 'Hệ thống thông tin và kinh doanh số',
    description: 'Phân tích hệ thống, dữ liệu nghiệp vụ, thương mại điện tử và công nghệ phục vụ tổ chức.',
    subjects: [
      subject('systems-analysis-design', 'Phân tích và thiết kế hệ thống thông tin', 'specialization', 'Khảo sát yêu cầu, mô hình hóa quy trình và thiết kế hệ thống thông tin.', ['SOEN330679']),
      subject('management-information-systems', 'Hệ thống thông tin quản lý', 'elective', 'Vai trò của dữ liệu và hệ thống thông tin trong hoạt động quản lý.'),
      subject('ecommerce', 'Thương mại điện tử', 'specialization', 'Catalog, đơn hàng, quy trình bán hàng số và phân tích hiệu quả.', ['commerce-storefront', 'commerce-backend', 'commerce-analytics']),
      subject('information-retrieval', 'Truy tìm thông tin', 'specialization', 'Biểu diễn tài liệu, chỉ mục, truy vấn và đánh giá chất lượng tìm kiếm.'),
      subject('search-engine-optimization', 'Tối ưu hóa công cụ tìm kiếm (SEO)', 'elective', 'Cấu trúc nội dung, khả năng thu thập dữ liệu và các nguyên tắc SEO cơ bản.'),
      subject('general-economics', 'Kinh tế học đại cương', 'elective', 'Các khái niệm kinh tế nền tảng và hoạt động của thị trường.'),
      subject('management-introduction', 'Nhập môn Quản trị học', 'elective', 'Các chức năng quản trị và tổ chức hoạt động.'),
      subject('quality-management-introduction', 'Nhập môn Quản trị chất lượng', 'elective', 'Nguyên lý chất lượng, quy trình và cải tiến liên tục.')
    ]
  },
  {
    id: 'languages-skills-electives',
    title: 'Ngoại ngữ, kỹ năng và học phần tự chọn',
    description: 'Ngoại ngữ, kỹ năng học tập, kỹ năng xã hội và học phần tự chọn được ghi nhận từ các phiên bản chương trình trước.',
    subjects: [
      subject('english-1', 'Anh văn 1', 'program-dependent', 'Học phần ngoại ngữ; tên gọi và chuẩn đầu ra tùy chương trình.'),
      subject('english-2', 'Anh văn 2', 'program-dependent', 'Học phần ngoại ngữ tiếp theo theo lộ trình của chương trình.'),
      subject('english-3', 'Anh văn 3', 'program-dependent', 'Học phần ngoại ngữ tiếp theo theo lộ trình của chương trình.'),
      subject('english-follow-up', 'Các học phần Anh văn tiếp theo', 'program-dependent', 'Số lượng và mã học phần tùy khóa, chuẩn đầu ra và chương trình đào tạo.'),
      subject('physical-education', 'Giáo dục thể chất', 'program-dependent', 'Học phần giáo dục thể chất theo yêu cầu chương trình.'),
      subject('national-defense-security', 'Giáo dục quốc phòng và an ninh', 'program-dependent', 'Học phần giáo dục quốc phòng và an ninh theo quy định đào tạo.'),
      subject('logic-introduction', 'Nhập môn Logic học', 'elective', 'Tư duy logic, lập luận và nhận diện lỗi lập luận.'),
      subject('creative-methodology', 'Phương pháp luận sáng tạo', 'elective', 'Phương pháp tiếp cận và phát triển giải pháp sáng tạo.'),
      subject('systems-thinking', 'Tư duy hệ thống', 'elective', 'Nhìn nhận vấn đề theo thành phần, quan hệ và phản hồi của hệ thống.'),
      subject('planning-skills', 'Kỹ năng xây dựng kế hoạch', 'elective', 'Xác định mục tiêu, nguồn lực, mốc thời gian và tiêu chí hoàn thành.'),
      subject('presentation-skills', 'Kỹ năng thuyết trình', 'elective', 'Chuẩn bị nội dung, cấu trúc trình bày và giao tiếp trước người nghe.'),
      subject('technical-scientific-writing', 'Trình bày văn bản và văn bản khoa học kỹ thuật', 'elective', 'Kỹ thuật trình bày văn bản, báo cáo và tài liệu khoa học kỹ thuật.'),
      subject('vietnamese-culture', 'Cơ sở văn hóa Việt Nam', 'elective', 'Các nội dung khái quát về văn hóa Việt Nam.'),
      subject('sociology-introduction', 'Nhập môn Xã hội học', 'elective', 'Các khái niệm và cách tiếp cận cơ bản của xã hội học.')
    ]
  },
  {
    id: 'projects-and-graduation',
    title: 'Đồ án, thực tập và tốt nghiệp',
    description: 'Các học phần tổng hợp kiến thức, làm việc thực tế và hoàn thành chương trình.',
    subjects: [
      subject('it-project', 'Đồ án CNTT', 'graduation', 'Đồ án vận dụng kiến thức CNTT để giải quyết một bài toán có phạm vi rõ ràng.', ['SDCAPSTONE']),
      subject('specialized-essay', 'Tiểu luận chuyên ngành', 'graduation', 'Bài tiểu luận theo hướng chuyên môn và yêu cầu của khoa/bộ môn.'),
      subject('enterprise-internship', 'Thực tập doanh nghiệp', 'graduation', 'Làm quen môi trường doanh nghiệp và tổng hợp minh chứng thực tập.'),
      subject('graduation-thesis', 'Khóa luận tốt nghiệp', 'graduation', 'Học phần tốt nghiệp; điều kiện thực hiện theo quy định của chương trình.')
    ]
  }
];

const REQUIREMENT_LABELS = {
  core: 'Cơ sở / đại cương',
  elective: 'Tự chọn / bổ trợ',
  'program-dependent': 'Tùy chương trình',
  specialization: 'Định hướng chuyên ngành',
  graduation: 'Đồ án / tốt nghiệp'
};

function buildPublicDirectory(careerCatalog) {
  const courses = new Map(careerCatalog.getAllCourses().map((item) => [item.id, item]));
  const groups = GROUPS.map((group) => ({
    id: group.id,
    title: group.title,
    description: group.description,
    subjects: group.subjects.map((entry) => {
      const relatedCourses = entry.relatedCourseIds
        .map((id) => courses.get(id))
        .filter(Boolean)
        .map((course) => ({ id: course.id, title: course.title, code: course.code, groupId: course.groupId }));
      const toolLinks = entry.toolLinks.map((item) => ({ href: item.href, label: item.label }));
      const availability = relatedCourses.length ? 'related' : (toolLinks.length ? 'tool' : 'planned');
      const roadmapAvailable = Boolean(subjectRoadmaps.SPECS[entry.id]);
      return {
        id: entry.id,
        title: entry.title,
        requirement: entry.requirement,
        requirementLabel: REQUIREMENT_LABELS[entry.requirement],
        description: entry.description,
        relatedCourses,
        toolLinks,
        availability,
        roadmapAvailable,
        availabilityLabel: availability === 'related'
          ? (toolLinks.length ? 'Có lộ trình riêng + khóa học + công cụ' : 'Có lộ trình riêng + khóa học liên quan')
          : availability === 'tool' ? 'Có lộ trình riêng + công cụ thực hành' : 'Có lộ trình riêng'
      };
    })
  }));
  const subjects = groups.flatMap((group) => group.subjects);
  return {
    version: '1.0.0',
    disclaimer: 'Danh mục tổng hợp để định hướng học bổ trợ từ các học phần đã trao đổi và một số phiên bản chương trình trước. Đây không phải đề cương chính thức, không xác nhận tất cả học phần đều bắt buộc và cần đối chiếu với chương trình của đúng khóa tuyển sinh.',
    groups,
    summary: {
      groupCount: groups.length,
      subjectCount: subjects.length,
      roadmapCount: subjects.filter((item) => item.roadmapAvailable).length,
      relatedCourseCount: subjects.filter((item) => item.availability === 'related').length,
      toolCount: subjects.filter((item) => item.availability === 'tool' || (item.availability === 'related' && item.toolLinks.length)).length,
      plannedCount: subjects.filter((item) => item.availability === 'planned').length
    }
  };
}

module.exports = { GROUPS, REQUIREMENT_LABELS, buildPublicDirectory };
