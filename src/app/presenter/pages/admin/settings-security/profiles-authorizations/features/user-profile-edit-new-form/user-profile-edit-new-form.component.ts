import { CommonModule, Location } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { UserProfileService } from '../../../profiles-authorizations/data-access/services/user-profile.service';
import { UserProfileRequest } from '@data/requests/user-profile/user-profile';
import { TabViewModule } from 'primeng/tabview';
import { PermissionsComponent } from '../permissions/permissions.component';
import { RoleRequest } from '@data/requests/role/role.request';

@Component({
  selector: 'app-user-profile-edit-new-form',
  standalone: true,
  imports: [
    TranslateModule,
    ButtonModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxSkeletonLoaderModule,
    EmptyDataComponent,
    CalendarModule,
    DropdownModule,
    TabViewModule,
    PermissionsComponent,
  ],
  templateUrl: './user-profile-edit-new-form.component.html',
  styleUrl: './user-profile-edit-new-form.component.scss',
})
export class UserProfileEditNewFormComponent implements OnInit, OnChanges {
  @Input() isLoading: boolean;
  isLoadingButton: boolean;
  @Input() userProfile: UserProfileRequest = {
    uniqId: '',
    nom: '',
    description: '',
    permissions: [],
  };
  @Input() addTitle: string;
  public userProfileForm: FormGroup;
  @Input() action: string;
  activeIndex: number = 1;
  data: RoleRequest = {
    nom: '',
    description: '',
    menu: [],
  };
  permissions: any[] = [];

  constructor(
    private translate: TranslateService,
    private location: Location,
    private userProfileService: UserProfileService,
    private notificationService: NotificationService,
    private router: Router,
    private fb: FormBuilder,
  ) {
    this.userProfileForm = this.fb.group({
      nom: [undefined, Validators.required],
      description: [undefined, Validators.required],
    });
  }

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['userProfile'] && this.action == 'edit') {
      this.userProfileForm.patchValue({
        nom: this.userProfile.nom,
        description: this.userProfile.description,
      });

      this.data.nom = this.userProfile.nom;
      this.data.description = this.userProfile.description;
      this.permissions = this.userProfile.permissions!;
    }
  }

  onClose() {
    this.location.back();
  }

  onSubmit() {
    this.action == 'add' ? this.saveUser() : this.updateUser();
  }

  saveUser() {
    this.isLoadingButton = true;
    this.userProfile = this.userProfileForm.value;

    this.userProfileService.saveUserProfile(this.data).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.notificationService.success('Profil utilisateur ajouté avec succès!');
          this.router.navigate(['/settings-security/profiles-authorizations']);
        }
        this.isLoadingButton = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoadingButton = false;
      },
    });
  }

  updateUser() {
    this.isLoadingButton = true;

    this.userProfile.nom = this.userProfileForm.value.nom;
    this.userProfile.description = this.userProfileForm.value.description;

    this.userProfileService.updateUserProfile(this.data, this.userProfile.uniqId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.notificationService.success('Profil utilisateur modifiée avec succès!');
          this.router.navigate(['/settings-security/profiles-authorizations']);
        }
        this.isLoadingButton = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoadingButton = false;
      },
    });
  }
}
