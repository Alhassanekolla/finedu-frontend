// progress.service.ts - VERSION CORRIGÉE
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApiService, ApiResponse } from './base-api.service';

export interface LessonProgressRequest {
  lesson_id: number;
  time_spent?: number;
  completed?: boolean;
}

export interface LessonProgressResponse {
  message: string;
  progress: UserProgress;
}

export interface UserProgress {
  id: number;
  course: number;
  course_title: string;
  lesson: number;
  lesson_title: string;
  course_thumbnail: string;
  completed: boolean;
  score: number;
  time_spent: number;
  updated_at: string;
  started_at: string;
}

export interface QuizSubmission {
  quiz_id: number;
  selected_answer: 'A' | 'B' | 'C';
}

export interface QuizSubmissionResponse {
  message: string;
  is_correct: boolean;
  correct_answer: string;
  explanation: string;
  points_earned: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private baseApi = inject(BaseApiService);

  // CORRECTION : Utiliser la bonne URL /api/learning/ au lieu de /api/progress/
  markLessonComplete(data: LessonProgressRequest): Observable<ApiResponse<LessonProgressResponse>> {
    return this.baseApi.post<LessonProgressResponse>(
      `/api/progress/lessons/${data.lesson_id}/complete/`,  // URL CORRIGÉE
      data
    );
  }

  // CORRECTION : Utiliser la bonne URL
  submitQuiz(data: QuizSubmission): Observable<ApiResponse<QuizSubmissionResponse>> {
    return this.baseApi.post<QuizSubmissionResponse>('/api/learning/quizzes/submit/', data);
  }

  // Récupérer la progression globale de l'utilisateur
  getUserProgress(): Observable<ApiResponse<any>> {
    return this.baseApi.get<any>('/api/user/progress/');
  }

  // Récupérer la progression d'un cours spécifique
  getCourseProgress(courseId: number): Observable<ApiResponse<any>> {
    return this.baseApi.get<any>(`/api/progress/courses/${courseId}/progress/`);
  }
}
