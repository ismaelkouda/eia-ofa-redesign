import { Component, OnInit, Input, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { NotificationService } from '@core/services/notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { TabViewModule } from 'primeng/tabview';
import { TranslateModule } from '@ngx-translate/core';
import { HistoryComponent } from '@shared/component/history/history.component';
import { AgentsService } from '@pages/admin-pvch/agent-repository/agents/services/agents.service';
import { ExercisesService } from '../../services/exercises.service';

interface DropdownOption {
  name: string;
  value: string;
}

export type AgentFormMode = 'add' | 'edit' | 'view';

@Component({
  selector: 'app-update-agent',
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
  styleUrls: ['./update-agent.component.scss'],
  templateUrl: './update-agent.component.html',
})
export class UpdateAgentComponent implements OnInit {
  campaignId: string;
  exerciseYear: string;
  @Input() mode: AgentFormMode = 'add';

  agentForm: FormGroup;
  isSaving = false;
  today = new Date();

  situationsFamiliales: DropdownOption[] = [
    { name: 'Célibataire', value: 'C' },
    { name: 'Marié(e)', value: 'M' },
    { name: 'Divorcé(e)', value: 'D' },
    { name: 'Veuf/Veuve', value: 'V' }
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
  agentDetails: any;
  private readonly destroy$ = new Subject<void>();

  private exercisesService = inject(ExercisesService);
  isLoading: boolean = true;

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private agentsService: AgentsService,
    private router: Router,
    private titleService: Title,
    private title: Title,
    private route: ActivatedRoute,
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
    if (url.includes('/edit')) {
      this.mode = 'edit';
    } else if (url.includes('/view')) {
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
      firstName: [''],
      lastName: [''],
      employeeId: [''],
      birthDate: [''],
      email: ['', [Validators.required, Validators.email]],
      maritalStatus: [''],
      gender: [''],
      civility: [''],

      entryDate: [''],
      positionStartDate: [''],

      classificationCode: [''],
      contractType: [''],
      categoryCode: [''],
      categoryEntryDate: [''],

      directionCode: [''],

      organizationalEntityCode: [''],

      positionCode: [''],
      campaignId: ['', [Validators.required]],
      nPlusOneId: ['', [Validators.required]],
      nPlusTwoId: ['', [Validators.required]],

      directorId: ['', [Validators.required]],
      respStructId: ['', [Validators.required]],
      // casRh: ['', [Validators.required]],

      reasonForNotEvaluated: ['', [Validators.required]],
      hasEvaluated: [null, [Validators.required]],
      hasManagement: [''],
    });

    if (this.mode === 'view') {
      this.agentForm.disable();
    }
  }

  private loadAgentData(): void {
  this.campaignId = this.route.snapshot.paramMap.get('campaignId') as string;
  this.exerciseYear = this.route.snapshot.paramMap.get('exerciseYear') as string;
  const agentId = this.route.snapshot.paramMap.get('agentId') as string;

  const payload = { campaignId: this.campaignId, employeeId: agentId };

  this.exercisesService.DetailsAgent(payload).subscribe({
    next: (data: any) => {
      console.log('loadAgentData', data);
      this.agentDetails = data.data;

      if (!data || data.error !== false || !data.data) {
        console.warn('Aucune donnée disponible pour cet agent.');
        return;
      }

      const agent = data.data;
      const employee = agent.employee || {};

      const patchIfExists = (controlName: string, value: any) => {
        if (value !== undefined && value !== null) {
          this.agentForm.get(controlName)?.patchValue(value);
        }
      };

      patchIfExists('campaignId', this.campaignId);
      patchIfExists('employeeId', agentId);
      patchIfExists('directorId', agent.directorId);
      patchIfExists('respStructId', agent.respStructId);
      patchIfExists('nPlusTwoId', agent.nPlusTwoId);
      patchIfExists('nPlusOneId', agent.nPlusOneId);
      patchIfExists('firstName', employee.firstName);
      patchIfExists('lastName', employee.lastName);
      patchIfExists('birthDate', agent.birthDate);
      patchIfExists('email', agent.email);
      patchIfExists('maritalStatus', agent.maritalStatus);
      patchIfExists('gender', agent.gender);
      patchIfExists('civility', agent.civility);
      patchIfExists('hasManagement', agent.hasManagement);

      patchIfExists('hasEvaluated', !!agent.hasEvaluated);

      patchIfExists('reasonForNotEvaluated', agent.reasonForNotEvaluated);
    },
    error: (err: any) => {
      console.error('Erreur de requête', err);
      this.isSaving = false;
    },
  });
}

  onSubmit(): void {
    if (this.agentForm.valid) {
      const payload = this.agentForm.getRawValue();
      this.exercisesService.UpdateAgent(payload).subscribe({
        next: (result: any) => {
          if (result.error === false) {
            this.notificationService.success(result.message);
            this.onCancel();
            this.isSaving = false;

          }
        },
        error: (err: any) => {
          console.error('Erreur de requête', err);
          this.isSaving = false;
        }
      });
    } else {
      this.notificationService.error('Veuillez corriger les erreurs dans le formulaire.');

      Object.keys(this.agentForm.controls).forEach(key => {
        const control = this.agentForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    try {
      this.router.navigate([`/campaign/exercises/${this.exerciseYear}/${this.campaignId}`]);
    } catch (error) {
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
  get respStructId() { return this.agentForm.get('respStructId'); }
  get nPlus1Control() { return this.agentForm.get('nPlusOneId'); }
  get nPlus2Control() { return this.agentForm.get('nPlusTwoId'); }
  get reasonForNotEvaluated() { return this.agentForm.get('reasonForNotEvaluated'); }

  get isAddMode(): boolean { return this.mode === 'add'; }
  get isEditMode(): boolean { return this.mode === 'edit'; }
  get isViewMode(): boolean { return this.mode === 'view'; }
  get isFormDisabled(): boolean { return this.mode === 'view'; }

  getDropdownDisplayValue(value: string, options: DropdownOption[]): string {
    const option = options.find(opt => opt.value === value);
    return option ? option.name : value || '';
  }
}
