import { renderHeader } from './components/Header';
import { renderHomePage } from './pages/HomePage';
import { renderLoginPage } from './pages/LoginPage';
import { renderProfilePage } from './pages/ProfilePage';
import { renderRegisterPage } from './pages/RegisterPage';
import { isAuthenticated } from './auth';

type RoutePath = '#/home' | '#/login' | '#/register' | '#/profile';

export function initRouter(): void {
  const handleRoute = () => {
    const root = document.getElementById('app-root');
    if (!root) return;

    let hash = (window.location.hash || '#/home') as RoutePath;
    const isAuth = isAuthenticated();

    if (hash === '#/profile' && !isAuth) {
      window.location.hash = '#/login';
      return;
    }

    if ((hash === '#/login' || hash === '#/register') && isAuth) {
      window.location.hash = '#/profile';
      return;
    }

    renderHeader();
    root.innerHTML = '';

    switch (hash) {
      case '#/login':
        renderLoginPage(root);
        break;
      case '#/register':
        void renderRegisterPage(root);
        break;
      case '#/profile':
        void renderProfilePage(root);
        break;
      case '#/home':
      default:
        renderHomePage(root);
        break;
    }
  };

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('DOMContentLoaded', handleRoute);
  handleRoute();
}