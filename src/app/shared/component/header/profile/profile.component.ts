import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FeathericonComponent } from '../../feathericon/feathericon.component';
import { StorageService } from '@core/services/storage.service';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from 'src/app/application/services/auth/auth.service';
import { UserEntity } from '@domain/entities/user.entity';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { ModalProfilComponent } from './features/modal-profil/modal-profil.component';
import { ModalPasswordComponent } from './features/modal-password/modal-password.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FeathericonComponent,
    TranslateModule,
    DialogModule,
    ButtonModule,
    ModalProfilComponent,
    ModalPasswordComponent
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  public show: boolean = false;
  public user: UserEntity;
  public fullname: string;
  public userEmail: string;
  public isLoading: boolean = false;
  visibleDialogs: any = {
    profile: false,
    password: false
  };
  constructor(private router: Router, private storageService: StorageService, private authService: AuthService) { }

  ngOnInit(): void {
    // @ts-ignore
    this.storageService.getData('user').then((value: UserEntity) => {
      this.user = value;
      this.fullname = `${this.user?.user?.nom} ${this.user?.user?.prenoms}`
      this.userEmail = `${this.user?.user?.email}`
    });
  }

  showDialog(dialog: string) {
    this.visibleDialogs[dialog] = true;
  }

  open() {
    this.show = !this.show
  }

  logOut() {
    this.storageService.deleteData('user');
    this.router.navigate(['/auth/sign-in'])
  }

  signOut() {
    this.isLoading = true;
    this.authService.signOut().subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  getUserInitials(fullName: string): string {
    if (!fullName) return '';

    const nameParts = fullName.split(' ');
    const initials = nameParts.length > 1
      ? nameParts[0][0] + nameParts[1][0]
      : nameParts[0][0];

    return initials.toUpperCase();
  }
}
