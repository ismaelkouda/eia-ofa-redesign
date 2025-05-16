import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FeathericonComponent } from '../../feathericon/feathericon.component';
import { TranslateModule } from '@ngx-translate/core';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { SignOutUseCase } from '@application/use-cases/auth';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { StorageService } from '@core/services/storage.service';
import { AccountOptionsModalComponent } from './features/account-options-modal.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TranslateModule,
    DialogModule,
    ButtonModule,
    AccountOptionsModalComponent,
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

  openModal(): void {
    this.modalOpen = true;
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
