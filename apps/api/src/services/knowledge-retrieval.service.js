'use strict';

const curriculum = require('../../../../content/curriculum');
const careerCatalog = require('../../../../content/career-paths/catalog');

const KNOWLEDGE_VERSION = '1.0.0';
const MAX_CHUNK_CHARS = 950;
const MAX_RESULTS = 5;
const corpusCache = new Map();
const STOP_WORDS = new Set([
  'va', 'la', 'cua', 'cho', 'voi', 'trong', 'mot', 'nhung', 'cac', 'nhu', 'thi', 'ma',
  'em', 'minh', 'toi', 'ban', 'anh', 'chi', 'gi', 'nao', 'sao', 'the', 'nay', 'do',
  'duoc', 'khong', 'co', 'can', 'hay', 'de', 'tu', 'den', 'tren', 'duoi', 'khi', 'neu',
  'se', 'da', 'dang', 've', 'tai', 'vi', 'theo', 'as', 'is', 'are', 'an', 'and', 'or',
  'of', 'to', 'in', 'on', 'for', 'with', 'what', 'how', 'why'
]);

function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi-VN')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9+#._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value) {
  return normalizeText(value).split(' ')
    .map((term) => term.trim())
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term));
}

function cleanText(value, max = 12000) {
  return String(value ?? '').replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim().slice(0, max);
}

function splitText(value, maxChars = MAX_CHUNK_CHARS) {
  const text = cleanText(value, 50000);
  if (!text) return [];
  const paragraphs = text.split(/\n{1,}/).map((item) => item.trim()).filter(Boolean);
  const chunks = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length <= maxChars) {
      chunks.push(paragraph);
      continue;
    }
    const sentences = paragraph.match(/[^.!?。]+[.!?。]?/g) || [paragraph];
    let current = '';
    for (const sentence of sentences) {
      const piece = sentence.trim();
      if (!piece) continue;
      if (current && current.length + piece.length + 1 > maxChars) {
        chunks.push(current);
        current = '';
      }
      if (piece.length > maxChars) {
        for (let offset = 0; offset < piece.length; offset += maxChars) {
          const part = piece.slice(offset, offset + maxChars).trim();
          if (part) chunks.push(part);
        }
      } else {
        current = current ? current + ' ' + piece : piece;
      }
    }
    if (current) chunks.push(current);
  }
  return chunks;
}

function makeChunks(document) {
  const source = document || {};
  const fields = [];
  const add = (title, value) => {
    const text = cleanText(value, 50000);
    if (text) fields.push({ title, text });
  };

  add('Mục tiêu học tập', source.objective);
  add('Tóm tắt lý thuyết', source.theorySummary || (typeof source.theory === 'string' ? source.theory : source.theory?.summary));
  if (Array.isArray(source.theory?.sections)) {
    for (const section of source.theory.sections) {
      add(section.heading || section.title || 'Lý thuyết', [section.body, ...(section.items || [])].filter(Boolean).join('\n'));
    }
  }
  if (Array.isArray(source.sections)) {
    for (const section of source.sections) {
      add(section.title || section.heading || 'Nội dung', section.content || [section.body, ...(section.items || [])].filter(Boolean).join('\n'));
    }
  }
  if (Array.isArray(source.parts)) {
    for (const part of source.parts) add(part.title || 'Phần học', part.content);
  }
  add('Ví dụ minh họa', source.example);
  add('Bài giảng', source.lecture || source.material);
  add('Thực hành', source.practice);
  add('Sản phẩm cần hoàn thành', source.deliverable);
  add('Nội dung được công bố', source.body);

  const seen = new Set();
  const chunks = [];
  for (const field of fields) {
    for (const text of splitText(field.text)) {
      const normalized = normalizeText(text);
      if (!normalized || seen.has(normalized)) continue;
      seen.add(normalized);
      const terms = tokenize(text);
      if (!terms.length) continue;
      chunks.push({
        id: String(source.id || source.lessonId || source.courseId || 'knowledge') + ':' + chunks.length,
        scope: source.scope || 'school',
        sourceType: source.sourceType || 'curriculum',
        sourceStatus: source.sourceStatus || 'draft-teacher-review-required',
        title: cleanText(source.title || source.lessonTitle || 'Học liệu nội bộ', 240),
        sectionTitle: field.title,
        grade: Number.isInteger(Number(source.grade)) ? Number(source.grade) : null,
        programCode: cleanText(source.programCode, 24),
        subjectCode: cleanText(source.subjectCode, 80),
        courseId: cleanText(source.courseId, 180),
        lessonId: cleanText(source.lessonId, 180),
        text,
        normalized,
        terms,
        termFrequency: terms.reduce((map, term) => {
          map[term] = (map[term] || 0) + 1;
          return map;
        }, {}),
        length: terms.length
      });
    }
  }
  return chunks;
}

