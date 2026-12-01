import { api, ApiError } from '../api';
import { createButton } from '../components/Button';
import { createForm } from '../components/Form';
import { createInputField } from '../components/Input';
import { showNotification } from '../components/Modal';
import { validateLoginForm } from '../validation';
import { establishSession, setRememberMe, getRememberMe } from '../auth';

export function renderLoginPage(container: HTMLElement): void {
  const card = document.createElement('section');
  card.className = 'page-card auth-card fade-in';

  const title = document.createElement('h2');
  title.className = 'card-title';
  title.textContent = 'Вход в систему';

  const usernameField = createInputField({
    id: 'login-username',
    label: 'Имя пользователя',
    type: 'text',
    placeholder: 'alex_turner',
    required: true,
  });

  const passwordField = createInputField({
    id: 'login-password',
    label: 'Пароль',
    type: 'password',
    placeholder: '••••••••',
    required: true,
  });

  const rememberGroup = document.createElement('div');
  rememberGroup.className = 'checkbox-group';
  const rememberInput = document.createElement('input');
  rememberInput.type = 'checkbox';
  rememberInput.id = 'remember-me';
  rememberInput.checked = getRememberMe();
  const rememberLabel = document.createElement('label');
  rememberLabel.htmlFor = 'remember-me';
  rememberLabel.textContent = 'Запомнить меня';
  rememberGroup.append(rememberInput, rememberLabel);

  const submitBtn = createButton({
    text: 'Войти',
    type: 'submit',
    variant: 'primary',
  });

  const { form, apiErrorBox, setApiError } = createForm(async () => {
    usernameField.setError('');
    passwordField.setError('');

    const username = usernameField.input.value;
    const password = passwordField.input.value;

    const validation = validateLoginForm(username, password);
    if (!validation.valid) {
      if (validation.errors.username) usernameField.setError(validation.errors.username);
      if (validation.errors.password) passwordField.setError(validation.errors.password);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Вход...';

    try {
      setRememberMe(rememberInput.checked);
      const loginRes = await api.login({
        username: username.trim(),
        password,
      });

      establishSession(loginRes, rememberInput.checked);
      showNotification('Добро пожаловать в группу!', 'success');
      window.location.hash = '#/profile';
    } catch (err: unknown) {
      if (err instanceof ApiError && err.status === 401) {
        setApiError('Неверное имя пользователя или пароль');
      } else if (err instanceof Error) {
        setApiError(err.message);
      } else {
        setApiError('Ошибка при входе');
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Войти';
    }
  });

  form.append(usernameField.wrapper, passwordField.wrapper, rememberGroup, submitBtn, apiErrorBox);

  const footerLink = document.createElement('p');
  footerLink.className = 'auth-switch';
  footerLink.innerHTML = 'Нет аккаунта? <a href="#/register">Зарегистрироваться</a>';

  card.append(title, form, footerLink);
  container.appendChild(card);
}