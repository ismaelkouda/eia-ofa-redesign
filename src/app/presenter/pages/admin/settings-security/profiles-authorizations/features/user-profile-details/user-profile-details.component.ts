import { Component } from '@angular/core';
import { UserProfile } from '../../data-access/interfaces/user-profile';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule, Location } from '@angular/common';
import { UserProfileService } from '../../data-access/services/user-profile.service';
import { InputTypeComponent } from '@presenter/components/filter/input-type/input-type.component';
import { ButtonModule } from 'primeng/button';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { BadgeComponent } from '@presenter/components/badge/badge.component';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { TabViewModule } from 'primeng/tabview';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { Pagination } from '@core/interfaces/pagination';
import { HistoryService } from '@core/services/history.service';
import { FormsModule } from '@angular/forms';
import { History } from '@core/interfaces/history';

@Component({
  selector: 'app-user-profile-details',
  standalone: true,
  imports: [
    InputTypeComponent,
    ButtonModule,
    NgxSkeletonLoaderModule,
    BadgeComponent,
    TranslateModule,
    CommonModule,
    EmptyDataComponent,
    TabViewModule,
    HistoryComponent,
    FormsModule,
  ],
  templateUrl: './user-profile-details.component.html',
  styleUrl: './user-profile-details.component.scss',
})
export class UserProfileDetailsComponent {
  userProfile: UserProfile | undefined;
  errorMessage: string | null = null;
  isLoading: boolean = true;
  id: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  histories: History[] = [];
  activeIndex: number = 0;
  startDate: string;
  endDate: string;
  userValue: string;
  typeAction: string;

  constructor(
    private translate: TranslateService,
    private location: Location,
    private route: ActivatedRoute,
    private userProfileService: UserProfileService,
    private historyService: HistoryService,
  ) {}

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;

    this.getUserProfile(this.id);

    if (!this.userProfile) {
      this.errorMessage = 'Profil de User non trouvé';
    }
  }

  onClose() {
    this.location.back();
  }

  private getUserProfile(unikId: string): void {
    this.userProfileService.getUserProfile(unikId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.userProfile = result.data;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.getUserProfile(this.id);
    } else if (activeIndex === 1) {
      this.activeIndex = 1;
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: [string, string, string, string]) {
    const [startDate, endDate, userValue, typeAction] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
  }

  loadHistoryDatas(page: number): void {
    this.isLoading = true;
    this.historyService
      .loadHistoryDatas(
        page,
        this.startDate,
        this.endDate,
        'profils-utilisateurs',
        this.id,
        'profil-utilisateur',
        this.userValue ?? '',
        this.typeAction ?? '',
      )
      .subscribe({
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
    return this.translate.instant('USER_PROFILE.DETAILS', {
      nom: this.userProfile?.nom,
    });
  }
}
