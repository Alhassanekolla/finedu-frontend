// courses.component.ts - VERSION AVEC FILTRAGE PAR LANGUE
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../../shared/components/heder/heder.component';
import { BottomNavComponent } from '../../../shared/components/bottom-nav/bottom-nav.component';
import { MobileHeaderComponent } from "../../../shared/components/mobile-header/mobile-header.component";
import { CourseService, Course, CourseFilters } from '../../../core/services/course.service';
import { NotificationService } from '../../../core/services/notification.service';
import { MetaService } from '../../../core/services/meta.service';
import { Category } from '../../../core/services/course.service';
import { AuthService, User } from '../../../core/services/auth.service'; // IMPORT AJOUTÉ

// Types simplifiés
type TabType = 'my-courses' | 'all-courses';
type DifficultyType = 'all' | 'debutant' | 'intermediaire' | 'avance';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, HeaderComponent, BottomNavComponent, MobileHeaderComponent],
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css']
})
export class CoursesComponent implements OnInit {
  private courseService = inject(CourseService);
  private metaService = inject(MetaService);
  private notification = inject(NotificationService);
  private authService = inject(AuthService); // SERVICE AJOUTÉ
  private router = inject(Router);

  // Onglets principaux
  activeTab: TabType = 'my-courses';

  // Filtres simplifiés
  difficulties: {id: DifficultyType, name: string}[] = [
    { id: 'all', name: 'Tous les niveaux' },
    { id: 'debutant', name: 'Débutant' },
    { id: 'intermediaire', name: 'Intermédiaire' },
    { id: 'avance', name: 'Avancé' }
  ];
  activeDifficulty: DifficultyType = 'all';

  // Données
  categories: Category[] = [];
  allCourses: Course[] = [];
  myCourses: Course[] = [];
  newCourses: Course[] = [];
  isLoading = true;

  // Langue utilisateur
  userLanguage: string = 'fr';

  ngOnInit() {
    this.loadUserLanguage();
    this.loadCategories();
    this.loadCourses();
  }

  /**
   * Charge la langue préférée de l'utilisateur
   */
  loadUserLanguage() {
    const user = this.authService.getCurrentUser();
    if (user && user.profile && user.profile.preferred_language) {
      this.userLanguage = user.profile.preferred_language.code;
    }
  }

