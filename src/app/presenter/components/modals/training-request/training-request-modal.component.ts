import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NotificationService } from '@core/services/notification.service';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-training-request-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    NotificationService, 
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl }
  ],
  template: `
    <div class="modal-header bg-success text-white d-flex justify-content-between align-items-center position-relative">
      <h4 class="modal-title text-uppercase text-white fw-bold m-0">
        {{ modalTitle }}
      </h4>

      <button
        type="button"
        class="btn-close btn-close-white"
        aria-label="Close"
        (click)="onCancel()"
      ></button>
    </div>

    <div class="modal-body p-0">
      <div class="training-request-content">
        <div class="modal-layout">
          <!-- Colonne gauche : Informations des participants -->
          <div class="left-column">
            <!-- Section Demandeur -->
            <div class="participant-section" (click)="onSectionClick('demandeur')">
              <div class="section-header">Demandeur</div>
              <div class="section-content">
                <div class="info-row">
                  <span class="label">Matricule :</span>
                  <span class="value">{{ requester?.matricule || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Nom :</span>
                  <span class="value">{{ requester?.nom || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Poste :</span>
                  <span class="value">{{ requester?.poste || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Email :</span>
                  <span class="value">{{ requester?.email || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Date :</span>
                  <span class="value">{{ requester?.date || currentDate }}</span>
                </div>
              </div>
            </div>

            <!-- Section Bénéficiaire -->
            <div class="participant-section" (click)="onSectionClick('beneficiaire')">
              <div class="section-header">Bénéficiaire</div>
              <div class="section-content">
                <div class="info-row">
                  <span class="label">Matricule :</span>
                  <span class="value">{{ beneficiary?.matricule || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Nom :</span>
                  <span class="value">{{ beneficiary?.nom || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Poste :</span>
                  <span class="value">{{ beneficiary?.poste || 'N/A' }}</span>
                </div>
                <div class="info-row">
                  <span class="label">Email :</span>
                  <span class="value">{{ beneficiary?.email || 'N/A' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Colonne droite : Formulaire principal -->
          <div class="right-column">
            <!-- Section Informations Générales -->
            <div class="form-section" (click)="onSectionClick('informations-generales')">
              <div class="section-header">Informations Générales</div>
              <div class="section-content">
            <div class="form-group" (click)="$event.stopPropagation()">
              <label class="form-label">Motivation de la demande *</label>
              <textarea 
                class="form-control" 
                [(ngModel)]="trainingRequest.motivation"
                placeholder="Décrivez la motivation de la demande..."
                [readonly]="mode === 'view'"
                rows="2"
              ></textarea>
            </div>

            <div class="form-row" (click)="$event.stopPropagation()">
              <div class="form-group">
                <label class="form-label">Type formation *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.trainingType"
                  [disabled]="mode === 'view' || isLoadingTrainingTypes"
                >
                  <option value="">Selectionner un type</option>
                  @for (type of trainingTypes; track type.id) {
                    <option [value]="type.id">{{ type.name }}</option>
                  }
                </select>
                @if (isLoadingTrainingTypes) {
                  <div class="mt-2">
                    <small class="text-muted">
                      <i class="pi pi-spin pi-spinner me-1"></i>
                      Chargement des types de formation...
                    </small>
                  </div>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Domaine formation *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.trainingDomain"
                  [disabled]="mode === 'view'"
                >
                  <option value="">Selectionner un domaine</option>
                  @for (domain of trainingDomains; track domain.id) {
                    <option [value]="domain.id">{{ domain.name }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Compétence à acquérir *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.competencyToAcquire"
                  [disabled]="mode === 'view'"
                >
                  <option value="">Sélectionner</option>
                  @for (competency of competencies; track competency.id) {
                    <option [value]="competency.id">{{ competency.name }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Urgence *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.urgency"
                  [disabled]="mode === 'view'"
                >
                  <option value="">Sélectionner</option>
                  @for (urgency of urgencyLevels; track urgency.id) {
                    <option [value]="urgency.id">{{ urgency.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-row" (click)="$event.stopPropagation()">
              <div class="form-group">
                <label class="form-label">Période souhaitée *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.desiredPeriod"
                  [disabled]="mode === 'view'"
                >
                  <option value="">Sélectionner</option>
                  @for (period of periods; track period.id) {
                    <option [value]="period.id">{{ period.name }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Lieu souhaité *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.desiredLocation"
                  [disabled]="mode === 'view'"
                >
                  @for (location of locations; track location.id) {
                    <option [value]="location.id">{{ location.name }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Durée (j) *</label>
                <input 
                  type="number" 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.duration"
                  placeholder="Nombre de jours"
                  [readonly]="mode === 'view'"
                />
              </div>

              <div class="form-group">
                <label class="form-label">Période d'évaluation *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.evaluationPeriod"
                  [disabled]="mode === 'view'"
                >
                  <option value="">Sélectionner</option>
                  @for (evalPeriod of evaluationPeriods; track evalPeriod.id) {
                    <option [value]="evalPeriod.id">{{ evalPeriod.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="form-row budget-effectiveness-row" (click)="$event.stopPropagation()">
              <div class="form-group">
                <label class="form-label">Budget *</label>
                <select 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.budget"
                  [disabled]="mode === 'view'"
                >
                  <option value="">Sélectionner</option>
                  @for (budget of budgets; track budget.id) {
                    <option [value]="budget.id">{{ budget.name }}</option>
                  }
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Mesure de l'efficacité de la formation *</label>
                <input 
                  type="text" 
                  class="form-control" 
                  [(ngModel)]="trainingRequest.effectivenessMeasure"
                  placeholder="Décrivez comment mesurer l'efficacité de la formation..."
                  [readonly]="mode === 'view'"
                />
              </div>
            </div>
          </div>
        </div>

            <!-- Section Intitulé de la Formation -->
            <div class="form-section" (click)="onSectionClick('intitule-formation')">
              <div class="section-header">Intitulé de la Formation</div>
              <div class="section-content">
                @if (showTrainingTitleOptions) {
                  <div class="radio-group" (click)="$event.stopPropagation()">
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        name="trainingTitleSource" 
                        id="catalog"
                        value="catalog"
                        [(ngModel)]="trainingRequest.trainingTitleSource"
                        [disabled]="mode === 'view'"
                        (change)="onTrainingTitleSourceChange()"
                      />
                      <label class="form-check-label" for="catalog">
                        Issu du catalogue
                      </label>
                    </div>
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        name="trainingTitleSource" 
                        id="requester"
                        value="requester"
                        [(ngModel)]="trainingRequest.trainingTitleSource"
                        [disabled]="mode === 'view'"
                        (change)="onTrainingTitleSourceChange()"
                      />
                      <label class="form-check-label" for="requester">
                        Saisi par le demandeur
                      </label>
                    </div>
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        name="trainingTitleSource" 
                        id="structure"
                        value="structure"
                        [(ngModel)]="trainingRequest.trainingTitleSource"
                        [disabled]="mode === 'view'"
                        (change)="onTrainingTitleSourceChange()"
                      />
                      <label class="form-check-label" for="structure">
                        Choix par Structure Formation
                      </label>
                    </div>
                  </div>
                } @else {
                  <div class="instruction-text">
                    <i class="pi pi-info-circle me-2"></i>
                    Cliquez pour sélectionner le type d'intitulé de formation
                  </div>
                }

                @if (trainingRequest.trainingTitleSource === 'catalog') {
                  <div class="form-group mt-3" (click)="$event.stopPropagation()">
                    <select 
                      class="form-control" 
                      [(ngModel)]="trainingRequest.selectedCatalog"
                      [disabled]="mode === 'view' || isLoadingCatalogs"
                    >
                      <option value="">Sélectionner un catalogue</option>
                      @for (catalog of trainingCatalogs; track catalog.id) {
                        <option [value]="catalog.id">{{ catalog.name }}</option>
                      }
                    </select>
                    @if (isLoadingCatalogs) {
                      <div class="mt-2">
                        <small class="text-muted">
                          <i class="pi pi-spin pi-spinner me-1"></i>
                          Chargement des catalogues...
                        </small>
                      </div>
                    }
                  </div>
                }

                @if (trainingRequest.trainingTitleSource === 'requester') {
                  <div class="form-group mt-3" (click)="$event.stopPropagation()">
                    <input 
                      type="text" 
                      class="form-control" 
                      [(ngModel)]="trainingRequest.trainingTitle"
                      placeholder="Saisissez l'intitulé de la formation"
                      [readonly]="mode === 'view'"
                    />
                  </div>
                }

                @if (trainingRequest.trainingTitleSource === 'structure') {
                  <div class="form-group mt-3" (click)="$event.stopPropagation()">
                    <input 
                      type="text" 
                      class="form-control" 
                      value="La Structure Formation identifiera la Formation adéquate"
                      disabled
                      readonly
                    />
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    @if (showActionButtons) {
      <div class="modal-footer d-flex justify-content-end gap-2">
        <button 
          type="button" 
          class="btn btn-outline-secondary" 
          (click)="onCancel()"
          [disabled]="isSaving || isUpdating"
        >
          <i class="pi pi-times me-1"></i> Fermer
        </button>
        @if (mode === 'create') {
          <button 
            type="button" 
            class="btn btn-success" 
            (click)="onSave()"
            [disabled]="isSaving || !isFormValid"
          >
            <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-check me-1"></i> Enregistrer
          </button>
        }
        @if (mode === 'edit') {
          <button 
            type="button" 
            class="btn btn-primary" 
            (click)="onUpdate()"
            [disabled]="isUpdating || !isFormValid"
          >
            <span *ngIf="isUpdating" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-save me-1"></i> Modifier
          </button>
        }
        @if (mode === 'initiate') {
          <button 
            type="button" 
            class="btn btn-warning" 
            (click)="onInitiate()"
            [disabled]="isInitiating || !isFormValid"
          >
            <span *ngIf="isInitiating" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-send me-1"></i> Initier la demande
          </button>
        }
      </div>
    }
  `,
  styleUrls: ['./training-request-modal.component.scss']
})
export class TrainingRequestModalComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'initiate' = 'view';
  @Input() trainingRequest: any = {};
  @Input() requester: any = {};
  @Input() beneficiary: any = {};
  @Input() actionTitle?: string;
  
  @Output() refreshList = new EventEmitter<void>();
  @Output() trainingRequestSaved = new EventEmitter<any>();
  @Output() trainingRequestUpdated = new EventEmitter<any>();
  @Output() trainingRequestInitiated = new EventEmitter<any>();

  isSaving = false;
  isUpdating = false;
  isInitiating = false;
  currentDate = new Date().toISOString().split('T')[0];

  // Données pour les dropdowns
  trainingTypes: any[] = [];
  trainingDomains: any[] = [];
  competencies: any[] = [];
  urgencyLevels: any[] = [];
  periods: any[] = [];
  locations: any[] = [];
  evaluationPeriods: any[] = [];
  budgets: any[] = [];
  trainingCatalogs: any[] = [];
  isLoadingCatalogs = false;
  isLoadingTrainingTypes = false;
  showTrainingTitleOptions = false;

  constructor(
    public activeModal: NgbActiveModal,
    private notificationService: NotificationService,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases
  ) {}

  ngOnInit(): void {
    this.loadDropdownData();
    this.initializeForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['trainingRequest'] && changes['trainingRequest'].currentValue) {
      this.initializeForm();
    }
    if (changes['trainingRequest'] && changes['trainingRequest'].currentValue?.trainingTitleSource === 'catalog') {
      this.loadTrainingCatalogs();
    }
  }

  get modalTitle(): string {
    switch (this.mode) {
      case 'create':
        return `Nouvelle Demande Autres Formation ${this.beneficiary?.nom || ''} [${this.beneficiary?.matricule || ''}]`;
      case 'edit':
        return `Modifier Demande de Formation ${this.trainingRequest?.id || ''}`;
      case 'view':
        return `Détails Demande de Formation ${this.trainingRequest?.id || ''}`;
      case 'initiate':
        return `Initier Demande de Formation ${this.beneficiary?.nom || ''} [${this.beneficiary?.matricule || ''}]`;
      default:
        return 'Demande de Formation';
    }
  }

  get showActionButtons(): boolean {
    return this.mode !== 'view';
  }

  get isFormValid(): boolean {
    if (this.mode === 'view') return true;
    
    return !!(
      this.trainingRequest.motivation &&
      this.trainingRequest.trainingType &&
      this.trainingRequest.trainingDomain &&
      this.trainingRequest.competencyToAcquire &&
      this.trainingRequest.urgency &&
      this.trainingRequest.desiredPeriod &&
      this.trainingRequest.desiredLocation &&
      this.trainingRequest.duration &&
      this.trainingRequest.evaluationPeriod &&
      this.trainingRequest.budget &&
      this.trainingRequest.effectivenessMeasure
    );
  }

  private initializeForm(): void {
    if (!this.trainingRequest) {
      this.trainingRequest = {
        motivation: '',
        trainingType: '',
        trainingDomain: '',
        competencyToAcquire: '',
        urgency: '',
        desiredPeriod: '',
        desiredLocation: 'SIR',
        duration: '',
        evaluationPeriod: '',
        budget: '',
        effectivenessMeasure: '',
        trainingTitleSource: '',
        trainingTitle: '',
        selectedCatalog: ''
      };
    }
  }

  private loadTrainingCatalogs(): void {
    if (this.trainingRequest.trainingTitleSource === 'catalog' && this.trainingCatalogs.length === 0) {
      this.isLoadingCatalogs = true;
      
      this.apiVariations.getTrainingCatalogs().subscribe({
        next: (response) => {
          // Gérer la structure de réponse de l'API
          if (response?.data?.data) {
            this.trainingCatalogs = response.data.data;
          } else {
            this.trainingCatalogs = [];
          }
          this.isLoadingCatalogs = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des catalogues:', error);
          this.notificationService.error('Erreur lors du chargement des catalogues de formation');
          this.isLoadingCatalogs = false;
        }
      });
    }
  }

  private loadDropdownData(): void {
    // Charger les types de formation depuis l'API
    this.loadTrainingTypes();

    // Domaines de formation (données statiques pour l'instant)
    this.trainingDomains = [
      { id: 'it', name: 'Informatique' },
      { id: 'engineering', name: 'Ingénierie' },
      { id: 'finance', name: 'Finance' },
      { id: 'hr', name: 'Ressources Humaines' },
      { id: 'operations', name: 'Opérations' }
    ];

    // Compétences (données statiques pour l'instant)
    this.competencies = [
      { id: 'communication', name: 'Communication' },
      { id: 'leadership', name: 'Leadership' },
      { id: 'project_management', name: 'Gestion de Projet' },
      { id: 'technical_skills', name: 'Compétences Techniques' },
      { id: 'analytical_thinking', name: 'Pensée Analytique' }
    ];

    // Charger les niveaux d'urgence (selon l'image)
    this.urgencyLevels = [
      { id: 'priority1', name: 'Priorité 1' },
      { id: 'priority2', name: 'Priorité 2' }
    ];

    // Charger les périodes (selon l'image)
    this.periods = [
      { id: 'q1', name: 'Trimestre 1' },
      { id: 'q2', name: 'Trimestre 2' },
      { id: 'q3', name: 'Trimestre 3' },
      { id: 'q4', name: 'Trimestre 4' }
    ];

    // Charger les lieux (selon l'image)
    this.locations = [
      { id: 'sir', name: 'SIR' },
      { id: 'hors_sir', name: 'HORS SIR' },
      { id: 'hors_ci', name: 'HORS CI' }
    ];

    // Charger les périodes d'évaluation (selon l'image)
    this.evaluationPeriods = [
      { id: 'immediate', name: 'Immédiat' },
      { id: 'short_term', name: 'Court Terme' },
      { id: 'medium_term', name: 'Moyen Terme' },
      { id: 'long_term', name: 'Long Terme' }
    ];

    // Charger les budgets (selon l'image)
    this.budgets = [
      { id: 'imputation', name: 'Imputation' },
      { id: 'autre', name: 'Autre' }
    ];
  }

  private loadTrainingTypes(): void {
    this.isLoadingTrainingTypes = true;
    
    this.apiVariations.getTrainingCatalogTypes().subscribe({
      next: (response: any) => {
        if (response && response.data && response.data.data) {
          this.trainingTypes = response.data.data;
        } else {
          this.trainingTypes = [];
        }
        this.isLoadingTrainingTypes = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des types de formation:', error);
        this.notificationService.error('Erreur lors du chargement des types de formation');
        this.trainingTypes = [];
        this.isLoadingTrainingTypes = false;
      }
    });
  }

  onSave(): void {
          if (!this.isFormValid) {
        this.notificationService.error('Veuillez remplir tous les champs obligatoires');
        return;
      }

      this.isSaving = true;
      
      // Simuler l'appel API
      setTimeout(() => {
        this.isSaving = false;
        this.notificationService.success('Demande de formation enregistrée avec succès');
        this.trainingRequestSaved.emit(this.trainingRequest);
        this.activeModal.close();
      }, 1000);
  }

  onUpdate(): void {
          if (!this.isFormValid) {
        this.notificationService.error('Veuillez remplir tous les champs obligatoires');
        return;
      }

      this.isUpdating = true;
      
      // Simuler l'appel API
      setTimeout(() => {
        this.isUpdating = false;
        this.notificationService.success('Demande de formation modifiée avec succès');
        this.trainingRequestUpdated.emit(this.trainingRequest);
        this.activeModal.close();
      }, 1000);
  }

  onInitiate(): void {
          if (!this.isFormValid) {
        this.notificationService.error('Veuillez remplir tous les champs obligatoires');
        return;
      }

      this.isInitiating = true;
      
      // Simuler l'appel API
      setTimeout(() => {
        this.isInitiating = false;
        this.notificationService.success('Demande de formation initiée avec succès');
        this.trainingRequestInitiated.emit(this.trainingRequest);
        this.activeModal.close();
      }, 1000);
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }

  onTrainingTitleSourceChange(): void {
    console.log('Type de source changé:', this.trainingRequest.trainingTitleSource);
    
    if (this.trainingRequest.trainingTitleSource === 'catalog') {
      this.loadTrainingCatalogs();
    }
  }

  onSectionClick(sectionName: string): void {
    console.log(`Section cliquée: ${sectionName}`);
    
    // Ici vous pouvez ajouter la logique pour afficher les détails en bas
    // Par exemple, émettre un événement ou mettre à jour une propriété
    switch (sectionName) {
      case 'demandeur':
        // Logique pour afficher les détails du demandeur
        break;
      case 'beneficiaire':
        // Logique pour afficher les détails du bénéficiaire
        break;
      case 'informations-generales':
        // Logique pour afficher les détails des informations générales
        break;
      case 'intitule-formation':
        // Activer l'affichage des options
        this.showTrainingTitleOptions = true;
        // Si aucun type n'est sélectionné, sélectionner par défaut "Issu du catalogue"
        if (!this.trainingRequest.trainingTitleSource) {
          this.trainingRequest.trainingTitleSource = 'catalog';
          this.loadTrainingCatalogs();
        }
        break;
    }
  }
} 