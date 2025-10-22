// dashboard.component.ts - VERSION AVEC FILTRAGE PAR LANGUE
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../shared/components/heder/heder.component';
import { MobileHeaderComponent } from "../../shared/components/mobile-header/mobile-header.component";
import { BottomNavComponent } from "../../shared/components/bottom-nav/bottom-nav.component";
import { NotificationService } from '../../core/services/notification.service';
import { DashboardData, DashboardService, UserBadge } from '../../core/services/dashboard.service';
import { Course, CourseService } from '../../core/services/course.service';
import { AuthService, User, Language } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    MobileHeaderComponent,
    BottomNavComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private courseService = inject(CourseService);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  public router = inject(Router);

  // Données utilisateur
  user: User | null = null;
  userLanguage: string = 'fr'; // Langue par défaut

  // Données dashboard
  isLoading = true;
  stats: any = null;
  continueCourses: Course[] = [];
  recommendedCourses: Course[] = [];
  recentBadges: any[] = [];

  ngOnInit() {
    this.loadUserData();
    this.loadDashboardData();
  }

  loadUserData() {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/auth/login']);
      return;
    }

    // Récupérer la langue préférée de l'utilisateur
    this.userLanguage = this.getUserPreferredLanguage();
  }

  loadDashboardData() {
    this.isLoading = true;

    this.dashboardService.getDashboardData().subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.data) {
          this.processDashboardData(response.data);
        } else {
          this.useMockData();
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur dashboard:', error);
        this.useMockData();
      }
    });
  }

  private processDashboardData(data: DashboardData) {
    // Statistiques
    this.stats = data.stats;

    // Filtrer les cours en cours par langue utilisateur
    this.continueCourses = this.filterCoursesByLanguage(data.in_progress_courses || []).slice(0, 2);

    // Filtrer les cours recommandés par langue utilisateur
    this.recommendedCourses = this.filterCoursesByLanguage(data.recommended_courses || []).slice(0, 2);

    // Badges récents (limité à 3 maximum)
    this.recentBadges = (data.recent_badges || []).slice(0, 3).map(badge => ({
      id: badge.id,
      title: badge.badge.name,
      icon: badge.badge.icon,
      color: this.getBadgeColor(badge.badge.color)
    }));
  }

  /**
   * Filtre les cours pour ne garder que ceux dans la langue de l'utilisateur
   */
  private filterCoursesByLanguage(courses: Course[]): Course[] {
    if (!courses.length || !this.userLanguage) {
      return courses;
    }

    return courses.filter(course =>
      course.language && course.language.code === this.userLanguage
    );
  }

  /**
   * Récupère la langue préférée de l'utilisateur
   */
  private getUserPreferredLanguage(): string {
    if (!this.user || !this.user.profile || !this.user.profile.preferred_language) {
      return 'fr'; // Langue par défaut
    }

    return this.user.profile.preferred_language.code;
  }

  private useMockData() {
    this.stats = {
      total_courses: 0,
      completed_courses: 0,
      total_lessons: 0,
      completed_lessons: 0,
      total_xp: 0,
      current_level: 1,
      weekly_progress: 0,
      streak_days: 0
    };
    this.continueCourses = [];
    this.recommendedCourses = [];
    this.recentBadges = [];
  }

  // Méthodes d'actions (inchangées)
  continueCourse(courseId: number) {
    this.router.navigate(['/app/course', courseId]);
  }

  startCourse(courseId: number) {
    this.courseService.enrollInCourse(courseId).subscribe({
      next: (response) => {
        if (response.data) {
          this.notification.success('Cours commencé !');
          this.router.navigate(['/app/course', courseId]);
        }
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.notification.error('Erreur lors du démarrage du cours');
      }
    });
  }

  continueLearning() {
    if (this.continueCourses.length > 0) {
      this.continueCourse(this.continueCourses[0].id);
    } else if (this.recommendedCourses.length > 0) {
      this.startCourse(this.recommendedCourses[0].id);
    } else {
      this.router.navigate(['/app/courses']);
    }
  }

  // Utilitaires (inchangés)
  getBadgeColor(apiColor: string): string {
    const colorMap: { [key: string]: string } = {
      'gold': 'yellow',
      'green': 'green',
      'blue': 'blue',
      'purple': 'purple'
    };
    return colorMap[apiColor] || 'blue';
  }

  getBadgeColorClass(color: string): string {
    const colorMap: { [key: string]: string } = {
      'blue': 'bg-blue-100 text-blue-600',
      'green': 'bg-green-100 text-green-600',
      'yellow': 'bg-yellow-100 text-yellow-600',
      'purple': 'bg-purple-100 text-purple-600'
    };
    return colorMap[color] || 'bg-blue-100 text-blue-600';
  }

  getCourseIcon(categoryName: string): string {
    const iconMap: { [key: string]: string } = {
      'budget': 'fas fa-chart-pie',
      'savings': 'fas fa-piggy-bank',
      'credit': 'fas fa-hand-holding-usd',
      'investissement': 'fas fa-chart-line',
      'épargne': 'fas fa-piggy-bank',
      'crédit': 'fas fa-hand-holding-usd'
    };
    return iconMap[categoryName?.toLowerCase()] || 'fas fa-book';
  }

  getProgressPercentage(): number {
    if (!this.stats) return 0;
    return this.stats.total_lessons > 0 ?
      Math.round((this.stats.completed_lessons / this.stats.total_lessons) * 100) : 0;
  }

  // Getters pour le template
  get userName(): string {
    return this.user?.first_name || this.user?.username || 'Utilisateur';
  }

  // Méthodes de tracking
  trackByCourseId(index: number, course: Course): number {
    return course.id;
  }

  trackByBadgeId(index: number, badge: any): number {
    return badge.id;
  }
}
