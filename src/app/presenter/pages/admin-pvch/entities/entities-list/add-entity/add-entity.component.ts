import { Component, OnInit, Input, ChangeDetectorRef, inject, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { TabViewModule } from 'primeng/tabview';
import { Pagination } from '@core/interfaces/pagination';
import { HistoryService } from '@core/services/history.service';
import { TranslateModule } from '@ngx-translate/core';
import { HistoryComponent } from '@shared/component/history/history.component';
import { History } from '@core/interfaces/history';
import { EntitiesListService } from '../services/entities-list.service';
import { FormEntityComponent } from './features/form-entity/form-entity.component';
import { AgentsEntityComponent } from './features/agents-entity/agents-entity.component';

export type EntityFormMode = 'add' | 'edit' | 'view';

@Component({
  selector: 'app-add-entity',
  standalone: true,
  imports: [
    CommonModule,
    DropdownModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule,
    TranslateModule,
    TabViewModule,
    HistoryComponent,
    FormEntityComponent,
    AgentsEntityComponent
  ],
  templateUrl: './add-entity.component.html',
  styleUrls: ['./add-entity.component.scss']
})
export class AddEntityComponent implements OnInit {
  @Input() mode: EntityFormMode = 'add';

  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  private readonly destroy$ = new Subject<void>();
  isLoading: boolean = true;
  histories: History[] = [];

  startDate: string;
  endDate: string;
  userValue: string;
  typeAction: string;
  ipAdress: string;
  private entitiesListService = inject(EntitiesListService);
  public readonly entityDetails$ = this.entitiesListService.entityDetails$;

  constructor(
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
      const entityCode = urlParts[urlParts.length - 1];
      this.entitiesListService.fetchEntityDetails(entityCode);
    }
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
    } else if (activeIndex === 2) {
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
      this.router.navigate(['/entities/list']);
    } catch (error) {
      window.history.back();
    }
  }
}