  loadCategories() {
    this.metaService.getCategories().subscribe({
      next: (response) => {
        if (response.data) {
          this.categories = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur chargement catégories:', error);
      }
    });
  }

  loadCourses() {
    this.isLoading = true;

    const filters: CourseFilters = {};
    if (this.activeDifficulty !== 'all') {
      filters.difficulty = this.activeDifficulty;
    }

    // AJOUT: Filtrer par langue utilisateur
    filters.language = this.userLanguage;

    this.courseService.getCourses(filters).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.data && response.data.results) {
          this.allCourses = response.data.results;

          // Filtrer les cours par langue utilisateur (sécurité supplémentaire)
          const filteredCourses = this.filterCoursesByLanguage(this.allCourses);

          // Séparer les cours suivis des nouveaux cours
          this.myCourses = filteredCourses.filter(course => course.is_enrolled || course.progress > 0);
          this.newCourses = filteredCourses.filter(course => !course.is_enrolled && course.progress === 0);

          console.log('Mes cours (filtrés):', this.myCourses.length);
          console.log('Nouveaux cours (filtrés):', this.newCourses.length);
        } else {
          this.allCourses = [];
          this.myCourses = [];
          this.newCourses = [];
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur chargement cours:', error);
        this.notification.error('Erreur lors du chargement des cours');
        this.allCourses = [];
        this.myCourses = [];
        this.newCourses = [];
      }
    });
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

  // Changer d'onglet
  setActiveTab(tab: TabType) {
    this.activeTab = tab;
  }

  // Changer de filtre difficulté
  setActiveDifficulty(difficulty: DifficultyType) {
    this.activeDifficulty = difficulty;
    this.loadCourses();
  }

  // Actions sur les cours
  startCourse(courseId: number) {
    this.courseService.enrollInCourse(courseId).subscribe({
      next: (response) => {
        if (response.data) {
          this.notification.success('Cours commencé !');
          this.router.navigate(['/app/course', courseId]);
        }
      },
      error: (error) => {
        console.error('Erreur inscription cours:', error);
        this.notification.error('Erreur lors de l\'inscription au cours');
      }
    });
  }

  continueCourse(courseId: number) {
    this.router.navigate(['/app/course', courseId]);
  }

  // Utilitaires d'affichage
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

  getDifficultyText(difficulty: string): string {
    const difficultyMap: { [key: string]: string } = {
      'debutant': 'Débutant',
      'intermediaire': 'Intermédiaire',
      'avance': 'Avancé'
    };
    return difficultyMap[difficulty] || difficulty;
  }

  getDifficultyColor(difficulty: string): string {
    const colorMap: { [key: string]: string } = {
      'debutant': 'green',
      'intermediaire': 'blue',
      'avance': 'purple'
    };
    return colorMap[difficulty] || 'gray';
  }

  // Getters pour le template
  get currentCourses(): Course[] {
    return this.activeTab === 'my-courses' ? this.myCourses : this.newCourses;
  }

  get hasMyCourses(): boolean {
    return this.myCourses.length > 0;
  }

  get hasNewCourses(): boolean {
    return this.newCourses.length > 0;
  }

  // Tracking pour ngFor
  trackByCourseId(index: number, course: Course): number {
    return course.id;
  }

  getGradientClass(categoryName: string): string {
    const gradientMap: { [key: string]: string } = {
      'budget': 'from-blue-500 to-purple-600',
      'savings': 'from-green-500 to-teal-600',
      'credit': 'from-orange-500 to-red-600',
      'investissement': 'from-purple-500 to-pink-600',
      'épargne': 'from-green-500 to-teal-600',
      'crédit': 'from-orange-500 to-red-600'
    };
    return gradientMap[categoryName?.toLowerCase()] || 'from-blue-500 to-purple-600';
  }

  getFormattedDuration(minutes: number): string {
    if (minutes < 60) {
      return `${minutes}min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      return remainingMinutes > 0 ? `${hours}h${remainingMinutes}` : `${hours}h`;
    }
  }

  getActionButtonText(course: Course): string {
    if (course.progress > 0) {
      return 'CONTINUER';
    } else {
      return 'COMMENCER';
    }
  }

  getCourseSubtitle(course: Course): string {
    const lessons = `${course.total_lessons} leçon${course.total_lessons > 1 ? 's' : ''}`;
    const duration = this.getFormattedDuration(course.estimated_duration);
    return `${lessons} • ${duration}`;
  }

  getActiveDifficultyName(): string {
    const active = this.difficulties.find(d => d.id === this.activeDifficulty);
    return active ? active.name : 'Tous';
  }


  /// Ajouter dans la classe CoursesComponent

/**
 * Retourne le nom court de la langue pour l'affichage compact
 */
getLanguageName(fullLanguageName: string): string {
  if (!fullLanguageName) return '';

  // Mapping des noms complets vers des versions courtes
  const languageMap: { [key: string]: string } = {
    'Français': 'FR',
    'Anglais': 'EN',
    'English': 'EN',
    'Espagnol': 'ES',
    'Spanish': 'ES',
    'Allemand': 'DE',
    'German': 'DE',
    'Portugais': 'PT',
    'Portuguese': 'PT'
  };

  return languageMap[fullLanguageName] || fullLanguageName.substring(0, 2).toUpperCase();
}

/**
 * Version alternative si vous voulez le nom complet tronqué
 */
getLanguageNameFull(fullLanguageName: string): string {
  if (!fullLanguageName) return '';

  // Retourne les 6 premiers caractères du nom
  return fullLanguageName.length > 6 ? fullLanguageName.substring(0, 6) + '.' : fullLanguageName;
}
}
