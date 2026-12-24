'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeText,
  tokenize,
  splitText,
  makeChunks,
  rankKnowledgeChunks
} = require('../src/services/knowledge-retrieval.service');

test('Vietnamese normalization makes accented and unaccented queries comparable', () => {
  assert.equal(normalizeText('Cấu trúc dữ liệu'), 'cau truc du lieu');
  assert.deepEqual(tokenize('Cấu trúc dữ liệu và giải thuật'), ['cau', 'truc', 'du', 'lieu', 'giai', 'thuat']);
});

test('chunker bounds long lesson sections without losing the content', () => {
  const input = ('Phần kiến thức quan trọng. ').repeat(90) + '\n\nVí dụ thứ hai.';
  const chunks = splitText(input, 200);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((item) => item.length <= 200));
  assert.ok(chunks.join(' ').includes('Ví dụ thứ hai.'));
});

test('knowledge ingestion keeps scope, course and review metadata while excluding empty content', () => {
  const chunks = makeChunks({
    id: 'lesson-1',
    scope: 'career',
    sourceType: 'career-curriculum',
    sourceStatus: 'draft-teacher-review-required',
    title: 'Cấu trúc dữ liệu',
    courseId: 'dsa-101',
    lessonId: 'stack-01',
    objective: 'Hiểu ngăn xếp và nguyên tắc LIFO.',
    sections: [{ title: 'Khái niệm', content: 'Stack hoạt động theo nguyên tắc vào sau ra trước.' }]
  });
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].scope, 'career');
  assert.equal(chunks[0].courseId, 'dsa-101');
  assert.equal(chunks[0].sourceStatus, 'draft-teacher-review-required');
  assert.ok(chunks.every((item) => item.text.length > 0));
});

test('BM25 retrieval ranks the matching lesson and supports strict scope and course filters', () => {
  const chunks = [
    ...makeChunks({ id: 'a', scope: 'career', title: 'Stack', courseId: 'dsa', lessonId: 'stack', sections: [{ title: 'LIFO', content: 'Stack dùng nguyên tắc Last In First Out và thao tác push pop.' }] }),
    ...makeChunks({ id: 'b', scope: 'career', title: 'Queue', courseId: 'dsa', lessonId: 'queue', sections: [{ title: 'FIFO', content: 'Queue dùng nguyên tắc First In First Out.' }] }),
    ...makeChunks({ id: 'c', scope: 'career', title: 'Database', courseId: 'db', lessonId: 'sql', sections: [{ title: 'SQL', content: 'SQL dùng để truy vấn dữ liệu quan hệ.' }] })
  ];
  const results = rankKnowledgeChunks(chunks, 'nguyên tắc LIFO push pop', { scope: 'career', courseId: 'dsa', lessonId: 'stack' });
  assert.ok(results.length >= 1);
  assert.equal(results[0].title, 'Stack');
  assert.ok(results[0].score > 0);
  assert.ok(results.every((item) => item.courseId === 'dsa'));
});

test('retrieval returns no answer sources when the query has no matching vocabulary', () => {
  const chunks = makeChunks({ id: 'x', title: 'Phép chia', sections: [{ title: 'Nội dung', content: 'Phép chia là phép toán.' }] });
  const results = rankKnowledgeChunks(chunks, 'quantum entanglement', { scope: 'school' });
  assert.equal(results.length, 0);
});
