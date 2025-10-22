import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: number;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications = signal<Notification[]>([]);
  private nextId = 1;

  // Exposer les notifications en lecture seule
  readonly notificationsList = this.notifications.asReadonly();

  show(notification: Omit<Notification, 'id'>): void {
    const newNotification: Notification = {
      id: this.nextId++,
      duration: 5000,
      ...notification
    };

    this.notifications.update(notifs => [...notifs, newNotification]);

    // Auto-remove si une durée est spécifiée
    if (newNotification.duration) {
      setTimeout(() => {
        this.remove(newNotification.id);
      }, newNotification.duration);
    }
  }

  success(message: string, title: string = 'Succès'): void {
    this.show({ type: 'success', title, message });
  }

  error(message: string, title: string = 'Erreur'): void {
    this.show({ type: 'error', title, message });
  }

  warning(message: string, title: string = 'Attention'): void {
    this.show({ type: 'warning', title, message });
  }

  info(message: string, title: string = 'Information'): void {
    this.show({ type: 'info', title, message });
  }

  remove(id: number): void {
    this.notifications.update(notifs =>
      notifs.filter(notif => notif.id !== id)
    );
  }

  clear(): void {
    this.notifications.set([]);
  }
}
