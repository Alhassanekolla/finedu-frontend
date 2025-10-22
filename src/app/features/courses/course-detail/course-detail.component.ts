// course-detail.component.ts - VERSION SIMPLIFIÉE
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HeaderComponent } from '../../../shared/components/heder/heder.component';
import { MobileHeaderComponent } from '../../../shared/components/mobile-header/mobile-header.component';
import { BottomNavComponent } from '../../../shared/components/bottom-nav/bottom-nav.component';
import { CourseService, Course, Lesson } from '../../../core/services/course.service';
import { ProgressService } from '../../../core/services/progress.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    HeaderComponent,
    MobileHeaderComponent,
    BottomNavComponent
  ],
  templateUrl: './course-detail.component.html',
  styleUrls: ['./course-detail.component.css']
})
export class CourseDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courseService = inject(CourseService);
  private progressService = inject(ProgressService);
  private notification = inject(NotificationService);

  course: Course | null = null;
  isLoading = true;
  courseId!: number;

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.courseId = +params['id'];
      this.loadCourseDetail();
    });
  }

  loadCourseDetail() {
    this.isLoading = true;

    this.courseService.getCourse(this.courseId).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.data) {
          this.course = response.data;
        } else {
          this.notification.error('Cours non trouvé');
          this.router.navigate(['/app/courses']);
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur chargement détail cours:', error);
        this.notification.error('Erreur lors du chargement du cours');
        this.router.navigate(['/app/courses']);
      }
    });
  }

  // Navigation
  goToCourses(): void {
    this.router.navigate(['/app/courses']);
  }

  startLesson(lesson: Lesson) {
    this.router.navigate(['/app/course', this.courseId, 'lesson', lesson.id]);
  }

  continueLearning() {
    if (this.course?.lessons && this.course.lessons.length > 0) {
      const nextLesson = this.course.lessons.find(lesson => !lesson.is_completed) || this.course.lessons[0];
      this.startLesson(nextLesson);
    }
  }

  // Utilitaires d'affichage
  getCompletedLessonsCount(): number {
    if (!this.course?.lessons) return 0;
    return this.course.lessons.filter(lesson => lesson.is_completed).length;
  }

  getCourseIcon(categoryName: string): string {
    const iconMap: { [key: string]: string } = {
      'Budget': 'fas fa-chart-pie',
      'Épargne': 'fas fa-piggy-bank',
      'Crédit': 'fas fa-hand-holding-usd',
      'Investissement': 'fas fa-chart-line'
    };
    return iconMap[categoryName] || 'fas fa-book';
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

  // Tracking pour les listes
  trackByLessonId(index: number, lesson: Lesson): number {
    return lesson.id;
  }

  // Getters pour le template
  get hasLessons(): boolean {
    return !!this.course?.lessons && this.course.lessons.length > 0;
  }

  get isCourseStarted(): boolean {
    return this.getCompletedLessonsCount() > 0;
  }

  get nextLesson(): Lesson | null {
    if (!this.course?.lessons) return null;
    return this.course.lessons.find(lesson => !lesson.is_completed) || this.course.lessons[0];
  }
}
