import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { AuthService } from 'src/app/application/services/auth/auth.service';

declare var bootstrap: any;

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule,RouterModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './sign-in.component.html',
  styleUrl: './sign-in.component.scss'
})
export class SignInComponent implements OnInit {

  public show: boolean = false;
  public loginForm: FormGroup;
  public isLoading: boolean = false;
  public forgotPasswordForm: FormGroup;
  private forgotPasswordModal: any;
  public isResetting: boolean = false;

  constructor(private fb: FormBuilder,
    private title: Title,
    public router: Router,
    private authService: AuthService,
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

    document.addEventListener('DOMContentLoaded', () => {
      const modalElement = document.getElementById('forgotPasswordModal');
      if (modalElement) {
        this.forgotPasswordModal = new bootstrap.Modal(modalElement);
      }
    });
  }

  showPassword() {
    this.show = !this.show;
  }

  signIn() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const userCredentials = this.loginForm.value;
      this.authService.signIn(userCredentials).subscribe({
        next: () => {
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        }
      });
    }
  }

  openForgotPasswordModal() {
    console.info('launch');
    console.info(this.forgotPasswordModal);
    if (this.forgotPasswordModal) {
      this.forgotPasswordForm.reset();
      if (this.loginForm.controls['email'].valid) {
        this.forgotPasswordForm.patchValue({
          resetEmail: this.loginForm.controls['email'].value
        });
      }
      this.forgotPasswordModal.show();
    }
  }

  resetPassword() {
    if (this.forgotPasswordForm.valid && !this.isResetting) {
      this.isResetting = true;
      const email = this.forgotPasswordForm.controls['resetEmail'].value;
      
      setTimeout(() => {
        console.log('Demande de réinitialisation pour:', email);
        this.isResetting = false;
        
        if (this.forgotPasswordModal) {
          this.forgotPasswordModal.hide();
        }
      }, 1500);
    }
  }
}
