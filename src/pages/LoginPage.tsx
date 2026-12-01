import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';
import { TextField } from '../components/Field';
import { establishSession, getRememberMe, setRememberMe } from '../auth';
import { validateLoginForm } from '../validation';
import { showToast } from '../toast';
import type { ProfileViewModel } from '../types';

interface LoginPageProps {
  onAuthenticated: (user: ProfileViewModel) => void;
}

export function LoginPage({ onAuthenticated }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(getRememberMe());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError('');

    const validation = validateLoginForm(username, password);
    setErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    try {
      setRememberMe(remember);
      const response = await api.login({ username: username.trim(), password });
      const user = establishSession(response, remember);
      showToast('Добро пожаловать в группу!', 'success');
      onAuthenticated(user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setApiError('Неверное имя пользователя или пароль');
      } else if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Ошибка при входе');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card auth-card fade-in">
      <h2 className="card-title">Вход в систему</h2>
      <form className="app-form" onSubmit={handleSubmit} noValidate>
        <TextField
          id="login-username"
          label="Имя пользователя"
          placeholder="alex_turner"
          value={username}
          onChange={setUsername}
          error={errors.username}
          required
          autoComplete="username"
        />
        <TextField
          id="login-password"
          label="Пароль"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={setPassword}
          error={errors.password}
          required
          autoComplete="current-password"
        />
        <div className="checkbox-group">
          <input
            type="checkbox"
            id="remember-me"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <label htmlFor="remember-me">Запомнить меня</label>
        </div>
        {apiError && <div className="api-error-box">{apiError}</div>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Вход...' : 'Войти'}
        </button>
      </form>
      <p className="auth-switch">
        Нет аккаунта? <a href="#/register">Зарегистрироваться</a>
      </p>
    </section>
  );
}
