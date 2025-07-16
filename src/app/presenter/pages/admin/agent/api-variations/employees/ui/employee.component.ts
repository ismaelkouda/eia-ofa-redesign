import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeMeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-me/employee-me.component';
import { EvaluationStepperComponent } from '@pages/admin/agent/api-variations/employees/ui/evaluation-stepper/evaluation-stepper.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';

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
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
})
export class EmployeeComponent implements OnInit {
  public type: string;
  public sectionTitle: string;
  currentStep: string = '';
  currentStatus: string = '';
  apiNumber: string = '';
  isAcceptingAll: boolean = false;
  
  @ViewChild(EmployeeMeComponent) employeeMeComponent!: EmployeeMeComponent;
  constructor(
    private route: ActivatedRoute,
    private apiVariations: ApiVariationsUseCases,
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
    this.apiVariations.getMyApiStatus().subscribe({
      next: (res) => {
        this.currentStatus = res?.data?.status || '';
        this.apiNumber = res?.data?.apiNumber || '';
        this.currentStep = this.currentStatus;
      }
    });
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
          acceptedComment: comment
        };
        this.apiVariations.bulkAcceptObjectives(payload).subscribe({
          next: () => {
            this.isAcceptingAll = false;
            this.notificationService.success('Tous les objectifs ont été acceptés avec succès');
            modalRef.close();
            this.getCurrentStatus();
            // Déclencher le rafraîchissement du tableau
            this.refreshObjectivesTable();
          },
          error: () => {
            this.isAcceptingAll = false;
            // Désactiver le loading en cas d'erreur et garder le modal ouvert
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
