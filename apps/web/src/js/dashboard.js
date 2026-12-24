import { apiRequest, currentUser, logout, showAlert, showToast, escapeHtml } from './api.js';

const alertBox = document.getElementById('dashboardAlert');
const roleLabels = {
  student: 'Học sinh',
  university_student: 'Sinh viên',
  teacher: 'Giáo viên',
  admin: 'Quản trị viên'
};
const topicLabels = {
  cpp: 'C++', javascript: 'JavaScript', css_html: 'HTML/CSS', java: 'Java',
  csharp: 'C#', python: 'Python', math: 'Toán', english: 'Tiếng Anh',
  toeic: 'TOEIC', mos: 'MOS', soft_skills: 'Kỹ năng mềm', school_subjects: 'Môn phổ thông'
};
const goalLabels = {
  university: 'Định hướng đại học', university_study: 'Học tập đại học',
  career: 'Phát triển nghề nghiệp', skill: 'Phát triển kỹ năng',
  school: 'Học tập phổ thông', exam: 'Chuẩn bị kỳ thi'
};
const levelLabels = {
  beginner: 'Mới bắt đầu', basic: 'Cơ bản', intermediate: 'Trung cấp',
  advanced: 'Nâng cao', university: 'Đại học'
};

function setProfileState({ completed, response = null }) {
  const label = document.getElementById('profileCompletionLabel');
  const progress = document.getElementById('profileProgressBar');
  const heroStatus = document.getElementById('surveyHeroStatus');

  if (completed && response) {
    const topics = Array.isArray(response.topics) ? response.topics : [];
    const topicMarkup = topics.length
      ? topics.map((topic) => '<span>' + escapeHtml(topicLabels[topic] || topic) + '</span>').join('')
      : '<em>Chưa có dữ liệu</em>';

    document.getElementById('profileGoal').textContent = goalLabels[response.goal] || response.goal || 'Chưa xác định';
    document.getElementById('profileLevel').textContent = levelLabels[response.currentLevel] || response.currentLevel || 'Chưa cập nhật';
    document.getElementById('profileTopics').innerHTML = topicMarkup;
    label.textContent = 'Đã hoàn tất';
    label.classList.add('profile-complete');
    progress.style.width = '100%';
    heroStatus.textContent = 'Hồ sơ học tập đã sẵn sàng';
  } else {
    document.getElementById('profileGoal').textContent = 'Chưa cập nhật';
    document.getElementById('profileLevel').textContent = 'Chưa cập nhật';
    document.getElementById('profileTopics').innerHTML = '<em>Hoàn thành khảo sát để lưu sở thích của bạn.</em>';
    label.textContent = 'Cần bổ sung';
    label.classList.remove('profile-complete');
    progress.style.width = '24%';
    heroStatus.textContent = 'Hoàn thiện hồ sơ học tập';
  }
}

function renderNextSteps(completed) {
  const items = completed
    ? [
        { number: '01', title: 'Chọn lộ trình phù hợp', note: 'Bắt đầu với lớp học hoặc kỹ năng bạn muốn phát triển.', href: '/learning.html' },
        { number: '02', title: 'Khám phá ngành CNTT', note: 'Tìm hiểu các khóa học và kỹ năng lập trình.', href: '/career.html' },
        { number: '03', title: 'Kiểm tra nhiệm vụ', note: 'Theo dõi bài tập được giao và hạn nộp.', href: '/assignments.html' }
      ]
    : [
        { number: '01', title: 'Hoàn thành khảo sát đầu vào', note: 'Chia sẻ mục tiêu và định hướng học tập.', href: '/survey.html' },
        { number: '02', title: 'Khám phá chương trình học', note: 'Xem trước lộ trình phổ thông và các khóa CNTT.', href: '/learning.html' },
        { number: '03', title: 'Kiểm tra nhiệm vụ', note: 'Xem các bài tập được giao cho bạn.', href: '/assignments.html' }
      ];

  document.getElementById('nextSteps').innerHTML = items.map((item) =>
    '<a class="dashboard-next-item" href="' + item.href + '">' +
      '<span class="next-item-number">' + item.number + '</span>' +
      '<span><strong>' + escapeHtml(item.title) + '</strong><small>' + escapeHtml(item.note) + '</small></span>' +
      '<b aria-hidden="true">↗</b>' +
    '</a>'
  ).join('');
}

async function init() {
  try {
    const user = await currentUser();
    if (!user) return window.location.replace('/login.html');
    if (user.role === 'admin') return window.location.replace('/admin.html');
    if (user.role === 'teacher') return window.location.replace('/teacher.html');

    const displayName = String(user.fullName || 'bạn').trim();
    document.getElementById('userName').textContent = displayName;
    document.getElementById('userAvatar').textContent = (displayName[0] || 'H').toLocaleUpperCase('vi-VN');
    document.getElementById('welcomeTitle').textContent = 'Chào ' + displayName.split(/\s+/).slice(-2).join(' ') + '!';
    document.getElementById('roleStat').textContent = roleLabels[user.role] || 'Người học';

    const survey = await apiRequest('/api/survey/me');
    if (survey.completed && survey.response) {
      const response = survey.response;
      const topics = Array.isArray(response.topics) ? response.topics : [];

      document.getElementById('surveyStat').textContent = 'Đã xong';
      document.getElementById('surveyStatNote').textContent = 'Câu trả lời đã được lưu';
      document.getElementById('topicStat').textContent = String(topics.length);
      document.getElementById('welcomeDescription').textContent =
        'Hồ sơ đầu vào đã sẵn sàng. Hãy chọn lộ trình phù hợp, học theo từng phần và xây dựng tiến độ của riêng bạn.';
      document.getElementById('primaryAction').textContent = 'Bắt đầu học';
      document.getElementById('primaryAction').href = '/learning.html';
      setProfileState({ completed: true, response });
      renderNextSteps(true);
    } else {
      document.getElementById('surveyStat').textContent = 'Chưa xong';
      document.getElementById('surveyStatNote').textContent = 'Khoảng 3 phút để hoàn thành';
      document.getElementById('topicStat').textContent = '0';
      document.getElementById('welcomeDescription').textContent =
        'Hoàn thiện một vài thông tin để Hành Trình Mới hiểu mục tiêu và giúp bạn chọn lộ trình học phù hợp.';
      document.getElementById('primaryAction').textContent = 'Hoàn thành khảo sát';
      document.getElementById('primaryAction').href = '/survey.html';
      setProfileState({ completed: false });
      renderNextSteps(false);
    }
  } catch (error) {
    showAlert(alertBox, error.message || 'Không tải được bảng điều khiển.');
  }
}

document.getElementById('logoutButton').addEventListener('click', async () => {
  try {
    await logout();
  } catch (error) {
    showToast(error.message || 'Không thể đăng xuất. Hãy thử lại.', 'error');
  }
});

init();
