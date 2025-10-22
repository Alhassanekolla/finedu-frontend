import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HeaderComponent } from '../../shared/components/heder/heder.component';
import { MobileHeaderComponent } from '../../shared/components/mobile-header/mobile-header.component';
import { BottomNavComponent } from '../../shared/components/bottom-nav/bottom-nav.component';
import { ProfileService, ProfileUpdateRequest } from '../../core/services/profile.service';
import { AuthService, Language, User, UserProfile } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent, MobileHeaderComponent, BottomNavComponent],
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.css']
})
export class ProfilComponent implements OnInit {
  private profileService = inject(ProfileService);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private router = inject(Router);

  user: User | null = null;
  userProfile: UserProfile | null = null;
  languages: Language[] = [];
  isLoading = true;

  // Données pour l'édition
  isEditing = false;
  editData = {
    first_name: '',
    last_name: '',
    phone: '',
    bio: '',
    preferred_language: ''
  };

  ngOnInit() {
    this.loadUserData();
    this.loadLanguages();
  }

  loadUserData() {
    this.isLoading = true;

    this.profileService.getProfile().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.data) {
          this.user = response.data;
          this.userProfile = response.data.profile;
          this.initializeEditData();
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur chargement profil:', error);
        this.notification.error('Erreur lors du chargement du profil');
      }
    });
  }

  loadLanguages() {
    // Charger les langues disponibles
    // Cette méthode dépend de votre service meta
  }

  private initializeEditData() {
    if (this.user && this.userProfile) {
      this.editData = {
        first_name: this.user.first_name || '',
        last_name: this.user.last_name || '',
        phone: this.userProfile.phone || '',
        bio: this.userProfile.bio || '',
        preferred_language: this.userProfile.preferred_language?.code || 'fr'
      };
    }
  }

  // Méthodes d'édition
  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.initializeEditData();
    }
  }

  saveProfile() {
    if (!this.user) return;

    const updateData: ProfileUpdateRequest = {
      first_name: this.editData.first_name,
      last_name: this.editData.last_name,
      phone: this.editData.phone,
      bio: this.editData.bio,
      preferred_language: 1 // À adapter selon votre logique
    };

    this.profileService.updateProfile(updateData).subscribe({
      next: (response) => {
        if (response.data) {
          this.notification.success('Profil mis à jour avec succès');
          this.user = response.data.user;
          this.userProfile = response.data.profile;
          this.isEditing = false;
        }
      },
      error: (error) => {
        console.error('Erreur mise à jour profil:', error);
        this.notification.error('Erreur lors de la mise à jour du profil');
      }
    });
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.notification.success('Déconnexion réussie');
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Erreur déconnexion:', error);
        // Forcer la déconnexion côté frontend
        localStorage.clear();
        this.router.navigate(['/auth/login']);
      }
    });
  }

  // Getters
  get userInitials(): string {
    if (this.user) {
      const first = this.user.first_name?.[0] || '';
      const last = this.user.last_name?.[0] || '';
      return (first + last).toUpperCase() || this.user.username?.[0]?.toUpperCase() || 'U';
    }
    return 'U';
  }

  get levelProgress(): number {
    const xp = this.userProfile?.total_xp || 0;
    return Math.min((xp / 100) * 100, 100); // Simplifié pour le hackathon
  }
}
