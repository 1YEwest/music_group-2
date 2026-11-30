export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Проверка корректности username (алфавитно-цифровой, @/./+/-/_)
 */
export function isValidUsername(username: string): boolean {
  const usernameRegex = /^[\w.@+-]+$/;
  return usernameRegex.test(username.trim());
}

/**
 * Валидация формы регистрации
 */
export function validateRegisterForm(data: {
  username: string;
  password: string;
  confirmPassword: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.username.trim()) {
    errors.username = 'Введите имя пользователя';
  } else if (!isValidUsername(data.username)) {
    errors.username = 'Только буквы, цифры и символы @/./+/-/_';
  } else if (data.username.length > 150) {
    errors.username = 'Максимум 150 символов';
  }

  if (data.password.length < 6) {
    errors.password = 'Пароль должен содержать минимум 6 символов';
  }

  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Пароли не совпадают';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Валидация формы входа
 */
export function validateLoginForm(username: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!username.trim()) {
    errors.username = 'Введите имя пользователя';
  } else if (!isValidUsername(username)) {
    errors.username = 'Некорректное имя пользователя';
  }

  if (!password) {
    errors.password = 'Введите пароль';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Валидация профиля (имя, bio)
 */
export function validateProfileForm(data: {
  name: string;
  bio: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.name.trim()) {
    errors.name = 'Имя не может быть пустым';
  } else if (data.name.trim().length > 100) {
    errors.name = 'Максимум 100 символов';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}