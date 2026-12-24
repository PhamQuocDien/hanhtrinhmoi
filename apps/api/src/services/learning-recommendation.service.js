'use strict';

function scoreOf(session) {
  const value = session?.autoGradedScore ?? session?.score;
  return Number.isFinite(Number(value)) ? Number(value) : null;
}

function buildCareerRecommendations({ courses = [], enrollments = [], assessments = [] } = {}) {
  const courseById = new Map(courses.map((course) => [course.id, course]));
  const enrollmentByCourse = new Map(enrollments.map((item) => [item.courseId, item]));
  const byCourse = new Map();
  for (const session of assessments) {
    const list = byCourse.get(session.courseId) || [];
    list.push(session);
    byCourse.set(session.courseId, list);
  }
  const recommendations = [];
  let totalLessons = 0;
  let completedLessons = 0;

  for (const enrollment of enrollments) {
    const course = courseById.get(enrollment.courseId);
    if (!course) continue;
    const completed = new Set(enrollment.completedLessonIds || []);
    totalLessons += course.lessons.length;
    completedLessons += course.lessons.filter((lesson) => completed.has(lesson.id)).length;
    const sessions = (byCourse.get(course.id) || []).slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const latestByLesson = new Map();
    for (const session of sessions) {
      if (session.scopeType === 'final') continue;
      const key = session.lessonId || session.moduleId || session.scopeType;
      if (!latestByLesson.has(key)) latestByLesson.set(key, session);
    }
    const lowScore = [...latestByLesson.values()].find((session) => {
      const score = scoreOf(session);
      return score !== null && score < 70;
    });
    if (lowScore) {
      const lesson = course.lessons.find((item) => item.id === lowScore.lessonId);
      const module = course.modules.find((item) => item.id === lowScore.moduleId);
      recommendations.push({
        type: 'review', priority: 1, courseId: course.id, courseTitle: course.title,
        lessonId: lesson?.id || '', lessonTitle: lesson?.title || module?.title || 'Nội dung cần ôn tập',
        title: 'Ôn lại phần chưa vững',
        reason: 'Bài đánh giá gần nhất đạt ' + scoreOf(lowScore) + '/100. Hãy xem lại lý thuyết, làm lại ví dụ và luyện một đề mới.',
        actionLabel: lesson ? 'Mở bài cần ôn' : 'Mở khóa học'
      });
    }

    const nextLesson = course.lessons.find((lesson) => !completed.has(lesson.id));
    if (nextLesson) {
      recommendations.push({
        type: 'continue', priority: 2, courseId: course.id, courseTitle: course.title,
        lessonId: nextLesson.id, lessonTitle: nextLesson.title,
        title: 'Tiếp tục bài học kế tiếp',
        reason: 'Đã hoàn thành ' + completed.size + '/' + course.lessons.length + ' bài. Học tuần tự giúp giữ nền tảng trước khi sang phần mới.',
        actionLabel: 'Tiếp tục học'
      });
    } else {
      const passedFinal = sessions.some((session) => session.scopeType === 'final' && session.passed === true);
      if (!passedFinal) recommendations.push({
        type: 'assessment', priority: 2, courseId: course.id, courseTitle: course.title,
        lessonId: '', lessonTitle: '',
        title: 'Ôn tập và làm bài kiểm tra cuối khóa',
        reason: 'Bạn đã hoàn thành các bài học. Bước tiếp theo là hoàn thành bài kiểm tra cuối khóa để xác nhận mức độ thành thạo.',
        actionLabel: 'Mở bài kiểm tra cuối khóa'
      });
      else recommendations.push({
        type: 'certificate', priority: 3, courseId: course.id, courseTitle: course.title,
        lessonId: '', lessonTitle: '',
        title: 'Kiểm tra chứng chỉ kỹ năng',
        reason: 'Bạn đã hoàn thành chương trình và vượt qua bài kiểm tra cuối khóa. Hãy kiểm tra điều kiện cấp chứng chỉ.',
        actionLabel: 'Xem chứng chỉ'
      });
    }
  }

  const eligibleUnenrolled = courses
    .filter((course) => !enrollmentByCourse.has(course.id))
    .filter((course) => (course.prerequisites || []).every((id) => enrollmentByCourse.get(id)?.status === 'completed'))
    .slice(0, 2);
  for (const course of eligibleUnenrolled) {
    recommendations.push({
      type: 'explore', priority: 4, courseId: course.id, courseTitle: course.title,
      lessonId: '', lessonTitle: '',
      title: 'Khám phá kỹ năng kế tiếp',
      reason: 'Khóa "' + course.title + '" phù hợp để mở rộng kỹ năng ' + ((course.skills || []).slice(0, 3).join(', ') || 'CNTT') + ' sau các kiến thức tiên quyết.',
      actionLabel: 'Xem lộ trình'
    });
  }

  const sorted = recommendations.sort((a, b) => a.priority - b.priority).slice(0, 5);
  const average = assessments.map(scoreOf).filter((value) => value !== null);
  return {
    mode: 'progress-analysis-rules',
    summary: {
      enrolledCourses: enrollments.length,
      completedLessons,
      totalLessons,
      completionPercent: totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0,
      recentAverage: average.length ? Math.round(average.slice(0, 10).reduce((sum, value) => sum + value, 0) / Math.min(average.length, 10)) : null
    },
    recommendations: sorted,
    confidenceNote: assessments.length
      ? 'Gợi ý dựa trên tiến độ và điểm đánh giá của chính tài khoản này; đây là phân tích quy tắc, không phải dự đoán chắc chắn.'
      : 'Chưa có đủ kết quả kiểm tra; gợi ý hiện dựa trên các bài đã đăng ký và trạng thái hoàn thành.'
  };
}

module.exports = { buildCareerRecommendations };
