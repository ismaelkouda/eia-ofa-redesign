import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { ResetPasswordUseCase } from '@application/use-cases/auth';
import { ResetPasswordPayload } from '@domain/models/auth.model';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TranslateModule],
  providers: [{ provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, ResetPasswordUseCase],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss',
})
export class ResetPasswordComponent implements OnInit {
  public show: boolean = false;
  public resetForm: FormGroup;
  public isLoading: boolean = false;

  public token: string;

  public showPassword: boolean = false;
  public showConfirm: boolean = false;

  constructor(
    private fb: FormBuilder,
    private title: Title,
    public router: Router,
    private resetPasswordUseCase: ResetPasswordUseCase,
    private route: ActivatedRoute,
  ) {
    this.resetForm = this.fb.group(
      {
        password: ['', [Validators.required]],
        passwordConfirmation: ['', [Validators.required]],
      },
      {
        validators: [this.passwordsMatchValidator()],
      },
    );
  }

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
    this.token = this.route.snapshot.paramMap.get('token') || '';
  }

  passwordsMatchValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const password = group.get('password')?.value;
      const confirm = group.get('passwordConfirmation')?.value;
      return password === confirm ? null : { passwordMismatch: true };
    };
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirm(): void {
    this.showConfirm = !this.showConfirm;
  }

  resetAccount(): void {
    if (this.resetForm.invalid || this.resetForm.hasError('passwordMismatch')) return;

    this.isLoading = true;

    const payload: ResetPasswordPayload = {
      token: this.token,
      password: this.resetForm.value.password,
      passwordConfirmation: this.resetForm.value.passwordConfirmation,
    };

    this.resetPasswordUseCase.execute(payload).subscribe({
      next: () => {
        this.router.navigate(['/auth/sign-in'], {
          queryParams: { reset: 'success' },
        });
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erreur lors de l’envoi du lien', err);
      },
    });
  }
}
