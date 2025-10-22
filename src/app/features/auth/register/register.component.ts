import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, Language, RegisterRequest } from '../../../core/services/auth.service';
import { MetaService } from '../../../core/services/meta.service';
import { NotificationService } from '../../../core/services/notification.service';
import { NotificationComponent } from "../../../shared/components/notification/notification.component";


interface UserRegisterData {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  phone: string;
  language: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, NotificationComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private metaService = inject(MetaService);
  private notification = inject(NotificationService);
  private router = inject(Router);

  userData: UserRegisterData = {
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    phone: '',
    language: 'fr', // Langue par défaut
    password: '',
    confirmPassword: '',
    acceptTerms: false
  };

  languages: Language[] = [];
  showPassword = false;
  showConfirmPassword = false;
  isLoading = false;

  ngOnInit() {
    this.loadLanguages();
  }

  loadLanguages() {
    this.metaService.getLanguages().subscribe({
      next: (response) => {
        if (response.data) {
          this.languages = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des langues:', error);
        this.notification.error('Erreur lors du chargement des langues');
      }
    });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit() {
    if (!this.isFormValid()) {
      return;
    }

    this.isLoading = true;

    // Préparer les données pour l'API
    const registerData: RegisterRequest = {
      username: this.userData.username || this.generateUsername(),
      email: this.userData.email,
      password: this.userData.password,
      password2: this.userData.confirmPassword,
      first_name: this.userData.firstName,
      last_name: this.userData.lastName,
      preferred_language: this.userData.language,
      phone: this.userData.phone
    };

    // Appel API réel
    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.data) {
          this.notification.success('Compte créé avec succès !');
          this.router.navigate(['/auth/login']);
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

  private generateUsername(): string {
    // Générer un username basé sur l'email ou un timestamp
    if (this.userData.email) {
      return this.userData.email.split('@')[0] + Date.now().toString().slice(-4);
    }
    return 'user' + Date.now().toString().slice(-6);
  }

  private getErrorMessage(error: any): string {
    if (error.error?.error) {
      return error.error.error;
    }

    if (error.error?.username) {
      return `Nom d'utilisateur: ${error.error.username.join(', ')}`;
    }

    if (error.error?.email) {
      return `Email: ${error.error.email.join(', ')}`;
    }

    if (error.error?.password) {
      return `Mot de passe: ${error.error.password.join(', ')}`;
    }

    return 'Erreur lors de la création du compte. Veuillez réessayer.';
  }

  isFormValid(): boolean {
    // Reset des erreurs précédentes
    const errors: string[] = [];

    if (!this.userData.firstName.trim()) {
      errors.push('Le prénom est requis');
    }

    if (!this.userData.lastName.trim()) {
      errors.push('Le nom est requis');
    }

    if (!this.userData.email.trim() || !this.isValidEmail(this.userData.email)) {
      errors.push('Une adresse email valide est requise');
    }

    if (!this.userData.language) {
      errors.push('Veuillez sélectionner votre langue préférée');
    }

    if (this.userData.password.length < 8) {
      errors.push('Le mot de passe doit contenir au moins 8 caractères');
    }

    if (this.userData.password !== this.userData.confirmPassword) {
      errors.push('Les mots de passe ne correspondent pas');
    }

    if (!this.userData.acceptTerms) {
      errors.push('Veuillez accepter les conditions d\'utilisation');
    }

    if (errors.length > 0) {
      this.notification.error(errors.join(', '));
      return false;
    }

    return true;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Méthode pour séparer le nom complet en prénom et nom
  onFullNameChange() {
    // Cette méthode peut être utilisée si tu veux garder le champ nom complet
    // et le séparer automatiquement en prénom et nom
    const fullName = this.userData.firstName + ' ' + this.userData.lastName;
    const names = fullName.trim().split(' ');
    if (names.length >= 2) {
      this.userData.firstName = names[0];
      this.userData.lastName = names.slice(1).join(' ');
    }
  }
}
