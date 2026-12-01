import type {
  AccessTokenResponse,
  LoginRequest,
  RegisterRequest,
  PatchedProfile,
  SpecializationChoiceItem,
  RefreshResponse,
  UserProfile,
} from './types';

const BASE_URL = 'https://inai-col3.fishrungames.com/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown,
  ) {
    super(message);
  }
}

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(cb: (token: string) => void): void {
  refreshSubscribers.push(cb);
}

function onTokenRefreshed(token: string): void {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

async function refreshAccessToken(): Promise<string | null> {
  if (isRefreshing) {
    return new Promise((resolve) => subscribeTokenRefresh(resolve));
  }
  isRefreshing = true;

  try {
    const res = await fetch(`${BASE_URL}/token/refresh/`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Token refresh failed');
    const data = (await res.json()) as RefreshResponse;
    onTokenRefreshed(data.access);
    return data.access;
  } catch {
    onTokenRefreshed('');
    return null;
  } finally {
    isRefreshing = false;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  skipAuthRedirect = false,
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const token = sessionStorage.getItem('rock_band_access_token') ?? localStorage.getItem('rock_band_access_token');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (res.status === 401 && !skipAuthRedirect) {
      const isAuthEndpoint =
        endpoint === '/login/' ||
        endpoint === '/register/' ||
        endpoint === '/logout/' ||
        endpoint === '/token/refresh/';

      if (!isAuthEndpoint) {
        const newToken = await refreshAccessToken();
        if (newToken) {
          const retryHeaders: HeadersInit = {
            ...headers,
            Authorization: `Bearer ${newToken}`,
          };
          const retryRes = await fetch(url, {
            ...options,
            headers: retryHeaders,
            credentials: 'include',
          });
          if (retryRes.ok) {
            const ct = retryRes.headers.get('content-type') || '';
            return (ct.includes('application/json')
              ? await retryRes.json()
              : await retryRes.text()) as T;
          }
        }
        sessionStorage.removeItem('rock_band_access_token');
        localStorage.removeItem('rock_band_access_token');
        sessionStorage.removeItem('rock_band_auth_user');
        localStorage.removeItem('rock_band_auth_user');
        if (window.location.hash !== '#/login') {
          window.location.hash = '#/login';
        }
        throw new ApiError(401, 'Сессия истекла. Войдите снова.');
      }
    }

    if (res.status === 401 && skipAuthRedirect) {
      throw new ApiError(401, 'Неверное имя пользователя или пароль');
    }

    if (res.status === 204) return {} as T;

    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : await res.text();

    if (!res.ok) {
      const msg = extractErrorMessage(data) || `Ошибка сервера (${res.status})`;
      throw new ApiError(res.status, msg, data);
    }
    return data as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, 'Ошибка сети. Проверьте подключение к интернету.');
  }
}

function extractErrorMessage(data: unknown): string {
  if (!data) return '';
  if (typeof data === 'string') return data;
  if (typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    if (typeof obj.detail === 'string') return obj.detail;
    if (typeof obj.message === 'string') return obj.message;
    const msgs: string[] = [];
    for (const [k, v] of Object.entries(obj)) {
      if (Array.isArray(v)) msgs.push(`${k}: ${v.join(', ')}`);
      else if (typeof v === 'string') msgs.push(`${k}: ${v}`);
    }
    if (msgs.length) return msgs.join(' | ');
  }
  return '';
}

export const api = {
  register(payload: RegisterRequest): Promise<AccessTokenResponse> {
    return request<AccessTokenResponse>('/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginRequest): Promise<AccessTokenResponse> {
    return request<AccessTokenResponse>(
      '/login/',
      { method: 'POST', body: JSON.stringify(payload) },
      true,
    );
  },

  logout(): Promise<void> {
    return request<void>('/logout/', { method: 'POST' });
  },

  getProfile(): Promise<UserProfile> {
    return request<UserProfile>('/profile/', { method: 'GET' });
  },

  updateProfile(payload: PatchedProfile): Promise<UserProfile> {
    return request<UserProfile>('/profile/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getSpecializations(): Promise<SpecializationChoiceItem[]> {
    return request<SpecializationChoiceItem[]>('/specializations/', { method: 'GET' }, true).catch(() => [
      { value: 'vocals', label: 'Вокал' },
      { value: 'guitar', label: 'Гитара' },
      { value: 'bass', label: 'Бас-гитара' },
      { value: 'drums', label: 'Ударные' },
      { value: 'keys', label: 'Клавишные' },
      { value: 'other', label: 'Другое' },
    ]);
  },
};