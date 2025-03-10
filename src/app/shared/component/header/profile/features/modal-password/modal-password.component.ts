import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { AuthService } from 'src/app/application/services/auth/auth.service';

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
    InputGroupModule
  ],
  templateUrl: './modal-password.component.html',
  styleUrl: './modal-password.component.scss'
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
    lastPassword: '',
    newPassword: '',
    newPasswordConfirmation: '',
  }
  isLoading: boolean;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) { 
    this.form = this.fb.group({
      lastPassword: [undefined, [Validators.required]],
      newPassword: [undefined, [Validators.required]],
      newPasswordConfirmation: [undefined, [Validators.required]],
    })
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

  changePassword() {
    this.isLoading = true;
    const form = this.form.value;
    this.data = form;
    
    this.authService.changePassword(this.data).subscribe({
      next: () => {
        this.isLoading = false;
        this.onSubmit.emit();
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }
}
