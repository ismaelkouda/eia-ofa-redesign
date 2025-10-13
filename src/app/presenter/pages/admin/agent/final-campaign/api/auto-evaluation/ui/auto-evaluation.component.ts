import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { JsonPipe } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/final-campaign/final-campaign-providers.token';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/halfway-campaign/halfway-campaign-providers.token';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { StorageService } from '@core/services/storage.service';
import { NotificationService } from '@core/services/notification.service';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';
import { ApiSynthesisGlobalComponent } from '@shared/component/api-synthesis-global/api-synthesis-global.component';
import { ConfirmSubmitModalComponent } from './confirm-submit-modal.component';
import { GlobalEvaluationSynthesisComponent } from '@shared/component/global-evaluation-synthesis/global-evaluation-synthesis.component';

@Component({
  selector: 'app-auto-evaluation-final-api',
  standalone: true,
  imports: [ObjectivesTableComponent, UserInfoCardComponent, JsonPipe, ApiSynthesisGlobalComponent, ConfirmSubmitModalComponent, GlobalEvaluationSynthesisComponent],
  providers: [
    ReportingUseCases,
    ...REPORTING_PROVIDERS,
    FinalCampaignUseCases,
    ...FINAL_CAMPAIGN_PROVIDERS,
    HalfwayCampaignUseCases,
    ...HALFWAY_CAMPAIGN_PROVIDERS
  ],
  templateUrl: './auto-evaluation.component.html',
  styleUrl: './auto-evaluation.component.scss'
})
export class AutoEvaluationFinalApiComponent implements OnInit {
  @Input() currentStatus: string = '';
  
  @ViewChild(ObjectivesTableComponent) objectivesTableComponent!: ObjectivesTableComponent;
  
