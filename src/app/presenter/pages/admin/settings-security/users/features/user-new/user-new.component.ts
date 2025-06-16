import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { UserDataRequest } from '@data/requests/user-data/user-data';

@Component({
  selector: 'app-user-new',
  standalone: true,
  templateUrl: './user-new.component.html',
  styleUrl: './user-new.component.scss',
})
export class UserNewComponent {
  isLoading: boolean = false;
  user: UserDataRequest = {
    nom: '',
    sexe: '',
    civilite: '',
    contact: '',
    prenoms: '',
    dateNaissance: '',
    matricule: '',
    profilUtilisateurUniqId: '',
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
