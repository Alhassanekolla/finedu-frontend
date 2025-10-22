import { Routes } from '@angular/router';
import { RegisterComponent } from '../../features/auth/register/register.component';
import { LoginComponent } from '../../features/auth/login/login.component';

export const AUTH_ROUTES: Routes = [
  { path: 'login', component: LoginComponent, title: "Login" },
  { path: 'register', component: RegisterComponent, title: "Créer un compte" },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];
