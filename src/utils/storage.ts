import { Profile, UserProfile } from '../types/index.js';

const AUTH_KEY = 'rock_band_auth_user';
const ACCESS_TOKEN_KEY = 'rock_band_access_token';
const REMEMBER_KEY = 'rock_band_remember_me';
const FLASH_MESSAGE_KEY = 'rock_band_flash_msg';

/**
 * Преобразует UserProfile из API в упрощённый Profile для UI
 */
function mapUserProfileToProfile(userProfile: UserProfile): Profile {
  return {
    id: userProfile.id,
    name: userProfile.profile.first_name,
    username: userProfile.username,
    specialization: userProfile.profile.specialization,
    specializationDisplay: userProfile.profile.specialization_display,
    bio: userProfile.profile.bio,
    fee: userProfile.profile.fee,
    // avatar не приходит от API, используем fallback через ui-avatars
  };
}

/**
 * Управление состоянием авторизации на клиенте (JWT version)
 */
export const storage = {
  /**
   * Сохраняет access token
   */
  setAccessToken(token: string): void {
    const targetStorage = this.getRememberMe() ? localStorage : sessionStorage;
    targetStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  /**
   * Получает access token
   */
  getAccessToken(): string | null {
    return (
      sessionStorage.getItem(ACCESS_TOKEN_KEY) ||
      localStorage.getItem(ACCESS_TOKEN_KEY)
    );
  },

  /**
   * Удаляет access token
   */
  clearAccessToken(): void {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  },

  setRememberMe(remember: boolean): void {
    localStorage.setItem(REMEMBER_KEY, JSON.stringify(remember));
  },

  getRememberMe(): boolean {
    const raw = localStorage.getItem(REMEMBER_KEY);
    return raw ? JSON.parse(raw) : false;
  },

  setUser(profile: Profile): void {
    const targetStorage = this.getRememberMe() ? localStorage : sessionStorage;
    targetStorage.setItem(AUTH_KEY, JSON.stringify(profile));
  },

  /**
   * Сохраняет пользователя из полного ответа API
   */
  setUserFromApi(userProfile: UserProfile): void {
    const profile = mapUserProfileToProfile(userProfile);
    this.setUser(profile);
  },

  getUser(): Profile | null {
    const raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Profile;
    } catch {
      return null;
    }
  },

  clearUser(): void {
    sessionStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(AUTH_KEY);
    this.clearAccessToken();
  },

  isAuthenticated(): boolean {
    return this.getUser() !== null && this.getAccessToken() !== null;
  },

  setFlashMessage(msg: string): void {
    sessionStorage.setItem(FLASH_MESSAGE_KEY, msg);
  },

  consumeFlashMessage(): string | null {
    const msg = sessionStorage.getItem(FLASH_MESSAGE_KEY);
    if (msg) {
      sessionStorage.removeItem(FLASH_MESSAGE_KEY);
    }
    return msg;
  },

  /**
   * Полная очистка при выходе
   */
  clearAll(): void {
    this.clearUser();
    localStorage.removeItem(REMEMBER_KEY);
  },
};