function buildSchoolCorpus(grade, programCode) {
  const catalog = curriculum.buildCatalog(grade, programCode);
  if (!catalog || !Array.isArray(catalog.courses)) return [];
  const documents = [];
  for (const course of catalog.courses) {
    for (const unit of course.units || []) {
      for (const lesson of unit.lessons || []) {
        documents.push({
          id: 'school:' + grade + ':' + programCode + ':' + lesson.id,
          scope: 'school',
          sourceType: 'curriculum',
          sourceStatus: lesson.contentStatus || course.contentStatus || 'draft-teacher-review-required',
          title: lesson.title,
          grade,
          programCode,
          subjectCode: course.subjectCode,
          courseId: course.id,
          lessonId: lesson.id,
          objective: lesson.objective,
          theory: lesson.theory,
          parts: lesson.parts,
          example: lesson.example,
          material: lesson.material,
          practice: lesson.practice,
          deliverable: lesson.deliverable,
          sections: lesson.sections
        });
      }
    }
  }
  return documents.flatMap(makeChunks);
}

function buildCareerCorpus() {
  const documents = [];
  for (const course of careerCatalog.getAllCourses()) {
    const lessons = Array.isArray(course.lessons) && course.lessons.length
      ? course.lessons
      : (course.modules || []).flatMap((module) => module.lessons || []);
    for (const lesson of lessons) {
      documents.push({
        id: 'career:' + course.id + ':' + lesson.id,
        scope: 'career',
        sourceType: 'career-curriculum',
        sourceStatus: course.contentStatus || 'draft-teacher-review-required',
        title: lesson.title,
        grade: null,
        subjectCode: course.groupCode || course.groupId || 'ict',
        courseId: course.id,
        lessonId: lesson.id,
        objective: lesson.objective,
        material: lesson.material,
        example: lesson.example,
        practice: lesson.practice,
        deliverable: lesson.deliverable,
        sections: lesson.sections,
        theory: lesson.theory
      });
    }
  }
  return documents.flatMap(makeChunks);
}

function getCorpus(scope, options = {}) {
  if (scope === 'career') {
    if (!corpusCache.has('career')) corpusCache.set('career', buildCareerCorpus());
    return corpusCache.get('career');
  }
  const grade = Number(options.grade);
  const programCode = String(options.programCode || 'ctst');
  const key = 'school:' + grade + ':' + programCode;
  if (!corpusCache.has(key)) corpusCache.set(key, buildSchoolCorpus(grade, programCode));
  return corpusCache.get(key);
}

