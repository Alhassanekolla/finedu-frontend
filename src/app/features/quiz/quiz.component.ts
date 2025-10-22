import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MobileHeaderComponent } from '../../shared/components/mobile-header/mobile-header.component';
import { BottomNavComponent } from '../../shared/components/bottom-nav/bottom-nav.component';
import { HeaderComponent } from '../../shared/components/heder/heder.component';
import { QuizService } from '../../core/services/quiz.service';
import { Course, CourseService } from '../../core/services/course.service';
import { ProgressService } from '../../core/services/progress.service';
import { DashboardData, DashboardService } from '../../core/services/dashboard.service';
import { NotificationService } from '../../core/services/notification.service';

interface QuizDisplay {
  id: number;
  title: string;
  description: string;
  icon: string;
  category: string;
  difficulty: string;
  questions: number;
  duration: string;
  passingScore: number;
  points: number;
  progress?: number;
  questionsCompleted?: number;
  totalQuestions?: number;
  lesson_id?: number;
  course_id?: number;
}

interface QuizHistoryDisplay {
  id: number;
  title: string;
  category: string;
  icon: string;
  date: string;
  score: number;
  time: string;
  passed: boolean;
  quiz_id: number;
  course_title: string;
}

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [CommonModule, HeaderComponent, MobileHeaderComponent, BottomNavComponent],
  templateUrl: './quiz.component.html',
  styleUrls: ['./quiz.component.css']
})
export class QuizComponent implements OnInit {
  private quizService = inject(QuizService);
  private courseService = inject(CourseService);
  private progressService = inject(ProgressService);
  private dashboardService = inject(DashboardService);
  private notification = inject(NotificationService);
  private router = inject(Router);

  activeQuizzes: QuizDisplay[] = [];
  availableQuizzes: QuizDisplay[] = [];
  quizHistory: QuizHistoryDisplay[] = [];
  quizStats = {
    averageScore: 0,
    totalQuizzes: 0,
    personalRecords: 0
  };
  isLoading = true;

  ngOnInit() {
    this.loadQuizData();
  }

  loadQuizData() {
    this.isLoading = true;

    // Charger les données en parallèle
    Promise.all([
      this.loadQuizStats(),
      this.loadActiveQuizzes(),
      this.loadAvailableQuizzes(),
      this.loadQuizHistory()
    ]).finally(() => {
      this.isLoading = false;
    });
  }

  loadQuizStats() {
    this.dashboardService.getDashboardData().subscribe({
      next: (response) => {
        if (response.data) {
          this.updateQuizStats(response.data);
        }
      },
      error: (error) => {
        console.error('Erreur chargement stats quiz:', error);
      }
    });
  }

  loadActiveQuizzes() {
    // Pour l'instant, on va simuler des données car l'endpoint /api/learning/lessons/ retourne une structure paginée
    // CORRECTION : Utiliser directement les cours avec progression
    this.courseService.getInProgressCourses().subscribe({
      next: (response) => {
        console.log('Cours en progression:', response);
        if (response.data && response.data.results) {
          this.activeQuizzes = this.transformActiveQuizzes(response.data.results);
        } else {
          this.activeQuizzes = [];
        }
      },
      error: (error) => {
        console.error('Erreur chargement quiz actifs:', error);
        this.activeQuizzes = [];
      }
    });
  }

  loadAvailableQuizzes() {
    this.courseService.getCourses().subscribe({
      next: (response) => {
        console.log('Cours disponibles:', response);
        if (response.data && response.data.results) {
          this.availableQuizzes = this.transformAvailableQuizzes(response.data.results);
        } else {
          this.availableQuizzes = [];
        }
      },
      error: (error) => {
        console.error('Erreur chargement quiz disponibles:', error);
        this.availableQuizzes = [];
      }
    });
  }

  loadQuizHistory() {
    this.progressService.getUserProgress().subscribe({
      next: (response) => {
        console.log('Progression utilisateur:', response);
        if (response.data && response.data.quiz_history) {
          // CORRECTION : Vérifier que quiz_history est un tableau
          const quizHistoryData = Array.isArray(response.data.quiz_history)
            ? response.data.quiz_history
            : [];
          this.quizHistory = this.transformQuizHistory(quizHistoryData);
        } else {
          this.quizHistory = [];
        }
      },
      error: (error) => {
        console.error('Erreur chargement historique quiz:', error);
        this.quizHistory = [];
      }
    });
  }

  private updateQuizStats(dashboardData: DashboardData) {
    // Calculer les stats basées sur les données du dashboard
    const stats = dashboardData.stats;
    this.quizStats = {
      averageScore: Math.round((stats.completed_lessons / Math.max(stats.total_lessons, 1)) * 100) || 0,
      totalQuizzes: stats.completed_lessons || 0,
      personalRecords: Math.floor(stats.total_xp / 100) || 0
    };
  }

  private transformActiveQuizzes(courses: Course[]): QuizDisplay[] {
    // CORRECTION : S'assurer que courses est un tableau
    if (!Array.isArray(courses)) {
      console.warn('transformActiveQuizzes: courses n\'est pas un tableau', courses);
      return [];
    }

    // Transformer les cours en progression en quiz actifs
    return courses.slice(0, 3).map(course => {
      const progress = course.progress || 0;
      const hasProgress = progress > 0 && progress < 100;

      if (hasProgress) {
        return {
          id: course.id,
          title: `${course.title} - Quiz en cours`,
          description: `Continuez votre progression dans ${course.title}`,
          icon: this.getCategoryIcon(course.category?.name || ''),
          category: course.category?.name || 'Général',
          difficulty: this.getDifficultyText(course.difficulty),
          questions: course.total_lessons || 1,
          duration: `${course.estimated_duration || 30}min`,
          passingScore: 70,
          points: 100,
          progress: progress,
          questionsCompleted: Math.floor((progress / 100) * (course.total_lessons || 1)),
          totalQuestions: course.total_lessons || 1,
          course_id: course.id
        };
      }
      return null;
    }).filter(quiz => quiz !== null) as QuizDisplay[];
  }

