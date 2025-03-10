import { ChangeDetectorRef, Component } from '@angular/core';
import { UserProfileEditNewFormComponent } from '../user-profile-edit-new-form/user-profile-edit-new-form.component';
import { UserProfileRequest } from '@data/requests/user-profile/user-profile';
import { UserProfileService } from '../../data-access/services/user-profile.service';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-user-profile-edit',
  standalone: true,
  imports: [
    UserProfileEditNewFormComponent
  ],
  templateUrl: './user-profile-edit.component.html',
  styleUrl: './user-profile-edit.component.scss'
})
export class UserProfileEditComponent {
  isLoading: boolean = true;
  userProfile: UserProfileRequest = {
    uniqId: '',
    nom: '',
    description: ''
  };
  errorMessage: string = "";

  constructor(
    
    private translate: TranslateService,
    private userProfileService: UserProfileService,
    private route: ActivatedRoute,
    private title: Title,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('id')!;

    this.getUserProfile(code);

    if (!this.userProfile) {
      this.errorMessage = 'Profil utilisateur non trouvé';
    }

    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  private getUserProfile(id: string): void {
    this.userProfileService.getUserProfile(id).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.userProfile = result.data;
          
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
    this.cdr.detectChanges();
  }

  get editTitle() {
    return this.translate.instant('USER_PROFILE.EDIT', {
      nom: this.userProfile.nom,
    });
  }
}