function rankKnowledgeChunks(chunks, query, filters = {}, limit = MAX_RESULTS) {
  const queryTerms = [...new Set(tokenize(query))];
  if (!queryTerms.length) return [];
  const candidates = (Array.isArray(chunks) ? chunks : []).filter((chunk) => {
    if (filters.scope && chunk.scope !== filters.scope) return false;
    if (filters.grade && Number(chunk.grade) !== Number(filters.grade)) return false;
    if (filters.programCode && chunk.programCode && chunk.programCode !== filters.programCode) return false;
    if (filters.courseId && chunk.courseId !== filters.courseId) return false;
    return true;
  });
  if (!candidates.length) return [];

  const documentFrequency = new Map();
  for (const chunk of candidates) {
    for (const term of new Set(chunk.terms || tokenize(chunk.text))) {
      documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
    }
  }
  const averageLength = candidates.reduce((sum, chunk) => sum + Number(chunk.length || 1), 0) / candidates.length || 1;
  const k1 = 1.2;
  const b = 0.75;
  const normalizedQuery = normalizeText(query);
  const scored = [];

  for (const chunk of candidates) {
    let score = 0;
    const frequencies = chunk.termFrequency || {};
    for (const term of queryTerms) {
      const tf = frequencies[term] || 0;
      if (!tf) continue;
      const df = documentFrequency.get(term) || 0;
      const idf = Math.log(1 + (candidates.length - df + 0.5) / (df + 0.5));
      score += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (Number(chunk.length || 1) / averageLength)));
    }
    if (normalizedQuery.length > 4 && chunk.normalized?.includes(normalizedQuery)) score += 1.25;
    if (filters.lessonId && chunk.lessonId === filters.lessonId) score += 1.4;
    if (filters.subjectCode && chunk.subjectCode === filters.subjectCode) score += 0.45;
    if (filters.courseId && chunk.courseId === filters.courseId) score += 0.8;
    if (score <= 0) continue;
    scored.push({ chunk, score });
  }

  return scored.sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(MAX_RESULTS, Number(limit) || MAX_RESULTS)))
    .map(({ chunk, score }) => ({
      id: chunk.id,
      title: chunk.title,
      sectionTitle: chunk.sectionTitle,
      text: chunk.text,
      scope: chunk.scope,
      sourceType: chunk.sourceType,
      sourceStatus: chunk.sourceStatus,
      grade: chunk.grade,
      programCode: chunk.programCode,
      subjectCode: chunk.subjectCode,
      courseId: chunk.courseId,
      lessonId: chunk.lessonId,
      score: Math.round(score * 1000) / 1000
    }));
}

function searchKnowledge({ query, scope = 'school', grade, programCode, subjectCode, courseId, lessonId, additionalDocuments = [], limit = MAX_RESULTS } = {}) {
  const safeScope = scope === 'career' ? 'career' : 'school';
  const base = getCorpus(safeScope, { grade, programCode });
  const supplemental = (Array.isArray(additionalDocuments) ? additionalDocuments : [])
    .slice(0, 20)
    .flatMap((item) => makeChunks({
      ...item,
      scope: safeScope,
      sourceType: 'published-admin-content',
      sourceStatus: 'published-admin-content'
    }));
  const combined = supplemental.length ? [...base, ...supplemental] : base;
  return rankKnowledgeChunks(combined, query, {
    scope: safeScope,
    grade: safeScope === 'school' ? grade : undefined,
    programCode: safeScope === 'school' ? programCode : undefined,
    subjectCode,
    courseId: safeScope === 'career' ? courseId : undefined,
    lessonId
  }, limit);
}

function getKnowledgeBaseStatus() {
  const groups = careerCatalog.getAllCourses();
  return {
    id: 'htm-knowledge-base',
    version: KNOWLEDGE_VERSION,
    retrieval: 'BM25 lexical retrieval with Vietnamese normalization',
    localReady: true,
    scopes: [
      { id: 'school', label: 'Chương trình phổ thông', coverage: 'Lớp 1–12 · 3 bộ sách · lọc theo lớp và bộ sách khi truy xuất', indexedPartitions: [...corpusCache.keys()].filter((key) => key.startsWith('school:')).length },
      { id: 'career', label: 'Khóa học CNTT', courseCount: groups.length, lessonCount: groups.reduce((sum, course) => sum + Number(course.lessonCount || course.lessons?.length || 0), 0), indexed: corpusCache.has('career') }
    ],
    trustedSources: ['Học liệu trong repository', 'Nội dung quản trị viên đã công bố'],
    reviewPolicy: 'Học liệu dự án được gắn trạng thái cần giảng viên rà soát; nội dung quản trị viên công bố được ưu tiên nhưng không mặc định là tài liệu chính thức.',
    privacy: 'Kho truy xuất không lưu câu hỏi tự do hoặc danh tính học sinh; không đọc dữ liệu của người học khác.'
  };
}

module.exports = {
  KNOWLEDGE_VERSION,
  normalizeText,
  tokenize,
  splitText,
  makeChunks,
  rankKnowledgeChunks,
  searchKnowledge,
  getKnowledgeBaseStatus
};
