import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MobileHeaderComponent } from '../../shared/components/mobile-header/mobile-header.component';
import { BottomNavComponent } from '../../shared/components/bottom-nav/bottom-nav.component';
import { HeaderComponent } from '../../shared/components/heder/heder.component';

interface CategoryProgress {
  name: string;
  icon: string;
  completed: number;
  total: number;
  percentage: number;
}

interface Badge {
  id: number;
  title: string;
  description: string;
  icon: string;
  color: string;
  earned: boolean;
  progress?: number;
}

interface WeeklyProgress {
  day: string;
  progress: number;
}

@Component({
  selector: 'app-progression',
  standalone: true,
  imports: [CommonModule, HeaderComponent, MobileHeaderComponent, BottomNavComponent],
  templateUrl: './progression.component.html',
  styleUrls: ['./progression.component.css']
})
export class ProgressionComponent implements OnInit {

  weeklyProgress: WeeklyProgress[] = [
    { day: 'Lun', progress: 65 },
    { day: 'Mar', progress: 80 },
    { day: 'Mer', progress: 45 },
    { day: 'Jeu', progress: 90 },
    { day: 'Ven', progress: 75 },
    { day: 'Sam', progress: 60 },
    { day: 'Dim', progress: 85 }
  ];

  categoriesProgress: CategoryProgress[] = [
    {
      name: 'Budget',
      icon: 'fas fa-chart-pie',
      completed: 3,
      total: 4,
      percentage: 75
    },
    {
      name: 'Épargne',
      icon: 'fas fa-piggy-bank',
      completed: 2,
      total: 3,
      percentage: 67
    },
    {
      name: 'Crédit',
      icon: 'fas fa-hand-holding-usd',
      completed: 1,
      total: 3,
      percentage: 33
    },
    {
      name: 'Investissement',
      icon: 'fas fa-chart-line',
      completed: 0,
      total: 2,
      percentage: 0
    }
  ];

  allBadges: Badge[] = [
    {
      id: 1,
      title: 'Premier Pas',
      description: 'Première leçon terminée',
      icon: 'fas fa-play-circle',
      color: 'blue',
      earned: true
    },
    {
      id: 2,
      title: 'Quiz Master',
      description: '5 quiz réussis',
      icon: 'fas fa-check-double',
      color: 'green',
      earned: true
    },
    {
      id: 3,
      title: 'Polyglotte',
      description: 'Cours dans 2 langues',
      icon: 'fas fa-language',
      color: 'purple',
      earned: true
    },
    {
      id: 4,
      title: 'Expert Budget',
      description: 'Tous les cours budget',
      icon: 'fas fa-chart-pie',
      color: 'blue',
      earned: false,
      progress: 75
    },
    {
      id: 5,
      title: 'Épargnant Pro',
      description: 'Maîtrise de l\'épargne',
      icon: 'fas fa-piggy-bank',
      color: 'green',
      earned: false,
      progress: 67
    },
    {
      id: 6,
      title: 'Légende',
      description: 'Tous les cours terminés',
      icon: 'fas fa-crown',
      color: 'yellow',
      earned: false,
      progress: 45
    }
  ];

  ngOnInit() {
    this.initializeAnimations();
  }

  initializeAnimations() {
    // Les animations sont gérées en CSS
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'Budget': 'bg-blue-100 text-blue-600',
      'Épargne': 'bg-green-100 text-green-600',
      'Crédit': 'bg-purple-100 text-purple-600',
      'Investissement': 'bg-yellow-100 text-yellow-600'
    };
    return colors[category] || 'bg-gray-100 text-gray-600';
  }

  getProgressColor(percentage: number): string {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 50) return 'bg-blue-500';
    if (percentage >= 25) return 'bg-yellow-500';
    return 'bg-red-500';
  }

  getBadgeColorClass(color: string): string {
    const colorMap: { [key: string]: string } = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      yellow: 'bg-yellow-100 text-yellow-600',
      purple: 'bg-purple-100 text-purple-600'
    };
    return colorMap[color] || 'bg-gray-100 text-gray-600';
  }

  trackByBadgeId(index: number, badge: Badge): number {
    return badge.id;
  }

  trackByCategory(index: number, category: CategoryProgress): string {
    return category.name;
  }
}
