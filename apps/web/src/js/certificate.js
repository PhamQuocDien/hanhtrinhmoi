import { apiRequest } from './api.js';

const status = document.getElementById('certificateStatus');
const doc = document.getElementById('certificateDocument');
const error = document.getElementById('certificateError');
const params = new URLSearchParams(window.location.search);
const certificateId = (params.get('id') || '').trim().slice(0, 80);

document.getElementById('printCertificate').addEventListener('click', () => window.print());

if (!certificateId) {
  status.textContent = 'Thiếu mã chứng chỉ. Hãy mở liên kết xác minh đầy đủ.';
} else {
  try {
    const result = await apiRequest('/api/platform/certificates/verify/' + encodeURIComponent(certificateId));
    if (!result.valid || !result.certificate) throw new Error('Không tìm thấy chứng chỉ hợp lệ.');
    const item = result.certificate;
    document.getElementById('learnerName').textContent = item.learnerName;
    document.getElementById('courseTitle').textContent = item.courseTitle;
    document.getElementById('skillList').textContent = (item.skills || []).join(' · ') || item.courseTitle;
    document.getElementById('certificateScore').textContent = Number(item.score).toFixed(1) + ' / 100';
    document.getElementById('certificateDate').textContent = new Date(item.issuedAt).toLocaleDateString('vi-VN');
    document.getElementById('certificateId').textContent = item.certificateId;
    doc.hidden = false;
    status.hidden = true;
    document.getElementById('printCertificate').hidden = false;
  } catch (requestError) {
    status.hidden = true;
    error.hidden = false;
    error.textContent = requestError.message || 'Không thể xác minh chứng chỉ.';
  }
}
