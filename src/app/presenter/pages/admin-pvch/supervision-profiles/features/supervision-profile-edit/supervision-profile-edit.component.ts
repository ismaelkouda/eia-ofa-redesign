import { CommonModule, Location } from '@angular/common';
import { Component, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { SupervisionProfilesService } from '../../data-access/services/supervision-profiles.service';
import { SupervisionProfile } from '../../data-access/interfaces/supervision-profile';


@Component({
  selector: 'app-supervision-profile-edit',
  standalone: true,
  imports: [
    TranslateModule,
    ButtonModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxSkeletonLoaderModule,
    EmptyDataComponent,
  ],
  templateUrl: './supervision-profile-edit.component.html',
  styleUrl: './supervision-profile-edit.component.scss'
})
export class SupervisionProfileEditComponent implements OnInit {
  isLoading: boolean;
  isLoadingButton: boolean;
  supervisionProfile: SupervisionProfile = {
    createdAt: '',
    description: '',
    id: '',
    isDeployed: false,
    nom: '',
    ordre: '',
    statut: '',
    uniqId: '',
    updatedAt: ''
  };
  public supervisionProfileForm: FormGroup;
  errorMessage: string;

  constructor(
    private translate: TranslateService,
    private location: Location,
    private supervisionProfileService: SupervisionProfilesService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder) {
    
    this.supervisionProfileForm = this.fb.group({
      nom: [undefined, Validators.required],
      code: [undefined, Validators.required],
      description: [undefined, Validators.required],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;

    this.getsupervisionProfile(id);

    if (!this.supervisionProfile) {
      this.errorMessage = 'Profil de supervision non trouvé';
    }
  }

  onClose() {
    this.location.back();
  }

  private getsupervisionProfile(unikId: string): void {
    this.supervisionProfileService.getSupervisionProfile(unikId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.supervisionProfile = result.data;
          this.supervisionProfileForm.patchValue({
            nom: this.supervisionProfile.nom,
            code: 'this.supervisionProfile.code',
            description: this.supervisionProfile.description
          });
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  onSubmit() {
  }

  get editTitle() {
    return this.translate.instant('TEAM.DETAILS', {
      nom: this.supervisionProfile.nom,
    });
  }
}
