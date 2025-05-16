import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { ChangePasswordUseCase } from '@application/use-cases/auth/change-password.usecase';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-modal-password',
  standalone: true,
  imports: [
    DialogModule,
    ButtonModule,
    ReactiveFormsModule,
    TranslateModule,
    CommonModule,
    InputGroupAddonModule,
    InputGroupModule,
  ],
  providers: [{ provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, ChangePasswordUseCase],
  templateUrl: './modal-password.component.html',
  styleUrl: './modal-password.component.scss',
})
export class ModalPasswordComponent {
  @Input() visible: boolean = false;
  @Input() title: string;
  @Output() closeDialog = new EventEmitter<boolean>();
  @Output() onSubmit = new EventEmitter<void>();
  form: FormGroup;
  password: boolean = true;
  password2: boolean = true;
  password3: boolean = true;
  data: {
    lastPassword: '';
    newPassword: '';
    newPasswordConfirmation: '';
  };
  isLoading: boolean;

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private changePasswordUseCase: ChangePasswordUseCase,
    private router: Router,
  ) {
    this.form = this.fb.group({
      lastPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required]],
      newPasswordConfirmation: ['', [Validators.required]],
    });
  }

  onHide(): void {
    this.closeDialog.emit(false);
    this.resetErrors();
  }

  resetErrors() {
    this.form.get('lastPassword')?.setValue(undefined);
    this.form.get('newPassword')?.setValue(undefined);
    this.form.get('newPasswordConfirmation')?.setValue(undefined);

    this.form.get('lastPassword')?.setErrors(null);
    this.form.get('newPassword')?.setErrors(null);
    this.form.get('newPasswordConfirmation')?.setErrors(null);
  }

  changePassword(): void {
    if (this.form.invalid || this.isLoading) return;

    const { lastPassword, newPassword, newPasswordConfirmation } = this.form.value;

    if (newPassword !== newPasswordConfirmation) {
      this.form.get('newPasswordConfirmation')?.setErrors({ mismatch: true });
      return;
    }

    this.isLoading = true;

    this.changePasswordUseCase
      .execute({ lastPassword, newPassword, newPasswordConfirmation })
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.notificationService.success('Mot de passe modifié avec succès.');
          this.router.navigate(['/auth/sign-in']);
          this.closeDialog.emit(false);
          this.resetErrors();
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }
}
