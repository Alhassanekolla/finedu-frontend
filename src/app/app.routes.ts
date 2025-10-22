import { Routes } from '@angular/router';
import { AUTH_ROUTES } from './core/routes/auth.routes';
import { WelcomeComponent } from './features/welcome/welcome.component';
import { APP_ROUTES } from './core/routes/app.routes';





export const routes: Routes = [
   {path:'',component:WelcomeComponent,title:"Page d'acceuil"},
   { path: 'auth', children:AUTH_ROUTES },
   {path:'app',children:APP_ROUTES}
];
