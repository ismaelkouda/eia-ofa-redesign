import { BehaviorSubject, Observable, of, map } from 'rxjs';
import { catchError, debounceTime, finalize, switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { EntitiesListInteractor } from '@data/interactors/implementations/entities-list/entities-list.interactor';
import { Result } from '@core/types/types';
import { NotificationService } from '@core/services/notification.service';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { EntitiesList } from '../interfaces/entities-list';

@Injectable({
  providedIn: 'root',
})
export class EntitiesListService {
  constructor(private readonly entitiesListInteractor: EntitiesListInteractor, private notificationService: NotificationService) { }

  getEntitiesList(currentPage: number = 1, directionCode: string = '', organizationalEntityCode: string = '', code: string = '', name: string = '', status: boolean | null = null): Observable<Result> {
    return this.entitiesListInteractor.getEntitiesList(currentPage, directionCode, organizationalEntityCode, code, name, status).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  enableEntitiesList(id: string): Observable<Result> {
    return this.entitiesListInteractor.enableEntitiesList(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  disableEntitiesList(id: string): Observable<Result> {
    return this.entitiesListInteractor.disableEntitiesList(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  // private createAgentsBulkSubject = new BehaviorSubject<any>({} as any);
  // private loadingCreateAgentsBulkSubject = new BehaviorSubject<boolean>(false);
  // public readonly loadingCreateAgentsBulk$ = this.loadingCreateAgentsBulkSubject.asObservable();
  // public readonly createAgentsBulk$ = this.createAgentsBulkSubject.asObservable();

  // fetchCreateAgentsBulk(
  //   storeData: FormData,
  //   notificationService: NotificationService,
  //   goOut?: () => void,
  // ): void {
  //   if (this.loadingCreateAgentsBulkSubject.getValue()) return;
  //   this.loadingCreateAgentsBulkSubject.next(true);
  //   this.agentsInteractor
  //     .getStoreAgentsBulk(storeData)
  //     .pipe(
  //       debounceTime(1000),
  //       switchMap((response: any) => {
  //         const createAgentsBulk = response;
  //         this.createAgentsBulkSubject.next(createAgentsBulk);
  //         this.handleSuccessFullFetch(response, notificationService, goOut);
  //         return of(response);
  //       }),
  //       catchError((error) => {
  //         console.error('Error fetching createAgentsBulk', error);
  //         return of([]);
  //       }),
  //       finalize(() => this.loadingCreateAgentsBulkSubject.next(false)),
  //     )
  //     .subscribe();
  // }

  private createAgentsSimpleSubject = new BehaviorSubject<any>({} as any);
  private loadingCreateAgentsSimpleSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingCreateAgentsSimple$ = this.loadingCreateAgentsSimpleSubject.asObservable();
  public readonly createAgentsSimple$ = this.createAgentsSimpleSubject.asObservable();

  storeEntity(
    storeData: AssignmentRequest,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingCreateAgentsSimpleSubject.getValue()) return;
    this.loadingCreateAgentsSimpleSubject.next(true);
    this.entitiesListInteractor.storeEntitiesList(storeData)
      .pipe(
        debounceTime(1000),
        switchMap((response: any) => {
          const createAgentsSimple = response;
          this.createAgentsSimpleSubject.next(createAgentsSimple);
          this.handleSuccessFullFetch(response, notificationService, goOut);
          return of(response);
        }),
        catchError((error) => {
          console.error('Error fetching createAgentsSimple', error);
          return of([]);
        }),
        finalize(() => this.loadingCreateAgentsSimpleSubject.next(false)),
      )
      .subscribe();
  }

  private updateAgentsSimpleSubject = new BehaviorSubject<any>({} as any);
  private loadingUpdateAgentsSimpleSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingUpdateAgentsSimple$ = this.loadingUpdateAgentsSimpleSubject.asObservable();
  public readonly updateAgentsSimple$ = this.updateAgentsSimpleSubject.asObservable();

  updateEntity(
    storeData: AssignmentRequest,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingUpdateAgentsSimpleSubject.getValue()) return;
    this.loadingUpdateAgentsSimpleSubject.next(true);
    this.entitiesListInteractor.updateEntitiesList(storeData)
      .pipe(
        debounceTime(1000),
        switchMap((response: any) => {
          const updateAgentsSimple = response;
          this.updateAgentsSimpleSubject.next(updateAgentsSimple);
          this.handleSuccessFullFetch(response, notificationService, goOut);
          return of(response);
        }),
        catchError((error) => {
          console.error('Error fetching updateAgentsSimple', error);
          return of([]);
        }),
        finalize(() => this.loadingUpdateAgentsSimpleSubject.next(false)),
      )
      .subscribe();
  }

  handleSuccessFullFetch(
    response: any,
    notificationService: NotificationService,
    goOut?: () => void,
  ) {
    if (response && response.error === false && notificationService) {
      notificationService.success(response.message);
      if (goOut) {
        goOut();
      }
      this.getEntitiesList();
    } else if (response && response.error === true) {
      notificationService.error(response.message);
    }
  }

  private readonly entityDetails = new BehaviorSubject<any>({} as any);
  private readonly loadingEntityDetailsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingEntityDetails$ = this.loadingEntityDetailsSubject.asObservable();
  public readonly entityDetails$ = this.entityDetails.asObservable();

  fetchEntityDetails(id: string): void {
    if (this.loadingEntityDetailsSubject.getValue()) return;
    this.loadingEntityDetailsSubject.next(true);

    this.entitiesListInteractor
      .getEntityDetails(id)
      .pipe(
        tap((response: Result) => {
          const formatAgent = response?.data.agents.map((agent: any) => {

            return {
              ...agent,
              categoryCode: agent.category?.code,
            };
          });
          const payload = { ...response.data, agents: formatAgent };
          this.entityDetails.next(payload);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingEntityDetailsSubject.next(false)),
      )
      .subscribe();
  }

  getCampaigns(currentPage: number = 1, performanceYear: string): Observable<Result> {
    return this.entitiesListInteractor.getCampaigns(currentPage, performanceYear).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getCampaignDetails(currentPage: number = 1, id: string): Observable<Result> {
    return this.entitiesListInteractor.getCampaignDetails(currentPage, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  startCampaign(id: string): Observable<Result> {
    return this.entitiesListInteractor.startCampaign(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  closeCampaign(id: string): Observable<Result> {
    return this.entitiesListInteractor.closeCampaign(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  storeCampaign(agents: AssignmentRequest): Observable<Result> {
    return this.entitiesListInteractor.storeCampaign(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  updateCampaign(agents: AssignmentRequest, campaignId: string): Observable<Result> {
    return this.entitiesListInteractor.updateCampaign(agents, campaignId).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getAgents(currentPage: number = 1, campaignId: string, directionCode: string = '', organizationalEntityCode: string = '', classificationCode: string = '', employeeId: string = '', fullName: string = ''): Observable<Result> {
    return this.entitiesListInteractor.getAgents(currentPage, campaignId, directionCode, organizationalEntityCode, classificationCode, employeeId, fullName).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }



  DetailsAgent(agents: any): Observable<Result> {
    return this.entitiesListInteractor.getAgentDetails(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }


  UpdateAgent(agents: AssignmentRequest): Observable<Result> {
    return this.entitiesListInteractor.getUpdateAgents(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  UpdateAgentStatus(agents: { status: string, employeeId: string, campaignId: string }): Observable<Result> {
    return this.entitiesListInteractor.getUpdateAgentsStatus(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}
