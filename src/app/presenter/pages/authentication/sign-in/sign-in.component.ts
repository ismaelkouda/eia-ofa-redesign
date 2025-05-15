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
import { SignInUseCase } from '@application/use-cases/auth/sign-in.usecase';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule, TranslateModule],
  providers: [{ provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, SignInUseCase],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss',
})
export class SignInComponent implements OnInit {
  public show: boolean = false;
  public loginForm: FormGroup;
  public isLoading: boolean = false;
  constructor(
    private fb: FormBuilder,
    private title: Title,
    private notificationService: NotificationService,
    public router: Router,
    private signInUseCase: SignInUseCase,
    private route: ActivatedRoute,
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });

    this.route.queryParams.subscribe((params) => {
      if (params['reset'] === 'success') {
        this.notificationService.success('Votre mot de passe a été réinitialisé avec succès.');
      }

      if (params['resetLinkSent'] === 'true') {
        this.notificationService.success('Le lien de réinitialisation a été envoyé avec succès.');
      }
    });
  }

  showPassword() {
    this.show = !this.show;
  }

  signIn(): void {
    if (this.loginForm.invalid || this.isLoading) return;

    this.isLoading = true;

    this.signInUseCase.execute(this.loginForm.value).subscribe({
      next: (res) => {
        this.isLoading = false;

        this.router.navigate(['/statistics']);
      },
      error: (err) => {
        this.isLoading = false;

        const errorMessage = err?.error?.message || 'Échec de la connexion. Veuillez réessayer.';
        this.notificationService.error(errorMessage);
      },
    });
  }
}
