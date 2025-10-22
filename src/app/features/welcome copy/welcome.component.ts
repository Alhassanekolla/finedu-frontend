import { Component, HostListener, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.css']
})
export class WelcomeComponent implements OnInit {
  selectedLanguage = 'fr';
  activeSection = 'hero';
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
      title: 'Audio Intégré',
      description: 'Écoutez les leçons en audio où que vous soyez'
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

  ngOnInit() {
    const savedLang = localStorage.getItem('preferred_language');
    if (savedLang) {
      this.selectedLanguage = savedLang;
    }
    this.setupScrollSpy();
  }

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

  scrollToSection(section: string) {
    this.activeSection = section;

    const sections = {
      'hero': 0,
      'courses': document.getElementById('courses-preview')?.offsetTop || 600,
      'features': document.getElementById('features-section')?.offsetTop || 1200
    };

    window.scrollTo({
      top: sections[section as keyof typeof sections],
      behavior: 'smooth'
    });
  }

  @HostListener('window:scroll', ['$event'])
  onWindowScroll() {
    this.updateActiveSection();
  }

  setupScrollSpy() {
    // Ajouter des IDs aux sections pour le scroll
    setTimeout(() => {
      const heroSection = document.querySelector('section:first-of-type');
      const coursesSection = document.querySelector('.grid.md\\:grid-cols-3');
      const featuresSection = document.querySelector('section.py-20.bg-gradient-to-br');

      if (heroSection) heroSection.id = 'hero-section';
      if (coursesSection) coursesSection.id = 'courses-preview';
      if (featuresSection) featuresSection.id = 'features-section';
    }, 100);
  }

  updateActiveSection() {
    const scrollPosition = window.scrollY + 100;

    const heroSection = document.getElementById('hero-section');
    const coursesSection = document.getElementById('courses-preview');
    const featuresSection = document.getElementById('features-section');

    if (featuresSection && scrollPosition >= featuresSection.offsetTop) {
      this.activeSection = 'features';
    } else if (coursesSection && scrollPosition >= coursesSection.offsetTop) {
      this.activeSection = 'courses';
    } else {
      this.activeSection = 'hero';
    }
  }
}
