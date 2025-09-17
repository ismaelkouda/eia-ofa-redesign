import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastManagerService } from './core/services/toast-manager.service';
import { NotificationService } from './core/services/notification.service';

@Component({
  selector: 'app-test-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container mt-4">
      <h3>Test du système de toasts</h3>
      
      <div class="row mb-4">
        <div class="col-md-6">
          <h5>ToastManagerService (recommandé)</h5>
          <button class="btn btn-success me-2" (click)="testSuccessToast()">
            Test Success
          </button>
          <button class="btn btn-danger me-2" (click)="testErrorToast()">
            Test Error
          </button>
          <button class="btn btn-warning me-2" (click)="testWarningToast()">
            Test Warning
          </button>
        </div>
        
        <div class="col-md-6">
          <h5>NotificationService (ancien)</h5>
          <button class="btn btn-success me-2" (click)="testOldSuccess()">
            Test Success
          </button>
          <button class="btn btn-danger me-2" (click)="testOldError()">
            Test Error
          </button>
        </div>
      </div>
      
      <div class="row mb-4">
        <div class="col-md-12">
          <h5>Test de doublons</h5>
          <button class="btn btn-primary me-2" (click)="testDuplicatePrevention()">
            Test Prévention Doublons
          </button>
          <button class="btn btn-secondary me-2" (click)="testRapidClicks()">
            Test Clics Rapides
          </button>
          <button class="btn btn-info me-2" (click)="testDifferentContexts()">
            Test Contextes Différents
          </button>
        </div>
      </div>
      
      <div class="row">
        <div class="col-md-12">
          <div class="alert alert-info">
            <h6>Instructions de test :</h6>
            <ul>
              <li>Cliquez sur "Test Prévention Doublons" - vous ne devriez voir qu'un seul toast</li>
              <li>Cliquez rapidement sur "Test Clics Rapides" - les toasts en double devraient être ignorés</li>
              <li>Cliquez sur "Test Contextes Différents" - vous devriez voir 3 toasts différents</li>
              <li>Comparez le comportement entre ToastManagerService et NotificationService</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      max-width: 1200px;
    }
    .btn {
      margin-bottom: 5px;
    }
  `]
})
export class TestToastComponent {
  constructor(
    private toastManager: ToastManagerService,
    private notificationService: NotificationService
  ) {}

  testSuccessToast() {
    this.toastManager.showToast({
      message: 'Opération réussie avec ToastManagerService',
      type: 'success',
      context: 'test-success'
    });
  }

  testErrorToast() {
    this.toastManager.showToast({
      message: 'Erreur avec ToastManagerService',
      type: 'error',
      context: 'test-error'
    });
  }

  testWarningToast() {
    this.toastManager.showToast({
      message: 'Avertissement avec ToastManagerService',
      type: 'warning',
      context: 'test-warning'
    });
  }

  testOldSuccess() {
    this.notificationService.success('Opération réussie avec NotificationService');
  }

  testOldError() {
    this.notificationService.error('Erreur avec NotificationService');
  }

  testDuplicatePrevention() {
    // Ces toasts devraient être considérés comme dupliqués
    this.toastManager.showToast({
      message: 'Message dupliqué',
      type: 'success',
      context: 'duplicate-test'
    });
    
    this.toastManager.showToast({
      message: 'Message dupliqué',
      type: 'success',
      context: 'duplicate-test'
    });
    
    this.toastManager.showToast({
      message: 'Message dupliqué',
      type: 'success',
      context: 'duplicate-test'
    });
  }

  testRapidClicks() {
    // Simuler des clics rapides
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        this.toastManager.showToast({
          message: 'Clic rapide',
          type: 'info',
          context: 'rapid-click'
        });
      }, i * 100); // 100ms d'intervalle
    }
  }

  testDifferentContexts() {
    // Ces toasts devraient tous s'afficher car ils ont des contextes différents
    this.toastManager.showToast({
      message: 'Message avec contexte A',
      type: 'success',
      context: 'context-a'
    });
    
    this.toastManager.showToast({
      message: 'Message avec contexte B',
      type: 'success',
      context: 'context-b'
    });
    
    this.toastManager.showToast({
      message: 'Message avec contexte C',
      type: 'success',
      context: 'context-c'
    });
  }
}
