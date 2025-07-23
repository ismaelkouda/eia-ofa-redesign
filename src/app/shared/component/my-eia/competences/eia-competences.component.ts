import { Component, Input, OnInit, Output, EventEmitter, DoCheck } from '@angular/core';
import { CompetenceEvaluationUseCase } from '@application/use-cases/competences/competence-evaluation.usecase';
import { FormsModule } from '@angular/forms';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { SkillLevel, EvaluationSkill } from '@domain/models/competence.model';

@Component({
  selector: 'app-eia-competences',
    template: `
    <div class="competences-header">
      <div class="competences-title">EVALUATION DES COMPETENCES REQUISES DU POSTE</div>
      @if (!isViewOnly && showFetchButton && typeSheet !== 'simulated' && (isSimulated || isSubmitted)) {
        <button 
          class="recover-data-btn"
          (click)="openRecoverCompetencesModal()"
          [disabled]="isLoadingRecoverData">
          <i class="pi pi-download"></i>
          <span>Récupérer les données</span>
        </button>
      }
    </div>
    
    @if (isLoading) {
      <div class="skeleton-loader">
        <table class="competences-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Code</th>
              <th>Intitulé</th>
              <th>Niveau maîtrise requis</th>
              <th>Niveau réel maîtrise</th>
            </tr>
          </thead>
          <tbody>
            @for (item of [1,2,3,4,5]; track item) {
              <tr>
                <td><div class="skeleton-item skeleton-number"></div></td>
                <td><div class="skeleton-item skeleton-code"></div></td>
                <td><div class="skeleton-item skeleton-text"></div></td>
                <td><div class="skeleton-item skeleton-level"></div></td>
                <td><div class="skeleton-item skeleton-select"></div></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <table class="competences-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Code</th>
            <th>Intitulé</th>
            <th>Niveau maîtrise requis</th>
            <th>Niveau réel maîtrise</th>
          </tr>
        </thead>
        <tbody>
          @if (!competences || competences.length === 0) {
            <tr>
              <td colspan="5" class="text-center"><app-empty-data></app-empty-data></td>
            </tr>
          } @else {
            @for (comp of competences; track comp.requiredLevel.requiredLevelId) {
              <tr>
                <td class="readonly">{{ competences.indexOf(comp) + 1 }}</td>
                <td class="readonly">{{ comp.requiredLevel.skillCode }}</td>
                <td class="readonly">{{ comp.requiredLevel.skillLabel }}</td>
                <td class="readonly">{{ comp.requiredLevel.requiredLevelLabel }}</td>
                <td>
                  @if (competenceLevels.length > 0) {
                    <select class="competence-select" 
                            [(ngModel)]="comp.realLevelCode"
                            [disabled]="isViewOnly">
                      <option value="" disabled>Sélectionner un niveau</option>
                      @for (level of competenceLevels; track level.id) {
                        <option [value]="level.code">{{ level.name }}</option>
                      }
                    </select>
                  }
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    }
    
    <!-- Modal de récupération des compétences -->
    @if (showRecoverCompetencesModal) {
      <div class="modal-overlay" (click)="closeRecoverCompetencesModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Récupérer les données de compétences</h3>
            <button class="modal-close" (click)="closeRecoverCompetencesModal()">
              <i class="pi pi-times"></i>
            </button>
          </div>
          
          <div class="modal-body">
            <p>Choisissez la source des données de compétences à récupérer :</p>
            
            <div class="recover-options">
              @if (isSubmitted) {
                <button 
                  class="recover-option" 
                  (click)="recoverCompetencesData('submitted')"
                  [disabled]="isLoadingRecoverData">
                  <i class="pi pi-user"></i>
                  <div class="option-content">
                    <h4>Auto-évaluation</h4>
                    <p>Récupérer les données de l'auto-évaluation de l'agent</p>
                  </div>
                </button>
              }
              
              @if (isSimulated) {
                <button 
                  class="recover-option" 
                  (click)="recoverCompetencesData('simulated')"
                  [disabled]="isLoadingRecoverData">
                  <i class="pi pi-play"></i>
                  <div class="option-content">
                    <h4>Simulation</h4>
                    <p>Récupérer les données de votre simulation précédente</p>
                  </div>
                </button>
              }
            </div>
          </div>
          
          <div class="modal-footer">
            <button class="modal-cancel" (click)="closeRecoverCompetencesModal()">
              Annuler
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrls: ['./eia-competences.component.scss'],
  standalone: true,
  imports: [FormsModule, EmptyDataComponent]
})
export class EiaCompetencesComponent implements OnInit, DoCheck {
  @Input() competences: EvaluationSkill[] = [];
  @Input() showFetchButton: boolean = true;
  @Input() isLoading: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false; // Nouvelle propriété pour le mode visualisation
  @Input() isSimulated: boolean = false; // Nouvelle propriété pour savoir si c'est une simulation
  @Input() isSubmitted: boolean = false; // Nouvelle propriété pour savoir si c'est soumis
  @Input() isLoadingRecoverData: boolean = false; // Nouvelle propriété pour l'état de chargement
  
  competenceLevels: SkillLevel[] = [];
  showRecoverCompetencesModal = false; // Nouvelle propriété pour contrôler l'affichage du modal
  
  @Output() selectionChange = new EventEmitter<boolean>();
  @Output() recoverCompetencesRequested = new EventEmitter<'submitted' | 'simulated'>(); // Nouveau output

  constructor(
    private competenceEvaluationUseCase: CompetenceEvaluationUseCase
  ) {}

  ngOnInit() {
    console.log('EiaCompetencesComponent - typeSheet reçu:', this.typeSheet);
    console.log('EiaCompetencesComponent - isSimulated:', this.isSimulated);
    console.log('EiaCompetencesComponent - isSubmitted:', this.isSubmitted);
    console.log('EiaCompetencesComponent - showFetchButton:', this.showFetchButton);
    console.log('EiaCompetencesComponent - isViewOnly:', this.isViewOnly);
    this.fetchCompetenceLevels();
  }

  ngDoCheck() {
    this.selectionChange.emit(this.allSelected());
  }

  fetchCompetenceLevels() {
    this.competenceEvaluationUseCase.getSkillLevels().subscribe((levels: SkillLevel[]) => {
      this.competenceLevels = levels;
    });
  }

  fetchCompetences() {
    // Désactiver la récupération en mode visualisation
    if (this.isViewOnly) {
      return;
    }
    if (!this.eiaNumber) {
      return;
    }
    this.competenceEvaluationUseCase.getEvaluationSkills(this.eiaNumber, this.typeSheet).subscribe({
      next: (response) => {
        this.competences = response;
      },
      error: (error) => {
      }
    });
  }

  allSelected(): boolean {
    return this.competences.length > 0 && this.competences.every(c => c.realLevelCode && c.realLevelCode.trim() !== '');
  }

  saveCompetences() {
    // Simulate sending data to server
    console.log('Compétences à enregistrer:', this.competences);
    // You can call a usecase here if needed
  }
  
  // Nouvelles méthodes pour le modal
  openRecoverCompetencesModal(): void {
    this.showRecoverCompetencesModal = true;
  }

  closeRecoverCompetencesModal(): void {
    this.showRecoverCompetencesModal = false;
  }

  recoverCompetencesData(typeSheet: 'submitted' | 'simulated'): void {
    this.recoverCompetencesRequested.emit(typeSheet);
    this.closeRecoverCompetencesModal();
  }
} 