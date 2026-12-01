import { isAuthenticated } from '../auth';
import { api } from '../api';
import { showNotification } from './Modal';

export function renderHeader(): void {
  const headerEl = document.getElementById('app-header');
  if (!headerEl) return;

  const isAuth = isAuthenticated();
  const currentHash = window.location.hash || '#/home';

  headerEl.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'nav-container';

  const brand = document.createElement('a');
  brand.href = '#/home';
  brand.className = 'brand-logo';
  brand.innerHTML = 'CRIMSON <span>ECHO</span>';

  const nav = document.createElement('nav');
  nav.className = 'nav-links';

  nav.appendChild(createNavLink('Главная', '#/home', currentHash === '#/home'));

  if (isAuth) {
    nav.appendChild(createNavLink('Профиль', '#/profile', currentHash === '#/profile'));

    const logoutBtn = document.createElement('button');
    logoutBtn.type = 'button';
    logoutBtn.className = 'nav-logout-btn';
    logoutBtn.textContent = 'Выход';
    logoutBtn.addEventListener('click', async () => {
      try {
        await api.logout();
      } catch {
        // игнорируем ошибку сервера
      } finally {
        sessionStorage.removeItem('rock_band_access_token');
        localStorage.removeItem('rock_band_access_token');
        sessionStorage.removeItem('rock_band_auth_user');
        localStorage.removeItem('rock_band_auth_user');
        showNotification('Вы вышли из системы', 'success');
        window.location.hash = '#/login';
      }
    });
    nav.appendChild(logoutBtn);
  } else {
    nav.appendChild(createNavLink('Вход', '#/login', currentHash === '#/login'));
    nav.appendChild(createNavLink('Регистрация', '#/register', currentHash === '#/register'));
  }

  container.append(brand, nav);
  headerEl.appendChild(container);
}

function createNavLink(label: string, href: string, isActive: boolean): HTMLAnchorElement {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  a.className = `nav-item ${isActive ? 'active' : ''}`;
  return a;
}