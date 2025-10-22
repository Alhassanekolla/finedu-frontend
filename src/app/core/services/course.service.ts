import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiPagedResponse, ApiResponse, BaseApiService, PagedResponse } from './base-api.service';
import { Language } from './auth.service';

export interface Course {
  id: number;
  title: string;
  description: string;
  category: Category;
  language: Language;
  thumbnail: string;
  difficulty: string;
  estimated_duration: number;
  total_lessons: number;
  total_duration: number;
  progress: number;
  is_enrolled: boolean;
  created_at: string;
  lessons?: Lesson[];
}

export interface Category {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
}

// course.service.ts - Modifie l'interface Lesson
export interface Lesson {
  id: number;
  title: string;
  content: string;
  audio_url: string;
  video_url: string;
  duration_minutes: number;
  order: number;
  quizzes: Quiz[];  // CHANGÉ: De quiz à quizzes (tableau)
  is_completed: boolean;
  course_title: string;
}


export interface Quiz {
  id: number;
  title: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  explanation: string;
  correct_answer: string;
  points: number;
  order: number;
}

export interface CourseProgress {
  course_id: number;
  course_title: string;
  completed_lessons: number;
  total_lessons: number;
  progress_percentage: number;
  last_completed_lesson: string;
  next_lesson: Lesson;
}

export interface CourseFilters {
  language?: string;
  category?: string;
  difficulty?: string;
  search?: string;
}


@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private baseApi = inject(BaseApiService);

  // Récupérer tous les cours avec filtres optionnels - MAINTENANT AVEC PAGINATION
  getCourses(filters?: CourseFilters): Observable<ApiPagedResponse<Course>> {
    return this.baseApi.get<PagedResponse<Course>>('/api/learning/courses/', filters);
  }

  getLesson(lessonId: number): Observable<ApiResponse<Lesson>> {
    return this.baseApi.get<Lesson>(`/api/learning/lessons/${lessonId}/`);
  }

  // Récupérer un cours spécifique
  getCourse(id: number): Observable<ApiResponse<Course>> {
    return this.baseApi.get<Course>(`/api/learning/courses/${id}/`);
  }

  // S'inscrire à un cours
  enrollInCourse(courseId: number): Observable<ApiResponse<{ message: string }>> {
    return this.baseApi.post<{ message: string }>(`/api/progress/courses/${courseId}/enroll/`);
  }

  // Récupérer la progression d'un cours
  getCourseProgress(courseId: number): Observable<ApiResponse<CourseProgress>> {
    return this.baseApi.get<CourseProgress>(`/api/progress/courses/${courseId}/progress/`);
  }

  // Récupérer les cours recommandés - AUSSI AVEC PAGINATION
  getRecommendedCourses(): Observable<ApiPagedResponse<Course>> {
    return this.baseApi.get<PagedResponse<Course>>('/api/learning/recommendations/');
  }

  // Récupérer les cours en cours - AUSSI AVEC PAGINATION
  getInProgressCourses(): Observable<ApiPagedResponse<Course>> {
    return this.baseApi.get<PagedResponse<Course>>('/api/learning/courses/', { enrolled: true });
  }
}