  mainTabs = [
    { key: 'structure', label: 'Objectifs entité' },
    { key: 'api', label: 'Mon API' },
    { key: 'synthesis', label: 'Synthèse globale' },
    { key: 'global-synthesis', label: 'SYNTHÈSE GLOBALE EIA & API' },
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;
  
  // Données pour la synthèse globale
  globalSynthesis: any = null;
  isLoadingSynthesis = false;
  
  // Données pour la synthèse globale EIA & API
  globalEvaluationSynthesis: any = null;
  isLoadingGlobalEvaluationSynthesis = false;
  
  // Propriétés pour la soumission de l'auto-évaluation
  isSubmittingAutoEvaluation = false;
  private currentModalRef: any = null;
  
  // Propriétés pour le statut API
  apiStatus: string = '';
  showSubmitButton = true;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private reportingUseCases: ReportingUseCases,
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private finalCampaignUseCases: FinalCampaignUseCases
  ) {
    this.title.setTitle(
      "Auto-Evaluation - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  async ngOnInit() {
    await this.loadUserInfo();
    await this.loadApiStatus();
  }

  private async loadUserInfo(): Promise<void> {
    try {
      const userData = await this.storageService.getData('user');
      if (userData) {
        // S'assurer que l'objet position a la bonne structure pour éviter "object object"
        this.user = {
          ...userData,
          position: userData.position ? {
            fullName: userData.position.fullName || userData.position.name || userData.position.title || userData.poste || userData.role || 'Non spécifié'
          } : null
        };
      }
    } catch (error) {
      console.error('Erreur lors du chargement des informations utilisateur:', error);
    } finally {
      this.isLoadingUser = false;
    }
  }

  private async loadApiStatus(): Promise<void> {
    try {
      this.finalCampaignUseCases.getMyApiEvalStatus().subscribe({
        next: (response) => {
          console.log('✅ Statut API récupéré:', response);
          this.apiStatus = response?.data?.status || response?.status || response?.apiStatus || '';
          
          // Afficher le bouton uniquement si le statut est 'initialized'
          const statusLower = this.apiStatus?.toLowerCase() || '';
          this.showSubmitButton = statusLower === 'initialized';
          console.log('🔍 showSubmitButton:', this.showSubmitButton, 'apiStatus:', this.apiStatus, 'statusLower:', statusLower);
        },
        error: (error) => {
          console.error('❌ Erreur lors du chargement du statut API:', error);
          // En cas d'erreur, afficher le bouton par défaut
          this.showSubmitButton = true;
        }
      });
    } catch (error) {
      console.error('❌ Erreur lors du chargement du statut API:', error);
      this.showSubmitButton = true;
    }
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
    
    // Charger la synthèse globale si l'onglet est sélectionné
    if (key === 'synthesis') {
      this.loadGlobalSynthesis();
    }
    
    // Charger la synthèse globale EIA & API si l'onglet est sélectionné
    if (key === 'global-synthesis') {
      this.loadGlobalEvaluationSynthesis();
    }
  }

  // Méthode publique pour forcer le rechargement de la synthèse globale
  public refreshGlobalSynthesis(): void {
    
    this.loadGlobalSynthesis();
  }

  getTabTitle(tabKey: string): string {
    const titles: { [key: string]: string } = {
      direction: 'Liste des objectifs direction',
      structure: 'Liste des objectifs de l\'entité',
      api: 'Liste de mes objectifs - Auto-évaluation API Finale',
      synthesis: 'Synthèse globale des évaluations'
    };
    return titles[tabKey] || 'Liste de mes objectifs - Auto-évaluation API Finale';
  }

  private loadGlobalSynthesis(): void {
    
    // Forcer le rechargement en vidant d'abord les données existantes
    this.globalSynthesis = null;
    this.isLoadingSynthesis = true;
    
    // Utiliser la nouvelle API spécifique aux évaluations API
    const apiNumber = this.user?.apiEvalNumber || 'API-EVAL2109-2025';
    const typeEvaluation = 'submitted'; // auto-evaluation = submitted
    
    // Ajouter un timestamp pour éviter le cache et forcer le rechargement
    const timestamp = Date.now();
    
    this.reportingUseCases.getApiGlobalSynthesis(apiNumber, typeEvaluation).subscribe({
      next: (response) => {
        
        this.globalSynthesis = response;
        this.isLoadingSynthesis = false;
        
      },
      error: (error) => {
        console.error('=== ERREUR API (Final Auto-Eval) ===');
        console.error('Erreur lors du chargement de la synthèse globale API:', error);
        this.isLoadingSynthesis = false;
        
      }
    });
  }

  private loadGlobalEvaluationSynthesis(): void {
    this.globalEvaluationSynthesis = null;
    this.isLoadingGlobalEvaluationSynthesis = true;
    
    const params = {
      evaluationType: 'submitted', // auto-evaluation = submitted
      apiEvalNumber: this.user?.apiEvalNumber
    };
    
    this.reportingUseCases.getGlobalEvaluationsSynthesis(params).subscribe({
      next: (response) => {
        this.globalEvaluationSynthesis = response;
        this.isLoadingGlobalEvaluationSynthesis = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement de la synthèse globale EIA & API:', error);
        this.isLoadingGlobalEvaluationSynthesis = false;
      }
    });
  }

  getGlobalEvaluationSynthesisApiCall() {
    return (params: any) => {
      return this.reportingUseCases.getGlobalEvaluationsSynthesis(params).toPromise();
    };
  }

  refreshTable(): void {
    if (this.objectivesTableComponent) {
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }

  confirmSubmitAutoEvaluation(): void {
    // Ouvrir le modal directement
    this.currentModalRef = this.modalService.open(ConfirmSubmitModalComponent, {
      backdrop: 'static',
      keyboard: false,
      size: 'md',
      centered: true
    });

    this.currentModalRef.componentInstance.confirmed.subscribe((comment: string) => {
      this.submitAutoEvaluation(comment);
    });
  }

  submitAutoEvaluation(comment: string = ''): void {
    if (!this.user?.apiEvalNumber) {
      console.error('apiEvalNumber manquant pour la soumission');
      return;
    }

    this.isSubmittingAutoEvaluation = true;
    
    // Mettre à jour l'état dans le modal
    if (this.currentModalRef) {
      this.currentModalRef.componentInstance.isSubmitting = true;
    }
    
    const payload = {
      apiEvalNumber: this.user.apiEvalNumber,
      submittedComment: comment || undefined,
      submittedJustificationComment: undefined // À récupérer depuis le tableau des objectifs
    };
    // Appel API réel
    this.finalCampaignUseCases.submitAutoEvaluation(payload).subscribe({
      next: (response) => {
        // Afficher toujours un message personnalisé pour l'auto-évaluation
        this.notificationService.success('Auto-évaluation soumise avec succès !');
        this.refreshTable();
        this.isSubmittingAutoEvaluation = false;
        // Fermer le modal seulement en cas de succès
        if (this.currentModalRef) {
          this.currentModalRef.close();
        }
      },
      error: (error) => {
        console.error('Erreur lors de la soumission de l\'auto-évaluation:', error);
        // Utiliser le message d'erreur de l'API s'il existe
        const errorMessage = error?.error?.message || error?.message || 'Erreur lors de la soumission';
        this.notificationService.error(errorMessage);
        this.isSubmittingAutoEvaluation = false;
        // Mettre à jour l'état dans le modal
        if (this.currentModalRef) {
          this.currentModalRef.componentInstance.isSubmitting = false;
        }
        // Ne pas fermer le modal en cas d'erreur
      }
    });
  }
}
