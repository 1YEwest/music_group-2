import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { SelectField, TextField } from '../components/Field';
import {
  establishSession,
  mapUserProfile,
  setStoredUser,
} from '../auth';
import { validateRegisterForm } from '../validation';
import { showToast } from '../toast';
import type {
  ProfileViewModel,
  SpecializationChoiceItem,
  SpecializationValue,
} from '../types';

interface RegisterPageProps {
  onAuthenticated: (user: ProfileViewModel) => void;
}

export function RegisterPage({ onAuthenticated }: RegisterPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [specOptions, setSpecOptions] = useState<SpecializationChoiceItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api.getSpecializations().then((items) => {
      if (active) setSpecOptions(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError('');

    const validation = validateRegisterForm({
      username,
      password,
      confirmPassword,
    });
    setErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    try {
      const response = await api.register({
        username: username.trim(),
        password,
      });
      establishSession(response, false);
      let user = mapUserProfile(response.user);

      if (specialization) {
        try {
          const updated = await api.updateProfile({
            specialization: specialization as SpecializationValue,
          });
          user = mapUserProfile(updated);
          setStoredUser(user);
        } catch {
          // Профиль можно дозаполнить позже — не блокируем регистрацию.
        }
      }

      showToast('Регистрация прошла успешно!', 'success');
      onAuthenticated(user);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Ошибка регистрации');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-card auth-card fade-in">
      <h2 className="card-title">Регистрация музыканта</h2>
      <form className="app-form" onSubmit={handleSubmit} noValidate>
        <TextField
          id="username"
          label="Имя пользователя"
          placeholder="alex_turner"
          value={username}
          onChange={setUsername}
          error={errors.username}
          required
          autoComplete="username"
        />
        <TextField
          id="password"
          label="Пароль (мин. 6 символов)"
          type="password"
          placeholder="••••••"
          value={password}
          onChange={setPassword}
          error={errors.password}
          required
          autoComplete="new-password"
        />
        <TextField
          id="confirmPassword"
          label="Подтверждение пароля"
          type="password"
          placeholder="••••••"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={errors.confirmPassword}
          required
          autoComplete="new-password"
        />
        <SelectField
          id="specialization"
          label="Специализация в группе"
          value={specialization}
          onChange={setSpecialization}
          options={specOptions}
        />
        {apiError && <div className="api-error-box">{apiError}</div>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>
      <p className="auth-switch">
        Уже есть аккаунт? <a href="#/login">Войти</a>
      </p>
    </section>
  );
}
