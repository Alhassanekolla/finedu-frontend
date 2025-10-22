// courses/lesson-player/lesson-player.component.ts - VERSION DYNAMIQUE
import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HeaderComponent } from '../../../shared/components/heder/heder.component';
import { MobileHeaderComponent } from '../../../shared/components/mobile-header/mobile-header.component';
import { BottomNavComponent } from '../../../shared/components/bottom-nav/bottom-nav.component';
import { CourseService, Lesson, Quiz } from '../../../core/services/course.service';
import { ProgressService, QuizSubmission, LessonProgressRequest } from '../../../core/services/progress.service';
import { NotificationService } from '../../../core/services/notification.service';

interface QuizState {
  currentQuizIndex: number;
  selectedAnswer: string | null;
  isSubmitted: boolean;
  isCorrect: boolean | null;
  showExplanation: boolean;
  totalScore: number;
  maxScore: number;
}

@Component({
  selector: 'app-lesson-player',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    HeaderComponent,
    MobileHeaderComponent,
    BottomNavComponent
  ],
  templateUrl: './lesson-player.component.html',
  styleUrls: ['./lesson-player.component.css']
})
export class LessonPlayerComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  public router = inject(Router);
  private courseService = inject(CourseService);
  private progressService = inject(ProgressService);
  private notification = inject(NotificationService);
  private sanitizer = inject(DomSanitizer);

  courseId!: number;
  lessonId!: number;
  lesson: Lesson | null = null;
  isLoading = true;
  isVideoLoading = true;
  videoUrl: SafeResourceUrl | null = null;

  // État du quiz
  quizState: QuizState = {
    currentQuizIndex: 0,
    selectedAnswer: null,
    isSubmitted: false,
    isCorrect: null,
    showExplanation: false,
    totalScore: 0,
    maxScore: 0
  };

  showQuizSection = false;
  showResults = false;

  // Navigation
  currentLessonIndex: number = 0;
  totalLessons: number = 0;
  lessons: Lesson[] = [];

  // Timer
  timeSpent = 0;
  private timer: any;

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.courseId = +params['courseId'];
      this.lessonId = +params['lessonId'];
      this.loadLessonData();
    });
  }

  ngOnDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    this.saveProgress(false);
  }



  // Charger la leçon spécifique
  loadSpecificLesson() {
    this.courseService.getLesson(this.lessonId).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.data) {
          this.lesson = response.data;
          this.prepareVideoPlayer();
          this.startTimer();

          // Calculer le score maximum des quiz
          if (this.lesson.quizzes && this.lesson.quizzes.length > 0) {
            this.quizState.maxScore = this.lesson.quizzes.reduce((total, quiz) => total + quiz.points, 0);
          }

          console.log('✅ Leçon chargée:', {
            titre: this.lesson.title,
            quiz: this.lesson.quizzes?.length,
            complétée: this.lesson.is_completed
          });
        } else {
          this.handleError('Leçon non trouvée');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur chargement leçon spécifique:', error);
        this.useLessonFromCourse();
      }
    });
  }

  // Fallback: Utiliser la leçon du cours
  useLessonFromCourse() {
    if (this.currentLessonIndex !== -1 && this.lessons[this.currentLessonIndex]) {
      this.lesson = this.lessons[this.currentLessonIndex];
      this.prepareVideoPlayer();
      this.startTimer();
      console.log('🔄 Leçon chargée via cours:', this.lesson.title);
    } else {
      this.handleError('Leçon non trouvée dans ce cours');
    }
  }

