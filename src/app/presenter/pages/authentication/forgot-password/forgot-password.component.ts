import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { ForgotPasswordUseCase } from '@application/use-cases/auth';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TranslateModule],
  providers: [{ provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, ForgotPasswordUseCase],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent implements OnInit {
  public show: boolean = false;
  public forgotPasswordForm: FormGroup;
  public isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private title: Title,
    public router: Router,
    private forgotPasswordUseCase: ForgotPasswordUseCase,
    private route: ActivatedRoute,
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  sendLink(): void {
    if (this.forgotPasswordForm.invalid || this.isLoading) return;

    this.isLoading = true;

    this.forgotPasswordUseCase.execute(this.forgotPasswordForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/auth/sign-in'], {
          queryParams: { resetLinkSent: 'true' },
        });
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Erreur lors de l’envoi du lien', err);
      },
    });
  }
}
