import { Injectable } from '@angular/core';
import { Notyf } from 'notyf';
import 'notyf/notyf.min.css';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private notyf: Notyf;

  constructor() {
    this.notyf = new Notyf({
      duration: 3000,
      position: {
        x: 'right',
        y: 'top',
      },
      types: [
        {
          type: 'success',
          background: '#28a745',
          dismissible: true
        },
        {
          type: 'error',
          background: '#dc3545',
          dismissible: true
        },
      ],
    });
  }

  success(message: string): void {
    this.notyf.success(message);
  }

  error(message: string): void {
    this.notyf.error(message);
  }

  warning(message: string): void {
    this.notyf.error(message); // Utiliser error pour les warnings car Notyf n'a pas de type warning par défaut
  }
}
