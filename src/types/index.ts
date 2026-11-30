/**
 * Схема запроса на вход (POST /api/login/)
 */
export interface LoginRequest {
  username: string;
  password: string;
}

/**
 * Схема запроса на регистрацию (POST /api/register/)
 */
export interface RegisterRequest {
  username: string;
  password: string;
}

/**
 * Ответ с access токеном (при логине/регистрации)
 */
export interface AccessTokenResponse {
  access: string;
  user: UserProfile;
}

/**
 * Ответ при обновлении токена (POST /api/token/refresh/)
 */
export interface RefreshResponse {
  access: string;
}

/**
 * Профиль пользователя из API
 */
export interface UserProfile {
  id: number;
  username: string;
  profile: ProfileData;
}

/**
 * Данные профиля
 */
export interface ProfileData {
  first_name: string;
  specialization: SpecializationValue;
  specialization_display: string;
  bio: string;
  fee: string;
}

/**
 * Значения специализаций (enum)
 */
export type SpecializationValue =
  | 'vocals'
  | 'guitar'
  | 'bass'
  | 'drums'
  | 'keys'
  | 'other';

/**
 * Схема частичного обновления профиля (PATCH /api/profile/)
 */
export interface PatchedProfile {
  first_name?: string;
  specialization?: SpecializationValue;
  bio?: string;
  fee?: string;
}

/**
 * Элемент списка специализаций (GET /api/specializations/)
 */
export interface SpecializationChoiceItem {
  label: string;
  value: SpecializationValue;
}

/**
 * Стандартная структура ошибки API
 */
export interface ApiErrorData {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}

/**
 * Упрощённый профиль для UI (совместимость с текущим кодом)
 */
export interface Profile {
  id: number;
  name: string;
  username: string;
  specialization: string;
  specializationDisplay: string;
  bio: string;
  fee: string;
  avatar?: string;
}