import { Component, OnInit, ViewChild, Inject, Optional } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
<<<<<<< HEAD
import { ActivatedRoute, Router } from '@angular/router';
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
import { CommonModule } from '@angular/common';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeMeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-me/employee-me.component';
import { EvaluationStepperComponent } from '@pages/admin/agent/api-variations/employees/ui/evaluation-stepper/evaluation-stepper.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
<<<<<<< HEAD
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a

@Component({
  selector: 'app-employee',
  standalone: true,
  templateUrl: './employee.component.html',
  styleUrls: ['./employee.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    EmployeeListComponent,
    EmployeeMeComponent,
    EvaluationStepperComponent,
  ],
  providers: [
    // Default providers for API variations
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    // Campaign providers
    FinalCampaignUseCases,
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    HalfwayCampaignUseCases,
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
<<<<<<< HEAD
    // Default providers for API variations
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    // Campaign providers
    FinalCampaignUseCases,
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    HalfwayCampaignUseCases,
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
  ],
})
export class EmployeeComponent implements OnInit {
  public type: string;
  public sectionTitle: string;
  currentStep: string = '';
  currentStatus: string = '';
  apiNumber: string = '';
  isAcceptingAll: boolean = false;
  isAcceptingApi: boolean = false;
<<<<<<< HEAD
  isAcceptingApi: boolean = false;
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
  
  @ViewChild(EmployeeMeComponent) employeeMeComponent!: EmployeeMeComponent;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
<<<<<<< HEAD
    private router: Router,
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
    @Optional() @Inject('FinalCampaignUseCases') private finalCampaignUseCases: FinalCampaignUseCases,
    @Optional() @Inject('HalfwayCampaignUseCases') private halfwayCampaignUseCases: HalfwayCampaignUseCases,
    @Optional() private apiVariations: ApiVariationsUseCases,
    private modalService: NgbModal,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.type = params.get('type') || '';
      this.sectionTitle = this.mapTitle(this.type);
      
