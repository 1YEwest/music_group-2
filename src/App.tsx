import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { ToastHost } from './components/ToastHost';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { navigate, useHashRoute, type Route } from './useHashRoute';
import { clearAuth, getStoredUser, isAuthenticated } from './auth';
import { api } from './api';
import { showToast } from './toast';
import type { ProfileViewModel } from './types';

export default function App() {
  const route = useHashRoute();
  const [user, setUser] = useState<ProfileViewModel | null>(() =>
    isAuthenticated() ? getStoredUser() : null,
  );

  useEffect(() => {
    if (!window.location.hash) navigate('home');
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      showToast('Сессия истекла. Войдите снова.', 'error');
      navigate('login');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  useEffect(() => {
    if (route === 'profile' && !user) navigate('login');
    else if ((route === 'login' || route === 'register') && user) navigate('profile');
  }, [route, user]);

  const handleLogout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // даже если сервер недоступен — выходим локально
    }
    clearAuth();
    setUser(null);
    showToast('Вы вышли из аккаунта', 'success');
    navigate('login');
  }, []);

  const handleAuthenticated = useCallback((authenticatedUser: ProfileViewModel) => {
    setUser(authenticatedUser);
    navigate('profile');
  }, []);

  let view: Route = route;
  if (route === 'profile' && !user) view = 'login';
  if ((route === 'login' || route === 'register') && user) view = 'profile';

  return (
    <>
      <Header user={user} route={view} onLogout={handleLogout} />
      <main className="page-container">
        {view === 'home' && <HomePage user={user} />}
        {view === 'login' && <LoginPage onAuthenticated={handleAuthenticated} />}
        {view === 'register' && <RegisterPage onAuthenticated={handleAuthenticated} />}
        {view === 'profile' && user && (
          <ProfilePage
            key={user.id}
            initialUser={user}
            onUserUpdated={setUser}
            onLogout={handleLogout}
          />
        )}
      </main>
      <ToastHost />
    </>
  );
}
