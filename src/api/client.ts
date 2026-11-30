import {
  LoginRequest,
  RegisterRequest,
  Profile,
  PatchedProfile,
  SpecializationChoiceItem,
  AccessTokenResponse,
  RefreshResponse,
  UserProfile,
} from '../types/index.js';
import { storage } from '../utils/storage.js';

const BASE_URL = 'https://inai-col3.fishrungames.com/api';

/**
 * Кастомный класс ошибки API со статусом ответа
 */
export class ApiError extends Error {
  public status: number;
  public data: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/**
 * Флаг для предотвращения множественных одновременных попыток обновления токена
 */
let isRefreshing = false;
/**
 * Очередь коллбэков, ожидающих обновления токена
 */
let refreshSubscribers: Array<(token: string) => void> = [];

/**
 * Добавляет коллбэк в очередь ожидания обновления токена
 */
function subscribeTokenRefresh(cb: (token: string) => void): void {
  refreshSubscribers.push(cb);
}

/**
 * Уведомляет всех подписчиков о новом токене
 */
function onTokenRefreshed(token: string): void {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

/**
 * Пытается обновить access token через refresh endpoint
 */
async function refreshAccessToken(): Promise<string | null> {
  if (isRefreshing) {
    // Если уже идёт обновление, ждём его завершения
    return new Promise((resolve) => {
      subscribeTokenRefresh(resolve);
    });
  }

  isRefreshing = true;

  try {
    const response = await fetch(`${BASE_URL}/token/refresh/`, {
      method: 'POST',
      credentials: 'include', // Важно: HttpOnly cookie с refresh токеном
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = (await response.json()) as RefreshResponse;
    const newAccessToken = data.access;

    storage.setAccessToken(newAccessToken);
    onTokenRefreshed(newAccessToken);

    return newAccessToken;
  } catch {
    // Refresh не удался — очищаем авторизацию
    storage.clearUser();
    onTokenRefreshed('');
    return null;
  } finally {
    isRefreshing = false;
  }
}

/**
 * Универсальная функция запроса с JWT авторизацией и авто-обновлением токена
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  skipAuthRedirect = false
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  const accessToken = storage.getAccessToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  // Добавляем Authorization заголовок, если есть токен
  if (accessToken) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // Для отправки/получения HttpOnly cookie
    });

    // Если 401 — пробуем обновить токен и повторить запрос (кроме эндпоинтов auth)
    if (response.status === 401 && !skipAuthRedirect) {
      const isAuthEndpoint =
        endpoint === '/login/' ||
        endpoint === '/register/' ||
        endpoint === '/logout/' ||
        endpoint === '/token/refresh/';

      if (!isAuthEndpoint) {
        const newToken = await refreshAccessToken();

        if (newToken) {
          // Повторяем запрос с новым токеном
          const retryHeaders: HeadersInit = {
            ...headers,
            Authorization: `Bearer ${newToken}`,
          };

          const retryResponse = await fetch(url, {
            ...options,
            headers: retryHeaders,
            credentials: 'include',
          });

          if (retryResponse.ok) {
            const contentType = retryResponse.headers.get('content-type') || '';
            const retryData = contentType.includes('application/json')
              ? await retryResponse.json()
              : await retryResponse.text();
            return retryData as T;
          }
        }

        // Refresh не удался или повторный запрос тоже вернул 401
        storage.clearUser();
        if (window.location.hash !== '#/login') {
          window.location.hash = '#/login';
        }
        throw new ApiError(401, 'Сессия истекла. Войдите снова.');
      }
    }

    // Обработка 401 на auth эндпоинтах
    if (response.status === 401 && skipAuthRedirect) {
      throw new ApiError(401, 'Неверный логин или пароль');
    }

    // Пустой ответ (например, 204 No Content при logout)
    if (response.status === 204) {
      return {} as T;
    }

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const errorMessage = extractErrorMessage(data) || `Ошибка сервера (${response.status})`;
      throw new ApiError(response.status, errorMessage, data);
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(0, 'Ошибка сети. Проверьте подключение к интернету.');
  }
}

/**
 * Извлекает читаемое сообщение об ошибке из ответа бэкенда (Django/DRF формат)
 */
function extractErrorMessage(data: unknown): string {
  if (!data) return '';
  if (typeof data === 'string') return data;
  if (typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === 'string') return obj.detail;
    if (typeof obj.message === 'string') return obj.message;

    // Собираем ошибки по полям формы
    const fieldMessages: string[] = [];
    for (const [key, val] of Object.entries(obj)) {
      if (Array.isArray(val)) {
        fieldMessages.push(`${key}: ${val.join(', ')}`);
      } else if (typeof val === 'string') {
        fieldMessages.push(`${key}: ${val}`);
      }
    }
    if (fieldMessages.length > 0) {
      return fieldMessages.join(' | ');
    }
  }
  return '';
}

/**
 * Методы API согласно Swagger документации (JWT version)
 */
export const api = {
  /**
   * POST /api/register/ — регистрация нового музыканта
   * Возвращает access токен и user профиль, refresh токен в HttpOnly cookie
   */
  async register(payload: RegisterRequest): Promise<AccessTokenResponse> {
    return request<AccessTokenResponse>('/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  /**
   * POST /api/login/ — вход в систему
   * Возвращает access токен и user профиль, refresh токен в HttpOnly cookie
   */
  async login(payload: LoginRequest): Promise<AccessTokenResponse> {
    return request<AccessTokenResponse>(
      '/login/',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true // обрабатываем 401 локально на странице логина
    );
  },

  /**
   * POST /api/logout/ — выход из системы
   * Удаляет HttpOnly cookie с refresh токеном
   */
  async logout(): Promise<void> {
    await request<void>('/logout/', {
      method: 'POST',
    });
  },

  /**
   * GET /api/profile/ — получить профиль текущего пользователя
   */
  async getProfile(): Promise<UserProfile> {
    return request<UserProfile>('/profile/', {
      method: 'GET',
    });
  },

  /**
   * PATCH /api/profile/ — обновить профиль
   */
  async updateProfile(payload: PatchedProfile): Promise<UserProfile> {
    return request<UserProfile>('/profile/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  /**
   * GET /api/specializations/ — список доступных специализаций
   */
  async getSpecializations(): Promise<SpecializationChoiceItem[]> {
    try {
      const res = await request<SpecializationChoiceItem[] | Record<string, string>>(
        '/specializations/',
        { method: 'GET' },
        true
      );
      if (Array.isArray(res)) {
        return res;
      }
      // Если API возвращает словарь { value: label }
      return Object.entries(res).map(([value, label]) => ({
        value: value as SpecializationChoiceItem['value'],
        label: String(label),
      }));
    } catch {
      // Резервный список на случай недоступности эндпоинта
      return [
        { value: 'vocals', label: 'Вокал' },
        { value: 'guitar', label: 'Гитара' },
        { value: 'bass', label: 'Бас-гитара' },
        { value: 'drums', label: 'Ударные' },
        { value: 'keys', label: 'Клавишные' },
        { value: 'other', label: 'Другое' },
      ];
    }
  },
};