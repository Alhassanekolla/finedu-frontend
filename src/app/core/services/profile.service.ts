import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApiService, ApiResponse } from './base-api.service'; // Ajouter ApiResponse
import { User, UserProfile } from './auth.service';

export interface ProfileUpdateRequest {
  first_name?: string;
  last_name?: string;
  phone?: string;
  bio?: string;
  email_notifications?: boolean;
  auto_audio?: boolean;
  preferred_language?: number;
}

export interface UserPreferences {
  email_notifications: boolean;
  auto_audio: boolean;
  preferred_language: number;
}

export interface CourseProgressDetail {
  course: any;
  completed_lessons: number;
  total_lessons: number;
  progress_percentage: number;
}

export interface UserProgressDetail {
  course_progress: CourseProgressDetail[];
  quiz_history: any[];
  badges: any[];
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private baseApi = inject(BaseApiService);

  // Récupérer le profil complet
  getProfile(): Observable<ApiResponse<User>> {
    return this.baseApi.get<User>('/api/user/');
  }

  // Mettre à jour le profil
  updateProfile(profileData: ProfileUpdateRequest): Observable<ApiResponse<{ user: User; profile: UserProfile; message: string }>> {
    return this.baseApi.put<{ user: User; profile: UserProfile; message: string }>('/api/user/update/', profileData);
  }

  // Mettre à jour les préférences
  updatePreferences(preferences: UserPreferences): Observable<ApiResponse<{ message: string; preferences: UserPreferences }>> {
    return this.baseApi.post<{ message: string; preferences: UserPreferences }>('/api/user/preferences/', preferences);
  }

  // Récupérer la progression détaillée
  getDetailedProgress(): Observable<ApiResponse<UserProgressDetail>> {
    return this.baseApi.get<UserProgressDetail>('/api/user/progress/');
  }
}
