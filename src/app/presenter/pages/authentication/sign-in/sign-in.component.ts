import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { AuthService } from 'src/app/application/services/auth/auth.service';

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

  constructor(private fb: FormBuilder,
    private title: Title,
    public router: Router,
    private authService: AuthService,
    private route: ActivatedRoute) {

    this.loginForm = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
      password: ["", Validators.required],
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
}
