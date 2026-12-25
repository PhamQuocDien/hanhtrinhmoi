const statusNode = document.getElementById('cnxhkhV4Status');
const errorNode = document.getElementById('cnxhkhV4Error');
const frame = document.getElementById('cnxhkhV4Frame');
const reloadButton = document.getElementById('cnxhkhV4Reload');
const originalLink = document.getElementById('cnxhkhV4OpenOriginal');
const assetUrl = '/api/career/cnxhkh-v4/index.html';

function setStatus(message, state = '') {
  statusNode.textContent = message;
  statusNode.className = 'cnxhkh-v4-status' + (state ? ' is-' + state : '');
}

function showError(message) {
  errorNode.hidden = false;
  errorNode.textContent = message;
  frame.hidden = true;
  originalLink.hidden = true;
  setStatus('Chưa sẵn sàng', 'error');
}

async function loadV4() {
  reloadButton.disabled = true;
  errorNode.hidden = true;
  frame.hidden = true;
  originalLink.hidden = true;
  setStatus('Đang kiểm tra dữ liệu V4…');
  try {
    const response = await fetch('/api/career/cnxhkh-v4/status', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    const result = await response.json();
    if (!response.ok || !result.available || !result.verified) {
      throw new Error(result.message || 'Gói dữ liệu chưa vượt qua kiểm tra toàn vẹn.');
    }
    setStatus('Đã xác minh dữ liệu gốc', 'ready');
    originalLink.hidden = false;
    frame.src = assetUrl + '?v=' + encodeURIComponent(Date.now());
    frame.hidden = false;
  } catch (error) {
    showError(error.message || 'Không thể tải bộ luyện tập. Vui lòng thử lại.');
  } finally {
    reloadButton.disabled = false;
  }
}

reloadButton.addEventListener('click', loadV4);
frame.addEventListener('error', () => showError('Không thể mở trang V4. Hãy thử tải lại.'));
loadV4();
