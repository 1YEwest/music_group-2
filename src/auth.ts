import type {
  AccessTokenResponse,
  ProfileViewModel,
  UserProfile,
} from './types';

const ACCESS_KEY = 'rock_band_access_token';
const USER_KEY = 'rock_band_auth_user';
const REMEMBER_KEY = 'rock_band_remember_me';

/**
 * «Запомнить меня» определяет, где хранить access-токен:
 * localStorage (переживает закрытие вкладки) или sessionStorage.
 * Refresh-токен всегда живёт в HttpOnly cookie на стороне сервера.
 */
export function getRememberMe(): boolean {
  try {
    return JSON.parse(localStorage.getItem(REMEMBER_KEY) ?? 'false') === true;
  } catch {
    return false;
  }
}

export function setRememberMe(remember: boolean): void {
  localStorage.setItem(REMEMBER_KEY, JSON.stringify(remember));
}

function getTarget(): Storage {
  return getRememberMe() ? localStorage : sessionStorage;
}

export function getAccessToken(): string | null {
  return sessionStorage.getItem(ACCESS_KEY) || localStorage.getItem(ACCESS_KEY);
}

export function setAccessToken(token: string): void {
  sessionStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(ACCESS_KEY);
  getTarget().setItem(ACCESS_KEY, token);
}

export function getStoredUser(): ProfileViewModel | null {
  const raw = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ProfileViewModel;
  } catch {
    return null;
  }
}

export function setStoredUser(user: ProfileViewModel): void {
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(USER_KEY);
  getTarget().setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth(): void {
  sessionStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
  return Boolean(getAccessToken()) && Boolean(getStoredUser());
}

export function mapUserProfile(profile: UserProfile): ProfileViewModel {
  return {
    id: profile.id,
    username: profile.username,
    name: profile.profile.first_name,
    specialization: profile.profile.specialization,
    specializationDisplay: profile.profile.specialization_display,
    bio: profile.profile.bio,
    fee: profile.profile.fee,
  };
}

/**
 * Сохраняет сессию после логина/регистрации.
 */
export function establishSession(
  response: AccessTokenResponse,
  remember: boolean,
): ProfileViewModel {
  setRememberMe(remember);
  setAccessToken(response.access);
  const user = mapUserProfile(response.user);
  setStoredUser(user);
  return user;
}
