import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { StorageService } from '@core/services/storage.service';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/final-campaign/final-campaign-providers.token';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_PROVIDERS } from '@core/tokens/modules/halfway-campaign/halfway-campaign-providers.token';
import { EvaluationStepperComponent } from '@pages/admin/agent/api-variations/employees/ui/evaluation-stepper/evaluation-stepper.component';
import { NotificationService } from '@core/services/notification.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-final-api',
  standalone: true,
  imports: [
    ObjectivesTableComponent, 
    UserInfoCardComponent,
    EvaluationStepperComponent,
    CommonModule,
    TranslateModule
  ],
  providers: [
    ReportingUseCases,
    ...REPORTING_PROVIDERS,
    FinalCampaignUseCases,
    ...FINAL_CAMPAIGN_PROVIDERS,
    HalfwayCampaignUseCases,
    ...HALFWAY_CAMPAIGN_PROVIDERS,
    NotificationService
  ],
  templateUrl: './employee-final.component.html',
  styleUrl: './employee-final.component.scss',
})
export class EmployeeFinalApiComponent implements OnInit, OnDestroy {
  @Input() currentStatus: string = '';
  
  @ViewChild(ObjectivesTableComponent) objectivesTableComponent!: ObjectivesTableComponent;
  
  mainTabs = [
    { key: 'structure', label: 'Objectifs entité' },
    { key: 'api', label: 'Mon API Finale' },
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;
  private subscriptions = new Subscription();
  
  // Stepper properties
  stepperStatus: string = '';
  isLoadingStepper = true;
  
  // Accept button properties
  showAcceptButton = false;
  isAccepting = false;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private finalCampaignUseCases: FinalCampaignUseCases,
    private notificationService: NotificationService
  ) {
    this.title.setTitle(
      "Mon API Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  async ngOnInit() {
    await this.loadUserInfo();
    this.loadStepperStatus();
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

  selectMainTab(tabKey: string): void {
    this.selectedMainTab = tabKey;
  }

  getTabTitle(tabKey: string): string {
    const tab = this.mainTabs.find(t => t.key === tabKey);
    return tab ? tab.label : '';
  }

  refreshTable(): void {
    if (this.objectivesTableComponent) {
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }

  private loadStepperStatus(): void {
    this.isLoadingStepper = true;
    this.subscriptions.add(
      this.finalCampaignUseCases.getMyApiEvalStatus().subscribe({
        next: (response: any) => {
          console.log('Stepper status response:', response);
          this.stepperStatus = response?.data?.status || 'initialized';
          this.updateAcceptButtonVisibility();
          this.isLoadingStepper = false;
        },
        error: (error: any) => {
          console.error('Error loading stepper status:', error);
          this.stepperStatus = 'initialized';
          this.updateAcceptButtonVisibility();
          this.isLoadingStepper = false;
        }
      })
    );
  }

  private updateAcceptButtonVisibility(): void {
    // Afficher le bouton "Accepter" si le statut est "reviewed" (revu)
    this.showAcceptButton = this.stepperStatus === 'reviewed';
  }

  onAcceptAll(): void {
    if (this.isAccepting) return;
    
    this.isAccepting = true;
    
    // Appeler l'API pour accepter tous les objectifs
    const payload = {
      apiNumber: this.user?.apiNumber,
      employeeId: this.user?.employeeId,
      year: new Date().getFullYear().toString()
    };
    
    this.subscriptions.add(
      this.finalCampaignUseCases.bulkAcceptObjectives(payload).subscribe({
        next: (response: any) => {
          console.log('Accept all response:', response);
          this.notificationService.success('Tous les objectifs ont été acceptés avec succès');
          this.loadStepperStatus(); // Recharger le statut
          this.refreshTable(); // Rafraîchir le tableau
          this.isAccepting = false;
        },
        error: (error: any) => {
          console.error('Error accepting objectives:', error);
          this.notificationService.error('Erreur lors de l\'acceptation des objectifs');
          this.isAccepting = false;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
} 