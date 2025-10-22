import { Injectable, inject, signal } from '@angular/core';
import { MetaService } from './meta.service';
import { Language } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private metaService = inject(MetaService);

  private availableLanguages = signal<Language[]>([]);
  private currentLanguage = signal<string>('fr');

  readonly languages = this.availableLanguages.asReadonly();
  readonly currentLang = this.currentLanguage.asReadonly();

  constructor() {
    this.loadLanguages();
    this.initializeLanguage();
  }

  private loadLanguages(): void {
    this.metaService.getLanguages().subscribe({
      next: (response) => {
        if (response.data) {
          this.availableLanguages.set(response.data);
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des langues:', error);
      }
    });
  }

  private initializeLanguage(): void {
    const savedLanguage = localStorage.getItem('preferred_language') || 'fr';
    this.setLanguage(savedLanguage);
  }

  setLanguage(langCode: string): void {
    this.currentLanguage.set(langCode);
    localStorage.setItem('preferred_language', langCode);

    // Émettre un événement personnalisé pour notifier le changement de langue
    window.dispatchEvent(new CustomEvent('languageChange', {
      detail: { language: langCode }
    }));
  }

  getCurrentLanguage(): string {
    return this.currentLanguage();
  }

  getLanguageName(code: string): string {
    const lang = this.availableLanguages().find(l => l.code === code);
    return lang ? lang.name : code;
  }

  getLanguageFlag(code: string): string {
    const lang = this.availableLanguages().find(l => l.code === code);
    return lang ? lang.flag_emoji : '🏳️';
  }
}
