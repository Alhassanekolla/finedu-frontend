
// welcome.component.ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './welcome.component.html',
  styleUrl: './welcome.component.css'
})
export class WelcomeComponent {
    selectedLanguage = 'fr';
  hoveredCard: number | null = null;

  languages = [
    { code: 'fr', name: 'Français' },
    { code: 'sus', name: 'Soussou' },
    { code: 'man', name: 'Maninka' },
    { code: 'pul', name: 'Poular' }
  ];

  featuredCourses = [
    {
      icon: '💰',
      title: 'Budget Familial',
      description: 'Maîtrisez la gestion de vos revenus et dépenses quotidiennes',
      lessons: 5,
      duration: 45,
      color: 'bg-gradient-to-br from-green-500 to-emerald-600'
    },
    {
      icon: '🏦',
      title: 'Épargne',
      description: 'Apprenez les stratégies pour construire votre sécurité financière',
      lessons: 4,
      duration: 35,
      color: 'bg-gradient-to-br from-blue-500 to-cyan-600'
    },
    {
      icon: '📈',
      title: 'Crédit',
      description: 'Comprenez les mécanismes des prêts et évitez les pièges',
      lessons: 3,
      duration: 30,
      color: 'bg-gradient-to-br from-purple-500 to-pink-600'
    }
  ];

  features = [
    {
      icon: '🔤',
      title: 'Langues Locales',
      description: 'Apprentissage dans votre langue maternelle pour une meilleure compréhension'
    },
    {
      icon: '🎧',
      title: 'Vidéo Intégré',
      description: 'Suivez vos leçons en vidéo où que vous soyez'
    },
    {
      icon: '📱',
      title: '100% Gratuit',
      description: 'Accès libre à tous les cours sans frais cachés'
    }
  ];

  stats = [
    { value: '500+', label: 'Apprenants' },
    { value: '4', label: 'Langues' },
    { value: '12', label: 'Cours' },
    { value: '100%', label: 'Gratuit' }
  ];

  selectLanguage(langCode: string) {
    this.selectedLanguage = langCode;
    localStorage.setItem('preferred_language', langCode);
  }

  hoverCard(index: number) {
    this.hoveredCard = index;
  }

  resetCard() {
    this.hoveredCard = null;
  }
}
