import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

export interface User {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  profile: 'agent' | 'vch';
  department?: string;
  position?: string;
  employeeId?: string;
  phoneNumber?: string;
  location?: string;
  hireDate?: string;
  manager?: string;
  permissions?: string[];
  lastLogin?: string;
  language?: string;
}

const FAKE_USERS = [
  {
    id: 1,
    email: 'agent@hrperf.fr',
    password: 'password123',
    firstName: 'Kouadio',
    lastName: 'Konan',
    name: 'Kouadio Konan',
    profile: 'agent',
    department: 'Développement Logiciel',
    position: 'Développeur Full Stack',
    employeeId: 'EMP-001254',
    phoneNumber: '+225 0701020304',
    location: 'Abidjan',
    hireDate: '2021-05-15',
    manager: 'Aka Kouamé',
    permissions: ['view_profile', 'edit_profile', 'view_evaluations', 'submit_evaluations'],
    lastLogin: '2025-03-09T14:22:35',
    language: 'fr',
  },
  {
    id: 2,
    email: 'agent2@hrperf.fr',
    password: 'password123',
    firstName: 'Aminata',
    lastName: 'Bakayoko',
    name: 'Aminata Bakayoko',
    profile: 'agent',
    department: 'Ressources Humaines',
    position: 'Assistante RH',
    employeeId: 'EMP-001876',
    phoneNumber: '+225 0745678923',
    location: 'Yamoussoukro',
    hireDate: '2022-02-10',
    manager: 'Fanta Touré',
    permissions: ['view_profile', 'edit_profile', 'view_evaluations'],
    lastLogin: '2025-03-05T09:15:42',
    language: 'fr',
  },
  {
    id: 3,
    email: 'vch@hrperf.fr',
    password: 'password123',
    firstName: 'Aka',
    lastName: 'Kouamé',
    name: 'Aka Kouamé',
    profile: 'vch',
    department: 'Direction Technique',
    position: 'Chef de département',
    employeeId: 'EMP-000452',
    phoneNumber: '+225 0707060504',
    location: 'Abidjan',
    hireDate: '2018-11-23',
    manager: "Yao N'Guessan",
    permissions: [
      'admin',
      'view_all_profiles',
      'edit_all_profiles',
      'manage_evaluations',
      'manage_campaigns',
    ],
    lastLogin: '2025-03-10T08:05:12',
    language: 'fr',
  },
  {
    id: 4,
    email: 'vch2@hrperf.fr',
    password: 'password123',
    firstName: 'Fanta',
    lastName: 'Touré',
    name: 'Fanta Touré',
    profile: 'vch',
    department: 'Direction des Ressources Humaines',
    position: 'Directrice RH',
    employeeId: 'EMP-000125',
    phoneNumber: '+225 0708091011',
    location: 'Abidjan',
    hireDate: '2019-04-18',
    manager: "Yao N'Guessan",
    permissions: [
      'admin',
      'view_all_profiles',
      'edit_all_profiles',
      'manage_evaluations',
      'manage_campaigns',
      'reporting',
    ],
    lastLogin: '2025-03-09T18:30:45',
    language: 'fr',
  },
];

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  login(email: string, password: string): Observable<any> {
    const user = FAKE_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password,
    );

    if (user) {
      // Simuler des données additionnelles qui viendraient du backend
      const now = new Date();
      const tokenExpiresAt = new Date(now.getTime() + 3600 * 1000); // 1 heure
      const refreshTokenExpiresAt = new Date(now.getTime() + 7 * 24 * 3600 * 1000); // 7 jours

      // Succès de connexion
      const response = {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          name: user.name,
          email: user.email,
          profile: user.profile,
          department: user.department,
          position: user.position,
          employeeId: user.employeeId,
          phoneNumber: user.phoneNumber,
          location: user.location,
          hireDate: user.hireDate,
          manager: user.manager,
          permissions: user.permissions,
          language: user.language,
        },
        token:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
          btoa(
            JSON.stringify({
              sub: user.id,
              name: user.name,
              email: user.email,
              profile: user.profile,
              permissions: user.permissions,
              exp: Math.floor(tokenExpiresAt.getTime() / 1000),
            }),
          ) +
          '.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
        refreshToken:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
          btoa(
            JSON.stringify({
              sub: user.id,
              exp: Math.floor(refreshTokenExpiresAt.getTime() / 1000),
            }),
          ) +
          '.qwerty123456789',
        expiresIn: 3600,
        tokenExpiresAt: tokenExpiresAt.toISOString(),
        refreshTokenExpiresAt: refreshTokenExpiresAt.toISOString(),
      };

      return of(response).pipe(tap((response) => this.setSession(response)));
    } else {
      // Échec de connexion
      return new Observable((observer) => {
        observer.error({
          code: 'AUTH_INVALID_CREDENTIALS',
          message: 'Identifiants invalides',
          details: "L'adresse email ou le mot de passe est incorrect.",
        });
      });
    }
  }

  private setSession(authResult: any): void {
    localStorage.setItem(this.TOKEN_KEY, authResult.token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, authResult.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(authResult.user));

    // Simuler la mise à jour du dernier login
    const user = this.getCurrentUser();
    if (user) {
      user.lastLogin = new Date().toISOString();
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/auth/sign-in']);
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    const userData = localStorage.getItem(this.USER_KEY);
    return userData ? JSON.parse(userData) : null;
  }

  // Vérifier si l'utilisateur courant a un profil spécifique
  hasProfile(profile: 'agent' | 'vch'): boolean {
    const user = this.getCurrentUser();
    return user?.profile === profile;
  }

  // Vérifier si l'utilisateur a une permission spécifique
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    return user?.permissions?.includes(permission) || false;
  }

  // Simuler un refresh token
  refreshAccessToken(): Observable<any> {
    const refreshToken = this.getRefreshToken();
    const user = this.getCurrentUser();

    if (!refreshToken || !user) {
      return new Observable((observer) => {
        observer.error({
          code: 'AUTH_NO_REFRESH_TOKEN',
          message: 'Aucun token de rafraîchissement disponible',
        });
      });
    }

    const now = new Date();
    const tokenExpiresAt = new Date(now.getTime() + 3600 * 1000); // 1 heure

    const response = {
      token:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
        btoa(
          JSON.stringify({
            sub: user.id,
            name: user.name,
            email: user.email,
            profile: user.profile,
            permissions: user.permissions,
            exp: Math.floor(tokenExpiresAt.getTime() / 1000),
          }),
        ) +
        '.newSignaturexyz',
      expiresIn: 3600,
      tokenExpiresAt: tokenExpiresAt.toISOString(),
    };

    return of(response).pipe(
      tap((response) => {
        localStorage.setItem(this.TOKEN_KEY, response.token);
      }),
    );
  }
}
