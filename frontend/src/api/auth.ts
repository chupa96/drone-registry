import { httpClient } from './client';
import { AuthCredentials, TokenResponse, UserProfile } from '@/types';

export const authService = {
  async authenticate(credentials: AuthCredentials): Promise<TokenResponse> {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);
    
    const response = await httpClient.post<TokenResponse>('/auth/token', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getCurrentUser(): Promise<UserProfile> {
    const response = await httpClient.get<UserProfile>('/auth/me');
    return response.data;
  },

  storeToken(token: string): void {
    localStorage.setItem('auth_token', token);
  },

  removeToken(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
  },

  getStoredToken(): string | null {
    return localStorage.getItem('auth_token');
  },

  storeUserProfile(profile: UserProfile): void {
    localStorage.setItem('user_profile', JSON.stringify(profile));
  },

  getStoredUserProfile(): UserProfile | null {
    const stored = localStorage.getItem('user_profile');
    return stored ? JSON.parse(stored) : null;
  },
};
