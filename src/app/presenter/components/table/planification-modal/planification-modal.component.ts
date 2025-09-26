import { Component, EventEmitter, Input, Output, Inject, Optional } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-planification-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    FinalCampaignUseCases,
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    HalfwayCampaignUseCases,
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
  ],
  templateUrl: './planification-modal.component.html',
  styleUrls: ['./planification-modal.component.scss'],
})
export class PlanificationModalComponent {
  @Input() visible = false;
  @Input() apiNumber: string = '';
  @Input() eiaNumber: string = ''; // Nouveau paramètre pour EIA
  @Input() existingPlanDate: string = '';
  @Input() context: 'api' | 'eia' | 'campaign' = 'api'; // Nouveau paramètre pour distinguer le contexte
  @Input() actionType: string = ''; // Type d'action spécifique (ex: 'evaluation', 'revue', 'entretien', etc.)
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<string>();
  @Output() success = new EventEmitter<any>();
  @Output() error = new EventEmitter<string>();

  planForDate: string = '';
  isLoading: boolean = false;
  dateError: string = '';
  minDateTime: string = '';
  isRescheduling: boolean = false;

  constructor(
    private apiVariations: ApiVariationsUseCases,
    @Optional() private finalCampaignUseCases: FinalCampaignUseCases,
    @Optional() private halfwayCampaignUseCases: HalfwayCampaignUseCases,
    private notificationService: NotificationService
  ) {
    this.setMinDateTime();
  }

  ngOnInit() {
    this.setMinDateTime();
  }

  ngOnChanges() {
    if (this.visible && this.existingPlanDate) {
      this.isRescheduling = true;
      if (!this.planForDate) {
        this.planForDate = this.formatExistingDateForInput(this.existingPlanDate);
      }
    } else {
      this.isRescheduling = false;
    }
  }

  private formatExistingDateForInput(dateString: string): string {
    try {
      const date = new Date(dateString);
      return this.formatDateTimeForInput(date);
    } catch (error) {
      console.error('Erreur lors du formatage de la date existante:', error);
      return '';
    }
  }

  private setMinDateTime() {
    const now = new Date();
    // Ajouter 1 minute pour éviter les problèmes de timing
    now.setMinutes(now.getMinutes() + 1);
    this.minDateTime = this.formatDateTimeForInput(now);
  }

  private formatDateTimeForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  onDateChange() {
    this.validateDateTime();
  }

  private validateDateTime(): boolean {
    if (!this.planForDate) {
      this.dateError = '';
      return false;
    }

    const selectedDateTime = new Date(this.planForDate);
    const now = new Date();

    // Vérifier si la date/heure sélectionnée est dans le passé
    if (selectedDateTime <= now) {
      this.dateError = 'La date et l\'heure sélectionnées ne peuvent pas être dans le passé';
      return false;
    }

    // Vérifier si c'est aujourd'hui mais l'heure est déjà passée
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(selectedDateTime);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate.getTime() === today.getTime()) {
      const currentTime = new Date();
      if (selectedDateTime.getTime() <= currentTime.getTime()) {
        this.dateError = 'L\'heure sélectionnée est déjà passée pour aujourd\'hui';
        return false;
      }
    }

    this.dateError = '';
    return true;
  }

  onSubmit() {
    const identifier = this.context === 'eia' ? this.eiaNumber : this.apiNumber;
    
    if (!this.planForDate || !identifier) {
      this.error.emit('Veuillez sélectionner une date et un numéro d\'identification');
      return;
    }

    // Valider la date/heure avant soumission
    if (!this.validateDateTime()) {
      this.error.emit(this.dateError || 'Date/heure invalide');
      return;
    }

    this.isLoading = true;

    const formattedDate = this.formatDateForAPI(this.planForDate);

    // Utiliser le service approprié selon le contexte
    if (this.context === 'eia') {
      // Pour EIA, utiliser le service EIA avec eiaNumber
      this.apiVariations.scheduleEIA(identifier, formattedDate).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.success.emit(response);
          this.submit.emit(this.planForDate);
          this.resetForm();
        },
        error: (err) => {
          this.isLoading = false;
          const errorMessage = err?.error?.message || 'Erreur lors de la planification EIA';
          this.error.emit(errorMessage);
          console.error(errorMessage);
        }
      });
    } else if (this.context === 'campaign') {
      // Pour les campagnes (final-campaign/halfway-campaign), utiliser les bons use cases
      const useCase = this.getCampaignUseCase();
      if (useCase) {
        useCase.planifyEmployee(identifier, formattedDate).subscribe({
          next: (response: any) => {
            this.isLoading = false;
            this.success.emit(response);
            this.submit.emit(this.planForDate);
            this.resetForm();
          },
          error: (err: any) => {
            this.isLoading = false;
            const errorMessage = err?.error?.message || 'Erreur lors de la planification';
            this.error.emit(errorMessage);
            console.error(errorMessage);
          }
        });
      } else {
        this.isLoading = false;
        this.error.emit('Service de planification non disponible');
      }
    } else {
      // Pour API, utiliser le service existant avec apiNumber
      this.apiVariations.scheduleAPI(identifier, formattedDate).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.success.emit(response);
          this.submit.emit(this.planForDate);
          this.resetForm();
        },
        error: (err) => {
          this.isLoading = false;
          const errorMessage = err?.error?.message || 'Erreur lors de la planification';
          this.error.emit(errorMessage);
          console.error(errorMessage);
        }
      });
    }
  }

  onClose() {
    this.resetForm();
    this.close.emit();
  }

  private formatDateForAPI(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
  }

  getFormattedDisplayDate(): string {
    if (!this.planForDate) {
      return '';
    }
    
    const date = new Date(this.planForDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${day}-${month}-${year} ${hours}:${minutes}`;
  }

  private getCampaignUseCase(): any {
    // Détecter le contexte selon l'URL
    const currentUrl = window.location.pathname;
    if (currentUrl.includes('final-campaign')) {
      return this.finalCampaignUseCases;
    } else if (currentUrl.includes('halfway-campaign')) {
      return this.halfwayCampaignUseCases;
    }
    return null;
  }

  getFormattedExistingDate(): string {
    if (!this.existingPlanDate) {
      return '';
    }
    
    try {
      const date = new Date(this.existingPlanDate);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      
      return `${day}-${month}-${year} ${hours}:${minutes}`;
    } catch (error) {
      console.error('Erreur lors du formatage de la date existante:', error);
      return this.existingPlanDate; // Retourner la chaîne originale si le formatage échoue
    }
  }

  private resetForm() {
    this.planForDate = '';
    this.isLoading = false;
    this.dateError = '';
    this.isRescheduling = false;
    this.existingPlanDate = '';
    this.setMinDateTime();
  }

  /**
   * Génère le titre du modal de manière dynamique selon le contexte et le type d'action
   */
  getModalTitle(): string {
    const actionPrefix = this.isRescheduling ? 'Réplanifier' : 'Planifier';
    
    // Si un type d'action spécifique est fourni, l'utiliser
    if (this.actionType) {
      return `${actionPrefix} ${this.actionType}`;
    }
    
    // Sinon, utiliser la logique par défaut selon le contexte
    switch (this.context) {
      case 'eia':
        return `${actionPrefix} une évaluation EIA`;
      case 'campaign':
        return `${actionPrefix} une évaluation de campagne`;
      case 'api':
      default:
        return `${actionPrefix} une évaluation API`;
    }
  }
}
