import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { NotificationService } from '@core/services/notification.service';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { User } from '../../../users/data-access/interfaces/user';
import { UserProfileService } from '../../data-access/services/user-profile.service';
import { UserProfile } from '../../data-access/interfaces/user-profile';

@Component({
  selector: 'app-reassign-user',
  standalone: true,
  imports: [ButtonModule, DropdownModule, FormsModule],
  templateUrl: './reassign-user.component.html',
  styleUrl: './reassign-user.component.scss',
})
export class ReassignUserComponent {
  @ViewChild('modal', { static: true }) content!: TemplateRef<any>;
  @Output() reloadUsers = new EventEmitter<void>();
  @Output() reloadDisable = new EventEmitter<void>();
  isLoading: boolean = false;
  @Input() selectedUsers: User[];
  userProfiles: UserProfile[] = [];
  userProfileSelected: UserProfile;
  matricules: MatriculeUser = {
    matriculeUsers: [],
  };

  constructor(
    private userProfileService: UserProfileService,
    private notificationService: NotificationService,
    private router: Router,
    private ngbModal: NgbModal,
  ) {}

  ngOnInit(): void {
    this.loadUserProfileDatas();
  }

  loadUserProfileDatas(): void {
    this.userProfileService.loadUserProfileData().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.userProfiles = result.data;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  reassignUsers() {
    this.isLoading = true;

    for (let user of this.selectedUsers) {
      this.matricules.matriculeUsers.push(user.matricule);
    }

    this.userProfileService
      .reassignUser(this.matricules, this.userProfileSelected.uniqId)
      .subscribe({
        next: (result) => {
          if (result.error === false) {
            this.notificationService.success('User(s) affecté(s) au niveau avec succès!');
            this.ngbModal.dismissAll();
            this.matricules.matriculeUsers = [];
            this.selectedUsers = [];
            this.reloadUsers.emit();
            this.reloadDisable.emit();
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        },
      });
  }

  getTemplate(): TemplateRef<any> {
    return this.content;
  }
}
