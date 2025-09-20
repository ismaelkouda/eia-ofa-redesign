import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { JsonPipe } from '@angular/common';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/final-campaign/final-campaign-providers.token';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/halfway-campaign/halfway-campaign-providers.token';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { StorageService } from '@core/services/storage.service';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';
import { ApiSynthesisGlobalComponent } from '@shared/component/api-synthesis-global/api-synthesis-global.component';

@Component({
  selector: 'app-auto-evaluation-final-api',
  standalone: true,
  imports: [ObjectivesTableComponent, UserInfoCardComponent, JsonPipe, ApiSynthesisGlobalComponent],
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
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;
  
  // Données pour la synthèse globale
  globalSynthesis: any = null;
  isLoadingSynthesis = false;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private reportingUseCases: ReportingUseCases
  ) {
    this.title.setTitle(
      "Auto-Evaluation - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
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

  // Méthode publique pour forcer le rechargement de la synthèse globale
  public refreshGlobalSynthesis(): void {
    console.log('Rechargement forcé de la synthèse globale demandé (Final Auto-Eval)');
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
    console.log('=== DÉBUT loadGlobalSynthesis (Final Auto-Eval) ===');
    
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
        console.log('=== RÉPONSE API REÇUE (Final Auto-Eval) ===');
        this.globalSynthesis = response;
        this.isLoadingSynthesis = false;
        console.log('Synthèse globale API chargée:', response);
        console.log('=== FIN loadGlobalSynthesis (Final Auto-Eval) ===');
      },
      error: (error) => {
        console.error('=== ERREUR API (Final Auto-Eval) ===');
        console.error('Erreur lors du chargement de la synthèse globale API:', error);
        this.isLoadingSynthesis = false;
        console.log('=== FIN loadGlobalSynthesis (Final Auto-Eval - ERREUR) ===');
      }
    });
  }

  refreshTable(): void {
    if (this.objectivesTableComponent) {
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }
}
