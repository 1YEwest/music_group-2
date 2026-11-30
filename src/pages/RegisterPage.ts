import { api } from '../api/client.js';
import { createButton } from '../components/Button.js';
import { createForm } from '../components/Form.js';
import { createInputField, createSelectField } from '../components/Input.js';
import { storage } from '../utils/storage.js';
import { validateRegisterForm } from '../utils/validation.js';

/**
 * Страница регистрации нового музыканта (#/register)
 */
export async function renderRegisterPage(container: HTMLElement): Promise<void> {
  const card = document.createElement('section');
  card.className = 'page-card auth-card fade-in';

  const title = document.createElement('h2');
  title.className = 'card-title';
  title.textContent = 'Регистрация музыканта';

  const usernameField = createInputField({
    id: 'username',
    label: 'Имя пользователя',
    placeholder: 'alex_turner',
    required: true,
  });

  const passwordField = createInputField({
    id: 'password',
    label: 'Пароль (мин. 6 символов)',
    type: 'password',
    placeholder: '••••••',
    required: true,
  });

  const confirmField = createInputField({
    id: 'confirmPassword',
    label: 'Подтверждение пароля',
    type: 'password',
    placeholder: '••••••',
    required: true,
  });

  const specField = createSelectField('specialization', 'Специализация в группе', []);

  const submitBtn = createButton({
    text: 'Зарегистрироваться',
    type: 'submit',
    variant: 'primary',
  });

  const { form, apiErrorBox, setApiError } = createForm(async () => {
    // Сброс прежних ошибок
    usernameField.setError('');
    passwordField.setError('');
    confirmField.setError('');
    specField.setError('');

    const values = {
      username: usernameField.input.value,
      password: passwordField.input.value,
      confirmPassword: confirmField.input.value,
      specialization: specField.select.value,
    };

    const validation = validateRegisterForm(values);
    if (!validation.valid) {
      if (validation.errors.username) usernameField.setError(validation.errors.username);
      if (validation.errors.password) passwordField.setError(validation.errors.password);
      if (validation.errors.confirmPassword) confirmField.setError(validation.errors.confirmPassword);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Регистрация...';

    try {
      await api.register({
        username: values.username.trim(),
        password: values.password,
      });

      storage.setFlashMessage('Регистрация прошла успешно! Теперь войдите в аккаунт.');
      window.location.hash = '#/login';
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ошибка регистрации';
      setApiError(msg);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Зарегистрироваться';
    }
  });

  form.append(
    usernameField.wrapper,
    passwordField.wrapper,
    confirmField.wrapper,
    specField.wrapper,
    submitBtn,
    apiErrorBox
  );

  const footerLink = document.createElement('p');
  footerLink.className = 'auth-switch';
  footerLink.innerHTML = 'Уже есть аккаунт? <a href="#/login">Войти</a>';

  card.append(title, form, footerLink);
  container.appendChild(card);

  // Загружаем список специализаций с API
  const specializations = await api.getSpecializations();
  specField.setOptions(specializations);
}