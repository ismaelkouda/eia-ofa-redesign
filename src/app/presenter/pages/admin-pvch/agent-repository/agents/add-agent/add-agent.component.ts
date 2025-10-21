import { Component, OnInit, Input, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { NotificationService } from '@core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AgentsService } from '../services/agents.service';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { TabViewModule } from 'primeng/tabview';
import { Pagination } from '@core/interfaces/pagination';
import { HistoryService } from '@core/services/history.service';
import { TranslateModule } from '@ngx-translate/core';
import { HistoryComponent } from '@shared/component/history/history.component';
import { History } from '@core/interfaces/history';
import { FormAgentComponent } from './features/form-agent.component';

export type AgentFormMode = 'add' | 'edit' | 'view';

@Component({
  selector: 'app-add-agent',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DropdownModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule,
    TranslateModule,
    TabViewModule,
    HistoryComponent,
    FormAgentComponent
  ],
  templateUrl: './add-agent.component.html',
  styleUrls: ['./add-agent.component.scss']
})
export class AddAgentComponent implements OnInit {
  @Input() mode: AgentFormMode = 'add';
  @Input() agentData?: any;

  classifications: any[] = [];
  categories: any[] = [];
  skills: any[] = [];
  generalDirections: any[] = [];
  structures: any[] = [];
  agents: any[] = [];
  directors: any[] = [];
  structureManagers: any[] = [];
  employees: any[] = [];
  public readonly agentDetails$ = this.agentsService.agentDetails$;

  private readonly destroy$ = new Subject<void>();

  isLoading: boolean = true;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  histories: History[] = [];
  startDate: string;
  endDate: string;
  userValue: string;
  typeAction: string;
  ipAdress: string;
  constructor(
    private notificationService: NotificationService,
    private agentsService: AgentsService,
    private router: Router,
    private titleService: Title,
    private title: Title,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private historyService: HistoryService,
  ) { }


  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });

    this.detectModeFromUrl();
    if (this.mode === 'edit' || this.mode === 'view') {
      const urlParts = this.router.url.split('/');
      const agentId = urlParts[urlParts.length - 1];
      this.agentsService.fetchAgentDetails(agentId);
    }
    this.setPageTitle();
    console.log('this.mode', this.mode)
    if (this.mode === 'edit') {
      document.getElementsByClassName('p-tabview-nav-container')[0].setAttribute('hidden', 'true');
    }
  }

  private setPageTitle(): void {
    let title = '';
    switch (this.mode) {
      case 'add':
        title = 'Ajouter un Agent - HrValue';
        break;
      case 'edit':
        title = 'Modifier un Agent - HrValue';
        break;
      case 'view':
        title = 'Visualiser un Agent - HrValue';
        break;
    }
    this.titleService.setTitle(title);
  }


  private detectModeFromUrl(): void {
    const url = this.router.url;
    if (url.includes('/edit/')) {
      this.mode = 'edit';
    } else if (url.includes('/view/')) {
      this.mode = 'view';
    } else {
      this.mode = 'add';
    }
  }

  get isAddMode(): boolean { return this.mode === 'add'; }
  get isEditMode(): boolean { return this.mode === 'edit'; }
  get isViewMode(): boolean { return this.mode === 'view'; }
  get isFormDisabled(): boolean { return this.mode === 'view'; }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      // this.loadUSerDatas(this.data.currentPage);
    } else if (activeIndex === 1) {
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: [string, string, string, string, string]) {
    const [startDate, endDate, userValue, typeAction, ipAdress] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
    this.ipAdress = ipAdress
  }

  loadHistoryDatas(page: number): void {
    this.isLoading = true;

    this.cdr.detectChanges();

    this.historyService
      .loadHistoryDatas(
        page,
        this.startDate ?? '',
        this.endDate ?? '',
        'employees',
        '',
        'employees',
        this.userValue ?? '',
        this.typeAction ?? '',
        this.ipAdress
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

  onCancel(): void {
    try {
      // Essayer d'abord la navigation Angular
      this.router.navigate(['/agent-repository/agents']);
    } catch (error) {
      console.error('Erreur de navigation Angular:', error);
      // Fallback : retour en arrière dans l'historique
      window.history.back();
    }
  }
}
