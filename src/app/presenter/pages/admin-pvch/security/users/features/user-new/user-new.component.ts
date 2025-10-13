import { Component, OnInit } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { UserDataRequest } from '@data/requests/user-data/user-data';
import { UserFormEditNewComponent } from '../user-form-edit-new/user-form-edit-new.component';

@Component({
  selector: 'app-user-new',
  standalone: true,
  imports: [
    UserFormEditNewComponent
  ],
  templateUrl: './user-new.component.html',
  styleUrl: './user-new.component.scss',
})
export class UserNewComponent implements OnInit {
  isLoading: boolean = false;
  user: UserDataRequest = {
    lastName: '',
    sexe: '',
    civilite: '',
    contact: '',
    firstName: '',
    dateNaissance: '',
    employeeId: '',
    uniqId: '',
    equipeCode: 0,
    role: '',
  };

  constructor(
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private title: Title,
  ) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  get addTitle() {
    return this.translate.instant('USER.AJOUT');
  }
}
