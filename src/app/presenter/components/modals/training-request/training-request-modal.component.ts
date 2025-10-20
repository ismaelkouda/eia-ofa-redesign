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
                  <span class="value poste-truncated" [title]="requester?.poste || 'N/A'">{{ requester?.poste || 'N/A' }}</span>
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
                  <span class="value poste-truncated" [title]="beneficiary?.poste || 'N/A'">{{ beneficiary?.poste || 'N/A' }}</span>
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
            <!-- Banner des compétences à combler -->
            @if ((mode === 'initiate' || mode === 'view') && getSkillsToDisplay().length > 0) {
              <div class="competencies-banner">
                @for (skill of getSkillsToDisplay(); track skill.skillCode) {
                  <div class="competency-info">
                    @if (isCompetenceFormation) {
                      <!-- Affichage complet pour les formations de compétences -->
                      <div class="competency-row">
                        <span class="label">Compétence à combler :</span>
                        <span class="value">{{ skill.skillTitle }} [{{ skill.skillCode }}]</span>
                      </div>
                      <div class="competency-row">
                        <span class="label">Niveau requis :</span>
                        <span class="value">{{ trainingRequest?.requiredLevel || 'N/A' }}</span>
                      </div>
                      <div class="competency-row">
                        <span class="label">Niveau réel :</span>
                        <span class="value">{{ trainingRequest?.actualLevel || 'N/A' }}</span>
                      </div>
                    } @else {
                      <!-- Affichage simplifié pour les autres formations -->
                      <div class="competency-row simple">
                        <span class="label">Compétence à combler :</span>
                        <span class="value">{{ skill.skillTitle }} [{{ skill.skillCode }}]</span>
                      </div>
                    }
                  </div>
                }
              </div>
            }
            
            <!-- Onglets -->
            <div class="form-tabs">
              <ul class="nav nav-tabs">
                @for (tab of tabs; track tab.id) {
                  <li class="nav-item">
                    <a 
                      class="nav-link" 
                      [class.active]="isTabActive(tab.id)"
                      (click)="selectTab(tab.id)"
                      href="javascript:void(0);"
                      role="button"
                    >
                      <i [class]="tab.icon" class="me-2"></i>
                      {{ tab.label }}
                    </a>
                  </li>
                }
              </ul>
            </div>

            <!-- Contenu des onglets -->
            <div class="tab-content">
              <!-- Onglet 1: Informations Générales -->
              @if (activeTab === 'general') {
                <div class="tab-pane active">
            <!-- Motivation - Champ plein largeur -->
            <div class="form-group motivation-section" (click)="$event.stopPropagation()">
              <label class="form-label">Motivation de la demande *</label>
              <textarea 
                class="form-control motivation-textarea" 
                [(ngModel)]="trainingRequest.motivation"
                placeholder="Décrivez la motivation de la demande..."
                [readonly]="mode === 'view'"
                rows="2"
              ></textarea>
            </div>

            <!-- Type, Domaine, Urgence - 3 colonnes -->
            <div class="form-row three-columns" (click)="$event.stopPropagation()">
              <div class="form-group">
                <label class="form-label">Type formation *</label>
                @if (mode === 'view') {
                  <div class="form-control view-mode-display">
                    {{ getDisplayValueForTrainingType(trainingRequest.trainingType) || 'N/A' }}
                  </div>
                } @else {
                  <p-dropdown
                    [options]="trainingTypes"
                    [(ngModel)]="trainingRequest.trainingType"
                    optionLabel="trainingType"
                    optionValue="trainingType"
                    placeholder="Sélectionner un type"
                    [disabled]="isLoadingTrainingTypes"
                    [loading]="isLoadingTrainingTypes"
                    [showClear]="true"
                    [appendTo]="'body'"
                    [autoZIndex]="true"
                    [baseZIndex]="99999"
                    dropdownIcon="pi pi-chevron-down"
                    (onChange)="onTrainingTypeChange($event)"
                    styleClass="w-100 fixed-width-dropdown"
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
                }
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
                @if (mode === 'view') {
                  <div class="form-control view-mode-display">
                    @if (trainingRequest.trainingDomain) {
                      <span>{{ getDisplayValueForTrainingDomain(trainingRequest.trainingDomain) || 'N/A' }}</span>
                    } @else {
                      <span>N/A</span>
                    }
                  </div>
                } @else {
                  <p-dropdown
                    [options]="trainingDomains"
                    [(ngModel)]="trainingRequest.trainingDomain"
                    optionLabel="label"
                    optionValue="id"
                    placeholder="Sélectionner un domaine"
                    [disabled]="!trainingRequest.trainingType || isLoadingDomains"
                    [loading]="isLoadingDomains"
                    [showClear]="true"
                    [appendTo]="'body'"
                    [autoZIndex]="true"
                    [baseZIndex]="99999"
                    dropdownIcon="pi pi-chevron-down"
                    styleClass="w-100 fixed-width-dropdown"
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
                }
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
                @if (mode === 'view') {
                  <div class="form-control view-mode-display">
                    {{ getDisplayValueForDropdown(trainingRequest.urgency, urgencyLevels, 'id', 'name') || 'N/A' }}
                  </div>
                } @else {
                  <select 
                    class="form-control" 
                    [(ngModel)]="trainingRequest.urgency"
                  >
                    <option value="">Sélectionner</option>
                    @for (urgency of urgencyLevels; track urgency.id) {
                      <option [value]="urgency.id">{{ urgency.name }}</option>
                    }
                  </select>
                }
              </div>
            </div>

                      <!-- Compétences à acquérir - Multiselect moderne -->
                      @if (!hideCompetenciesField) {
                        <div class="form-section competencies-section" (click)="$event.stopPropagation()">
                          <div class="section-header">
                            Compétences à acquérir *
                          </div>
                          <div class="section-content">
                            <div class="competencies-multiselect">
                              <!-- Zone de recherche -->
                              <div class="search-container">
                                <div class="search-input-wrapper">
                                  <i class="pi pi-search search-icon"></i>
                                  <input 
                                    type="text" 
                                    class="search-input" 
                                    placeholder="Rechercher une compétence..."
                                    [(ngModel)]="competencySearchTerm"
                                    (input)="filterCompetencies()"
                                    [disabled]="mode === 'view'"
                                  />
                                </div>
                              </div>

                              <!-- Compétences sélectionnées -->
                              @if (trainingRequest.competenciesToAcquire?.length > 0) {
                                <div class="selected-competencies">
                                  <div class="selected-header">
                                    <span class="selected-count">{{ trainingRequest.competenciesToAcquire.length }} sélectionnée(s)</span>
                                    @if (mode !== 'view') {
                                      <button 
                                        type="button" 
                                        class="clear-all-btn"
                                        (click)="clearAllCompetencies()"
                                      >
                                        <i class="pi pi-times"></i> Tout effacer
                                      </button>
                                    }
                                  </div>
                                  <div class="selected-tags">
                                    @for (compId of trainingRequest.competenciesToAcquire; track compId) {
                                      @if (getCompetencyById(compId)) {
                                        <div class="selected-tag">
                                          <span class="tag-content">
                                            <span class="tag-name">{{ getCompetencyById(compId)?.name }}</span>
                                            @if (getCompetencyById(compId)?.code) {
                                              <span class="tag-code">{{ getCompetencyById(compId)?.code }}</span>
                                            }
                                          </span>
                                          @if (mode !== 'view') {
                                            <button 
                                              type="button" 
                                              class="remove-tag-btn"
                                              (click)="removeCompetency(compId)"
                                            >
                                              <i class="pi pi-times"></i>
                                            </button>
                                          }
                                        </div>
                                      }
                                    }
                                  </div>
                                </div>
                              }

                              <!-- Liste des compétences disponibles -->
                              <div class="available-competencies">
                                <div class="available-header">
                                  <span class="available-title">Compétences disponibles</span>
                                  <span class="available-count">{{ filteredCompetencies.length }} disponible(s)</span>
                                </div>
                                <div class="competencies-list">
                                  @if (filteredCompetencies.length === 0) {
                                    <div class="no-results">
                                      <i class="pi pi-search"></i>
                                      <p>Aucune compétence trouvée</p>
                                    </div>
                                  } @else {
                                    @for (competency of filteredCompetencies; track competency.id) {
                                      <div 
                                        class="competency-option"
                                        [class.selected]="trainingRequest.competenciesToAcquire?.includes(competency.id)"
                                        [class.disabled]="mode === 'view'"
                                        (click)="toggleCompetency(competency.id)"
                                      >
                                        <div class="option-content">
                                          <div class="option-checkbox">
                                            <i class="pi" [class.pi-check]="trainingRequest.competenciesToAcquire?.includes(competency.id)" [class.pi-circle]="!trainingRequest.competenciesToAcquire?.includes(competency.id)"></i>
                                          </div>
                                          <div class="option-details">
                                            <span class="option-name">{{ competency.name }}</span>
                                            @if (competency.code) {
                                              <span class="option-code">{{ competency.code }}</span>
                                            }
                                          </div>
                                        </div>
                                      </div>
                                    }
                                  }
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      }
                </div>
              }

              <!-- Onglet 2: Planning & Logistique -->
              @if (activeTab === 'planning') {
                <div class="tab-pane active">

                      <!-- Planning, Localisation, Durée, Budget - 3 colonnes -->
                      <div class="form-row three-columns" (click)="$event.stopPropagation()">
                        <div class="form-group">
                          <label class="form-label">Période souhaitée *</label>
                          @if (mode === 'view') {
                            <div class="form-control view-mode-display">
                              {{ getDisplayValueForDropdown(trainingRequest.desiredPeriod, periods, 'id', 'name') || 'N/A' }}
                            </div>
                          } @else {
                            <select 
                              class="form-control" 
                              [(ngModel)]="trainingRequest.desiredPeriod"
                            >
                              <option value="">Sélectionner</option>
                              @for (period of periods; track period.id) {
                                <option [value]="period.id">{{ period.name }}</option>
                              }
                            </select>
                          }
                        </div>

                        <div class="form-group">
                          <label class="form-label">Lieu souhaité *</label>
                          @if (mode === 'view') {
                            <div class="form-control view-mode-display">
                              {{ getDisplayValueForDropdown(trainingRequest.desiredLocation, locations, 'id', 'name') || 'N/A' }}
                            </div>
                          } @else {
                            <select 
                              class="form-control" 
                              [(ngModel)]="trainingRequest.desiredLocation"
                            >
                              @for (location of locations; track location.id) {
                                <option [value]="location.id">{{ location.name }}</option>
                              }
                            </select>
                          }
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
                          @if (mode === 'view') {
                            <div class="form-control view-mode-display">
                              {{ getDisplayValueForDropdown(trainingRequest.budget, budgets, 'id', 'name') || 'N/A' }}
                            </div>
                          } @else {
                            <select 
                              class="form-control" 
                              [(ngModel)]="trainingRequest.budget"
                            >
                              <option value="">Sélectionner</option>
                              @for (budget of budgets; track budget.id) {
                                <option [value]="budget.id">{{ budget.name }}</option>
                              }
                            </select>
                          }
                        </div>

                        <div class="form-group">
                          <label class="form-label">Période d'évaluation *</label>
                          @if (mode === 'view') {
                            <div class="form-control view-mode-display">
                              {{ getDisplayValueForDropdown(trainingRequest.evaluationPeriod, evaluationPeriods, 'id', 'name') || 'N/A' }}
                            </div>
                          } @else {
                            <select 
                              class="form-control" 
                              [(ngModel)]="trainingRequest.evaluationPeriod"
                            >
                              <option value="">Sélectionner</option>
                              @for (evalPeriod of evaluationPeriods; track evalPeriod.id) {
                                <option [value]="evalPeriod.id">{{ evalPeriod.name }}</option>
                              }
                            </select>
                          }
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

                      <!-- Nouveaux champs ajoutés -->
                      <div class="form-row three-columns" (click)="$event.stopPropagation()">
                        <div class="form-group">
                          <label class="form-label">Cabinet ou Formateur proposé *</label>
                          @if (mode === 'view') {
                            <div class="form-control view-mode-display">
                              {{ getDisplayValueForDropdown(trainingRequest.proposedTrainer, proposedTrainerOptions, 'id', 'name') || 'N/A' }}
                            </div>
                          } @else {
                            <select 
                              class="form-control" 
                              [(ngModel)]="trainingRequest.proposedTrainer"
                            >
                              <option value="">Sélectionner</option>
                              @for (trainer of proposedTrainerOptions; track trainer.id) {
                                <option [value]="trainer.id">{{ trainer.name }}</option>
                              }
                            </select>
                          }
                        </div>

                        <div class="form-group">
                          <label class="form-label">Formation à fort impact ? *</label>
                          @if (mode === 'view') {
                            <div class="form-control view-mode-display">
                              {{ getDisplayValueForDropdown(trainingRequest.highImpactTraining, highImpactOptions, 'id', 'name') || 'N/A' }}
                            </div>
                          } @else {
                            <select 
                              class="form-control" 
                              [(ngModel)]="trainingRequest.highImpactTraining"
                            >
                              <option value="">Sélectionner</option>
                              @for (impact of highImpactOptions; track impact.id) {
                                <option [value]="impact.id">{{ impact.name }}</option>
                              }
                            </select>
                          }
                        </div>
                      </div>

                      <!-- Éléments à préciser - Checkboxes -->
                      <div class="form-group logistics-section" (click)="$event.stopPropagation()">
                        <label class="form-label">Éléments à préciser *</label>
                        <div class="logistics-checkboxes">
                          @for (item of logisticsItems; track item.id) {
                            <div class="form-check">
                              <input 
                                class="form-check-input" 
                                type="checkbox" 
                                [id]="'logistics-' + item.id"
                                [checked]="trainingRequest.logisticsItems?.includes(item.id)"
                                [disabled]="mode === 'view'"
                                (change)="onLogisticsItemChange(item.id, $event)"
                              />
                              <label class="form-check-label" [for]="'logistics-' + item.id">
                                {{ item.name }}
                              </label>
                            </div>
                          }
                        </div>
                      </div>
                </div>
              }

              <!-- Onglet 3: Intitulé de la Formation -->
              @if (activeTab === 'training') {
                <div class="tab-pane active">
                  <div class="training-title-container">
                    <div class="training-title-options">
                      <div class="option-card" 
                           [class.selected]="trainingRequest.trainingTitleSource === 'catalogue'"
                           (click)="selectTrainingTitleSource('catalogue')"
                           [class.disabled]="mode === 'view'">
                        <div class="option-header">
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
                          <label class="option-title" for="catalogue">
                            <i class="pi pi-book me-2"></i>
                            Issu du catalogue
                          </label>
                        </div>
                        <div class="option-description">
                          Sélectionner une formation depuis le catalogue disponible
                        </div>
                      </div>

                      <div class="option-card" 
                           [class.selected]="trainingRequest.trainingTitleSource === 'saisie'"
                           (click)="selectTrainingTitleSource('saisie')"
                           [class.disabled]="mode === 'view'">
                        <div class="option-header">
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
                          <label class="option-title" for="saisie">
                            <i class="pi pi-pencil me-2"></i>
                            Saisi par le demandeur
                          </label>
                        </div>
                        <div class="option-description">
                          Saisir manuellement l'intitulé de la formation
                        </div>
                      </div>

                      <div class="option-card" 
                           [class.selected]="trainingRequest.trainingTitleSource === 'autre'"
                           (click)="selectTrainingTitleSource('autre')"
                           [class.disabled]="mode === 'view'">
                        <div class="option-header">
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
                          <label class="option-title" for="autre">
                            <i class="pi pi-users me-2"></i>
                            Choix par Structure Formation
                          </label>
                        </div>
                        <div class="option-description">
                          La Structure Formation identifiera la formation adéquate
                        </div>
                      </div>
                    </div>

                @if (trainingRequest.trainingTitleSource === 'catalogue') {
                  <div class="form-group mt-3" (click)="$event.stopPropagation()">
                    @if (mode === 'view') {
                      <div class="form-control view-mode-display">
                        {{ getDisplayValueForTrainingCatalog(trainingRequest.selectedCatalog) || 'N/A' }}
                      </div>
                    } @else {
                      <p-dropdown
                        [options]="trainingCatalogs"
                        [(ngModel)]="trainingRequest.selectedCatalog"
                        optionLabel="label"
                        optionValue="id"
                        placeholder="Sélectionner un catalogue"
                        [disabled]="isLoadingCatalogs"
                        [loading]="isLoadingCatalogs"
                        [showClear]="true"
                        [filter]="true"
                        filterBy="label,trainingCode"
                        filterPlaceholder="Rechercher un catalogue..."
                        [appendTo]="'body'"
                        [autoZIndex]="true"
                        [baseZIndex]="99999"
                        dropdownIcon="pi pi-chevron-down"
                        styleClass="w-100 fixed-width-dropdown"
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
                    }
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
              }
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
  @Input() isCompetenceFormation: boolean = false; // Nouvelle propriété pour différencier les types de formation
  
  @Output() refreshList = new EventEmitter<void>();
  @Output() trainingRequestSaved = new EventEmitter<any>();
  @Output() trainingRequestInitiated = new EventEmitter<any>();

  isSaving = false;
  isInitiating = false;
  currentDate = new Date().toISOString().split('T')[0];
  
  // Onglets
  activeTab: string = 'general';
  tabs = [
    { id: 'general', label: 'Informations Générales', icon: 'pi pi-info-circle' },
    { id: 'planning', label: 'Planning & Logistique', icon: 'pi pi-calendar' },
    { id: 'training', label: 'Intitulé Formation', icon: 'pi pi-book' }
  ];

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
  
  // Nouvelles données pour les nouveaux champs
  proposedTrainerOptions: any[] = [];
  highImpactOptions: any[] = [];
  logisticsItems: any[] = [];
  
  // Propriétés pour le multiselect des compétences
  competencySearchTerm = '';
  filteredCompetencies: any[] = [];

  constructor(
    public activeModal: NgbActiveModal,
    private notificationService: NotificationService,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases
  ) {}

  ngOnInit(): void {
    this.loadDropdownData();
    this.initializeForm();
    this.filteredCompetencies = this.competencies;
    
    // Pour le mode view, pré-remplir immédiatement si les données sont disponibles
    if (this.mode === 'view' && this.trainingRequest) {
      this.preFillFormWithApiData();
      
      // Forcer le chargement des domaines si nécessaire
      if (this.trainingRequest.trainingType && this.trainingDomains.length === 0) {
        this.loadTrainingDomains(this.trainingRequest.trainingType);
      }
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['trainingRequest'] && changes['trainingRequest'].currentValue) {
      this.initializeForm();
      
      // Pré-remplir le formulaire avec les données de l'API pour tous les modes
      if (this.trainingRequest) {
        this.preFillFormWithApiData();
      }
    }
    if (changes['trainingRequest'] && changes['trainingRequest'].currentValue?.trainingTitleSource === 'catalogue') {
      this.loadTrainingCatalogs();
    }
  }

  private preFillFormWithApiData(): void {
    // Mapper les données de l'API vers le formulaire
    if (this.trainingRequest) {
      // Créer un nouvel objet pour éviter les problèmes de référence
      const mappedData = {
        motivation: this.trainingRequest.motivation || this.trainingRequest.motivationText || '',
        trainingType: this.trainingRequest.trainingType || this.trainingRequest.trainingTypeId || '',
        trainingDomain: this.trainingRequest.trainingDomain || '',
        urgency: this.getUrgencyValue(this.trainingRequest.priority),
        desiredPeriod: this.trainingRequest.desiredPeriod || this.trainingRequest.period || '',
        desiredLocation: this.getLocationValue(this.trainingRequest.location),
        duration: this.trainingRequest.desiredDuration || this.trainingRequest.duration || '',
        evaluationPeriod: this.trainingRequest.postTrainingEvaluationPeriod || this.trainingRequest.evaluationPeriod || '',
        budget: this.trainingRequest.budget || this.trainingRequest.budgetType || '',
        effectivenessMeasure: this.trainingRequest.efficacyMeasurement || this.trainingRequest.effectivenessMeasure || '',
        trainingTitleSource: this.getTrainingTitleSource(this.trainingRequest.trainingTitleType),
        trainingTitle: this.trainingRequest.trainingTitle || this.trainingRequest.title || '',
        selectedCatalog: this.trainingRequest.trainingCatalogId || this.trainingRequest.selectedCatalog || '',
        competenciesToAcquire: this.trainingRequest.competenciesToAcquire || [],
        // Nouveaux champs
        proposedTrainer: this.trainingRequest.proposedTrainer || '',
        logisticsItems: this.trainingRequest.logisticsItems || [],
        highImpactTraining: this.trainingRequest.highImpactTraining || ''
      };
      
      // Mettre à jour l'objet trainingRequest avec les données mappées
      Object.assign(this.trainingRequest, mappedData);
      
      // Mapper les compétences à combler depuis l'API
      if (this.trainingRequest.skills && Array.isArray(this.trainingRequest.skills)) {
        this.trainingRequest.skillsToDevelop = this.trainingRequest.skills.map((skill: any) => ({
          skillCode: skill.skillCode || skill.id || skill.skillId || '',
          skillTitle: skill.skillTitle || skill.name || skill.title || skill.skillName || ''
        }));
      } else if (this.trainingRequest.skillsToDevelop && Array.isArray(this.trainingRequest.skillsToDevelop)) {
        // Les compétences sont déjà dans le bon format
        this.trainingRequest.skillsToDevelop = this.trainingRequest.skillsToDevelop;
      } else if (this.trainingRequest.competenciesToAcquire && Array.isArray(this.trainingRequest.competenciesToAcquire)) {
        // Mapper depuis competenciesToAcquire si disponible
        this.trainingRequest.skillsToDevelop = this.trainingRequest.competenciesToAcquire.map((comp: any) => ({
          skillCode: comp.skillCode || comp.id || comp.skillId || '',
          skillTitle: comp.skillTitle || comp.name || comp.title || comp.skillName || ''
        }));
      } else if (this.trainingRequest.skillCode && this.trainingRequest.skillTitle) {
        // Cas où les compétences sont directement dans l'objet (comme dans votre exemple)
        this.trainingRequest.skillsToDevelop = [{
          skillCode: this.trainingRequest.skillCode,
          skillTitle: this.trainingRequest.skillTitle
        }];
      } else {
        this.trainingRequest.skillsToDevelop = [];
      }
      
      // Charger les domaines si on a un type de formation
      if (this.trainingRequest.trainingType) {
        this.loadTrainingDomains(this.trainingRequest.trainingType);
      }
      
      // En mode view, forcer le chargement des domaines pour l'affichage (avec un délai pour éviter les boucles)
      if (this.mode === 'view' && this.trainingRequest.trainingType && this.trainingDomains.length === 0) {
        setTimeout(() => {
          this.loadTrainingDomains(this.trainingRequest.trainingType);
        }, 100);
      }
      
      // Charger les catalogues si nécessaire
      if (this.trainingRequest.trainingTitleSource === 'catalogue') {
        this.loadTrainingCatalogs();
      }
      
      // Les options sont maintenant toujours affichées
      
      // En mode view, forcer le chargement des domaines si nécessaire
      if (this.mode === 'view' && this.trainingRequest.trainingType) {
        if (this.trainingDomains.length === 0) {
          this.loadTrainingDomainsForView(this.trainingRequest.trainingType);
        }
      }
    }
  }

  // Méthodes utilitaires pour le mapping des données
  private getUrgencyValue(priority: any): string {
    if (priority === 1 || priority === '1' || priority === 'priority1') {
      return 'priority1';
    } else if (priority === 2 || priority === '2' || priority === 'priority2') {
      return 'priority2';
    }
    return '';
  }

  private getLocationValue(location: any): string {
    if (location === 'SIR' || location === 'sir') {
      return 'sir';
    } else if (location === 'HORS SIR' || location === 'hors_sir') {
      return 'hors_sir';
    } else if (location === 'HORS CI' || location === 'hors_ci') {
      return 'hors_ci';
    }
    return 'sir'; // Valeur par défaut
  }

  private getTrainingTitleSource(trainingTitleType: any): string {
    if (trainingTitleType === 'catalog' || trainingTitleType === 'catalogue') {
      return 'catalog';
    } else if (trainingTitleType === 'saisie' || trainingTitleType === 'manual') {
      return 'saisie';
    } else if (trainingTitleType === 'autre' || trainingTitleType === 'other') {
      return 'autre';
    }
    return 'saisie'; // Valeur par défaut
  }

  get modalTitle(): string {
    switch (this.mode) {
      case 'create':
        return `Nouvelle Demande Autres Formation ${this.beneficiary?.nom || ''} [${this.beneficiary?.matricule || ''}]`;
      case 'view':
        // Utiliser le code de la formation ou l'ID en fallback
        const formationCode = this.trainingRequest?.trainingCode || 
                             this.trainingRequest?.code || 
                             this.trainingRequest?.trainingDemandId || 
                             this.trainingRequest?.id || '';
        return `Détails Demande de Formation ${formationCode}`;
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
        selectedCatalog: '',
        // Nouveaux champs
        proposedTrainer: '',
        logisticsItems: [],
        highImpactTraining: ''
      };
    }
  }

  private loadTrainingCatalogs(): void {
    if (this.trainingRequest.trainingTitleSource === 'catalogue' && this.trainingCatalogs.length === 0) {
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
          
          this.isLoadingCatalogs = false;
        },
        error: (error) => {
          this.isLoadingCatalogs = false;
        }
      });
    }
  }

  private loadDropdownData(): void {
    // Charger les types de formation pour tous les modes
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

    // Charger les options pour Cabinet ou Formateur proposé
    this.proposedTrainerOptions = [
      { id: 'local', name: 'Local' },
      { id: 'etranger', name: 'Etranger' },
      { id: 'gtf', name: 'GTF' }
    ];

    // Charger les options pour Formation à fort impact
    this.highImpactOptions = [
      { id: 'oui', name: 'OUI' },
      { id: 'non', name: 'NON' }
    ];

    // Charger les éléments logistiques
    this.logisticsItems = [
      { id: 'hebergement', name: 'Hébergement' },
      { id: 'transport', name: 'Transport' },
      { id: 'pause_cafe', name: 'Pause-café' },
      { id: 'dejeuner', name: 'Déjeuner' }
    ];
  }

  private loadTrainingTypes(): void {
    this.isLoadingTrainingTypes = true;
    
    this.apiVariations.getTrainingCatalogTypes().subscribe({
      next: (response: any) => {
        if (response && response.data && response.data.data) {
          this.trainingTypes = response.data.data;
        } else if (response && response.data) {
          this.trainingTypes = response.data;
        } else if (Array.isArray(response)) {
          this.trainingTypes = response;
        } else {
          this.trainingTypes = [];
        }
        
        this.isLoadingTrainingTypes = false;
        
        // En mode view, forcer la mise à jour des valeurs après le chargement
        if (this.mode === 'view' && this.trainingRequest?.trainingType) {
          this.updateFormValuesAfterDataLoad();
        }
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement des types de formation');
        this.trainingTypes = [];
        this.isLoadingTrainingTypes = false;
      }
    });
  }

  // Méthode pour forcer la mise à jour des valeurs après le chargement des données
  private updateFormValuesAfterDataLoad(): void {
    // Forcer la détection de changements pour les dropdowns
    setTimeout(() => {
      // Recharger les domaines si nécessaire
      if (this.trainingRequest?.trainingType) {
        this.loadTrainingDomains(this.trainingRequest.trainingType);
      }
      
      // Recharger les catalogues si nécessaire
      if (this.trainingRequest?.trainingTitleSource === 'catalogue') {
        this.loadTrainingCatalogs();
      }
    }, 100);
  }

  private loadCompetencies(): void {
    if (!this.eiaNumber) {
      this.competencies = [];
      return;
    }

    this.apiVariations.getTrainingDemandsEmployeeSkill(this.eiaNumber).subscribe({
      next: (response: any) => {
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
        
        this.filteredCompetencies = this.competencies;
      },
      error: (error: any) => {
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
    
    // Appel à l'API pour récupérer les domaines selon le type de formation
    this.apiVariations.getTrainingDomainsByType(trainingType).subscribe({
      next: (response: any) => {
        if (response && response.data && Array.isArray(response.data)) {
          this.trainingDomains = response.data;
        } else if (response && Array.isArray(response)) {
          this.trainingDomains = response;
        } else {
          this.trainingDomains = [];
        }
        
        this.isLoadingDomains = false;
        
        // En mode view, forcer la mise à jour des valeurs après le chargement
        if (this.mode === 'view' && this.trainingRequest?.trainingDomain) {
          // Forcer la détection de changements
          setTimeout(() => {
            this.forceDomainDisplayUpdate();
          }, 100);
        }
      },
      error: (error: any) => {
        this.trainingDomains = [];
        this.isLoadingDomains = false;
      }
    });
  }

  // Méthode spécifique pour charger les domaines en mode view
  private loadTrainingDomainsForView(trainingType: string): void {
    if (!trainingType) {
      this.trainingDomains = [];
      return;
    }

    this.isLoadingDomains = true;
    
    // Appel à l'API pour récupérer les domaines selon le type de formation
    this.apiVariations.getTrainingDomainsByType(trainingType).subscribe({
      next: (response: any) => {
        if (response && response.data && Array.isArray(response.data)) {
          this.trainingDomains = response.data;
        } else if (response && Array.isArray(response)) {
          this.trainingDomains = response;
        } else {
          this.trainingDomains = [];
        }
        
        this.isLoadingDomains = false;
        
        // En mode view, forcer la mise à jour des valeurs après le chargement
        if (this.trainingRequest?.trainingDomain) {
          // Forcer la détection de changements
          setTimeout(() => {
            this.forceDomainDisplayUpdate();
          }, 100);
        }
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des domaines en mode view:', error);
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

  // Méthodes pour le multiselect des compétences
  filterCompetencies(): void {
    if (!this.competencySearchTerm.trim()) {
      this.filteredCompetencies = this.competencies;
    } else {
      const searchTerm = this.competencySearchTerm.toLowerCase();
      this.filteredCompetencies = this.competencies.filter(comp => 
        comp.name.toLowerCase().includes(searchTerm) || 
        (comp.code && comp.code.toLowerCase().includes(searchTerm))
      );
    }
  }

  getCompetencyById(compId: string): any {
    return this.competencies.find(comp => comp.id === compId);
  }

  toggleCompetency(competencyId: string): void {
    if (this.mode === 'view') return;
    
    const isChecked = this.trainingRequest.competenciesToAcquire?.includes(competencyId);
    this.onCompetencyChange(competencyId, !isChecked);
  }

  removeCompetency(competencyId: string): void {
    if (this.mode === 'view') return;
    
    this.onCompetencyChange(competencyId, false);
  }

  clearAllCompetencies(): void {
    if (this.mode === 'view') return;
    
    this.trainingRequest.competenciesToAcquire = [];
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
      skills: this.hideCompetenciesField ? [] : this.trainingRequest.competenciesToAcquire?.map((compId: string) => {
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
      postTrainingEvaluationPeriod: this.getEvaluationPeriodName(this.trainingRequest.evaluationPeriod),
      budget: this.trainingRequest.budget,
      motivation: this.trainingRequest.motivation,
      efficacyMeasurement: this.trainingRequest.effectivenessMeasure,
      demandType: this.typeSheet || 'submitted',
      priority: this.trainingRequest.urgency === 'priority1' ? '1' : '2',
      trainingTitleType: this.trainingRequest.trainingTitleSource,
      // Nouveaux champs
      proposedTrainer: this.trainingRequest.proposedTrainer,
      logisticsItems: this.trainingRequest.logisticsItems || [],
      highImpactTraining: this.trainingRequest.highImpactTraining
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
        // Fermer le modal avec un résultat pour indiquer le succès
        this.activeModal.close({ success: true, action: 'saved' });
      },
      error: (error: any) => {
        this.isSaving = false;
        this.notificationService.error('Erreur lors de la sauvegarde de la demande de formation');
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

    this.apiVariations.saveTrainingSkillToDevelop(payload).subscribe({
      next: (response: any) => {
        this.isInitiating = false;
        this.notificationService.success('Demande de formation initiée avec succès');
        this.trainingRequestInitiated.emit(this.trainingRequest);
        this.refreshList.emit();
        // Fermer le modal avec un résultat pour indiquer le succès
        this.activeModal.close({ success: true, action: 'initiated' });
      },
      error: (error: any) => {
        this.isInitiating = false;
        this.notificationService.error('Erreur lors de l\'initiation de la demande de formation');
      }
    });
  }

  onCancel(): void {
    // Fermer le modal avec un résultat pour indiquer l'annulation
    this.activeModal.close({ success: false, action: 'cancelled' });
  }

  onTrainingTitleSourceChange(): void {
    if (this.trainingRequest.trainingTitleSource === 'catalogue') {
      this.loadTrainingCatalogs();
    }
  }

  selectTrainingTitleSource(source: string): void {
    if (this.mode === 'view') return;
    
    this.trainingRequest.trainingTitleSource = source;
    this.onTrainingTitleSourceChange();
  }

  onLogisticsItemChange(itemId: string, event: any): void {
    if (this.mode === 'view') return;
    
    if (!this.trainingRequest.logisticsItems) {
      this.trainingRequest.logisticsItems = [];
    }
    
    const isChecked = event.target.checked;
    
    if (isChecked) {
      if (!this.trainingRequest.logisticsItems.includes(itemId)) {
        this.trainingRequest.logisticsItems.push(itemId);
      }
    } else {
      this.trainingRequest.logisticsItems = this.trainingRequest.logisticsItems.filter(
        (item: string) => item !== itemId
      );
    }
  }

  getLocationName(locationId: string): string {
    const location = this.locations.find(l => l.id === locationId);
    return location ? location.name : locationId;
  }

  getEvaluationPeriodName(periodId: string): string {
    const period = this.evaluationPeriods.find(p => p.id === periodId);
    return period ? period.name : periodId;
  }

  getSkillsToDisplay(): any[] {
    // En mode initiate, ne pas afficher les compétences
    if (this.mode === 'initiate') {
      return [];
    }
    
    // Retourner les compétences dans le bon format pour l'affichage
    if (this.trainingRequest?.skillsToDevelop && Array.isArray(this.trainingRequest.skillsToDevelop) && this.trainingRequest.skillsToDevelop.length > 0) {
      return this.trainingRequest.skillsToDevelop;
    } else if (this.trainingRequest?.skills && Array.isArray(this.trainingRequest.skills) && this.trainingRequest.skills.length > 0) {
      const mappedSkills = this.trainingRequest.skills.map((skill: any) => ({
        skillCode: skill.skillCode || skill.id || skill.skillId || '',
        skillTitle: skill.skillTitle || skill.name || skill.title || skill.skillName || ''
      }));
      return mappedSkills;
    } else if (this.trainingRequest?.competenciesToAcquire && Array.isArray(this.trainingRequest.competenciesToAcquire) && this.trainingRequest.competenciesToAcquire.length > 0) {
      const mappedCompetencies = this.trainingRequest.competenciesToAcquire.map((comp: any) => ({
        skillCode: comp.skillCode || comp.id || comp.skillId || '',
        skillTitle: comp.skillTitle || comp.name || comp.title || comp.skillName || ''
      }));
      return mappedCompetencies;
    } else if (this.trainingRequest?.skillCode && this.trainingRequest?.skillTitle) {
      // Cas où les compétences sont directement dans l'objet (comme dans votre exemple)
      const singleSkill = {
        skillCode: this.trainingRequest.skillCode,
        skillTitle: this.trainingRequest.skillTitle
      };
      return [singleSkill];
    }
    
    return [];
  }

  onSectionClick(sectionName: string): void {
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
        // Les options sont maintenant toujours affichées
        break;
    }
  }

  // Méthodes pour gérer les onglets
  selectTab(tabId: string): void {
    this.activeTab = tabId;
  }

  isTabActive(tabId: string): boolean {
    return this.activeTab === tabId;
  }

  getTabClass(tabId: string): string {
    return this.isTabActive(tabId) ? 'nav-link active' : 'nav-link';
  }

  // Méthodes utilitaires pour améliorer l'affichage en mode view
  getDisplayValueForDropdown(value: any, options: any[], valueField: string = 'id', labelField: string = 'name'): string {
    if (!value || !options || options.length === 0) {
      return '';
    }
    
    const option = options.find((opt: any) => {
      return opt[valueField] === value || opt[valueField] === value.toString();
    });
    return option ? option[labelField] : value;
  }

  getDisplayValueForTrainingType(value: any): string {
    if (!value || !this.trainingTypes || this.trainingTypes.length === 0) {
      return value || '';
    }
    
    const option = this.trainingTypes.find((opt: any) => {
      return opt.trainingType === value || 
             opt.id === value || 
             opt.trainingTypeId === value;
    });
    return option ? option.trainingType : value;
  }

  getDisplayValueForTrainingDomain(value: any): string {
    console.log('🔍 getDisplayValueForTrainingDomain Debug:');
    console.log('- value:', value);
    console.log('- trainingRequest:', this.trainingRequest);
    console.log('- trainingDomains length:', this.trainingDomains?.length);
    console.log('- isLoadingDomains:', this.isLoadingDomains);
    
    if (!value) {
      return '';
    }
    
    // Vérifier d'abord si on a le nom du domaine directement dans les données
    if (this.trainingRequest?.trainingDomainName) {
      console.log('- Using trainingDomainName:', this.trainingRequest.trainingDomainName);
      return this.trainingRequest.trainingDomainName;
    }
    if (this.trainingRequest?.domainName) {
      console.log('- Using domainName:', this.trainingRequest.domainName);
      return this.trainingRequest.domainName;
    }
    if (this.trainingRequest?.trainingDomainLabel) {
      console.log('- Using trainingDomainLabel:', this.trainingRequest.trainingDomainLabel);
      return this.trainingRequest.trainingDomainLabel;
    }
    
    // Si les domaines ne sont pas encore chargés, retourner un message de chargement
    if (!this.trainingDomains || this.trainingDomains.length === 0) {
      console.log('- No domains loaded, returning loading message');
      return this.isLoadingDomains ? 'Chargement...' : 'Domaine non trouvé';
    }
    
    // Essayer plusieurs formats de correspondance
    const option = this.trainingDomains.find((opt: any) => {
      const matches = opt.id === value || 
                     opt.trainingCatalogId === value ||
                     opt.id === value.toString() ||
                     opt.trainingCatalogId === value.toString() ||
                     opt.id === parseInt(value) ||
                     opt.trainingCatalogId === parseInt(value);
      
      return matches;
    });
    
    if (option) {
      console.log('- Found option:', option);
      return option.label || option.name || option.title || value;
    } else {
      console.log('- No matching option found');
      return 'Domaine non trouvé';
    }
  }

  getDisplayValueForTrainingCatalog(value: any): string {
    if (!value || !this.trainingCatalogs || this.trainingCatalogs.length === 0) {
      return value || '';
    }
    
    const option = this.trainingCatalogs.find((opt: any) => {
      return opt.id === value || 
             opt.trainingCatalogId === value;
    });
    return option ? option.label : value;
  }

  // Méthode pour forcer la détection de changements
  private forceChangeDetection(): void {
    // Utiliser setTimeout pour forcer la détection de changements
    setTimeout(() => {
      // Cette méthode sera appelée après que toutes les données soient chargées
    }, 200);
  }

  // Méthode pour forcer la mise à jour de l'affichage des domaines
  private forceDomainDisplayUpdate(): void {
    setTimeout(() => {
      // Forcer la détection de changements pour l'affichage des domaines
    }, 100);
  }
} 