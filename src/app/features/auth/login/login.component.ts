import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationComponent } from '../../../shared/components/notification/notification.component';
import { AuthService, LoginRequest } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

interface LoginData {
  username: string;
  password: string;
  rememberMe: boolean;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, NotificationComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private router = inject(Router);

  loginData: LoginData = {
    username: '',
    password: '',
    rememberMe: false
  };

  showPassword = false;
  isLoading = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (!this.isFormValid()) {
      return;
    }

    this.isLoading = true;

    const loginData: LoginRequest = {
      username: this.loginData.username,
      password: this.loginData.password
    };

    this.authService.login(loginData).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.data) {
          this.notification.success('Connexion réussie !');
          this.router.navigate(['/app/dashboard']);
        } else if (response.error) {
          this.notification.error(response.error);
        }
      },
      error: (error) => {
        this.isLoading = false;
        const errorMessage = this.getErrorMessage(error);
        this.notification.error(errorMessage);
      }
    });
  }

  private getErrorMessage(error: any): string {
    if (error.error?.error) {
      return error.error.error;
    }

    if (error.status === 0) {
      return 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    }

    if (error.status === 401) {
      return 'Identifiants incorrects. Veuillez vérifier votre nom d\'utilisateur et mot de passe.';
    }

    if (error.status === 500) {
      return 'Erreur interne du serveur. Veuillez réessayer plus tard.';
    }

    return 'Erreur lors de la connexion. Veuillez réessayer.';
  }

  isFormValid(): boolean {
    const errors: string[] = [];

    if (!this.loginData.username.trim()) {
      errors.push('Le nom d\'utilisateur ou email est requis');
    }

    if (!this.loginData.password.trim()) {
      errors.push('Le mot de passe est requis');
    }

    if (errors.length > 0) {
      this.notification.error(errors.join(', '));
      return false;
    }

    return true;
  }

  onForgotPassword() {
    this.notification.info('Fonctionnalité "Mot de passe oublié" à implémenter');
  }
}