      if (this.type === 'me') {
        this.getCurrentStatus();
      }
    });
  }

  private getCurrentStatus(): void {
    const useCases = this.getUseCases();
    if (!useCases) {
      console.error('Cannot get current status: no use cases available');
      return;
    }
    useCases.getMyApiStatus().subscribe({
      next: (res: any) => {
        this.currentStatus = res?.data?.status || '';
        this.apiNumber = res?.data?.apiNumber || '';
        this.currentStep = this.currentStatus;
      },
      error: (error: any) => {
        console.error('EmployeeComponent: Error getting API status:', error);
<<<<<<< HEAD
      },
      error: (error: any) => {
        console.error('EmployeeComponent: Error getting API status:', error);
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
      }
    });
  }

  private getUseCases(): any {
    // Détecter le contexte selon l'URL complète
    const fullUrl = this.route.snapshot.url.map(segment => segment.path).join('/');
    // Essayer de remonter dans la hiérarchie des routes pour obtenir l'URL complète
    let currentRoute: ActivatedRoute | null = this.route;
    let fullPath = '';
    while (currentRoute) {
      if (currentRoute.snapshot.url.length > 0) {
        fullPath = currentRoute.snapshot.url.map(segment => segment.path).join('/') + (fullPath ? '/' + fullPath : '');
      }
      currentRoute = currentRoute.parent;
    }
    if (fullPath.includes('final-campaign') && this.finalCampaignUseCases) {
      return this.finalCampaignUseCases;
    } else if (fullPath.includes('halfway-campaign') && this.halfwayCampaignUseCases) {
      return this.halfwayCampaignUseCases;
    }
    
    // Fallback to API variations use cases
    if (this.apiVariations) {
      return this.apiVariations;
    }
    
    // Si aucun use case n'est disponible, retourner null
    console.error('No use cases available for the current context');
    return null;
  }

  onAcceptAllObjectives(): void {
    this.isAcceptingAll = true;
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Accepter tous les objectifs';
    modalRef.componentInstance.message = 'Merci de saisir un commentaire pour l\'acceptation en masse :';
    modalRef.componentInstance.confirmText = 'Valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.showCommentInput = true;

    // Écouter l'événement de confirmation
    modalRef.componentInstance.confirmAction.subscribe((comment: string) => {
      if (comment) {
        const payload = {
          apiNumber: this.apiNumber,
          employeeId: '',
          year: new Date().getFullYear().toString(),
          acceptedComment: comment,
          canClose: false // canClose = false pour "Accepter tous"
<<<<<<< HEAD
          acceptedComment: comment,
          canClose: false // canClose = false pour "Accepter tous"
=======
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
        };
        const useCases = this.getUseCases();
        if (!useCases) {
          console.error('Cannot accept objectives: no use cases available');
          this.isAcceptingAll = false;
          modalRef.componentInstance.isLoading = false;
          return;
        }
        useCases.bulkAcceptObjectives(payload).subscribe({
          next: () => {
            this.isAcceptingAll = false;
            this.notificationService.success('Tous les objectifs ont été acceptés avec succès');
            modalRef.close();
            this.getCurrentStatus();
            this.refreshObjectivesTable();
          },
          error: () => {
            this.isAcceptingAll = false;
            modalRef.componentInstance.isLoading = false;
          }
        });
      }
    });

    // Écouter l'événement de fermeture du modal (annulation)
    modalRef.closed.subscribe(() => {
      this.isAcceptingAll = false;
    });

    // Écouter l'événement de dismiss du modal (annulation)
    modalRef.dismissed.subscribe(() => {
      this.isAcceptingAll = false;
    });
  }

  onAcceptApi(): void {
    this.isAcceptingApi = true;
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Accepter l\'API';
    modalRef.componentInstance.message = 'Merci de saisir un commentaire pour l\'acceptation de l\'API :';
    modalRef.componentInstance.confirmText = 'Valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.showCommentInput = true;

    // Écouter l'événement de confirmation
    modalRef.componentInstance.confirmAction.subscribe((comment: string) => {
      if (comment) {
        const payload = {
          apiNumber: this.apiNumber,
          employeeId: '',
          year: new Date().getFullYear().toString(),
          acceptedComment: comment,
          canClose: true // canClose = true pour "Accepter l'API"
        };
        const useCases = this.getUseCases();
        if (!useCases) {
          console.error('Cannot accept API: no use cases available');
          this.isAcceptingApi = false;
          modalRef.componentInstance.isLoading = false;
          return;
        }
        useCases.bulkAcceptObjectives(payload).subscribe({
          next: () => {
            this.isAcceptingApi = false;
            this.notificationService.success('L\'API a été acceptée avec succès');
            modalRef.close();
            this.getCurrentStatus();
            this.refreshObjectivesTable();
            // Le tableau se rafraîchit automatiquement via refreshObjectivesTable()
          },
          error: () => {
            this.isAcceptingApi = false;
            modalRef.componentInstance.isLoading = false;
          }
        });
      }
    });

    // Écouter l'événement de fermeture du modal (annulation)
    modalRef.closed.subscribe(() => {
      this.isAcceptingApi = false;
    });

    // Écouter l'événement de dismiss du modal (annulation)
    modalRef.dismissed.subscribe(() => {
      this.isAcceptingApi = false;
    });
  }

<<<<<<< HEAD
=======
  openReassignmentModalApi(employeeId: string) {
    // Cette méthode sera appelée par le composant EmployeeListComponent
    // Elle peut être utilisée pour gérer la réaffectation dans les contextes de campagne API
    console.log('openReassignmentModalApi appelée avec employeeId:', employeeId);
    // La logique de réaffectation est gérée dans EmployeeListComponent
  }

>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
  private mapTitle(type: string): string {
    switch (type) {
      case 'me':
        return 'Moi';
      case 'n1':
        return 'Mes N-1';
      case 'n2':
        return 'Mes N-2';
      case 'all-my-collaborators':
        return 'Tous mes collaborateurs';
      case 'my-structure':
        return 'Ma structure';
      default:
        return 'Employés';
    }
  }

  private refreshObjectivesTable(): void {
    // Attendre un peu pour que les changements soient propagés
    setTimeout(() => {
      if (this.employeeMeComponent) {
        // Déclencher le rafraîchissement via le composant enfant
        this.employeeMeComponent.refreshTable();
      }
    }, 500);
  }
}