  private transformAvailableQuizzes(courses: Course[]): QuizDisplay[] {
    // CORRECTION : S'assurer que courses est un tableau
    if (!Array.isArray(courses)) {
      console.warn('transformAvailableQuizzes: courses n\'est pas un tableau', courses);
      return [];
    }

    // Transformer les cours non commencés en quiz disponibles
    return courses
      .filter(course => !course.is_enrolled || course.progress === 0)
      .slice(0, 3)
      .map(course => ({
        id: course.id,
        title: `${course.title} - Quiz`,
        description: `Testez vos connaissances sur ${course.title}`,
        icon: this.getCategoryIcon(course.category?.name || ''),
        category: course.category?.name || 'Général',
        difficulty: this.getDifficultyText(course.difficulty),
        questions: course.total_lessons || 1,
        duration: `${course.estimated_duration || 30}min`,
        passingScore: 70,
        points: 100,
        course_id: course.id
      }));
  }

  private transformQuizHistory(attempts: any[]): QuizHistoryDisplay[] {
    // CORRECTION : S'assurer que attempts est un tableau
    if (!Array.isArray(attempts)) {
      console.warn('transformQuizHistory: attempts n\'est pas un tableau', attempts);
      return [];
    }

    // Transformer l'historique des tentatives
    return attempts.slice(0, 5).map(attempt => ({
      id: attempt.id || Math.random(),
      title: attempt.quiz_title || attempt.quiz?.lesson?.title || 'Quiz',
      category: attempt.course_title || attempt.quiz?.lesson?.course?.title || 'Général',
      icon: this.getCategoryIcon(attempt.course_title || ''),
      date: this.formatDate(attempt.attempted_at),
      score: attempt.is_correct ? 100 : 0,
      time: this.formatTime(attempt.attempted_at),
      passed: attempt.is_correct || false,
      quiz_id: attempt.quiz || attempt.id,
      course_title: attempt.course_title || ''
    }));
  }

  continueQuiz(quiz: QuizDisplay) {
    if (quiz.course_id) {
      // Naviguer vers le cours pour continuer
      this.router.navigate(['/app/course', quiz.course_id]);
    } else {
      this.notification.info('Commencez par suivre le cours associé');
    }
  }

  startQuiz(quiz: QuizDisplay) {
    if (quiz.course_id) {
      // S'inscrire au cours et commencer la première leçon
      this.courseService.enrollInCourse(quiz.course_id).subscribe({
        next: (response) => {
          if (response.data) {
            this.notification.success('Inscription au cours réussie !');
            this.router.navigate(['/app/course', quiz.course_id]);
          }
        },
        error: (error) => {
          console.error('Erreur inscription cours:', error);
          this.notification.error('Erreur lors de l\'inscription au cours');
        }
      });
    }
  }

  submitQuizAnswer(quizId: number, answer: 'A' | 'B' | 'C') {
    this.progressService.submitQuiz({ quiz_id: quizId, selected_answer: answer }).subscribe({
      next: (response) => {
        if (response.data) {
          const result = response.data;
          if (result.is_correct) {
            this.notification.success('Bonne réponse !');
          } else {
            this.notification.warning(`Mauvaise réponse. La bonne réponse était: ${result.correct_answer}`);
          }
          // Recharger les données
          this.loadQuizData();
        }
      },
      error: (error) => {
        console.error('Erreur soumission quiz:', error);
        this.notification.error('Erreur lors de la soumission du quiz');
      }
    });
  }

  // Méthodes utilitaires
  getQuizColorClass(category: string): string {
    const colors: { [key: string]: string } = {
      'Budget': 'bg-blue-100 text-blue-600',
      'Épargne': 'bg-green-100 text-green-600',
      'Crédit': 'bg-purple-100 text-purple-600',
      'Investissement': 'bg-yellow-100 text-yellow-600'
    };
    return colors[category] || 'bg-gray-100 text-gray-600';
  }

  getCategoryIcon(categoryName: string): string {
    const iconMap: { [key: string]: string } = {
      'Budget': 'fas fa-chart-pie',
      'Épargne': 'fas fa-piggy-bank',
      'Crédit': 'fas fa-hand-holding-usd',
      'Investissement': 'fas fa-chart-line'
    };
    return iconMap[categoryName] || 'fas fa-question-circle';
  }

  getCategoryFromCourse(courseTitle: string): string {
    if (courseTitle.toLowerCase().includes('budget')) return 'Budget';
    if (courseTitle.toLowerCase().includes('épargne') || courseTitle.toLowerCase().includes('epargne')) return 'Épargne';
    if (courseTitle.toLowerCase().includes('crédit') || courseTitle.toLowerCase().includes('credit')) return 'Crédit';
    return 'Général';
  }

  getDifficultyText(difficulty: string): string {
    const difficultyMap: { [key: string]: string } = {
      'debutant': 'Débutant',
      'intermediaire': 'Intermédiaire',
      'avance': 'Avancé'
    };
    return difficultyMap[difficulty] || difficulty;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Date inconnue';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return 'Date invalide';
    }
  }

  formatTime(dateString: string): string {
    if (!dateString) return '--:--';
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '--:--';
    }
  }

  trackByQuizId(index: number, quiz: QuizDisplay): number {
    return quiz.id;
  }

  trackByHistoryId(index: number, history: QuizHistoryDisplay): number {
    return history.id;
  }
}
