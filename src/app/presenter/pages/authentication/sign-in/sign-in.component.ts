import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { SignInUseCase } from '@application/use-cases/auth/sign-in.usecase';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';


@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule,RouterModule, FormsModule, ReactiveFormsModule, TranslateModule],
  providers: [
    { provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl },
    SignInUseCase
  ],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss'
})
export class SignInComponent implements OnInit {

  public show: boolean = false;
  public loginForm: FormGroup;
  public isLoading: boolean = false;
  public forgotPasswordForm: FormGroup;

  constructor(private fb: FormBuilder,
    private title: Title,
    public router: Router, private signInUseCase: SignInUseCase,
    private route: ActivatedRoute) {

    this.loginForm = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
      password: ["", Validators.required],
    });

    this.forgotPasswordForm = this.fb.group({
      resetEmail: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.route.data.subscribe(data => {
      this.title.setTitle(data['title'])
    });
  }

  showPassword() {
    this.show = !this.show;
  }

  signIn(): void {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.signInUseCase.execute(this.loginForm.value).subscribe({
        next: (res) => console.log('SUCCESS', res),
        error: (err) => console.error('FAILED', err)
      });
    }
  }

}
