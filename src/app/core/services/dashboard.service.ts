import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, BaseApiService } from './base-api.service';
import { Course } from './course.service';

export interface DashboardStats {
  total_courses: number;
  completed_courses: number;
  total_lessons: number;
  completed_lessons: number;
  total_xp: number;
  current_level: number;
  weekly_progress: number;
  streak_days: number;
}

export interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  criteria_type: string;
  criteria_value: number;
}

export interface UserBadge {
  id: number;
  badge: Badge;
  course: number;
  course_title: string;
  awarded_at: string;
}

export interface RecentActivity {
  id: number;
  course_title: string;
  lesson_title: string;
  completed: boolean;
  score: number;
  updated_at: string;
}

export interface DashboardData {
  stats: DashboardStats;
  in_progress_courses: Course[];
  recommended_courses: Course[];
  recent_badges: UserBadge[];
  recent_activity: RecentActivity[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseApi = inject(BaseApiService);


  // Récupérer toutes les données du dashboard
  getDashboardData(): Observable<ApiResponse<DashboardData>> {
    return this.baseApi.get<DashboardData>('/api/learning/dashboard/');
  }

  // Récupérer seulement les statistiques
  getStats(): Observable<ApiResponse<DashboardStats>> {
    return this.baseApi.get<DashboardStats>('/api/learning/dashboard/');
  }
}
