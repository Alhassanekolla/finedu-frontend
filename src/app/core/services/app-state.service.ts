import { Injectable, inject, signal, computed } from '@angular/core';
import { AuthService, User } from './auth.service';


export interface AppState {
  user: User | null;
  isLoading: boolean;
  language: string;
}

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private authService = inject(AuthService);

  // State avec signals (Angular 16+)
  private state = signal<AppState>({
    user: null,
    isLoading: false,
    language: 'fr'
  });

  // Computed values
  user = computed(() => this.state().user);
  isLoading = computed(() => this.state().isLoading);
  language = computed(() => this.state().language);
  isAuthenticated = computed(() => !!this.state().user);

  constructor() {
    // Initialiser l'état avec l'utilisateur du localStorage
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.setState({ user: currentUser });
    }
  }

  // Méthodes pour mettre à jour le state
  setUser(user: User | null): void {
    this.setState({ user });
  }

  setLoading(loading: boolean): void {
    this.setState({ isLoading: loading });
  }

  setLanguage(language: string): void {
    this.setState({ language });
    localStorage.setItem('preferred_language', language);
  }

  // Méthode générique pour mettre à jour le state
  private setState(partialState: Partial<AppState>): void {
    this.state.update(current => ({ ...current, ...partialState }));
  }

  // Initialiser la langue depuis le localStorage
  initializeLanguage(): void {
    const savedLanguage = localStorage.getItem('preferred_language') || 'fr';
    this.setLanguage(savedLanguage);
  }
}
