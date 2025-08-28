import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { NotificationService } from '@core/services/notification.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';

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
  @Input() agentData?: any; // Données de l'agent pour édition/visualisation
  
  agentForm: FormGroup;
  isSaving = false;
  today = new Date();

  // Options pour les dropdowns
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

  classifications: DropdownOption[] = [
    { name: 'Cadre', value: 'cadre' },
    { name: 'Agent Maîtrise', value: 'agent_maitrise' },
    { name: 'Ouvrier Employé', value: 'ouvrier_employe' }
  ];

  typesContrat: DropdownOption[] = [
    { name: 'CDI', value: 'CDI' },
    { name: 'CDD', value: 'CDD' },
    { name: 'DI', value: 'DI' },
    { name: 'Stage', value: 'stage' }
  ];

  categories: DropdownOption[] = [
    { name: '13A', value: '13A' },
    { name: '13B', value: '13B' },
    { name: '13C', value: '13C' },
    { name: '14A', value: '14A' },
    { name: '14B', value: '14B' },
    { name: '14C', value: '14C' },
    { name: '15A', value: '15A' },
    { name: '15B', value: '15B' },
    { name: '15C', value: '15C' },
    { name: '16A', value: '16A' },
    { name: '16B', value: '16B' },
    { name: '16C', value: '16C' }
  ];

  directions: DropdownOption[] = [
    { name: 'Direction Générale', value: 'direction_generale' },
    { name: 'Ressources Humaines', value: 'ressources_humaines' },
    { name: 'Finance', value: 'finance' },
    { name: 'Marketing', value: 'marketing' },
    { name: 'Production', value: 'production' }
  ];

  structures: DropdownOption[] = [
    { name: 'MCONT', value: 'MCONT' },
    { name: 'MTERM', value: 'MTERM' },
    { name: 'DRHA', value: 'DRHA' },
    { name: 'FORM', value: 'FORM' }
  ];

  emplois: DropdownOption[] = [
    { name: 'Emploi 1', value: 'emploi_1' },
    { name: 'Emploi 2', value: 'emploi_2' },
    { name: 'Emploi 3', value: 'emploi_3' }
  ];

  postes: DropdownOption[] = [
    { name: 'Poste 1', value: 'poste_1' },
    { name: 'Poste 2', value: 'poste_2' },
    { name: 'Poste 3', value: 'poste_3' }
  ];

  typesAgent: DropdownOption[] = [
    { name: 'Type 1', value: 'type_1' },
    { name: 'Type 2', value: 'type_2' },
    { name: 'Type 3', value: 'type_3' }
  ];

  agentsAEvaluer: DropdownOption[] = [
    { name: 'Oui', value: 'oui' },
    { name: 'Non', value: 'non' }
  ];

  nPlus1: DropdownOption[] = [
    { name: 'N+1 Option 1', value: 'n1_1' },
    { name: 'N+1 Option 2', value: 'n1_2' }
  ];

  nPlus2: DropdownOption[] = [
    { name: 'N+2 Option 1', value: 'n2_1' },
    { name: 'N+2 Option 2', value: 'n2_2' }
  ];

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute,
    private titleService: Title
  ) {}

  ngOnInit(): void {
    this.detectModeFromUrl();
    this.setPageTitle();
    this.initForm();
    this.setupFormDependencies();
    
    if (this.mode === 'edit' || this.mode === 'view') {
      this.loadAgentData();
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

  private initForm(): void {
    this.agentForm = this.fb.group({
      // Section 1 - Informations Personnelles
      nom: ['', [Validators.required]],
      prenoms: ['', [Validators.required]],
      matricule: ['', [Validators.required]],
      dateNaissance: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      situationFamiliale: ['', [Validators.required]],
      sexe: ['', [Validators.required]],

      // Section 2 - Informations Professionnelles
      dateEmbauche: ['', [Validators.required]],
      datePoste: ['', [Validators.required]],
      classification: ['', [Validators.required]],
      typeContrat: ['', [Validators.required]],
      categorie: ['', [Validators.required]],
      debutCategorie: ['', [Validators.required]],
      direction: ['', [Validators.required]],
      structure: ['', [Validators.required]],
      emploi: ['', [Validators.required]],
      poste: ['', [Validators.required]],

      // Section 3 - Informations évaluation EIA
      typeAgent: ['', [Validators.required]],
      agentAEvaluer: ['', [Validators.required]],
      nPlus1: ['', [Validators.required]],
      nPlus2: ['', [Validators.required]],
      indicateurRH: ['', [Validators.required]]
    });

    // Désactiver le formulaire en mode visualisation
    if (this.mode === 'view') {
      this.agentForm.disable();
    }
  }

  private loadAgentData(): void {
    // Récupérer l'ID depuis l'URL
    const urlParts = this.router.url.split('/');
    const agentId = urlParts[urlParts.length - 1];
    
    if (agentId && agentId !== 'add') {
      // TODO: Récupérer les données de l'agent depuis un service
      // Pour l'instant, on simule avec des données mock
      this.loadMockAgentData(agentId);
    }
  }

  private loadMockAgentData(agentId: string): void {
    // Simulation de données d'agent pour la démo
    // En production, cela viendrait d'un service API
    const mockAgents: { [key: string]: any } = {
      '123': {
        nom: 'BOUADI',
        prenoms: 'JOSEPH',
        matricule: '1493',
        dateNaissance: '1985-03-15',
        email: 'joseph.bouadi@entreprise.com',
        situationFamiliale: 'marie',
        sexe: 'M',
        dateEmbauche: '2010-06-01',
        datePoste: '2015-09-01',
        classification: 'cadre',
        typeContrat: 'CDI',
        categorie: '15A',
        debutCategorie: '2015-09-01',
        direction: 'ressources_humaines',
        structure: 'DRHA',
        emploi: 'emploi_1',
        poste: 'poste_1',
        typeAgent: 'type_1',
        agentAEvaluer: 'oui',
        nPlus1: 'n1_1',
        nPlus2: 'n2_1',
        indicateurRH: 'Agent performant avec un bon potentiel d\'évolution.'
      },
      '456': {
        nom: 'MARTIN',
        prenoms: 'MARIE',
        matricule: '2789',
        dateNaissance: '1990-07-22',
        email: 'marie.martin@entreprise.com',
        situationFamiliale: 'celibataire',
        sexe: 'F',
        dateEmbauche: '2015-03-10',
        datePoste: '2018-11-15',
        classification: 'agent',
        typeContrat: 'CDI',
        categorie: '12B',
        debutCategorie: '2018-11-15',
        direction: 'informatique',
        structure: 'DSI',
        emploi: 'emploi_2',
        poste: 'poste_2',
        typeAgent: 'type_2',
        agentAEvaluer: 'non',
        nPlus1: 'n1_2',
        nPlus2: 'n2_2',
        indicateurRH: 'Agent compétent dans son domaine technique.'
      },
      '789': {
        nom: 'DUBOIS',
        prenoms: 'PIERRE',
        matricule: '3456',
        dateNaissance: '1982-12-05',
        email: 'pierre.dubois@entreprise.com',
        situationFamiliale: 'marie',
        sexe: 'M',
        dateEmbauche: '2008-09-01',
        datePoste: '2012-06-01',
        classification: 'cadre',
        typeContrat: 'CDI',
        categorie: '16A',
        debutCategorie: '2012-06-01',
        direction: 'commerciale',
        structure: 'DCO',
        emploi: 'emploi_3',
        poste: 'poste_3',
        typeAgent: 'type_1',
        agentAEvaluer: 'oui',
        nPlus1: 'n1_1',
        nPlus2: 'n2_1',
        indicateurRH: 'Excellent commercial avec de très bons résultats.'
      }
    };
    
    // Récupérer les données de l'agent selon l'ID
    const mockAgent = mockAgents[agentId] || mockAgents['123']; // Fallback sur le premier agent
    
    // Stocker les données pour l'affichage dans le header
    this.agentData = mockAgent;
    
    // Patcher le formulaire avec les données
    this.agentForm.patchValue(mockAgent);
  }

  private setupFormDependencies(): void {
    // Structure désactivée tant que Direction vide
    this.agentForm.get('direction')?.valueChanges.subscribe(direction => {
      const structureControl = this.agentForm.get('structure');
      if (direction) {
        structureControl?.enable();
      } else {
        structureControl?.disable();
        structureControl?.setValue('');
      }
    });

    // Poste désactivé tant que Emploi vide
    this.agentForm.get('emploi')?.valueChanges.subscribe(emploi => {
      const posteControl = this.agentForm.get('poste');
      if (emploi) {
        posteControl?.enable();
      } else {
        posteControl?.disable();
        posteControl?.setValue('');
      }
    });
  }

  onSubmit(): void {
    if (this.agentForm.valid) {
      this.isSaving = true;
      
      // Simuler un délai de sauvegarde
      setTimeout(() => {
        console.log('Formulaire soumis:', this.agentForm.value);
        
        this.isSaving = false;
        
        if (this.mode === 'add') {
          this.notificationService.success('Agent ajouté avec succès!');
        } else if (this.mode === 'edit') {
          this.notificationService.success('Agent modifié avec succès!');
        }
        
        // Rediriger vers la liste des agents après succès
        setTimeout(() => {
          this.router.navigate(['../'], { relativeTo: this.route });
        }, 1500);
      }, 2000);
    } else {
      this.notificationService.error('Veuillez corriger les erreurs dans le formulaire.');
      
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.agentForm.controls).forEach(key => {
        const control = this.agentForm.get(key);
        control?.markAsTouched();
      });
    }
  }

  // Retourner à la liste des agents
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

  // Getters pour faciliter l'accès aux contrôles du formulaire
  get nom() { return this.agentForm.get('nom'); }
  get prenoms() { return this.agentForm.get('prenoms'); }
  get matricule() { return this.agentForm.get('matricule'); }
  get dateNaissance() { return this.agentForm.get('dateNaissance'); }
  get email() { return this.agentForm.get('email'); }
  get situationFamiliale() { return this.agentForm.get('situationFamiliale'); }
  get sexe() { return this.agentForm.get('sexe'); }
  get dateEmbauche() { return this.agentForm.get('dateEmbauche'); }
  get datePoste() { return this.agentForm.get('datePoste'); }
  get classification() { return this.agentForm.get('classification'); }
  get typeContrat() { return this.agentForm.get('typeContrat'); }
  get categorie() { return this.agentForm.get('categorie'); }
  get debutCategorie() { return this.agentForm.get('debutCategorie'); }
  get direction() { return this.agentForm.get('direction'); }
  get structure() { return this.agentForm.get('structure'); }
  get emploi() { return this.agentForm.get('emploi'); }
  get poste() { return this.agentForm.get('poste'); }
  get typeAgent() { return this.agentForm.get('typeAgent'); }
  get agentAEvaluer() { return this.agentForm.get('agentAEvaluer'); }
  get nPlus1Control() { return this.agentForm.get('nPlus1'); }
  get nPlus2Control() { return this.agentForm.get('nPlus2'); }
  get indicateurRH() { return this.agentForm.get('indicateurRH'); }

  // Getters pour les modes
  get isAddMode(): boolean { return this.mode === 'add'; }
  get isEditMode(): boolean { return this.mode === 'edit'; }
  get isViewMode(): boolean { return this.mode === 'view'; }
  get isFormDisabled(): boolean { return this.mode === 'view'; }

  // Méthode pour obtenir la valeur affichée d'un dropdown
  getDropdownDisplayValue(value: string, options: DropdownOption[]): string {
    const option = options.find(opt => opt.value === value);
    return option ? option.name : value || '';
  }
}