// Dans la méthode prepareVideoPlayer() - MODIFIER
prepareVideoPlayer() {
  if (this.lesson?.video_url) {
    // CONVERTIR LES URLS YOUTUBE SHORTS EN URLS NORMALES
    const processedUrl = this.convertYouTubeShortsUrl(this.lesson.video_url);
    const videoId = this.extractYouTubeId(processedUrl);

    if (videoId) {
      const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0&controls=1&fs=1`;
      this.videoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
      console.log('🎥 URL vidéo traitée:', embedUrl);
    } else {
      // Fallback pour les autres types de vidéos
      this.videoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(processedUrl);
    }
  } else {
    this.videoUrl = null;
  }
  this.isVideoLoading = false;
}

// NOUVELLE MÉTHODE : Convertir YouTube Shorts en URL normale
private convertYouTubeShortsUrl(url: string): string {
  // Si c'est une URL YouTube Shorts
  if (url.includes('youtube.com/shorts/') || url.includes('youtu.be/shorts/')) {
    // Extraire l'ID de la vidéo
    const shortsRegex = /(?:youtube\.com\/shorts\/|youtu\.be\/shorts\/)([a-zA-Z0-9_-]+)/;
    const match = url.match(shortsRegex);

    if (match && match[1]) {
      const videoId = match[1];
      // Convertir en URL de vidéo YouTube normale
      return `https://www.youtube.com/watch?v=${videoId}`;
    }
  }

  // Si c'est une URL youtu.be/shorts/
  if (url.includes('youtu.be/') && url.includes('shorts')) {
    const videoId = url.split('/').pop();
    if (videoId) {
      return `https://www.youtube.com/watch?v=${videoId}`;
    }
  }

  // Retourner l'URL originale si pas un Shorts
  return url;
}

