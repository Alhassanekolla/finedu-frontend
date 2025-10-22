import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { BaseApiService, ApiResponse } from './base-api.service';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  password2: string;
  first_name?: string;
  last_name?: string;
  preferred_language?: string;
  phone?: string;
}

// Interface pour la réponse directe de l'API (sans le wrapper ApiResponse)
export interface AuthResponseData {
  message: string;
  user: User;
  tokens: {
    refresh: string;
    access: string;
  };
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  profile: UserProfile;
}

export interface UserProfile {
  id: number;
  preferred_language: Language;
  phone: string;
  bio: string;
  avatar: string;
  email_notifications: boolean;
  auto_audio: boolean;
  completed_courses_count: number;
  total_xp: number;
  current_level: number;
}

export interface Language {
  id: number;
  name: string;
  code: string;
  flag_emoji: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseApi = inject(BaseApiService);
  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'current_user';

  register(userData: RegisterRequest): Observable<ApiResponse<AuthResponseData>> {
    return this.baseApi.post<AuthResponseData>('/api/auth/register/', userData)
      .pipe(
        tap(response => {
          // Maintenant response est de type ApiResponse<AuthResponseData>
          // Donc on accède aux données via response.data
          if (response.data?.tokens) {
            this.setTokens(response.data.tokens);
          }
          if (response.data?.user) {
            this.setCurrentUser(response.data.user);
          }
        })
      );
  }

  login(credentials: LoginRequest): Observable<ApiResponse<AuthResponseData>> {
    return this.baseApi.post<AuthResponseData>('/api/auth/login/', credentials)
      .pipe(
        tap(response => {
          if (response.data?.tokens) {
            this.setTokens(response.data.tokens);
          }
          if (response.data?.user) {
            this.setCurrentUser(response.data.user);
          }
        })
      );
  }



  logout(): Observable<ApiResponse<any>> {
    const refreshToken = this.getRefreshToken();
    return this.baseApi.post<any>('/api/auth/logout/', { refresh: refreshToken })
      .pipe(
        tap(() => {
          this.clearAuthData();
        })
      );
  }

  refreshToken(): Observable<ApiResponse<{ access: string }>> {
    const refreshToken = this.getRefreshToken();
    return this.baseApi.post<{ access: string }>('/api/auth/token/refresh/', { refresh: refreshToken })
      .pipe(
        tap(response => {
          if (response.data?.access) {
            localStorage.setItem(this.TOKEN_KEY, response.data.access);
          }
        })
      );
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Vérifier si le token est expiré (simplifié)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > Date.now() / 1000;
    } catch {
      return false;
    }
  }

  // Getters privés
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  private setTokens(tokens: { access: string; refresh: string }): void {
    localStorage.setItem(this.TOKEN_KEY, tokens.access);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, tokens.refresh);
  }

  private setCurrentUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private clearAuthData(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }
}
