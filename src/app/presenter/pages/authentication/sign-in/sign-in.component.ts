import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Title } from '@angular/platform-browser';
import { AuthService } from 'src/app/application/services/auth/auth.service';
import { NotificationService } from '@core/services/notification.service';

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
  public isResetting: boolean = false;
  errorMessage = '';
  returnUrl: string = '/statistics';

  demoAccounts = {
    'agent-kouadio': { email: 'agent@hrperf.fr', password: 'password123' },
    'agent-aminata': { email: 'agent2@hrperf.fr', password: 'password123' },
    'vch-aka': { email: 'vch@hrperf.fr', password: 'password123' },
    'vch-fanta': { email: 'vch2@hrperf.fr', password: 'password123' }
  };

  constructor(private fb: FormBuilder,
    private title: Title,
    public router: Router,
    private authService: AuthService, private notificationService: NotificationService,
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
      this.errorMessage = '';
      
      const { email, password } = this.loginForm.value;
      
      // Ajouter des logs pour vérifier les données
      console.log('Tentative de connexion:', {
        email,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      });
      
      this.authService.login(email, password).subscribe({
        next: (response) => {
          this.isLoading = false;
          
          // Ajouter des logs pour l'authentification réussie
          console.log('Connexion réussie:', {
            userId: response.user.id,
            userProfile: response.user.profile,
            userName: response.user.name,
            timestamp: new Date().toISOString()
          });
          
          // Rediriger vers le tableau de bord
          this.router.navigate([this.returnUrl]);
        },
        error: (error) => {
          this.isLoading = false;
          
          // Ajouter des logs pour l'échec d'authentification
          console.error('Échec de connexion:', {
            email,
            errorCode: error.code,
            errorMessage: error.message,
            timestamp: new Date().toISOString()
          });
          this.notificationService.error('Identifiants incorrects. Veuillez réessayer.');
          this.errorMessage = error.message || 'Identifiants incorrects. Veuillez réessayer.';
        }
      });
    }
  }

  switchAccount(accountType: string): void {
    const account = this.demoAccounts[accountType as keyof typeof this.demoAccounts];
    if (account) {
      this.loginForm.patchValue({
        email: account.email,
        password: account.password
      });
    }
  }
}