// MODIFIER AUSSI extractYouTubeId pour mieux gérer les URLs
extractYouTubeId(url: string): string | null {
  // Nettoyer l'URL d'abord
  const cleanUrl = this.convertYouTubeShortsUrl(url);

  const patterns = [
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/,
    /youtube\.com\/shorts\/([^"&?\/\s]{11})/,
    /youtu\.be\/([^"&?\/\s]{11})/
  ];

  for (const pattern of patterns) {
    const match = cleanUrl.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}


  // QUIZ MANAGEMENT - AMÉLIORÉ
  get hasQuizzes(): boolean {
    return !!this.lesson?.quizzes && this.lesson.quizzes.length > 0;
  }

  get currentQuiz(): Quiz | null {
    if (!this.hasQuizzes) return null;
    return this.lesson!.quizzes[this.quizState.currentQuizIndex];
  }

  get totalQuizzes(): number {
    return this.lesson?.quizzes?.length || 0;
  }

  get hasNextQuiz(): boolean {
    return this.quizState.currentQuizIndex < this.totalQuizzes - 1;
  }

  showQuiz() {
    if (this.hasQuizzes) {
      this.showQuizSection = true;
      console.log('🎯 Quiz démarré:', this.totalQuizzes + ' questions');
    } else {
      console.log('ℹ️ Aucun quiz, marquage direct comme terminé');
      this.markLessonAsCompleted();
    }
  }

  selectAnswer(answer: string) {
    if (!this.quizState.isSubmitted) {
      this.quizState.selectedAnswer = answer;
    }
  }

  submitQuiz() {
    if (!this.quizState.selectedAnswer || !this.currentQuiz) {
      this.notification.warning('Veuillez sélectionner une réponse');
      return;
    }

    const quizData: QuizSubmission = {
      quiz_id: this.currentQuiz.id,
      selected_answer: this.quizState.selectedAnswer as 'A' | 'B' | 'C'
    };

    this.progressService.submitQuiz(quizData).subscribe({
      next: (response) => {
        if (response.data) {
          this.quizState.isSubmitted = true;
          this.quizState.isCorrect = response.data.is_correct;

          if (response.data.is_correct) {
            this.quizState.totalScore += this.currentQuiz!.points;
            this.notification.success(`Bonne réponse ! +${this.currentQuiz!.points} points 🎉`);
          } else {
            this.notification.warning(`Mauvaise réponse. La bonne réponse était: ${response.data.correct_answer}`);
          }
        }
      },
      error: (error) => {
        console.error('Erreur soumission quiz:', error);
        this.simulateQuizSubmission();
      }
    });
  }

  // Simulation locale en cas d'échec API
  private simulateQuizSubmission() {
    if (!this.currentQuiz || !this.quizState.selectedAnswer) return;

    const isCorrect = this.quizState.selectedAnswer === this.currentQuiz.correct_answer;

    this.quizState.isSubmitted = true;
    this.quizState.isCorrect = isCorrect;

    if (isCorrect) {
      this.quizState.totalScore += this.currentQuiz.points;
      this.notification.success(`Bonne réponse ! +${this.currentQuiz.points} points 🎉`);
    } else {
      this.notification.warning(`Mauvaise réponse. La bonne réponse était: ${this.currentQuiz.correct_answer}`);
    }
  }

  nextQuiz() {
    if (this.hasNextQuiz) {
      this.quizState.currentQuizIndex++;
      this.resetQuizForNextQuestion();
    } else {
      // TOUS LES QUIZ TERMINÉS - Marquer la leçon comme complétée
      this.showResults = true;
      this.markLessonAsCompleted();
    }
  }

  resetQuizForNextQuestion() {
    this.quizState.selectedAnswer = null;
    this.quizState.isSubmitted = false;
    this.quizState.isCorrect = null;
    this.quizState.showExplanation = false;
  }

  showExplanation() {
    this.quizState.showExplanation = true;
  }

  resetQuizState() {
    this.quizState = {
      currentQuizIndex: 0,
      selectedAnswer: null,
      isSubmitted: false,
      isCorrect: null,
      showExplanation: false,
      totalScore: 0,
      maxScore: 0
    };
    this.showQuizSection = false;
    this.showResults = false;
  }



  // NOUVELLE MÉTHODE : Synchroniser le statut de complétion
  private updateLessonCompletionStatus(completed: boolean) {
    // 1. Mettre à jour la leçon actuelle
    if (this.lesson) {
      this.lesson.is_completed = completed;
    }

    // 2. Mettre à jour la leçon dans la liste
    if (this.currentLessonIndex !== -1 && this.lessons[this.currentLessonIndex]) {
      this.lessons[this.currentLessonIndex].is_completed = completed;
    }

    console.log('🔄 Statut synchronisé:', {
      leçonActuelle: this.lesson?.is_completed,
      dansListe: this.lessons[this.currentLessonIndex]?.is_completed
    });
  }

  // NOUVELLE MÉTHODE : Forcer la mise à jour de la progression
  private forceProgressUpdate() {
    // Forcer Angular à détecter les changements
    this.lessons = [...this.lessons];

    console.log('🔄 Progression forcée:', {
      complétées: this.getCompletedLessonsCount(),
      total: this.totalLessons,
      pourcentage: this.getProgressPercentage()
    });
  }

  saveProgress(completed: boolean = false) {
    if (!this.lesson) return;

    const progressData: LessonProgressRequest = {
      lesson_id: this.lesson.id,
      time_spent: this.timeSpent,
      completed: completed
    };

    this.progressService.markLessonComplete(progressData).subscribe({
      error: (error) => {
        console.error('Erreur sauvegarde progression:', error);
      }
    });
  }

  startTimer() {
    this.timer = setInterval(() => {
      this.timeSpent++;
    }, 1000);
  }

  // NAVIGATION - AMÉLIORÉE
  goToNextLesson() {
    if (this.currentLessonIndex < this.totalLessons - 1) {
      const nextLesson = this.lessons[this.currentLessonIndex + 1];
      this.navigateToLesson(nextLesson.id);
    } else {
      // COURS TERMINÉ
      this.notification.success('Félicitations ! Vous avez terminé ce cours 🏆');
      this.router.navigate(['/app/course', this.courseId]);
    }
  }

  goToPreviousLesson() {
    if (this.currentLessonIndex > 0) {
      const previousLesson = this.lessons[this.currentLessonIndex - 1];
      this.navigateToLesson(previousLesson.id);
    }
  }

  navigateToLesson(lessonId: number) {
    this.router.navigate(['/app/course', this.courseId, 'lesson', lessonId])
      .then(() => {
        console.log('🔄 Navigation vers leçon:', lessonId);
      })
      .catch(error => {
        console.error('❌ Erreur navigation:', error);
        this.router.navigate(['/app/course', this.courseId]);
      });
  }

  // UTILITAIRES DE PROGRESSION - CORRIGÉS
  isFirstLesson(): boolean {
    return this.currentLessonIndex === 0;
  }

  isLastLesson(): boolean {
    return this.currentLessonIndex === this.totalLessons - 1;
  }

  getQuizOption(option: string): string {
    if (!this.currentQuiz) return '';
    switch (option) {
      case 'A': return this.currentQuiz.option_a;
      case 'B': return this.currentQuiz.option_b;
      case 'C': return this.currentQuiz.option_c;
      default: return '';
    }
  }

  onVideoLoad() {
    this.isVideoLoading = false;
  }

  onVideoError() {
    this.isVideoLoading = false;
    this.notification.error('Erreur lors du chargement de la vidéo');
  }

  getScorePercentage(): number {
    return this.quizState.maxScore > 0 ?
      Math.round((this.quizState.totalScore / this.quizState.maxScore) * 100) : 0;
  }

  private handleError(message: string) {
    this.isLoading = false;
    this.notification.error(message);
    this.router.navigate(['/app/courses']);
  }









loadLessonData() {
  this.isLoading = true;
  this.resetQuizState();

  // Charger le cours pour avoir la liste des leçons
  this.courseService.getCourse(this.courseId).subscribe({
    next: (response) => {
      if (response.data && response.data.lessons) {
        this.lessons = response.data.lessons;
        this.totalLessons = this.lessons.length;
        this.currentLessonIndex = this.lessons.findIndex(lesson => lesson.id === this.lessonId);

        console.log('📚 Leçons chargées:', this.lessons.map(l =>
          `${l.title} (complétée: ${l.is_completed}, quiz: ${l.quizzes?.length})`
        ));

        // Charger la leçon spécifique avec ses quiz
        this.loadSpecificLesson();
      } else {
        this.handleError('Cours non trouvé');
      }
    },
    error: (error) => {
      this.isLoading = false;
      this.handleError('Erreur lors du chargement du cours');
    }
  });
}

// PROGRESSION - VERSION FINALE FONCTIONNELLE
markLessonAsCompleted() {
  if (!this.lesson) return;

  console.log('📝 Marquage de la leçon comme terminée:', this.lesson.title);

  const progressData: LessonProgressRequest = {
    lesson_id: this.lesson.id,
    time_spent: this.timeSpent,
    completed: true
  };

  this.progressService.markLessonComplete(progressData).subscribe({
    next: (response) => {
      if (response.data) {
        // ✅ MISE À JOUR COMPLÈTE ET SYNCHRONISÉE
        this.updateAllCompletionStatuses(true);

        this.notification.success('Leçon terminée avec succès ! 🎉');

        // Afficher la progression mise à jour
        console.log('✅ Progression mise à jour:', {
          complétées: this.getCompletedLessonsCount(),
          total: this.totalLessons,
          pourcentage: this.getProgressPercentage() + '%'
        });
      }
    },
    error: (error) => {
      console.error('❌ Erreur sauvegarde progression:', error);
      // Mettre à jour localement malgré l'erreur
      this.updateAllCompletionStatuses(true);
      this.notification.success('Leçon terminée !');
    }
  });
}

// NOUVELLE MÉTHODE : Mise à jour complète
private updateAllCompletionStatuses(completed: boolean) {
  // 1. Mettre à jour la leçon actuelle
  if (this.lesson) {
    this.lesson.is_completed = completed;
  }

  // 2. Mettre à jour la leçon dans la liste
  if (this.currentLessonIndex !== -1 && this.lessons[this.currentLessonIndex]) {
    this.lessons[this.currentLessonIndex].is_completed = completed;
  }

  // 3. FORCER LA DÉTECTION DE CHANGEMENT (IMPORTANT !)
  this.lessons = [...this.lessons];
  if (this.lesson) {
    this.lesson = { ...this.lesson };
  }

  console.log('🔄 Tous les statuts mis à jour:', {
    leçonActuelle: this.lesson?.is_completed,
    dansListe: this.lessons[this.currentLessonIndex]?.is_completed
  });
}

// UTILITAIRES DE PROGRESSION - VERSION SIMPLIFIÉE ET FIABLE
getCompletedLessonsCount(): number {
  if (!this.lessons || this.lessons.length === 0) return 0;

  // Comptage simple basé sur le tableau lessons
  return this.lessons.filter(lesson => lesson.is_completed === true).length;
}

getProgressPercentage(): number {
  if (this.totalLessons === 0) return 0;
  const completedCount = this.getCompletedLessonsCount();
  return Math.round((completedCount / this.totalLessons) * 100);
}

}
