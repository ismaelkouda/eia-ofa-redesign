import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { UserProfileRequest } from '@data/requests/user-profile/user-profile';
import { UserProfileEditNewFormComponent } from '../user-profile-edit-new-form/user-profile-edit-new-form.component';

@Component({
  selector: 'app-user-profile-new',
  standalone: true,
  imports: [
    UserProfileEditNewFormComponent
  ],
  templateUrl: './user-profile-new.component.html',
  styleUrl: './user-profile-new.component.scss'
})
export class UserProfileNewComponent {
  isLoading: boolean = false;
  userProfile: UserProfileRequest = {
    name: '',
    description: '',
    uniqId: ''
  };

  constructor(
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private title: Title) {
  }

  ngOnInit(): void {
    this.activatedRoute.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  get addTitle() {
    return this.translate.instant('USER_PROFILE.AJOUT');
  }
}
