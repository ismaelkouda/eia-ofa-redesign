import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { NotificationService } from '@core/services/notification.service';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { User } from '../../../users/data-access/interfaces/user';
import { UserProfileService } from '../../data-access/services/user-profile.service';
import { UserProfile } from '../../data-access/interfaces/user-profile';
import { Pagination } from '@core/interfaces/pagination';

@Component({
  selector: 'app-reassign-user',
  standalone: true,
  imports: [
    ButtonModule,
    DropdownModule,
    FormsModule
  ],
  templateUrl: './reassign-user.component.html',
  styleUrl: './reassign-user.component.scss'
})
export class ReassignUserComponent {
  @ViewChild('modal', { static: true }) content!: TemplateRef<any>;
  @Output() reloadUsers = new EventEmitter<void>();
  @Output() reloadDisable = new EventEmitter<void>();
  isLoading: boolean = false;
  @Input() selectedUsers: User[];
  userProfiles: UserProfile[] = [];
  userProfileSelected: UserProfile;
  matricules: any = {
    employeeIdUsers: [],
    uniqId: ''
  };
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor(
    private userProfileService: UserProfileService,
    private notificationService: NotificationService,
    private router: Router,
    private ngbModal: NgbModal
  ) { }

  ngOnInit(): void {

    this.loadUserProfileDatas(this.data.currentPage);
  }

  loadUserProfileDatas(currentPage: number): void {
    this.userProfileService.getUserProfiles(currentPage).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.userProfiles = result.data;
          console.log('this.userProfiles', this.userProfiles);
          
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
      this.matricules.employeeIdUsers.push(user.employeeId)
    }
    this.matricules.uniqId = this.userProfileSelected
    console.log('matricules', this.userProfileSelected);
    console.log('matricules', this.matricules);

    this.userProfileService.reassignUser(this.matricules, this.userProfileSelected.uniqId).subscribe({
      next: (result) => {
        if (result.error === false) {
          this.notificationService.success("User(s) affecté(s) au niveau avec succès!");
          this.ngbModal.dismissAll();
          this.matricules.employeeIdUsers = [];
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
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  getTemplate(): TemplateRef<any> {
    return this.content;
  }
}
