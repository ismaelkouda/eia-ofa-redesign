import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NotificationService } from '@core/services/notification.service';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-training-request-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, DropdownModule],
  styleUrls: ['./training-request-modal.component.scss'],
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
        <!-- Banner des compétences à combler -->
        @if ((mode === 'initiate' || mode === 'view') && trainingRequest?.skillsToDevelop?.length > 0) {
          <div class="competencies-banner">
            <div class="banner-header">
              <i class="pi pi-lightbulb"></i>
              <span>Compétences à combler</span>
            </div>
            <div class="banner-content">
              <div class="skills-list">
                @for (skill of trainingRequest.skillsToDevelop; track skill.skillCode) {
                  <div class="skill-item">
                    <span class="skill-code">{{ skill.skillCode }}</span>
                    <span class="skill-title">{{ skill.skillTitle }}</span>
                  </div>
                }
              </div>
            </div>
          </div>
        }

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
            <!-- Motivation - Champ plein largeur -->
            <div class="form-group motivation-section" (click)="$event.stopPropagation()">
              <label class="form-label">Motivation de la demande *</label>
              <textarea 
                class="form-control motivation-textarea" 
                [(ngModel)]="trainingRequest.motivation"
                placeholder="Décrivez la motivation de la demande..."
                [readonly]="mode === 'view'"
                rows="3"
              ></textarea>
            </div>

            <!-- Type, Domaine, Urgence - 3 colonnes -->
            <div class="form-row three-columns" (click)="$event.stopPropagation()">
              <div class="form-group">
                <label class="form-label">Type formation *</label>
                <p-dropdown
                  [options]="trainingTypes"
                  [(ngModel)]="trainingRequest.trainingType"
                  optionLabel="trainingType"
                  optionValue="trainingType"
                  placeholder="Sélectionner un type"
                  [disabled]="mode === 'view' || isLoadingTrainingTypes"
                  [loading]="isLoadingTrainingTypes"
                  [showClear]="true"
                  [appendTo]="'body'"
                  [autoZIndex]="true"
                  [baseZIndex]="99999"
                  dropdownIcon="pi pi-chevron-down"
                  (onChange)="onTrainingTypeChange($event)"
                  styleClass="w-100"
                >
                  <ng-template pTemplate="selectedItem" let-option>
                    <div class="flex align-items-center gap-2">
                      <div>{{ option?.trainingType || option }}</div>
                    </div>
                  </ng-template>
                  <ng-template pTemplate="item" let-option>
                    <div class="flex align-items-center gap-2">
                      <div>{{ option?.trainingType || option }}</div>
                    </div>
                  </ng-template>
                </p-dropdown>
                @if (isLoadingTrainingTypes) {
                  <div class="mt-2">
                    <small class="text-muted">
                      <i class="pi pi-spin pi-spinner me-1"></i>
                      Chargement des types de formation...
                    </small>
                  </div>
                }
                
                <!-- Debug temporaire -->
                @if (trainingTypes.length > 0) {
                  <div class="mt-2">
                    <small class="text-info">
                      <i class="pi pi-info-circle me-1"></i>
                      {{ trainingTypes.length }} type(s) chargé(s)
                    </small>
                  </div>
                }
              </div>

              <div class="form-group">
                <label class="form-label">Domaine formation *</label>
                <p-dropdown
                  [options]="trainingDomains"
                  [(ngModel)]="trainingRequest.trainingDomain"
                  optionLabel="label"
                  optionValue="id"
                  placeholder="Sélectionner un domaine"
                  [disabled]="mode === 'view' || !trainingRequest.trainingType || isLoadingDomains"
                  [loading]="isLoadingDomains"
                  [showClear]="true"
                  [appendTo]="'body'"
                  [autoZIndex]="true"
                  [baseZIndex]="99999"
                  dropdownIcon="pi pi-chevron-down"
                  styleClass="w-100"
                >
                  <ng-template pTemplate="selectedItem" let-option>
                    <div class="flex align-items-center gap-2">
                      <div>{{ option?.label || option }}</div>
                    </div>
                  </ng-template>
                  <ng-template pTemplate="item" let-option>
                    <div class="flex align-items-center gap-2">
                      <div>{{ option?.label || option }}</div>
                    </div>
                  </ng-template>
                </p-dropdown>
                @if (isLoadingDomains) {
                  <div class="mt-2">
                    <small class="text-muted">
                      <i class="pi pi-spin pi-spinner me-1"></i>
                      Chargement des domaines...
                    </small>
                  </div>
                }
                
                <!-- Debug temporaire -->
                @if (trainingDomains.length > 0) {
                  <div class="mt-2">
                    <small class="text-info">
                      <i class="pi pi-info-circle me-1"></i>
                      {{ trainingDomains.length }} domaine(s) chargé(s)
                    </small>
                  </div>
                }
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

            <!-- Compétences à acquérir - Section améliorée -->
            @if (!hideCompetenciesField) {
              <div class="form-section competencies-section" (click)="$event.stopPropagation()">
                <div class="section-header">
                  <i class="pi pi-star me-2"></i>
                  Compétences à acquérir *
                </div>
                <div class="section-content">
                  <div class="competencies-container">
                    <div class="competencies-grid">
                      @for (competency of competencies; track competency.id) {
                        <div class="competency-item" (click)="onCompetencyCardClick(competency.id)">
                          <div class="form-check" [class.selected]="trainingRequest.competenciesToAcquire?.includes(competency.id)">
                            <input 
                              class="form-check-input" 
                              type="checkbox" 
                              [id]="'comp-' + competency.id"
                              [value]="competency.id"
                              [checked]="trainingRequest.competenciesToAcquire?.includes(competency.id)"
                              [disabled]="mode === 'view'"
                              (click)="$event.stopPropagation()"
                            />
                            <div class="form-check-label">
                              <span class="competency-name">{{ competency.name }}</span>
                              @if (competency.code) {
                                <span class="competency-code">{{ competency.code }}</span>
                              }
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                    @if (trainingRequest.competenciesToAcquire?.length > 0) {
                      <div class="competencies-summary">
                        <div class="summary-badge">
                          <i class="pi pi-check-circle me-1"></i>
                          {{ trainingRequest.competenciesToAcquire.length }} compétence(s) sélectionnée(s)
                        </div>
                      </div>
                    }
                  </div>
                </div>
              </div>
            }

            <!-- Planning, Localisation, Durée, Budget - 3 colonnes -->
            <div class="form-row three-columns" (click)="$event.stopPropagation()">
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
                        id="catalogue"
                        value="catalogue"
                        [(ngModel)]="trainingRequest.trainingTitleSource"
                        [disabled]="mode === 'view'"
                        (change)="onTrainingTitleSourceChange()"
                      />
                      <label class="form-check-label" for="catalogue">
                        Issu du catalogue
                      </label>
                    </div>
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        name="trainingTitleSource" 
                        id="saisie"
                        value="saisie"
                        [(ngModel)]="trainingRequest.trainingTitleSource"
                        [disabled]="mode === 'view'"
                        (change)="onTrainingTitleSourceChange()"
                      />
                      <label class="form-check-label" for="saisie">
                        Saisi par le demandeur
                      </label>
                    </div>
                    <div class="form-check">
                      <input 
                        class="form-check-input" 
                        type="radio" 
                        name="trainingTitleSource" 
                        id="autre"
                        value="autre"
                        [(ngModel)]="trainingRequest.trainingTitleSource"
                        [disabled]="mode === 'view'"
                        (change)="onTrainingTitleSourceChange()"
                      />
                      <label class="form-check-label" for="autre">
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

                @if (trainingRequest.trainingTitleSource === 'catalogue') {
                  <div class="form-group mt-3" (click)="$event.stopPropagation()">
                    <p-dropdown
                      [options]="trainingCatalogs"
                      [(ngModel)]="trainingRequest.selectedCatalog"
                      optionLabel="label"
                      optionValue="id"
                      placeholder="Sélectionner un catalogue"
                      [disabled]="mode === 'view' || isLoadingCatalogs"
                      [loading]="isLoadingCatalogs"
                      [showClear]="true"
                      [appendTo]="'body'"
                      [autoZIndex]="true"
                      [baseZIndex]="99999"
                      dropdownIcon="pi pi-chevron-down"
                      styleClass="w-100"
                    >
                      <ng-template pTemplate="selectedItem" let-option>
                        <div class="catalog-display">
                          @if (option?.trainingCode) {
                            <span class="catalog-code-badge">{{ option.trainingCode }}</span>
                          }
                          <span class="catalog-title">{{ option?.label || option }}</span>
                        </div>
                      </ng-template>
                      <ng-template pTemplate="item" let-option>
                        <div class="catalog-item">
                          @if (option?.trainingCode) {
                            <span class="catalog-code-badge">{{ option.trainingCode }}</span>
                          }
                          <span class="catalog-title">{{ option?.label || option }}</span>
                        </div>
                      </ng-template>
                    </p-dropdown>
                    @if (isLoadingCatalogs) {
                      <div class="mt-2">
                        <small class="text-muted">
                          <i class="pi pi-spin pi-spinner me-1"></i>
                          Chargement des catalogues...
                        </small>
                      </div>
                    }
                    
                    <!-- Debug temporaire -->
                    @if (trainingCatalogs.length > 0) {
                      <div class="mt-2">
                        <small class="text-info">
                          <i class="pi pi-info-circle me-1"></i>
                          {{ trainingCatalogs.length }} catalogue(s) chargé(s)
                        </small>
                      </div>
                    }
                  </div>
                }

                @if (trainingRequest.trainingTitleSource === 'saisie') {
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

                @if (trainingRequest.trainingTitleSource === 'autre') {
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
          [disabled]="isSaving || isInitiating"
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
  `
})
export class TrainingRequestModalComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'initiate' = 'view';
  @Input() trainingRequest: any = {};
  @Input() requester: any = {};
  @Input() beneficiary: any = {};
  @Input() actionTitle?: string;
  @Input() hideCompetenciesField: boolean = false; // Nouvelle propriété
  @Input() eiaNumber: string = ''; // Ajout du numéro EIA
  @Input() typeSheet: string = ''; // Ajout du typeSheet
  
  @Output() refreshList = new EventEmitter<void>();
  @Output() trainingRequestSaved = new EventEmitter<any>();
  @Output() trainingRequestInitiated = new EventEmitter<any>();

  isSaving = false;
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
  isLoadingDomains = false;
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
      
      // Pré-remplir le formulaire avec les données de l'API si on est en mode view
      if (this.mode === 'view' && this.trainingRequest) {
        this.preFillFormWithApiData();
      }
    }
    if (changes['trainingRequest'] && changes['trainingRequest'].currentValue?.trainingTitleSource === 'catalog') {
      this.loadTrainingCatalogs();
    }
  }

  private preFillFormWithApiData(): void {
    // Mapper les données de l'API vers le formulaire
    if (this.trainingRequest) {
      this.trainingRequest.motivation = this.trainingRequest.motivation || '';
      this.trainingRequest.trainingType = this.trainingRequest.trainingType || '';
      this.trainingRequest.trainingDomain = this.trainingRequest.trainingCatalogId || '';
      this.trainingRequest.urgency = this.trainingRequest.priority === 1 ? 'priority1' : 'priority2';
      this.trainingRequest.desiredPeriod = this.trainingRequest.desiredPeriod || '';
      this.trainingRequest.desiredLocation = this.trainingRequest.location || 'SIR';
      this.trainingRequest.duration = this.trainingRequest.desiredDuration || '';
      this.trainingRequest.evaluationPeriod = this.trainingRequest.postTrainingEvaluationPeriod || '';
      this.trainingRequest.budget = this.trainingRequest.budget || '';
      this.trainingRequest.effectivenessMeasure = this.trainingRequest.efficacyMeasurement || '';
      this.trainingRequest.trainingTitleSource = this.trainingRequest.trainingTitleType || 'saisie';
      this.trainingRequest.trainingTitle = this.trainingRequest.trainingTitle || '';
      this.trainingRequest.selectedCatalog = this.trainingRequest.trainingCatalogId || '';
      
      // Mapper les compétences à combler depuis l'API
      if (this.trainingRequest.skills && Array.isArray(this.trainingRequest.skills)) {
        this.trainingRequest.skillsToDevelop = this.trainingRequest.skills.map((skill: any) => ({
          skillCode: skill.skillCode || skill.id || '',
          skillTitle: skill.skillTitle || skill.name || skill.title || ''
        }));
      } else if (this.trainingRequest.skillsToDevelop && Array.isArray(this.trainingRequest.skillsToDevelop)) {
        // Les compétences sont déjà dans le bon format
        this.trainingRequest.skillsToDevelop = this.trainingRequest.skillsToDevelop;
      } else {
        this.trainingRequest.skillsToDevelop = [];
      }
      
      // Charger les domaines si on a un type de formation
      if (this.trainingRequest.trainingType) {
        this.loadTrainingDomains(this.trainingRequest.trainingType);
      }
      
      // Charger les catalogues si nécessaire
      if (this.trainingRequest.trainingTitleSource === 'catalog') {
        this.loadTrainingCatalogs();
      }
    }
  }

  get modalTitle(): string {
    switch (this.mode) {
      case 'create':
        return `Nouvelle Demande Autres Formation ${this.beneficiary?.nom || ''} [${this.beneficiary?.matricule || ''}]`;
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
    
    const baseValidation = !!(
      this.trainingRequest.motivation &&
      this.trainingRequest.trainingType &&
      this.trainingRequest.trainingDomain &&
      this.trainingRequest.urgency &&
      this.trainingRequest.desiredPeriod &&
      this.trainingRequest.desiredLocation &&
      this.trainingRequest.duration &&
      this.trainingRequest.evaluationPeriod &&
      this.trainingRequest.budget &&
      this.trainingRequest.effectivenessMeasure
    );

    // Vérifier les compétences seulement si le champ n'est pas masqué
    const competenciesValidation = this.hideCompetenciesField || 
      (this.trainingRequest.competenciesToAcquire && this.trainingRequest.competenciesToAcquire.length > 0);

    return baseValidation && competenciesValidation;
  }

  private initializeForm(): void {
    if (!this.trainingRequest) {
      this.trainingRequest = {
        motivation: '',
        trainingType: '',
        trainingDomain: '',
        competenciesToAcquire: [],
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
        next: (response: any) => {          
          // Gérer la structure de réponse de l'API
          if (response && response.data && response.data.data) {
            this.trainingCatalogs = response.data.data;
          } else if (response && response.data) {
            this.trainingCatalogs = response.data;
          } else if (Array.isArray(response)) {
            this.trainingCatalogs = response;
          } else {
            this.trainingCatalogs = [];
          }
          
          console.log('Catalogues de formation chargés:', this.trainingCatalogs);
          this.isLoadingCatalogs = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des catalogues:', error);
          this.isLoadingCatalogs = false;
        }
      });
    }
  }

  private loadDropdownData(): void {
    this.loadTrainingTypes();
    
    // Charger les compétences seulement pour les nouvelles demandes de formation
    if (this.mode === 'create') {
      this.loadCompetencies();
    }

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
        console.log('Réponse API types de formation:', response);
        
        if (response && response.data && response.data.data) {
          this.trainingTypes = response.data.data;
        } else if (response && response.data) {
          this.trainingTypes = response.data;
        } else if (Array.isArray(response)) {
          this.trainingTypes = response;
        } else {
          this.trainingTypes = [];
        }
        
        console.log('Types de formation chargés:', this.trainingTypes);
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

  private loadCompetencies(): void {
    if (!this.eiaNumber || !this.typeSheet) {
      console.warn('eiaNumber ou typeSheet manquant pour charger les compétences');
      this.competencies = [];
      return;
    }

    this.apiVariations.getTrainingDemandsSkillsToDevelop(this.eiaNumber, this.typeSheet).subscribe({
      next: (response: any) => {
        console.log('Réponse API compétences à développer:', response);
        
        if (response && response.data && response.data.data && Array.isArray(response.data.data)) {
          // Mapper les données de l'API vers le format attendu par le modal
          this.competencies = response.data.data.map((item: any) => ({
            id: item.skillCode,
            name: item.skillTitle,
            code: item.skillCode
          }));
        } else if (response && response.data && Array.isArray(response.data)) {
          this.competencies = response.data.map((item: any) => ({
            id: item.skillCode,
            name: item.skillTitle,
            code: item.skillCode
          }));
        } else if (Array.isArray(response)) {
          this.competencies = response.map((item: any) => ({
            id: item.skillCode,
            name: item.skillTitle,
            code: item.skillCode
          }));
        } else {
          this.competencies = [];
        }
        
        console.log('Compétences à développer chargées:', this.competencies);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des compétences à développer:', error);
        this.notificationService.error('Erreur lors du chargement des compétences à développer');
        this.competencies = [];
      }
    });
  }

  private loadTrainingDomains(trainingType: string): void {
    if (!trainingType) {
      this.trainingDomains = [];
      return;
    }

    this.isLoadingDomains = true;
    console.log('Chargement des domaines pour le type:', trainingType);
    
    // Appel à l'API pour récupérer les domaines selon le type de formation
    this.apiVariations.getTrainingDomainsByType(trainingType).subscribe({
      next: (response: any) => {
        console.log('Réponse API domaines de formation:', response);
        
        if (response && response.data && Array.isArray(response.data)) {
          this.trainingDomains = response.data;
        } else if (response && Array.isArray(response)) {
          this.trainingDomains = response;
        } else {
          this.trainingDomains = [];
        }
        
        this.isLoadingDomains = false;
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des domaines de formation:', error);
        this.trainingDomains = [];
        this.isLoadingDomains = false;
      }
    });
  }

  onTrainingTypeChange(event: any): void {
    this.trainingRequest.trainingDomain = '';
    this.loadTrainingDomains(event.value);
  }

  onCompetencyChange(competencyId: string, isChecked: boolean): void {
    if (!this.trainingRequest.competenciesToAcquire) {
      this.trainingRequest.competenciesToAcquire = [];
    }
    
    if (isChecked) {
      if (!this.trainingRequest.competenciesToAcquire.includes(competencyId)) {
        this.trainingRequest.competenciesToAcquire = [...this.trainingRequest.competenciesToAcquire, competencyId];
      }
    } else {
      // Retirer la compétence
      this.trainingRequest.competenciesToAcquire = this.trainingRequest.competenciesToAcquire.filter(
        (comp: string) => comp !== competencyId
      );
    }
    
  }

  onCompetencyCardClick(competencyId: string): void {
    if (this.mode === 'view') return;
    
    const isCurrentlyChecked = this.trainingRequest.competenciesToAcquire?.includes(competencyId) || false;
    this.onCompetencyChange(competencyId, !isCurrentlyChecked);
  }

  getTrainingTypesDebug(): string {
    return JSON.stringify(this.trainingTypes, null, 2);
  }

  private preparePayload(): any {
    const payload = {
      skills: this.trainingRequest.competenciesToAcquire?.map((compId: string) => {
        const competency = this.competencies.find(c => c.id === compId);
        return {
          skillCode: competency ? competency.code : compId,
          skillTitle: competency ? competency.name : compId
        };
      }) || [],
      trainingTitle: this.trainingRequest.trainingTitle,
      eiaNumber: this.eiaNumber || this.beneficiary?.eiaNumber,
      trainingCatalogId: this.trainingRequest.selectedCatalog || '',
      trainingDemandId: this.trainingRequest.trainingDemandId || '',
      desiredDuration: this.trainingRequest.duration,
      desiredPeriod: this.trainingRequest.desiredPeriod,
      location: this.getLocationName(this.trainingRequest.desiredLocation),
      postTrainingEvaluationPeriod: this.trainingRequest.evaluationPeriod,
      budget: this.trainingRequest.budget,
      motivation: this.trainingRequest.motivation,
      efficacyMeasurement: this.trainingRequest.effectivenessMeasure,
      demandType: this.typeSheet || 'submitted',
      priority: this.trainingRequest.urgency === 'priority1' ? '1' : '2',
      trainingTitleType: this.trainingRequest.trainingTitleSource
    };
    
    return payload;
  }

  onSave(): void {
    if (!this.isFormValid) {
      this.notificationService.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isSaving = true;
    
    const payload = this.preparePayload();
    this.apiVariations.saveTrainingDemand(payload).subscribe({
      next: (response: any) => {
        this.isSaving = false;
        this.notificationService.success('Demande de formation enregistrée avec succès');
        this.trainingRequestSaved.emit(this.trainingRequest);
        this.activeModal.close();
      },
      error: (error: any) => {
        console.error('Erreur lors de la sauvegarde:', error);
        this.isSaving = false;
      }
    });
  }

  onInitiate(): void {
    if (!this.isFormValid) {
      this.notificationService.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.isInitiating = true;
    
    const payload = this.preparePayload();
    console.log('Payload pour initiation:', payload);

    this.apiVariations.saveTrainingSkillToDevelop(payload).subscribe({
      next: (response: any) => {
        this.isInitiating = false;
        this.notificationService.success('Demande de formation initiée avec succès');
        this.trainingRequestInitiated.emit(this.trainingRequest);
        this.refreshList.emit();
        this.activeModal.close();
      },
      error: (error: any) => {
        console.error('Erreur lors de l\'initiation:', error);
        this.isInitiating = false;
      }
    });
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }

  onTrainingTitleSourceChange(): void {
    console.log('Type de source changé:', this.trainingRequest.trainingTitleSource);
    
    if (this.trainingRequest.trainingTitleSource === 'catalogue') {
      this.loadTrainingCatalogs();
    }
  }

  getLocationName(locationId: string): string {
    const location = this.locations.find(l => l.id === locationId);
    return location ? location.name : locationId;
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