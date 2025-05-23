import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
} from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule } from 'primeng/fileupload';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { RadioButtonModule } from 'primeng/radiobutton';
import { OverlayPanelModule } from 'primeng/overlaypanel';

interface OKR {
  id: number;
  description: string;
}

interface EvaluationCriteria {
  valeur: number;
  indicateur: string;
  libelle: string;
}

@Component({
  selector: 'app-objective-details-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    InputTextareaModule,
    ButtonModule,
    FileUploadModule,
    DropdownModule,
    CalendarModule,
    RadioButtonModule,
    OverlayPanelModule,
  ],
  template: ``,
  styleUrl: './objective-details-modal.component.scss',
})
export class ObjectiveDetailsModalComponent implements OnInit {
  @Input() visible = false;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  objectiveForm: FormGroup;
  selectedFile: File | null = null;
  overlayContent = '';

  // Données fictives
  agentInfo = {
    matricule: '977',
    nomComplet: 'OUATTARA Kofingué Abdoulaye',
    email: 'akouattara@lonaci.ci',
  };

  evaluatorInfo = {
    matricule: '1206',
    nomComplet: 'KOUASSI Pierre Alain',
    email: 'pakouassi@lonaci.ci',
  };

  reviewerInfo = {
    matricule: '1206',
    nomComplet: 'KOUASSI Pierre Alain',
    email: 'pakouassi@lonaci.ci',
  };

  statusInfo = {
    fixe: '2025-03-04 09:31:34',
    revu: '2025-03-07 13:49:16',
    accepte: '- : -',
    valide: '- : -',
  };

  missionOptions = [
    { label: 'MISSION FINANCIERE - Gestion budgétaire', value: 'fin_001' },
    { label: 'MISSION COMMERCIALE - Développement clientèle', value: 'com_001' },
    { label: 'MISSION TECHNIQUE - Maintenance systèmes', value: 'tech_001' },
    { label: 'MISSION RH - Recrutement et formation', value: 'rh_001' },
  ];

  evaluationCriteria: EvaluationCriteria[] = [
    { valeur: 1, indicateur: '50%', libelle: "NON ATTEINT : N'A PAS ATTEINT L'OBJECTIF CONVENU" },
    { valeur: 2, indicateur: '60%', libelle: 'PARTIELLEMENT ATTEINT : DAVANTAGE EST ATTENDU' },
    {
      valeur: 3,
      indicateur: '65%',
      libelle:
        'ATTENTES ATTEINTES / OBJECTIFS ATTEINTS : DANS LES LIMITES DES CONTRAINTES DE CONFORMITÉ',
    },
    { valeur: 4, indicateur: '90%', libelle: 'RÉALISÉ PLUS QUE PRÉVU' },
    { valeur: 5, indicateur: '100%', libelle: 'DÉPASSE LES OBJECTIFS, EXTRA ORDINAIRE' },
  ];

  acceptationCommentaire = '';
  validationCommentaire = '';
  approbationCommentaire = '';
  contratValide = 'oui';
  contratApprouve = '';

  constructor(private fb: FormBuilder) {
    this.objectiveForm = this.initForm();
  }

  ngOnInit() {
    // Pré-remplir avec des données d'exemple
    this.objectiveForm.patchValue({
      rubrique: 'FINANCIER',
      codeMission: 'fin_001',
      code: '2024-0977-CO-FI-07',
      challenge: 'Améliorer la performance commerciale de 15%',
      description:
        "S'assurer de la visite effective et efficiente des PDVs (15 PDVs visités par coordinateur)",
      cible: '65% des PDVs de son territoire visités',
      indicateur: '% des PDVs de son territoire visités',
    });
  }

  private initForm(): FormGroup {
    return this.fb.group({
      rubrique: ['', Validators.required],
      codeMission: ['', Validators.required],
      code: ['', Validators.required],
      challenge: [''],
      description: ['', Validators.required],
      cible: ['', Validators.required],
      indicateur: ['', Validators.required],
      okrs: this.fb.array([this.createOKRFormGroup()]),
    });
  }

  private createOKRFormGroup(): FormGroup {
    return this.fb.group({
      description: ['', Validators.required],
    });
  }

  get okrFormArray(): FormArray {
    return this.objectiveForm.get('okrs') as FormArray;
  }

  addOKR(): void {
    if (this.okrFormArray.length < 5) {
      this.okrFormArray.push(this.createOKRFormGroup());
    }
  }

  removeOKR(index: number): void {
    if (this.okrFormArray.length > 1) {
      this.okrFormArray.removeAt(index);
    }
  }

  onFileSelect(event: any): void {
    this.selectedFile = event.target.files[0];
  }

  removeFile(): void {
    this.selectedFile = null;
  }

  openDetails(content: string, overlayPanel: any): void {
    this.overlayContent = content || 'Aucun contenu disponible';
    overlayPanel.show(event);
  }

  accepterObjectif(): void {
    console.log('Objectif accepté');
  }

  enregistrer(): void {
    this.onSave();
  }

  retirer(): void {
    console.log('Objectif retiré');
    this.close.emit();
  }

  onSave(): void {
    if (this.objectiveForm.valid) {
      const formData = {
        ...this.objectiveForm.value,
        evaluationCriteria: this.evaluationCriteria,
        acceptationCommentaire: this.acceptationCommentaire,
        validationCommentaire: this.validationCommentaire,
        approbationCommentaire: this.approbationCommentaire,
        contratValide: this.contratValide,
        contratApprouve: this.contratApprouve,
        document: this.selectedFile,
      };
      this.save.emit(formData);
    }
  }
}
