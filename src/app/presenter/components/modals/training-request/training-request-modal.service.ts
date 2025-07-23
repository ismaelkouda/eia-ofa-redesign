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

    // Retourner un Observable qui émet quand le modal est fermé
    return new Observable(observer => {
      modalRef.result.then(
        (result) => {
          observer.next(result);
          observer.complete();
        },
        (reason) => {
          observer.error(reason);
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

  openViewModal(trainingRequest: any, requester: any, beneficiary: any): Observable<any> {
    return this.openTrainingRequestModal({
      mode: 'view',
      trainingRequest,
      requester,
      beneficiary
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

  openInitiateModal(requester: any, beneficiary: any): Observable<any> {
    return this.openTrainingRequestModal({
      mode: 'initiate',
      requester,
      beneficiary
    });
  }
} 