import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { NotificationService } from '@core/services/notification.service';

interface DropdownOption {
  name: string;
  value: string;
}

@Component({
  selector: 'app-agent-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CalendarModule,
    DropdownModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule
  ],
  templateUrl: './agent-form.component.html',
  styleUrls: ['./agent-form.component.scss']
})
export class AgentFormComponent implements OnInit {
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
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.setupFormDependencies();
  }

  private initForm(): void {
    this.agentForm = this.fb.group({
      // Section 1 - Informations Personnelles
      nom: ['', [Validators.required]],
      prenoms: ['', [Validators.required]],
      matricule: [''],
      dateNaissance: [''],
      email: ['', [Validators.email]],
      situationFamiliale: [''],
      sexe: [''],

      // Section 2 - Informations Professionnelles
      dateEmbauche: [''],
      datePoste: [''],
      classification: [''],
      typeContrat: [''],
      categorie: [''],
      debutCategorie: [''],
      direction: [''],
      structure: [''],
      emploi: [''],
      poste: [''],

      // Section 3 - Informations évaluation EIA
      typeAgent: [''],
      agentAEvaluer: [''],
      nPlus1: [''],
      nPlus2: [''],
      indicateurRH: ['']
    });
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

  // Validateur personnalisé pour les dates non futures
  private isDateNotFuture(control: any): { [key: string]: any } | null {
    if (!control.value) return null;
    
    const selectedDate = new Date(control.value);
    if (selectedDate > this.today) {
      return { 'futureDate': true };
    }
    return null;
  }

  // Validateur personnalisé pour les dates ≤ aujourd'hui
  private isDateNotFutureOrToday(control: any): { [key: string]: any } | null {
    if (!control.value) return null;
    
    const selectedDate = new Date(control.value);
    if (selectedDate > this.today) {
      return { 'futureDate': true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.agentForm.valid) {
      this.isSaving = true;
      
      // Simuler un délai de sauvegarde
      setTimeout(() => {
        console.log('Formulaire soumis:', this.agentForm.value);
        
        this.isSaving = false;
        this.notificationService.success('Agent ajouté avec succès!');
        
        // Réinitialiser le formulaire
        this.agentForm.reset();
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

  // Getters pour faciliter l'accès aux contrôles du formulaire
  get nom() { return this.agentForm.get('nom'); }
  get prenoms() { return this.agentForm.get('prenoms'); }
  get email() { return this.agentForm.get('email'); }
  get dateNaissance() { return this.agentForm.get('dateNaissance'); }
  get dateEmbauche() { return this.agentForm.get('dateEmbauche'); }
  get datePoste() { return this.agentForm.get('datePoste'); }
  get debutCategorie() { return this.agentForm.get('debutCategorie'); }
  get direction() { return this.agentForm.get('direction'); }
  get structure() { return this.agentForm.get('structure'); }
  get emploi() { return this.agentForm.get('emploi'); }
  get poste() { return this.agentForm.get('poste'); }
  get typeAgent() { return this.agentForm.get('typeAgent'); }
  get agentAEvaluer() { return this.agentForm.get('agentAEvaluer'); }
}
