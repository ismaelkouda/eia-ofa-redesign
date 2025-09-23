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
  eiaNumber?: string; // Ajout du numéro EIA
  typeSheet?: string; // Ajout du typeSheet
  isCompetenceFormation?: boolean; // Nouvelle propriété pour différencier les types de formation
}

@Injectable({
  providedIn: 'root'
})
export class TrainingRequestModalService {

  constructor(private modalService: NgbModal) {}

  openTrainingRequestModal(data: TrainingRequestData): Observable<any> {
    console.log('Ouverture du modal avec les données:', data);
    
    try {
      const modalRef = this.modalService.open(TrainingRequestModalComponent, {
        backdrop: 'static',
        fullscreen: true,
        scrollable: true
      });

      console.log('Modal ouvert avec succès:', modalRef);

      // Passer les données au modal
      Object.assign(modalRef.componentInstance, data);
      
      console.log('Données assignées au modal:', modalRef.componentInstance);

      // Écouter l'événement refreshList du modal
      modalRef.componentInstance.refreshList.subscribe(() => {
        console.log('Événement refreshList reçu du modal');
      });

      // Retourner un Observable qui émet quand le modal est fermé
      return new Observable(observer => {
        modalRef.result.then(
          (result) => {
            console.log('Modal fermé avec succès:', result);
            observer.next(result);
            observer.complete();
          },
          (reason) => {
            console.log('Modal fermé avec raison:', reason);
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
    } catch (error) {
      console.error('Erreur lors de l\'ouverture du modal:', error);
      return new Observable(observer => {
        observer.error(error);
      });
    }
  }

  // Méthodes utilitaires pour différents cas d'usage
  openCreateModal(requester: any, beneficiary: any, eiaNumber?: string, typeSheet?: string, isCompetenceFormation?: boolean): Observable<any> {
    return this.openTrainingRequestModal({
      mode: 'create',
      requester,
      beneficiary,
      eiaNumber: eiaNumber || '',
      typeSheet: typeSheet || 'normal',
      hideCompetenciesField: false, // Afficher la section des compétences pour les nouvelles demandes
      isCompetenceFormation: isCompetenceFormation || false
    });
  }

  openViewModal(trainingData: any): Observable<any> {
    console.log('Données reçues dans openViewModal:', trainingData);
    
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
    
    const modalConfig = {
      mode: 'view' as const,
      requester,
      beneficiary,
      trainingRequest: trainingData,
      hideCompetenciesField: true,
      eiaNumber: trainingData.eiaNumber || '',
      typeSheet: trainingData.typeSheet || trainingData.demandType || 'normal',
      isCompetenceFormation: trainingData.trainingType === 'poste' || trainingData.demandType === 'poste'
    };
    
    console.log('Configuration du modal:', modalConfig);
    
    return this.openTrainingRequestModal(modalConfig);
  }

  openEditModal(trainingRequest: any, requester: any, beneficiary: any): Observable<any> {
    return this.openTrainingRequestModal({
      mode: 'edit',
      trainingRequest,
      requester,
      beneficiary,
      eiaNumber: trainingRequest.eiaNumber || ''
    });
  }

  openInitiateModal(trainingData: any): Observable<any> {
    // Extraire requester et beneficiary des données de formation (même logique que openViewModal)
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
    
    const modalConfig: TrainingRequestData = {
      mode: 'initiate' as const,
      requester,
      beneficiary,
      trainingRequest: trainingData,
      hideCompetenciesField: true, // Masquer les compétences en mode initiate
      eiaNumber: trainingData.eiaNumber || '',
      typeSheet: trainingData.typeSheet || trainingData.demandType || 'normal',
      isCompetenceFormation: trainingData.trainingType === 'poste' || trainingData.demandType === 'poste'
    };
    
    return this.openTrainingRequestModal(modalConfig);
  }
} 