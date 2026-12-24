import { apiRequest, currentUser, escapeHtml, showToast } from './api.js';

const list = document.getElementById('subscriptionRequests');
const alertBox = document.getElementById('adminSubscriptionAlert');

async function requireAdminSession() {
  try {
    const user = await currentUser();
    if (!user || user.role !== 'admin') {
      window.location.replace('/admin-login.html?next=' + encodeURIComponent('/admin-subscriptions.html'));
      return false;
    }
    return true;
  } catch {
    window.location.replace('/admin-login.html?next=' + encodeURIComponent('/admin-subscriptions.html'));
    return false;
  }
}

function render(rows) {
  list.innerHTML = rows.length ? rows.map((item) => {
    const when = item.requestedAt ? new Date(item.requestedAt).toLocaleString('vi-VN') : '—';
    return '<article class="request-card"><div><h2>' + escapeHtml(item.user?.fullName || 'Tài khoản') + ' · ' + escapeHtml(item.user?.email || '') + '</h2><p>Gói hiện tại: <strong>' + escapeHtml(String(item.currentPlan || '').toUpperCase()) + '</strong> → Yêu cầu: <strong>' + escapeHtml(String(item.requestedPlan || '').toUpperCase()) + '</strong></p><small>Gửi lúc: ' + escapeHtml(when) + '</small><p>Ghi chú: ' + escapeHtml(item.note || 'Không có') + '</p></div><div class="request-actions"><label>Mã tham chiếu giao dịch đã xác minh<input id="payment-' + escapeHtml(item.id) + '" maxlength="180" placeholder="Transaction ID / bank reference"></label><button type="button" data-approve="' + escapeHtml(item.id) + '">Xác minh & kích hoạt 30 ngày</button><button type="button" class="reject" data-reject="' + escapeHtml(item.id) + '">Từ chối yêu cầu</button></div></article>';
  }).join('') : '<div class="empty-requests">Không có yêu cầu nâng cấp đang chờ xử lý.</div>';
}

async function load() {
  list.innerHTML = '<div class="empty-requests">Đang tải yêu cầu…</div>';
  try {
    const data = await apiRequest('/api/platform/admin/subscription-requests');
    render(data.requests || []);
  } catch (error) {
    list.textContent = error.message || 'Không tải được yêu cầu nâng cấp.';
  }
}

list.addEventListener('click', async (event) => {
  const approve = event.target.closest('[data-approve]');
  const reject = event.target.closest('[data-reject]');
  if (approve) {
    const id = approve.dataset.approve;
    const paymentReference = document.getElementById('payment-' + id)?.value.trim() || '';
    if (!paymentReference) { showToast('Hãy nhập mã tham chiếu giao dịch đã xác minh.', 'error'); return; }
    approve.disabled = true;
    try {
      const result = await apiRequest('/api/platform/admin/subscription-requests/' + encodeURIComponent(id) + '/approve', { method: 'POST', body: JSON.stringify({ paymentReference }) });
      showToast(result.message || 'Đã kích hoạt gói.');
      await load();
    } catch (error) { showToast(error.message || 'Không thể kích hoạt gói.', 'error'); approve.disabled = false; }
  }
  if (reject) {
    const id = reject.dataset.reject;
    const reason = window.prompt('Lý do từ chối (không bắt buộc):') || 'Chưa đáp ứng điều kiện xác minh.';
    reject.disabled = true;
    try {
      const result = await apiRequest('/api/platform/admin/subscription-requests/' + encodeURIComponent(id) + '/reject', { method: 'POST', body: JSON.stringify({ reason }) });
      showToast(result.message || 'Đã từ chối yêu cầu.');
      await load();
    } catch (error) { showToast(error.message || 'Không thể từ chối yêu cầu.', 'error'); reject.disabled = false; }
  }
});

document.getElementById('refreshRequests').addEventListener('click', load);
if (await requireAdminSession()) await load();
