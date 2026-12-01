import type {
  AccessTokenResponse,
  LoginRequest,
  RegisterRequest,
  PatchedProfile,
  SpecializationChoiceItem,
  RefreshResponse,
  UserProfile,
} from './types';
import { getAccessToken, setAccessToken, clearAuth } from './auth';

const BASE_URL = 'https://inai-col3.fishrungames.com/api';

export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

let isRefreshing = false;
let refreshSubscribers: Array<(token: string | null) => void> = [];

function flushRefresh(token: string | null): void {
  const subscribers = refreshSubscribers;
  refreshSubscribers = [];
  subscribers.forEach((cb) => cb(token));
}

async function refreshAccessToken(): Promise<string | null> {
  if (isRefreshing) {
    return new Promise((resolve) => refreshSubscribers.push(resolve));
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
    setAccessToken(data.access);
    flushRefresh(data.access);
    return data.access;
  } catch {
    flushRefresh(null);
    return null;
  } finally {
    isRefreshing = false;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  skipAuthRefresh = false,
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  const doFetch = (token: string | null) => {
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...((options.headers as Record<string, string>) ?? {}),
    };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(url, { ...options, headers, credentials: 'include' });
  };

  try {
    let res = await doFetch(getAccessToken());

    if (res.status === 401 && !skipAuthRefresh) {
      const newToken = await refreshAccessToken();
      if (newToken) res = await doFetch(newToken);
      if (!newToken || res.status === 401) {
        clearAuth();
        window.dispatchEvent(new Event('auth:expired'));
        throw new ApiError(401, 'Сессия истекла. Войдите снова.');
      }
    }

    if (res.status === 401 && skipAuthRefresh) {
      throw new ApiError(401, 'Неверное имя пользователя или пароль');
    }

    if (res.status === 204) return {} as T;

    const contentType = res.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await res.json()
      : await res.text();

    if (!res.ok) {
      const msg = extractErrorMessage(data) || `Ошибка сервера (${res.status})`;
      throw new ApiError(res.status, msg, data);
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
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
    for (const [key, value] of Object.entries(obj)) {
      if (Array.isArray(value)) msgs.push(`${key}: ${value.join(', ')}`);
      else if (typeof value === 'string') msgs.push(`${key}: ${value}`);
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
    return request<SpecializationChoiceItem[]>(
      '/specializations/',
      { method: 'GET' },
      true,
    ).catch(() => [
      { value: 'vocals', label: 'Вокал' },
      { value: 'guitar', label: 'Гитара' },
      { value: 'bass', label: 'Бас-гитара' },
      { value: 'drums', label: 'Ударные' },
      { value: 'keys', label: 'Клавишные' },
      { value: 'other', label: 'Другое' },
    ]);
  },
};
