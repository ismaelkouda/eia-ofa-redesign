import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputTypeComponent } from '@components/filter/input-type/input-type.component';
import { ButtonModule } from 'primeng/button';
import { BadgeComponent } from '@components/badge/badge.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { SupervisionProfile } from '../../data-access/interfaces/supervision-profile';
import { SupervisionProfilesService } from '../../data-access/services/supervision-profiles.service';
import { HistoryService } from '@core/services/history.service';
import { Pagination } from '@core/interfaces/pagination';
import { History } from '@core/interfaces/history';
import { TabViewModule } from 'primeng/tabview';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-supervision-profile-details',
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
    FormsModule
  ],
  templateUrl: './supervision-profile-details.component.html',
  styleUrl: './supervision-profile-details.component.scss'
})
export class SupervisionProfileDetailsComponent {
  supervisionProfile: SupervisionProfile | undefined;
  @Output() actionTriggered = new EventEmitter<string>();
  errorMessage: string | null = null;
  isLoading: boolean = true;
  id: string = "";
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

  constructor(private translate: TranslateService, private location: Location,
    private route: ActivatedRoute,
    private supervisionProfileService: SupervisionProfilesService,
    private historyService: HistoryService,
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;

    this.getsupervisionProfile(this.id);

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
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.getsupervisionProfile(this.id);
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
    this.historyService.loadHistoryDatas(page, this.startDate ?? '', this.endDate ?? '', 'profils-supervisions', this.id, "profil-supervision", this.userValue ?? '', this.typeAction ?? '').subscribe({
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
    return this.translate.instant('SUPERVISION_PROFILES.DETAILS', {
      nom: this.supervisionProfile?.nom
    });
  }
}
