import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { NotificationService } from '@core/services/notification.service';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AgentsService } from '../services/agents.service';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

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
    ButtonModule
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

  sexes: DropdownOption[] = [
    { name: 'Masculin', value: 'M' },
    { name: 'Féminin', value: 'F' }
  ];

  typesContrat: DropdownOption[] = [
    { name: 'CDI', value: 'CDI' },
    { name: 'CDD', value: 'CDD' },
    { name: 'DI', value: 'DI' },
    { name: 'Stage', value: 'stage' }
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

  private readonly destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private agentsService: AgentsService,
    private router: Router,
    private titleService: Title
  ) { }


  ngOnInit(): void {
    console.log('AddAgentComponent - ngOnInit()', this.agentData);
    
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
    this.agentsService.fetchStructures();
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
    if (url.includes('/edit/')) {
      this.mode = 'edit';
    } else if (url.includes('/view/')) {
      this.mode = 'view';
    } else {
      this.mode = 'add';
    }
  }

  private setupStructureManagers(): void {
    this.agentForm.get('directeur')?.valueChanges
            .pipe(
                debounceTime(300),
                takeUntil(this.destroy$),
                distinctUntilChanged((prev, curr) => prev === curr)
            )
            .subscribe((directorId: any) => {
                this.agentsService.fetchStructureManagers(directorId);
            });
  }

  private initForm(): void {
    this.agentForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      matricule: ['', [Validators.required]],
      birthDate: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      maritalStatus: ['', [Validators.required]],
      gender: ['', [Validators.required]],

      // non doc
      dateEmbauche: ['', [Validators.required]],
      datePoste: ['', [Validators.required]],

      classification: ['', [Validators.required]],
      contractType: ['', [Validators.required]],
      categoryCode: ['', [Validators.required]],
      categoryEntryDate: ['', [Validators.required]],

      //   non
      positionName: ['', [Validators.required]],
      entiteOrganisationnelle: ['', [Validators.required]],
      codePoste: ['', [Validators.required]],   
      directeur: ['', [Validators.required]],
      responsableStructure: ['', [Validators.required]],
      matriculeNPlusUn: ['', [Validators.required]],
      matriculeNPlusDeux: ['', [Validators.required]],
      casRh: ['', [Validators.required]],

    });

    if (this.mode === 'view') {
      this.agentForm.disable();
    }
  }

  private loadAgentData(): void {
    const urlParts = this.router.url.split('/');
    const agentId = urlParts[urlParts.length - 1];

    if (agentId && agentId !== 'add') {
      // TODO: Récupérer les données de l'agent depuis un service
      this.loadMockAgentData(agentId);
    }
  }

  private loadMockAgentData(agentId: string): void {
    const mockAgents: { [key: string]: any } = {
      '123': {
        nom: 'BOUADI',
        lastName: 'JOSEPH',
        matricule: '1493',
        birthDate: '1985-03-15',
        email: 'joseph.bouadi@entreprise.com',
        maritalStatus: 'marie',
        gender: 'M',
        dateEmbauche: '2010-06-01',
        datePoste: '2015-09-01',
        classification: 'cadre',
        contractType: 'CDI',
        categoryCode: '15A',
        categoryEntryDate: '2015-09-01',
        positionName: 'ressources_humaines',
        structure: 'DRHA',
        emploi: 'emploi_1',
        codePoste: 'poste_1',
        directeur: 'type_1',
        responsableStructure: 'oui',
        matriculeNPlusUn: 'n1_1',
        matriculeNPlusDeux: 'n2_1',
        casRh: 'Agent performant avec un bon potentiel d\'évolution.'
      },
      '456': {
        nom: 'MARTIN',
        lastName: 'MARIE',
        matricule: '2789',
        birthDate: '1990-07-22',
        email: 'marie.martin@entreprise.com',
        maritalStatus: 'celibataire',
        gender: 'F',
        dateEmbauche: '2015-03-10',
        datePoste: '2018-11-15',
        classification: 'agent',
        contractType: 'CDI',
        categoryCode: '12B',
        categoryEntryDate: '2018-11-15',
        positionName: 'informatique',
        structure: 'DSI',
        emploi: 'emploi_2',
        poste: 'poste_2',
        directeur: 'type_2',
        responsableStructure: 'non',
        matriculeNPlusUn: 'n1_2',
        matriculeNPlusDeux: 'n2_2',
        casRh: 'Agent compétent dans son domaine technique.'
      },
      '789': {
        nom: 'DUBOIS',
        lastName: 'PIERRE',
        matricule: '3456',
        birthDate: '1982-12-05',
        email: 'pierre.dubois@entreprise.com',
        maritalStatus: 'marie',
        gender: 'M',
        dateEmbauche: '2008-09-01',
        datePoste: '2012-06-01',
        classification: 'cadre',
        contractType: 'CDI',
        categoryCode: '16A',
        categoryEntryDate: '2012-06-01',
        positionName: 'commerciale',
        structure: 'DCO',
        emploi: 'emploi_3',
        poste: 'poste_3',
        directeur: 'type_1',
        responsableStructure: 'oui',
        matriculeNPlusUn: 'n1_1',
        matriculeNPlusDeux: 'n2_1',
        casRh: 'Excellent commercial avec de très bons résultats.'
      }
    };

    // Récupérer les données de l'agent selon l'ID
    const mockAgent = mockAgents[agentId] || mockAgents['123']; // Fallback sur le premier agent

    // Stocker les données pour l'affichage dans le header
    this.agentData = mockAgent;

    // Patcher le formulaire avec les données
    this.agentForm.patchValue(mockAgent);
  }

  onSubmit(): void {
    console.log('onSubmit() appelé', this.agentForm.value);
    
    if (this.agentForm.valid) {
      console.log('Agent soumis:', this.agentForm.value);
      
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
    console.log('onCancel() appelé - Retour à la liste des agents');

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
  get matricule() { return this.agentForm.get('matricule'); }
  get birthDate() { return this.agentForm.get('birthDate'); }
  get email() { return this.agentForm.get('email'); }
  get maritalStatus() { return this.agentForm.get('maritalStatus'); }
  get gender() { return this.agentForm.get('gender'); }
//non doc
  get dateEmbauche() { return this.agentForm.get('dateEmbauche'); }
  get datePoste() { return this.agentForm.get('datePoste'); }

  get classification() { return this.agentForm.get('classification'); }
  get contractType() { return this.agentForm.get('contractType'); }
  get categoryCode() { return this.agentForm.get('categoryCode'); }
  get categoryEntryDate() { return this.agentForm.get('categoryEntryDate'); }
  // non doc
  get positionName() { return this.agentForm.get('positionName'); }
  get entiteOrganisationnelle() { return this.agentForm.get('entiteOrganisationnelle'); }
  get codePoste() { return this.agentForm.get('codePoste'); }
  get directeur() { return this.agentForm.get('directeur'); }
  get responsableStructure() { return this.agentForm.get('responsableStructure'); }
  get nPlus1Control() { return this.agentForm.get('matriculeNPlusUn'); }
  get nPlus2Control() { return this.agentForm.get('matriculeNPlusDeux'); }
  get casRh() { return this.agentForm.get('casRh'); }

  // Getters pour les modes
  get isAddMode(): boolean { return this.mode === 'add'; }
  get isEditMode(): boolean { return this.mode === 'edit'; }
  get isViewMode(): boolean { return this.mode === 'view'; }
  get isFormDisabled(): boolean { return this.mode === 'view'; }

  getDropdownDisplayValue(value: string, options: DropdownOption[]): string {
    const option = options.find(opt => opt.value === value);
    return option ? option.name : value || '';
  }
}
