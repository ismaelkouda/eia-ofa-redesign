import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { ModalPasswordComponent } from './modal-password/modal-password.component';
import { ModalProfilComponent } from './modal-profil/modal-profil.component';

@Component({
  selector: 'app-account-options-modal',
  standalone: true,
  imports: [CommonModule, TranslateModule, ModalPasswordComponent, ModalProfilComponent],
  template: `
    <div class="modal-backdrop" *ngIf="isOpen" (click)="onCancel()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="header">
          <div class="initials">{{ initials }}</div>
          <div class="info">
            <h3>{{ userName }}</h3>
            <p>{{ userEmail }}</p>
          </div>
        </div>
        <ul class="menu-options">
          <li (click)="navigateToDashboard()">
            <i class="fa fa-home"></i> {{ 'Espace digital' | translate }}
          </li>
          <li (click)="showDialog('profile')">
            <i class="fa fa-user"></i> {{ 'PROFILE.MY_ACCOUNT' | translate }}
          </li>
          <li (click)="showDialog('password')">
            <i class="fa fa-lock"></i>{{ 'Mot de passe' | translate }}
          </li>
          <li (click)="showLogoutConfirmation()">
            <i class="fa fa-sign-out-alt"></i> {{ 'PROFILE.LOGOUT' | translate }}
          </li>
        </ul>
      </div>
    </div>

    <app-modal-profil
      [visible]="visibleDialogs.profile"
      (closeDialog)="visibleDialogs.profile = $event"
      title="Mon compte"
    ></app-modal-profil>

    <app-modal-password
      [visible]="visibleDialogs.password"
      (closeDialog)="visibleDialogs.password = $event"
      title="Modifier mon mot de passe"
    ></app-modal-password>

    <!-- Confirmation Modal for Logout -->
    <div class="logout-confirmation-modal" *ngIf="showLogoutConfirm">
      <div class="modal-backdrop" (click)="cancelLogout()"></div>
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Confirmation</h5>
            <button type="button" class="close-btn" (click)="cancelLogout()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <p>Êtes-vous sûr de vouloir vous déconnecter ?</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-danger" (click)="cancelLogout()">Annuler</button>
            <button type="button" class="btn btn-primary" (click)="confirmLogout()">Se déconnecter</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.35);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
      }

      .modal-box {
        background: #fff;
        border-radius: 12px;
        width: 100%;
        max-width: 340px;
        padding: 24px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        animation: fadeIn 0.25s ease;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: scale(0.95);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }

      .header {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
      }

      .initials {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: #64748b;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 18px;
      }

      .info h3 {
        margin: 0;
        font-size: 16px;
        color: #1e293b;
      }

      .info p {
        margin: 2px 0 0;
        font-size: 14px;
        color: #64748b;
      }

      .menu-options {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .menu-options li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
        font-size: 15px;
        color: #1e293b;
        cursor: pointer;
        transition: background 0.2s ease;
      }

      .menu-options li:hover {
        background: #f8fafc;
        border-radius: 8px;
      }

      .menu-options i {
        width: 20px;
      }

      /* Logout Confirmation Modal Styles */
      .logout-confirmation-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1101;
      }

      .logout-confirmation-modal .modal-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 1101;
      }

      .logout-confirmation-modal .modal-dialog {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 100%;
        max-width: 400px;
        z-index: 1102;
      }

      .logout-confirmation-modal .modal-content {
        background-color: #fff;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
      }

      .logout-confirmation-modal .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 15px 20px;
        border-bottom: 1px solid #eee;
      }

      .logout-confirmation-modal .modal-title {
        font-weight: 600;
        margin: 0;
      }

      .logout-confirmation-modal .close-btn {
        background: none;
        border: none;
        font-size: 18px;
        cursor: pointer;
        color: #777;
      }

      .logout-confirmation-modal .close-btn:hover {
        color: #333;
      }

      .logout-confirmation-modal .modal-body {
        padding: 20px;
        text-align: center;
      }

      .logout-confirmation-modal .modal-body p {
        margin: 0;
        font-size: 16px;
        color: #333;
      }

      .logout-confirmation-modal .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 15px 20px;
        border-top: 1px solid #eee;
      }

      .logout-confirmation-modal .btn {
        padding: 8px 16px;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        border: none;
      }

      .logout-confirmation-modal .btn-secondary {
        background-color: #e2e2e2;
        color: #333;
      }

      .logout-confirmation-modal .btn-secondary:hover {
        background-color: #d0d0d0;
      }

      .logout-confirmation-modal .btn-primary {
        background-color: #e74c3c;
        color: white;
      }

      .logout-confirmation-modal .btn-primary:hover {
        background-color: #c0392b;
      }
    `,
  ],
})
export class AccountOptionsModalComponent {
  @Input() isOpen = false;
  @Input() userName = '';
  @Input() userEmail = '';
  @Output() logout = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  visibleDialogs: any = {
    profile: false,
    password: false,
  };

  showLogoutConfirm = false;

  constructor(private router: Router) {}

  get initials(): string {
    const parts = this.userName.trim().split(' ');
    return parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0][0];
  }

  onCancel(): void {
    this.close.emit();
  }

  showDialog(dialog: string) {
    this.visibleDialogs[dialog] = true;
  }

  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
    this.close.emit();
  }

  showLogoutConfirmation(): void {
    this.showLogoutConfirm = true;
  }

  cancelLogout(): void {
    this.showLogoutConfirm = false;
  }

  confirmLogout(): void {
    this.showLogoutConfirm = false;
    this.logout.emit();
  }
}
