export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function isValidUsername(username: string): boolean {
  return /^[\w.@+-]+$/.test(username.trim());
}

export function validateLoginForm(username: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};
  if (!username.trim()) errors.username = 'Введите имя пользователя';
  else if (!isValidUsername(username)) errors.username = 'Только буквы, цифры и символы @/./+/-/_';
  if (!password) errors.password = 'Введите пароль';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterForm(data: {
  username: string;
  password: string;
  confirmPassword: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!data.username.trim()) errors.username = 'Введите имя пользователя';
  else if (!isValidUsername(data.username)) errors.username = 'Только буквы, цифры и символы @/./+/-/_';
  else if (data.username.length > 150) errors.username = 'Максимум 150 символов';
  if (data.password.length < 6) errors.password = 'Минимум 6 символов';
  if (data.password !== data.confirmPassword) errors.confirmPassword = 'Пароли не совпадают';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProfileForm(data: { name: string; bio: string }): ValidationResult {
  const errors: Record<string, string> = {};
  if (!data.name.trim()) errors.name = 'Имя не может быть пустым';
  else if (data.name.trim().length > 100) errors.name = 'Максимум 100 символов';
  return { valid: Object.keys(errors).length === 0, errors };
}