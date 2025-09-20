import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { JsonPipe } from '@angular/common';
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
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { EvaluationAcceptModalComponent } from '@components/modals/evaluation-accept-modal/evaluation-accept-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiSynthesisGlobalComponent } from '@shared/component/api-synthesis-global/api-synthesis-global.component';

@Component({
  selector: 'app-employee-final-api',
  standalone: true,
  imports: [
    ObjectivesTableComponent, 
    UserInfoCardComponent,
    EvaluationStepperComponent,
    CommonModule,
    TranslateModule,
    ModalConfirmComponent,
    EvaluationAcceptModalComponent,
    JsonPipe,
    ApiSynthesisGlobalComponent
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
    { key: 'synthesis', label: 'Synthèse globale' },
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;
  private subscriptions = new Subscription();
  
  // Données pour la synthèse globale
  globalSynthesis: any = null;
  isLoadingSynthesis = false;
  
  // Stepper properties
  stepperStatus: string = '';
  isLoadingStepper = true;
  
  // Accept button properties
  showAcceptButton = false;
  isAccepting = false;
  isAcceptingApi = false;
  
  // Evaluation properties
  evaluationRatingByAgent: number = 0;
  platformEvaluationRatingByAgent: number = 0;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private finalCampaignUseCases: FinalCampaignUseCases,
    private reportingUseCases: ReportingUseCases,
    private notificationService: NotificationService,
    private modalService: NgbModal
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
    console.log(`Changement d'onglet vers: ${tabKey}`);
    this.selectedMainTab = tabKey;
    
    // Charger la synthèse globale si l'onglet est sélectionné
    if (tabKey === 'synthesis') {
      console.log('Onglet Synthèse globale sélectionné - Rechargement des données');
      this.loadGlobalSynthesis();
    }
  }

  // Méthode publique pour forcer le rechargement de la synthèse globale
  public refreshGlobalSynthesis(): void {
    console.log('Rechargement forcé de la synthèse globale demandé');
    this.loadGlobalSynthesis();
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
    // En mode évaluation (final-campaign), afficher les boutons si le statut est "completed"
    // En mode déclinaison, ce serait "reviewed"
    const isEvaluationMode = true; // final-campaign est toujours en mode évaluation
    const requiredStatus = isEvaluationMode ? 'completed' : 'reviewed';
    
    this.showAcceptButton = this.stepperStatus === requiredStatus;
  }

  onAcceptAll(): void {
    if (this.isAccepting) return;
    
    // Ouvrir le modal de confirmation
    this.openAcceptAllConfirmation();
  }

  private openAcceptAllConfirmation(): void {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.title = 'Confirmation d\'acceptation';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir accepter tous les objectifs ?';
    modalRef.componentInstance.confirmText = 'Accepter tous';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.componentInstance.showCommentInput = true;
    modalRef.componentInstance.isLoading = this.isAccepting;

    modalRef.componentInstance.confirmAction.subscribe((comment: string) => {
      this.performAcceptAll(comment);
      modalRef.close();
    });

    modalRef.componentInstance.cancelAction?.subscribe(() => {
      console.log('Accept all modal cancelled');
      modalRef.close();
    });
  }

  private performAcceptAll(comment: string = ''): void {
    this.isAccepting = true;
    
    // Appeler l'API pour accepter tous les objectifs
    const payload = {
      apiEvalNumber: this.user?.apiEvalNumber || `API-EVAL${this.user?.employeeId}-${new Date().getFullYear()}`,
      acceptedComment: comment || 'J\'ai accepté tous les objectifs',
      canClose: false // canClose = false pour "Accepter tous"
    };
    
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
    });
  }

  onAcceptApi(): void {
    if (this.isAcceptingApi) return;
    
    // Ouvrir le modal de confirmation
    this.openAcceptApiConfirmation();
  }

  private openAcceptApiConfirmation(): void {
    console.log('Opening evaluation modal...');
    const modalRef = this.modalService.open(EvaluationAcceptModalComponent, {
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.title = 'Évaluation et acceptation de l\'API';
    modalRef.componentInstance.message = 'Veuillez noter l\'évaluation avant d\'accepter l\'API. Cette action est irréversible.';
    modalRef.componentInstance.confirmText = 'Accepter l\'API';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.componentInstance.isLoading = this.isAcceptingApi;

    modalRef.componentInstance.confirm.subscribe((data: any) => {
      console.log('Modal confirmed with data:', data);
      this.performAcceptApi(data.comment, data.evaluationRatingByAgent, data.platformEvaluationRatingByAgent);
      modalRef.close();
    });

    modalRef.componentInstance.cancel.subscribe(() => {
      console.log('Modal cancelled');
      modalRef.close();
    });
  }

  private performAcceptApi(comment: string = '', evaluationRating: number = 0, platformRating: number = 0): void {
    this.isAcceptingApi = true;
    
    // Appeler l'API pour accepter l'API avec canClose = true
    const payload = {
      apiEvalNumber: this.user?.apiEvalNumber || `API-EVAL${this.user?.employeeId}-${new Date().getFullYear()}`,
      acceptedComment: comment || 'J\'ai accepté l\'API',
      evaluationRatingByAgent: evaluationRating,
      platformEvaluationRatingByAgent: platformRating,
      canClose: true // canClose = true pour "Accepter l'API"
    };
    
    this.finalCampaignUseCases.bulkAcceptObjectives(payload).subscribe({
      next: (response: any) => {
        console.log('Accept API response:', response);
        this.notificationService.success('L\'API a été acceptée avec succès');
        this.loadStepperStatus(); // Recharger le statut
        this.refreshTable(); // Rafraîchir le tableau
        this.isAcceptingApi = false;
      },
      error: (error: any) => {
        console.error('Error accepting API:', error);
        this.notificationService.error('Erreur lors de l\'acceptation de l\'API');
        this.isAcceptingApi = false;
      }
    });
  }

  private loadGlobalSynthesis(): void {
    console.log('=== DÉBUT loadGlobalSynthesis ===');
    
    // Forcer le rechargement en vidant d'abord les données existantes
    this.globalSynthesis = null;
    this.isLoadingSynthesis = true;
    
    // Utiliser la nouvelle API spécifique aux évaluations API
    const apiNumber = this.user?.apiEvalNumber || `API-EVAL${this.user?.employeeId}-${new Date().getFullYear()}`;
    const typeEvaluation = 'normal'; // evaluation = normal
    
    // Ajouter un timestamp pour éviter le cache et forcer le rechargement
    const timestamp = Date.now();
    console.log(`Rechargement de la synthèse globale API à ${new Date(timestamp).toLocaleTimeString()}`);
    console.log(`API Number: ${apiNumber}, Type Evaluation: ${typeEvaluation}`);
    
    this.reportingUseCases.getApiGlobalSynthesis(apiNumber, typeEvaluation).subscribe({
      next: (response) => {
        console.log('=== RÉPONSE API REÇUE ===');
        this.globalSynthesis = response;
        this.isLoadingSynthesis = false;
        console.log('Synthèse globale API chargée:', response);
        console.log('=== FIN loadGlobalSynthesis ===');
      },
      error: (error) => {
        console.error('=== ERREUR API ===');
        console.error('Erreur lors du chargement de la synthèse globale API:', error);
        this.isLoadingSynthesis = false;
        console.log('=== FIN loadGlobalSynthesis (ERREUR) ===');
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
} 