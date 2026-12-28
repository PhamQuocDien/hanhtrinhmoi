import { apiRequest, currentUser, escapeHtml } from './api.js';

const account = document.getElementById('learnhubAccount');
const login = document.getElementById('learnhubLogin');

async function init() {
  try {
    const user = await currentUser();
    if (user) {
      account.textContent = user.name || user.email || 'Đã đăng nhập';
      login.textContent = 'Tài khoản';
      login.href = '/dashboard.html';
    } else {
      account.textContent = 'Khách';
      login.textContent = 'Đăng nhập';
    }
  } catch {
    account.textContent = 'Khách';
  }
}

init();