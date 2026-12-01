/**
 * Типы, соответствующие OpenAPI-схеме бэкенда
 * https://inai-col3.fishrungames.com/api/schema/
 */

export type SpecializationValue =
  | 'vocals'
  | 'guitar'
  | 'bass'
  | 'drums'
  | 'keys'
  | 'other';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
}

export interface ProfileData {
  first_name: string;
  specialization: SpecializationValue;
  specialization_display: string;
  bio: string;
  fee: string;
}

export interface UserProfile {
  id: number;
  username: string;
  profile: ProfileData;
}

export interface AccessTokenResponse {
  access: string;
  user: UserProfile;
}

export interface RefreshResponse {
  access: string;
}

export interface PatchedProfile {
  first_name?: string;
  specialization?: SpecializationValue;
  bio?: string;
  fee?: string;
}

export interface SpecializationChoiceItem {
  value: SpecializationValue;
  label: string;
}

/**
 * Упрощённая модель профиля для отображения в UI
 */
export interface ProfileViewModel {
  id: number;
  username: string;
  name: string;
  specialization: SpecializationValue;
  specializationDisplay: string;
  bio: string;
  fee: string;
}

export interface ApiErrorData {
  detail?: string;
  message?: string;
  [key: string]: unknown;
}
