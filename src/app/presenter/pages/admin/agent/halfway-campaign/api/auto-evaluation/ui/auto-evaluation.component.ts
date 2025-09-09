import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/halfway-campaign/halfway-campaign-providers.token';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/final-campaign/final-campaign-providers.token';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { StorageService } from '@core/services/storage.service';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';

@Component({
  selector: 'app-auto-evaluation-api-halfway',
  standalone: true,
  imports: [ObjectivesTableComponent, UserInfoCardComponent],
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
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;

  constructor(
    private title: Title,
    private storageService: StorageService
  ) {
    this.title.setTitle(
      "Auto-évaluation API Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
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
    this.selectedMainTab = key;
  }

  getTabTitle(tabKey: string): string {
    const titles: { [key: string]: string } = {
      direction: 'Liste des objectifs direction',
      structure: 'Liste des objectifs de l\'entité',
      api: 'Liste de mes objectifs - Auto-évaluation API Mi-Parcours'
    };
    return titles[tabKey] || 'Liste de mes objectifs - Auto-évaluation API Mi-Parcours';
  }

  refreshTable(): void {
    if (this.objectivesTableComponent) {
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }
}
