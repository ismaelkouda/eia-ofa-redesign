import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { InputTypeComponent } from '@presenter/components/filter/input-type/input-type.component';
import { ButtonModule } from 'primeng/button';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { User } from '../../data-access/interfaces/user';
import { UserService } from '../../data-access/services/user.service';
import { TabViewModule } from 'primeng/tabview';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { HistoryService } from '@core/services/history.service';
import { Pagination } from '@core/interfaces/pagination';
import { History } from '@core/interfaces/history';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [
    TranslateModule,
    CommonModule,
    InputTypeComponent,
    ButtonModule,
    NgxSkeletonLoaderModule,
    EmptyDataComponent,
    TabViewModule,
    HistoryComponent,
    FormsModule
  ],
  templateUrl: './user-details.component.html',
  styleUrl: './user-details.component.scss'
})
export class UserDetailsComponent {
  isLoading: boolean = true;
  user: User;
  errorMessage: string = "";
  matricule: string = "";
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  histories: History[] = [];
  activeIndex: number = 0;

  constructor(
    private translate: TranslateService,
    private location: Location,
    private userService: UserService,
    private historyService: HistoryService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
  }

  ngOnInit(): void {
    this.matricule = this.route.snapshot.paramMap.get('id')!;

    this.getUserFindOne(this.matricule);

    if (!this.user) {
      this.errorMessage = 'Utilisateur non trouvé';
    }
  }

  onClose() {
    this.location.back();
  }

  private getUserFindOne(code: string): void {
    this.userService.getUserFindOne(code).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.user = result.data;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });

    this.cdr.detectChanges();
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.getUserFindOne(this.matricule);
    } else if (activeIndex === 1) {
      this.activeIndex = 1
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  loadHistoryDatas(page: number): void {
     this.isLoading = true;
    this.historyService.loadHistoryDatas(page, 'utilisateurs', this.matricule, "user").subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.histories = result.data.data;
          this.data = result.data;
          
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
  }

  get detailsTitle() {
    return this.translate.instant('USER.DETAILS', {
      nom: this.user.lastName,
      prenoms: this.user.firstName,
    });
  }
}
