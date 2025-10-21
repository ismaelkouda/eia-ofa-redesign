import { ChangeDetectorRef, Component } from '@angular/core';
import { UserFormEditNewComponent } from '../user-form-edit-new/user-form-edit-new.component';
import { UserRequest } from '@data/requests/user/user.request';
import { UserService } from '../../data-access/services/user.service';
import { Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { UserDataRequest } from '@data/requests/user-data/user-data';

@Component({
  selector: 'app-user-edit',
  standalone: true,
  imports: [UserFormEditNewComponent],
  templateUrl: './user-edit.component.html',
  styleUrl: './user-edit.component.scss'
})
export class UserEditComponent {
  isLoading: boolean = true;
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
    profile: ''
  };
  errorMessage: string = "";

  constructor(
    
    private translate: TranslateService,
    private userService: UserService,
    private route: ActivatedRoute,
    private title: Title,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('id')!;

    this.getUserFindOne(code);

    if (!this.user) {
      this.errorMessage = 'Utilisateur non trouvé';
    }

    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  private getUserFindOne(code: string): void {
    this.userService.getUserFindOne(code).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.user = result.data;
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
    return this.translate.instant('USER.EDIT', {
      nom: this.user.lastName,
      prenoms: this.user.firstName,
    });
  }
}
