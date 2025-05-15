import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FeathericonComponent } from '../../feathericon/feathericon.component';
import { TranslateModule } from '@ngx-translate/core';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { ModalProfilComponent } from './features/modal-profil/modal-profil.component';
import { ModalPasswordComponent } from './features/modal-password/modal-password.component';
import { SignOutUseCase } from '@application/use-cases/auth';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { ConfirmationModalComponent } from '../../tabs/confirmation-modal.component';
import { StorageService } from '@core/services/storage.service';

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
    ConfirmationModalComponent,
    ModalPasswordComponent,
  ],
  providers: [{ provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, SignOutUseCase],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  public show: boolean = false;
  public user: any;
  modalOpen: boolean = false;
  public isLoading: boolean = false;
  public userName: string = '';
  public userEmail: string = '';
  visibleDialogs: any = {
    profile: false,
    password: false,
  };
  constructor(
    private signOutUseCase: SignOutUseCase,
    private router: Router,
    private storageService: StorageService,
  ) {}

  async ngOnInit(): Promise<void> {
    const user = await this.storageService.getData('user');
    if (user) {
      this.userName = `${user.firstName} ${user.lastName}`;
      this.userEmail = user.email;
    }
  }

  showDialog(dialog: string) {
    this.visibleDialogs[dialog] = true;
  }

  open() {
    this.show = !this.show;
  }

  logOut(): void {
    this.modalOpen = true;
  }

  onConfirmLogout(): void {
    this.signOutUseCase.execute().subscribe({
      next: async () => {
        await this.storageService.deleteData('token');
        await this.storageService.deleteData('user');
        this.router.navigate(['/auth/sign-in']);
      },
      error: () => {
        this.modalOpen = false;
      },
    });
  }

  onCancelLogout(): void {
    this.modalOpen = false;
  }

  getUserInitials(name: string): string {
    if (!name) return '';
    const parts = name.trim().split(' ');
    return parts.length >= 2 ? parts[0][0] + parts[1][0] : parts[0][0];
  }
}
