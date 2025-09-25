import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { InputTypeComponent } from '@components/filter/input-type/input-type.component';
import { ButtonModule } from 'primeng/button';
import { BadgeComponent } from '@components/badge/badge.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { HistoryService } from '@core/services/history.service';
import { Pagination } from '@core/interfaces/pagination';
import { History } from '@core/interfaces/history';
import { TabViewModule } from 'primeng/tabview';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { FormsModule } from '@angular/forms';
import { AgentEntity } from '../interfaces/agent-entity';
import { AgentsEntityService } from '../services/agent-entity.service';

@Component({
  selector: 'app-agent-entity-details',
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
  templateUrl: './agent-entity-details.component.html',
  styleUrl: './agent-entity-details.component.scss'
})
export class AgentEntityDetailsComponent implements OnInit {
  agentEntity: AgentEntity | undefined = {} as AgentEntity;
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
    private agentsEntityService: AgentsEntityService,
    private historyService: HistoryService,
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;

    this.getAgentEntity(this.id);

    if (!this.agentEntity) {
      this.errorMessage = 'Profil de supervision non trouvé';
    }
  }

  onClose() {
    this.location.back();
  }

  private getAgentEntity(unikId: string): void {
    this.agentsEntityService.getAgentsDetails(unikId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.agentEntity = result.data;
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
      this.getAgentEntity(this.id);
    } else if (activeIndex === 1) {
      this.activeIndex = 1;
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: any) {
    const [startDate, endDate, userValue, typeAction] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
  }

  loadHistoryDatas(page: number): void {
    this.isLoading = true;
    // this.historyService.loadHistoryDatas(page, this.startDate ?? '', this.endDate ?? '', 'profils-supervisions', this.id, "profil-supervision", this.userValue ?? '', this.typeAction ?? '').subscribe({
    //   next: (result) => {
    //     if (!result.error && result.data) {
    //       this.histories = result.data.data;
    //       this.data = result.data;
          
    //       this.isLoading = false;
    //     }
    //   },
    //   error: (err) => {
    //     console.error('Erreur de requête', err);
    //     this.isLoading = false;
    //   },
    // });
  }
}
