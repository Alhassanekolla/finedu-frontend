import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-full">
      <div
        *ngFor="let notification of notifications()"
        class="p-4 rounded-lg shadow-lg border transform transition-all duration-300 ease-in-out"
        [class]="getNotificationClasses(notification.type)"
        [class.animate-in]="true"
        [class.animate-out]="false">

        <div class="flex items-start">
          <!-- Icône -->
          <div class="flex-shrink-0 pt-0.5">
            <i [class]="getIconClasses(notification.type)"></i>
          </div>

          <!-- Contenu -->
          <div class="ml-3 flex-1">
            <p class="text-sm font-medium" [class]="getTitleClasses(notification.type)">
              {{ notification.title }}
            </p>
            <p class="mt-1 text-sm" [class]="getMessageClasses(notification.type)">
              {{ notification.message }}
            </p>
          </div>

          <!-- Bouton fermer -->
          <div class="ml-4 flex-shrink-0 flex">
            <button
              (click)="removeNotification(notification.id)"
              class="inline-flex rounded-md hover:bg-black/5 p-1 focus:outline-none transition-colors"
              [class]="getCloseButtonClasses(notification.type)">
              <i class="fas fa-times text-sm"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-in {
      animation: slideIn 0.3s ease-out;
    }

    .animate-out {
      animation: slideOut 0.3s ease-in;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(100%);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @keyframes slideOut {
      from {
        opacity: 1;
        transform: translateX(0);
      }
      to {
        opacity: 0;
        transform: translateX(100%);
      }
    }
  `]
})
export class NotificationComponent {
  private notificationService = inject(NotificationService);

  // Accéder à la liste des notifications via le service
  notifications = this.notificationService.notificationsList;

  getNotificationClasses(type: string): string {
    const baseClasses = 'border-l-4';

    switch (type) {
      case 'success':
        return `${baseClasses} bg-green-50 border-green-400 text-green-800`;
      case 'error':
        return `${baseClasses} bg-red-50 border-red-400 text-red-800`;
      case 'warning':
        return `${baseClasses} bg-yellow-50 border-yellow-400 text-yellow-800`;
      case 'info':
        return `${baseClasses} bg-blue-50 border-blue-400 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-50 border-gray-400 text-gray-800`;
    }
  }

  getIconClasses(type: string): string {
    const baseClasses = 'text-lg';

    switch (type) {
      case 'success':
        return `fas fa-check-circle text-green-500 ${baseClasses}`;
      case 'error':
        return `fas fa-exclamation-circle text-red-500 ${baseClasses}`;
      case 'warning':
        return `fas fa-exclamation-triangle text-yellow-500 ${baseClasses}`;
      case 'info':
        return `fas fa-info-circle text-blue-500 ${baseClasses}`;
      default:
        return `fas fa-bell text-gray-500 ${baseClasses}`;
    }
  }

  getTitleClasses(type: string): string {
    switch (type) {
      case 'success':
        return 'text-green-800';
      case 'error':
        return 'text-red-800';
      case 'warning':
        return 'text-yellow-800';
      case 'info':
        return 'text-blue-800';
      default:
        return 'text-gray-800';
    }
  }

  getMessageClasses(type: string): string {
    switch (type) {
      case 'success':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      case 'warning':
        return 'text-yellow-600';
      case 'info':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  }

  getCloseButtonClasses(type: string): string {
    switch (type) {
      case 'success':
        return 'text-green-400 hover:text-green-600';
      case 'error':
        return 'text-red-400 hover:text-red-600';
      case 'warning':
        return 'text-yellow-400 hover:text-yellow-600';
      case 'info':
        return 'text-blue-400 hover:text-blue-600';
      default:
        return 'text-gray-400 hover:text-gray-600';
    }
  }

  removeNotification(id: number): void {
    this.notificationService.remove(id);
  }
}
