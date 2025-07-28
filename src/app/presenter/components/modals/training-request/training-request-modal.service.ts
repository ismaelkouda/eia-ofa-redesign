import { Injectable } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TrainingRequestModalComponent } from './training-request-modal.component';
import { Observable } from 'rxjs';

export interface TrainingRequestData {
  mode: 'view' | 'create' | 'edit' | 'initiate';
  trainingRequest?: any;
  requester?: any;
  beneficiary?: any;
  actionTitle?: string;
  hideCompetenciesField?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TrainingRequestModalService {

  constructor(private modalService: NgbModal) {}

  openTrainingRequestModal(data: TrainingRequestData): Observable<any> {
    const modalRef = this.modalService.open(TrainingRequestModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true
    });

    // Passer les données au modal
    Object.assign(modalRef.componentInstance, data);

    // Écouter l'événement refreshList du modal
    modalRef.componentInstance.refreshList.subscribe(() => {
      console.log('Modal: refreshList event received');
    });

    // Retourner un Observable qui émet quand le modal est fermé
    return new Observable(observer => {
      modalRef.result.then(
        (result) => {
          observer.next(result);
          observer.complete();
        },
        (reason) => {
          // Ne pas traiter l'annulation comme une erreur
          if (reason === 'dismiss') {
            observer.next(null); // Résultat null pour l'annulation
            observer.complete();
          } else {
            observer.error(reason);
          }
        }
      );
    });
  }

  // Méthodes utilitaires pour différents cas d'usage
  openCreateModal(requester: any, beneficiary: any): Observable<any> {
    return this.openTrainingRequestModal({
      mode: 'create',
      requester,
      beneficiary
    });
  }

  openViewModal(trainingData: any): Observable<any> {
    // Extraire requester et beneficiary des données de formation
    const requester = trainingData?.demander ? {
      matricule: trainingData.demander.employeeId,
      nom: `${trainingData.demander.lastName} ${trainingData.demander.firstName}`,
      poste: trainingData.demander.positionString,
      email: trainingData.demander.email,
      date: new Date().toISOString().split('T')[0]
    } : {};
    
    const beneficiary = trainingData?.beneficiary ? {
      matricule: trainingData.beneficiary.employeeId,
      nom: `${trainingData.beneficiary.lastName} ${trainingData.beneficiary.firstName}`,
      poste: trainingData.beneficiary.positionString,
      email: trainingData.beneficiary.email
    } : {};
    
    return this.openTrainingRequestModal({
      mode: 'view',
      requester,
      beneficiary,
      trainingRequest: trainingData,
      hideCompetenciesField: true
    });
  }

  openEditModal(trainingRequest: any, requester: any, beneficiary: any): Observable<any> {
    return this.openTrainingRequestModal({
      mode: 'edit',
      trainingRequest,
      requester,
      beneficiary
    });
  }

  openInitiateModal(trainingData: any): Observable<any> {
    // Extraire requester et beneficiary des données de formation
    const requester = trainingData?.requester || {};
    const beneficiary = trainingData?.beneficiary || {};
    
    return this.openTrainingRequestModal({
      mode: 'initiate',
      requester,
      beneficiary,
      trainingRequest: trainingData,
      hideCompetenciesField: true
    });
  }
} 