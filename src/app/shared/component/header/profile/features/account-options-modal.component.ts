import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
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
          <li (click)="showDialog('profile')">
            <i class="fa fa-user"></i> {{ 'PROFILE.MY_ACCOUNT' | translate }}
          </li>
          <li (click)="showDialog('password')">
            <i class="fa fa-lock"></i>{{ 'Mot de passe' | translate }}
          </li>
          <li (click)="logout.emit()">
            <i class="fa fa-sign-out-alt"></i> {{ 'PROFILE.LOGOUT' | translate }}
          </li>
        </ul>
      </div>
    </div>

    <app-modal-profil
      [visible]="visibleDialogs.profile"
      (closeDialog)="visibleDialogs.profile = $event"
      title="Modifier mon profil"
    ></app-modal-profil>

    <app-modal-password
      [visible]="visibleDialogs.password"
      (closeDialog)="visibleDialogs.password = $event"
      title="Modifier mon mot de passe"
    ></app-modal-password>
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

  get initials(): string {
    const parts = this.userName.trim().split(' ');
    return parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0][0];
  }

  onCancel(): void {
    this.close.emit(); // signale au parent de fermer
  }

  showDialog(dialog: string) {
    this.visibleDialogs[dialog] = true;
  }
}
