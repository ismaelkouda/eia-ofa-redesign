import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FeathericonComponent } from '../../feathericon/feathericon.component';
import { TranslateModule } from '@ngx-translate/core';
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
  public user: any;
  public isLoading: boolean = false;
  visibleDialogs: any = {
    profile: false,
    password: false
  };
  constructor() { }

  ngOnInit(): void {}

  showDialog(dialog: string) {
    this.visibleDialogs[dialog] = true;
  }

  open() {
    this.show = !this.show
  }

  logOut() {
  }

  getUserInitials(fullName: any): string {
    if (!fullName) return '';

    const nameParts = fullName.split(' ');
    const initials = nameParts.length > 1
      ? nameParts[0][0] + nameParts[1][0]
      : nameParts[0][0];

    return initials.toUpperCase();
  }
}
