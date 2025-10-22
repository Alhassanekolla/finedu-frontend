import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseApiService, ApiResponse, PagedResponse, ApiPagedResponse } from './base-api.service';
import { Course, Lesson, Quiz as CourseQuiz, CourseService } from './course.service';

export interface QuizAttempt {
  id: number;
  quiz: number;
  quiz_title: string;
  course_title: string;
  selected_answer: 'A' | 'B' | 'C';
  correct_answer: string;
  is_correct: boolean;
  attempted_at: string;
}

export interface QuizStats {
  average_score: number;
  total_attempts: number;
  correct_attempts: number;
  perfect_quizzes: number;
  streak_days: number;
}

export interface UserQuizProgress {
  lesson: Lesson;
  quiz: CourseQuiz;
  is_completed: boolean;
  last_attempt?: QuizAttempt;
  progress_percentage: number;
}

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  private baseApi = inject(BaseApiService);
  private courseService = inject(CourseService);

  // Récupérer les statistiques quiz de l'utilisateur
  getQuizStats(): Observable<ApiResponse<QuizStats>> {
    return this.baseApi.get<QuizStats>('/api/learning/dashboard/');
  }

  // Récupérer l'historique des tentatives de quiz
  getQuizHistory(): Observable<ApiResponse<QuizAttempt[]>> {
    return this.baseApi.get<QuizAttempt[]>('/api/user/progress/');
  }

  // Récupérer les quiz en cours (leçons avec quiz non complétés)
  getActiveQuizzes(): Observable<ApiResponse<UserQuizProgress[]>> {
    return this.baseApi.get<UserQuizProgress[]>('/api/learning/lessons/');
  }

  // Récupérer les quiz disponibles (cours avec leçons non commencées)
  getAvailableQuizzes(): Observable<ApiPagedResponse<Course>> {
    return this.courseService.getCourses();
  }

  // Soumettre une réponse à un quiz
  submitQuizAnswer(quizId: number, answer: 'A' | 'B' | 'C'): Observable<ApiResponse<any>> {
    return this.baseApi.post<any>('/api/progress/quizzes/submit/', {
      quiz_id: quizId,
      selected_answer: answer
    });
  }

  // Récupérer les détails d'un quiz spécifique
  getQuizDetails(quizId: number): Observable<ApiResponse<CourseQuiz>> {
    return this.baseApi.get<CourseQuiz>(`/api/learning/quizzes/${quizId}/`);
  }
}
