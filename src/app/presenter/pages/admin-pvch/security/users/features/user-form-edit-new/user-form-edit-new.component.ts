import { CommonModule, Location } from '@angular/common';
import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { UserService } from '../../data-access/services/user.service';
import { UserDataRequest } from '@data/requests/user-data/user-data';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { UserProfileService } from '../../../profiles-authorizations/data-access/services/user-profile.service';
import { StorageService } from '@core/services/storage.service';
import { InputTypeComponent } from '@presenter/components/filter/input-type/input-type.component';
import { onKeyPress } from 'src/app/shared/utils/utils'; 

@Component({
  selector: 'app-user-form-edit-new',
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
    InputTypeComponent,
  ],
  templateUrl: './user-form-edit-new.component.html',
  styleUrl: './user-form-edit-new.component.scss'
})
export class UserFormEditNewComponent implements OnInit, OnChanges {
  @Input() isLoading: boolean;
  isLoadingButton: boolean;
  @Input() user: UserDataRequest;
  @Input() addTitle: string;
  public userForm: FormGroup;
  @Input() action: string;
  userProfiles: any[] = [];
  suffixeEmail: string = '';
  email: string = '';

  constructor(
    private translate: TranslateService,
    private location: Location,
    private userService: UserService,
    private userProfileService: UserProfileService,
    private storageService: StorageService,
    private notificationService: NotificationService,
    private router: Router,
    private fb: FormBuilder) {
    
    this.userForm = this.fb.group({
      lastName: [undefined, Validators.required],
      firstName: [undefined, Validators.required],
      email: [undefined, Validators.required],
      employeeId: [undefined, Validators.required],
      uniqId: [undefined, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadUserProfileDataSelectField();
    this.getSuffixeEmail();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["user"] && this.action == 'edit') {
      console.log("this.user", this.user.profile);
      
      this.userForm.patchValue({
        lastName: this.user.lastName,
        firstName: this.user.firstName,
        email: this.user.email,
        employeeId: this.user.employeeId,
        uniqId: this.user.profile
      });

      this.email = this.user.email!;
    }

    console.log(this.userForm.value);
  }

  onClose() {
    this.location.back();
  }

  onSubmit() {
    this.action == 'add' ? this.saveUser() : this.updateUser();
  }

  onChangeInput(event: Event): void {
    onKeyPress(event, 4)
  }

  setEmail() {
    this.email = this.userForm.value.employeeId && this.userForm.value.employeeId + this.suffixeEmail;
    this.userForm.patchValue({ email: this.email });
  }

  getSuffixeEmail() {
    const suffixeEmail = this.storageService.getData('suffixeEmail');
    suffixeEmail.then((result) => {
      this.suffixeEmail = result ?? '@entreprise.com';
    });
  }

  saveUser() {
    this.isLoadingButton = true;
    const form = this.userForm.value;
    
    this.user = form;

    this.user.uniqId = typeof form.uniqId == "object" ?
      form.uniqId.uniqId : form.uniqId;

    this.userService.storeUser(this.user).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.notificationService.success("Utilisateur ajoutée avec succès!");
          this.router.navigate(['/parametres-securite/users']);
        }
        this.isLoadingButton = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoadingButton = false;
      }
    });
  }

  updateUser() {
    this.isLoadingButton = true;
    const form = this.userForm.value;
    
    this.user = form;
    this.user.uniqId = typeof form.uniqId == "object" ?
      form.uniqId.uniqId : form.uniqId;

    this.userService.updateUser(this.user, this.user.employeeId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.notificationService.success("Utilisateur modifiée avec succès!");
          this.router.navigate(['/parametres-securite/users']);
        }
        this.isLoadingButton = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoadingButton = false;
      }
    });
  }

  loadUserProfileDataSelectField() {
    this.userProfileService.loadUserProfileDataSelectField().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.userProfiles = result.data;
          console.log('this.userProfiles',this.userProfiles);
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      }
    });
  }
}
