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

interface DropdownOption {
  name: string;
  value: string;
}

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
    HistoryComponent
  ],
  templateUrl: './add-agent.component.html',
  styleUrls: ['./add-agent.component.scss']
})
export class AddAgentComponent implements OnInit {
  @Input() mode: AgentFormMode = 'add';
  @Input() agentData?: any;

  agentForm: FormGroup;
  isSaving = false;
  today = new Date();

  situationsFamiliales: DropdownOption[] = [
    { name: 'Célibataire', value: 'celibataire' },
    { name: 'Marié(e)', value: 'marie' },
    { name: 'Divorcé(e)', value: 'divorce' },
    { name: 'Veuf/Veuve', value: 'veuf' }
  ];

  civilities: DropdownOption[] = [
    { name: 'Monsieur', value: 'M.' },
    { name: 'Madame', value: 'Mme' },
    { name: 'Mademoiselle', value: 'Mlle' }
  ];

  sexes: DropdownOption[] = [
    { name: 'Masculin', value: 'M' },
    { name: 'Féminin', value: 'F' }
  ];

  typesContrat: DropdownOption[] = [
    { name: 'CDI', value: 'DI' },
    { name: 'CDD', value: 'DD' },
    { name: 'CDD-TTI', value: 'CDD_TTI' },
    { name: 'AU', value: 'AU' }
  ];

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
    private fb: FormBuilder,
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
    this.setPageTitle();
    this.initForm();
    this.agentsService.fetchClassifications();
    this.agentsService.classifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.classifications = data ?? [];
      });
    this.agentsService.fetchCategories();
    this.agentsService.categories$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.categories = data ?? [];
      });
    this.agentsService.fetchSkills();
    this.agentsService.skills$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.skills = data ?? [];
      });
    this.agentsService.fetchGeneralDirections();
    this.agentsService.generalDirections$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.generalDirections = data ?? [];
      });
    this.setupStructures();
    this.agentsService.structures$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.structures = data ?? [];
      });
    this.agentsService.fetchDirectors();
    this.agentsService.directors$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.directors = data ?? [];
      });
    this.setupStructureManagers();
    this.agentsService.structureManagers$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.structureManagers = data ?? [];
      });
    this.agentsService.fetchEmployees();
    this.agentsService.employees$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.employees = data ?? [];
      });

    if (this.mode === 'edit' || this.mode === 'view') {
      this.loadAgentData();
    }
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

  private setupStructureManagers(): void {
    this.agentForm.get('directorId')?.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$),
        distinctUntilChanged((prev, curr) => prev === curr)
      )
      .subscribe((directorId: any) => {
        this.agentsService.fetchStructureManagers(directorId);
      });
  }

  private setupStructures(): void {
    this.agentForm.get('directionCode')?.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$),
        distinctUntilChanged((prev, curr) => prev === curr)
      )
      .subscribe((directionCode: any) => {
        this.agentsService.fetchStructures(directionCode);
      });
  }

  private initForm(): void {
    this.agentForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      employeeId: ['', [Validators.required]],
      birthDate: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      maritalStatus: ['', [Validators.required]],
      gender: ['', [Validators.required]],
      civility: ['', [Validators.required]],

      // non doc
      entryDate: ['', [Validators.required]],
      positionStartDate: ['', [Validators.required]],

      classificationCode: ['', [Validators.required]],
      contractType: ['', [Validators.required]],
      categoryCode: ['', [Validators.required]],
      categoryEntryDate: ['', [Validators.required]],

      directionCode: ['', [Validators.required]],

      organizationalEntityCode: ['', [Validators.required]],

      positionCode: ['', [Validators.required]],
      nPlusOne: ['', [Validators.required]],
      nPlusTwo: ['', [Validators.required]],

      directorId: ['', [Validators.required]],
      respoStruct: ['', [Validators.required]],
      // casRh: ['', [Validators.required]],

    });

    if (this.mode === 'view') {
      this.agentForm.disable();
    }
  }

  private loadAgentData(): void {
    const urlParts = this.router.url.split('/');
    const agentId = urlParts[urlParts.length - 1];

    if (agentId && agentId !== 'add') {
      // this.loadMockAgentData(agentId);
      this.agentsService.fetchAgentDetails(agentId);
      this.agentsService.agentDetails$
        .pipe(takeUntil(this.destroy$))
        .subscribe(data => {
          console.log('Agent data:', data);

          this.agentForm.patchValue(data);
          if (this.isEditMode) {
            this.agentForm.get('directorId')?.patchValue(data.director.employeeId);
            this.agentForm.get('respoStruct')?.patchValue(data.respoStruct.employeeId);
            this.agentForm.get('nPlusTwo')?.patchValue(data.nPlusTwo.employeeId);
            this.agentForm.get('nPlusOne')?.patchValue(data.nPlusOne.employeeId);
          }

        });
    }
  }

  onSubmit(): void {
    if (this.agentForm.valid) {
      if (this.mode === 'add') {
        const payload = this.agentForm.getRawValue();
        this.agentsService.fetchCreateAgentsSimple(
          payload,
          this.notificationService,
          () => {
            this.onCancel();
          }
        );
      } else if (this.mode === 'edit') {
        this.notificationService.success('Agent modifié avec succès!');
        const payload = this.agentForm.getRawValue();
        this.agentsService.fetchUpdateAgentsSimple(
          payload,
          this.notificationService,
          () => {
            this.onCancel();
          }
        );
      }
    } else {
      this.notificationService.error('Veuillez corriger les erreurs dans le formulaire.');

      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.agentForm.controls).forEach(key => {
        const control = this.agentForm.get(key);
        control?.markAsTouched();
      });
    }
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

  get firstName() { return this.agentForm.get('firstName'); }
  get lastName() { return this.agentForm.get('lastName'); }
  get employeeId() { return this.agentForm.get('employeeId'); }
  get birthDate() { return this.agentForm.get('birthDate'); }
  get email() { return this.agentForm.get('email'); }
  get maritalStatus() { return this.agentForm.get('maritalStatus'); }
  get gender() { return this.agentForm.get('gender'); }
  get civility() { return this.agentForm.get('civility'); }
  get entryDate() { return this.agentForm.get('entryDate'); }
  get positionStartDate() { return this.agentForm.get('positionStartDate'); }
  get classificationCode() { return this.agentForm.get('classificationCode'); }
  get contractType() { return this.agentForm.get('contractType'); }
  get categoryCode() { return this.agentForm.get('categoryCode'); }
  get categoryEntryDate() { return this.agentForm.get('categoryEntryDate'); }
  get directionCode() { return this.agentForm.get('directionCode'); }
  get organizationalEntityCode() { return this.agentForm.get('organizationalEntityCode'); }
  get positionCode() { return this.agentForm.get('positionCode'); }
  get directorId() { return this.agentForm.get('directorId'); }
  get respoStruct() { return this.agentForm.get('respoStruct'); }
  get nPlus1Control() { return this.agentForm.get('nPlusOne'); }
  get nPlus2Control() { return this.agentForm.get('nPlusTwo'); }

  get isAddMode(): boolean { return this.mode === 'add'; }
  get isEditMode(): boolean { return this.mode === 'edit'; }
  get isViewMode(): boolean { return this.mode === 'view'; }
  get isFormDisabled(): boolean { return this.mode === 'view'; }

  getDropdownDisplayValue(value: string, options: DropdownOption[]): string {
    const option = options.find(opt => opt.value === value);
    return option ? option.name : value || '';
  }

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
}
