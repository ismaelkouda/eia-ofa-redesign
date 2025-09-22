import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/halfway-campaign/halfway-campaign-providers.token';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/final-campaign/final-campaign-providers.token';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { StorageService } from '@core/services/storage.service';
import { NotificationService } from '@core/services/notification.service';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';
import { ApiSynthesisGlobalComponent } from '@shared/component/api-synthesis-global/api-synthesis-global.component';
import { ConfirmSubmitModalComponent } from './confirm-submit-modal.component';

@Component({
  selector: 'app-auto-evaluation-api-halfway',
  standalone: true,
  imports: [ObjectivesTableComponent, UserInfoCardComponent, ApiSynthesisGlobalComponent],
  providers: [
    ReportingUseCases,
    ...REPORTING_PROVIDERS,
    HalfwayCampaignUseCases,
    ...HALFWAY_CAMPAIGN_PROVIDERS,
    FinalCampaignUseCases,
    ...FINAL_CAMPAIGN_PROVIDERS
  ],
  templateUrl: './auto-evaluation.component.html',
  styleUrl: './auto-evaluation.component.scss'
})
export class AutoEvaluationComponent implements OnInit {
  @Input() currentStatus: string = '';
  
  @ViewChild(ObjectivesTableComponent) objectivesTableComponent!: ObjectivesTableComponent;
  
  mainTabs = [
    { key: 'structure', label: 'Objectifs entité' },
    { key: 'api', label: 'Mon API' },
    { key: 'synthesis', label: 'Synthèse globale' },
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;
  
  // Données pour la synthèse globale
  globalSynthesis: any = null;
  isLoadingSynthesis = false;
  
  // Propriétés pour la soumission de l'auto-évaluation
  isSubmittingAutoEvaluation = false;
  private currentModalRef: any = null;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private reportingUseCases: ReportingUseCases,
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private halfwayCampaignUseCases: HalfwayCampaignUseCases
  ) {
    this.title.setTitle(
      "API Réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  async ngOnInit() {
    await this.loadUserInfo();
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

  selectMainTab(key: string): void {
    console.log(`Changement d'onglet vers: ${key}`);
    this.selectedMainTab = key;
    
    // Charger la synthèse globale si l'onglet est sélectionné
    if (key === 'synthesis') {
      console.log('Onglet Synthèse globale sélectionné - Rechargement des données');
      this.loadGlobalSynthesis();
    }
  }

  getTabTitle(tabKey: string): string {
    const titles: { [key: string]: string } = {
      direction: 'Liste des objectifs direction',
      structure: 'Liste des objectifs de l\'entité',
      api: 'Liste de mes objectifs - Auto-évaluation API Mi-Parcours',
      synthesis: 'Synthèse globale des évaluations'
    };
    return titles[tabKey] || 'Liste de mes objectifs - Auto-évaluation API Mi-Parcours';
  }

  refreshTable(): void {
    if (this.objectivesTableComponent) {
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }

  // Méthode publique pour forcer le rechargement de la synthèse globale
  public refreshGlobalSynthesis(): void {
    console.log('Rechargement forcé de la synthèse globale demandé (Halfway Auto-Eval)');
    this.loadGlobalSynthesis();
  }

  private loadGlobalSynthesis(): void {
    console.log('=== DÉBUT loadGlobalSynthesis (Halfway Auto-Eval) ===');
    
    // Forcer le rechargement en vidant d'abord les données existantes
    this.globalSynthesis = null;
    this.isLoadingSynthesis = true;
    
    // Utiliser la nouvelle API spécifique aux évaluations API
    const apiNumber = this.user?.apiEvalNumber || 'API-EVAL2109-2025';
    const typeEvaluation = 'submitted'; // auto-evaluation = submitted
    
    // Ajouter un timestamp pour éviter le cache et forcer le rechargement
    const timestamp = Date.now();
    console.log(`Rechargement de la synthèse globale API à ${new Date(timestamp).toLocaleTimeString()}`);
    console.log(`API Number: ${apiNumber}, Type Evaluation: ${typeEvaluation}`);
    
    this.reportingUseCases.getApiGlobalSynthesis(apiNumber, typeEvaluation).subscribe({
      next: (response) => {
        console.log('=== RÉPONSE API REÇUE (Halfway Auto-Eval) ===');
        this.globalSynthesis = response;
        this.isLoadingSynthesis = false;
        console.log('Synthèse globale API chargée:', response);
        console.log('=== FIN loadGlobalSynthesis (Halfway Auto-Eval) ===');
      },
      error: (error) => {
        console.error('=== ERREUR API (Halfway Auto-Eval) ===');
        console.error('Erreur lors du chargement de la synthèse globale API:', error);
        this.isLoadingSynthesis = false;
        console.log('=== FIN loadGlobalSynthesis (Halfway Auto-Eval - ERREUR) ===');
      }
    });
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

    console.log('Soumission de l\'auto-évaluation avec payload:', payload);
    
    // Appel API réel
    this.halfwayCampaignUseCases.submitAutoEvaluation(payload).subscribe({
      next: (response) => {
        console.log('Auto-évaluation soumise avec succès:', response);
        // Utiliser le message de l'API s'il existe, sinon pas de message
        if (response?.message) {
          this.notificationService.success(response.message);
        }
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
