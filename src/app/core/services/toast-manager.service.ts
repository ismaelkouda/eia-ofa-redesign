import { Injectable } from '@angular/core';
import { NotificationService } from './notification.service';

export interface ToastConfig {
  message: string;
  type: 'success' | 'error' | 'warning';
  context?: string; // Contexte pour éviter les doublons
  skipGlobal?: boolean; // Skip si c'est déjà géré globalement
}

@Injectable({
  providedIn: 'root'
})
export class ToastManagerService {
  private lastToast: { message: string; timestamp: number; context?: string } | null = null;
  private readonly DEBOUNCE_TIME = 1000; // 1 seconde de debounce

  constructor(private notificationService: NotificationService) {}

  /**
   * Affiche un toast en évitant les doublons
   */
  showToast(config: ToastConfig): void {
    const now = Date.now();
    const isDuplicate = this.isDuplicateToast(config.message, config.context);
    
    if (isDuplicate) {
      console.log('Toast dupliqué ignoré:', config.message);
      return;
    }

    // Enregistrer le toast pour éviter les doublons
    this.lastToast = {
      message: config.message,
      timestamp: now,
      context: config.context
    };

    // Afficher le toast
    switch (config.type) {
      case 'success':
        this.notificationService.success(config.message);
        break;
      case 'error':
        this.notificationService.error(config.message);
        break;
      case 'warning':
        this.notificationService.warning(config.message);
        break;
    }
  }

  /**
   * Vérifie si c'est un toast dupliqué
   */
  private isDuplicateToast(message: string, context?: string): boolean {
    if (!this.lastToast) return false;

    const now = Date.now();
    const timeDiff = now - this.lastToast.timestamp;
    
    // Si c'est dans la fenêtre de debounce
    if (timeDiff < this.DEBOUNCE_TIME) {
      // Même message et même contexte = doublon
      if (this.lastToast.message === message && this.lastToast.context === context) {
        return true;
      }
    }

    return false;
  }

  /**
   * Force l'affichage d'un toast (ignore les vérifications de doublon)
   */
  forceToast(config: ToastConfig): void {
    switch (config.type) {
      case 'success':
        this.notificationService.success(config.message);
        break;
      case 'error':
        this.notificationService.error(config.message);
        break;
      case 'warning':
        this.notificationService.warning(config.message);
        break;
    }
  }

  /**
   * Efface l'historique des toasts (utile pour les tests)
   */
  clearHistory(): void {
    this.lastToast = null;
  }
}
