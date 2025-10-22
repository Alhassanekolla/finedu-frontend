import { Routes } from '@angular/router';
import { HeaderComponent } from '../../shared/components/heder/heder.component';
import { DashboardComponent } from '../../features/dashboard/dashboard.component';
import { CoursesComponent } from '../../features/courses/courses/courses.component';
import { QuizComponent } from '../../features/quiz/quiz.component';
import { ProgressionComponent } from '../../features/progression/progression.component';
import { ProfilComponent } from '../../features/profil/profil.component';
import { CourseDetailComponent } from '../../features/courses/course-detail/course-detail.component';
import { LessonPlayerComponent } from '../../features/courses/lesson-player/lesson-player.component';








export const APP_ROUTES: Routes = [
  { path: 'header', component: HeaderComponent },
  { path: 'dashboard', component: DashboardComponent, title: "Tableau de bord" },

      {
        path: 'courses',
        component: CoursesComponent,
        title: "Cours - FinEdu"
      },
        // NOUVELLE ROUTE : Détail d'un cours
  {
    path: 'course/:id',
    component: CourseDetailComponent,
    title: "Détail du cours - FinEdu"
  },
  {
  path: 'course/:courseId/lesson/:lessonId',
  component: LessonPlayerComponent,
  title: "Leçon - FinEdu"
},

      {
        path:'quiz',
        component:QuizComponent,
        title:"Quiz - FinEdu "
      },
      {
        path: 'progress',
        component: ProgressionComponent, // Temporaire
        title: "Progression - FinEdu"
      },
      {
        path: 'profile',
        component: ProfilComponent, // Temporaire
        title: "Profil - FinEdu"
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];



