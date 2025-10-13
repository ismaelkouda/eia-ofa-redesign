import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, finalize, debounceTime, switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { AgentsInteractor } from '@data/interactors/implementations/agents/agents.interactor';
import { AgentsDataRequest } from '@data/requests/agents-data/agents-data';
import { Result } from '@core/types/types';
import { Agent, Employee } from '../interfaces/agents';
import { PaginatedResponse } from '@domain/models/pagination.model';
import { NotificationService } from '@core/services/notification.service';

@Injectable({
  providedIn: 'root',
})
export class AgentsService {
  constructor(private readonly agentsInteractor: AgentsInteractor, private notificationService: NotificationService) { }

  private readonly agentsAMSubject = new BehaviorSubject<any[]>([]);
  private readonly agentsAMPagination = new BehaviorSubject<PaginatedResponse<any>>(
    {} as PaginatedResponse<any>,
  );

  private readonly agentsICSubject = new BehaviorSubject<any[]>([]);
  private readonly agentsICPagination = new BehaviorSubject<PaginatedResponse<any>>(
    {} as PaginatedResponse<any>,
  );

  private readonly agentsOESubject = new BehaviorSubject<any[]>([]);
  private readonly agentsOEPagination = new BehaviorSubject<PaginatedResponse<any>>(
    {} as PaginatedResponse<any>,
  );

  public readonly agentsAM$ = this.agentsAMSubject.asObservable();
  public readonly agentsAMPagination$ = this.agentsAMPagination.asObservable();

  public readonly agentsIC$ = this.agentsICSubject.asObservable();
  public readonly agentsICPagination$ = this.agentsICPagination.asObservable();

  public readonly agentsOE$ = this.agentsOESubject.asObservable();
  public readonly agentsOEPagination$ = this.agentsOEPagination.asObservable();

  private readonly loadingAgentsSubject = new BehaviorSubject<boolean>(false);
  private readonly dataFilterAgentsSubject = new BehaviorSubject<AgentsDataRequest>({} as AgentsDataRequest);

  public readonly isLoading$ = this.loadingAgentsSubject.asObservable();
  public readonly dataFilter$ = this.dataFilterAgentsSubject.asObservable();

  // fetchAgents(
  //   filterData: any = {},
  //   currentPage: string = '1',
  // ): void {
  //   if (this.loadingAgentsSubject.getValue()) return;
  //   this.loadingAgentsSubject.next(true);

  //   this.agentsInteractor
  //     .getAgents(filterData, currentPage)
  //     .pipe(
  //       tap((response: Result) => {
  //         const payload: any = response?.data ?? null;

  //         const amPag = payload?.AM ?? { data: [], total: 0, currentPage: 1, perPage: 10 };
  //         const icPag = payload?.IC ?? { data: [], total: 0, currentPage: 1, perPage: 10 };
  //         const oePag = payload?.OE ?? { data: [], total: 0, currentPage: 1, perPage: 10 };

  //         this.agentsAMSubject.next(amPag.data ?? []);
  //         this.agentsAMPagination.next(amPag);

  //         this.agentsICSubject.next(icPag.data ?? []);
  //         this.agentsICPagination.next(icPag);

  //         this.agentsOESubject.next(oePag.data ?? []);
  //         this.agentsOEPagination.next(oePag);

  //         this.dataFilterAgentsSubject.next(filterData);
  //       }),
  //       catchError((error) => {
  //         return of(null);
  //       }),
  //       finalize(() => this.loadingAgentsSubject.next(false)),
  //     )
  //     .subscribe();
  // }



  getAgents(
    currentPage: number = 1,
    directionCode: string = '', organizationalEntityCode: string = '', classificationCode: string = '', employeeId: string = '', fullName: string = ''
  ): Observable<Result> {
    return this.agentsInteractor.getAgents(currentPage, directionCode, organizationalEntityCode, classificationCode, employeeId, fullName).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  private readonly agentDetails = new BehaviorSubject<any>({} as any);
  private readonly loadingAgentDetailsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingAgentDetails$ = this.loadingAgentDetailsSubject.asObservable();
  public readonly agentDetails$ = this.agentDetails.asObservable();

  fetchAgentDetails(id: string): void {
    if (this.loadingAgentDetailsSubject.getValue()) return;
    this.loadingAgentDetailsSubject.next(true);

    this.agentsInteractor
      .getAgentDetails(id)
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          console.log('payload', payload);
          
          this.agentDetails.next(payload);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingAgentDetailsSubject.next(false)),
      )
      .subscribe();
  }

  private readonly employeesSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingEmployeesSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingEmployees$ = this.loadingEmployeesSubject.asObservable();
  public readonly employees$ = this.employeesSubject.asObservable();

  fetchEmployees(): void {
    if (this.loadingEmployeesSubject.getValue()) return;
    this.loadingEmployeesSubject.next(true);

    this.agentsInteractor
      .getEmployeesSelectField()
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.employeesSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingEmployeesSubject.next(false)),
      )
      .subscribe();
  }

  // general directions
  private readonly generalDirectionsSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingGeneralDirectionsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingGeneralDirections$ = this.loadingGeneralDirectionsSubject.asObservable();
  public readonly generalDirections$ = this.generalDirectionsSubject.asObservable();

  fetchGeneralDirections(): void {
    if (this.loadingGeneralDirectionsSubject.getValue()) return;
    this.loadingGeneralDirectionsSubject.next(true);

    this.agentsInteractor
      .getGeneralDirections()
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.generalDirectionsSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingGeneralDirectionsSubject.next(false)),
      )
      .subscribe();
  }

  private readonly structuresSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingStructuresSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingStructures$ = this.loadingStructuresSubject.asObservable();
  public readonly structures$ = this.structuresSubject.asObservable();



  fetchStructures(directionCode: string): void {
    if (this.loadingStructuresSubject.getValue()) return;
    this.loadingStructuresSubject.next(true);

    this.agentsInteractor
      .getStructures(directionCode)
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.structuresSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingStructuresSubject.next(false)),
      )
      .subscribe();
  }

  private readonly classificationsSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingClassificationsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingClassifications$ = this.loadingClassificationsSubject.asObservable();
  public readonly classifications$ = this.classificationsSubject.asObservable();

  fetchClassifications(): void {
    if (this.loadingClassificationsSubject.getValue()) return;
    this.loadingClassificationsSubject.next(true);

    this.agentsInteractor
      .getClassifications()
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.classificationsSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingClassificationsSubject.next(false)),
      )
      .subscribe();
  }

  private readonly categoriesSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingCategoriesSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingCategories$ = this.loadingCategoriesSubject.asObservable();
  public readonly categories$ = this.categoriesSubject.asObservable();

  fetchCategories(): void {
    if (this.loadingCategoriesSubject.getValue()) return;
    this.loadingCategoriesSubject.next(true);

    this.agentsInteractor
      .getCategories()
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.categoriesSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingCategoriesSubject.next(false)),
      )
      .subscribe();
  }

  private readonly skillsSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingSkillsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingSkills$ = this.loadingSkillsSubject.asObservable();
  public readonly skills$ = this.skillsSubject.asObservable();

  fetchSkills(): void {
    if (this.loadingSkillsSubject.getValue()) return;
    this.loadingSkillsSubject.next(true);

    this.agentsInteractor
      .getSkills()
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.skillsSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingSkillsSubject.next(false)),
      )
      .subscribe();
  }



  private readonly directorsSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingDirectorsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingDirectors$ = this.loadingDirectorsSubject.asObservable();
  public readonly directors$ = this.directorsSubject.asObservable();

  fetchDirectors(): void {
    if (this.loadingDirectorsSubject.getValue()) return;
    this.loadingDirectorsSubject.next(true);

    this.agentsInteractor
      .getDirectors()
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.directorsSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingDirectorsSubject.next(false)),
      )
      .subscribe();
  }


  loadCategories(): Observable<Result> {
    return this.agentsInteractor.getGeneralDirections().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadClassifications(): Observable<Result> {
    return this.agentsInteractor.getClassifications().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadStructures(directionCode: string): Observable<Result> {
    return this.agentsInteractor
      .getStructures(directionCode).pipe(
        tap((result) => {
          if (!result.error && result.data) {
          } else {
            // this.notificationService.error(result.message || 'Erreur de connexion');
          }
        })
      );
  }

  private readonly structureManagersSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingStructureManagersSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingStructureManagers$ = this.loadingStructureManagersSubject.asObservable();
  public readonly structureManagers$ = this.structureManagersSubject.asObservable();

  fetchStructureManagers(directorId: string): void {
    if (this.loadingStructureManagersSubject.getValue()) return;
    this.loadingStructureManagersSubject.next(true);

    this.agentsInteractor
      .getStructureManagers(directorId)
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.structureManagersSubject.next(payload ?? []);
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingStructureManagersSubject.next(false)),
      )
      .subscribe();
  }

  private createAgentsSimpleSubject = new BehaviorSubject<any>({} as any);
  private loadingCreateAgentsSimpleSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingCreateAgentsSimple$ = this.loadingCreateAgentsSimpleSubject.asObservable();
  public readonly createAgentsSimple$ = this.createAgentsSimpleSubject.asObservable();

  fetchCreateAgentsSimple(
    storeData: AgentsDataRequest = {} as AgentsDataRequest,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingCreateAgentsSimpleSubject.getValue()) return;
    this.loadingCreateAgentsSimpleSubject.next(true);
    this.agentsInteractor
      .getStoreAgentsSimple(storeData)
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

  private createAgentsBulkSubject = new BehaviorSubject<any>({} as any);
  private loadingCreateAgentsBulkSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingCreateAgentsBulk$ = this.loadingCreateAgentsBulkSubject.asObservable();
  public readonly createAgentsBulk$ = this.createAgentsBulkSubject.asObservable();

  fetchCreateAgentsBulk(
    storeData: FormData,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingCreateAgentsBulkSubject.getValue()) return;
    this.loadingCreateAgentsBulkSubject.next(true);
    this.agentsInteractor
      .getStoreAgentsBulk(storeData)
      .pipe(
        debounceTime(1000),
        switchMap((response: any) => {
          const createAgentsBulk = response;
          this.createAgentsBulkSubject.next(createAgentsBulk);
          this.handleSuccessFullFetch(response, notificationService, goOut);
          return of(response);
        }),
        catchError((error) => {
          console.error('Error fetching createAgentsBulk', error);
          return of([]);
        }),
        finalize(() => this.loadingCreateAgentsBulkSubject.next(false)),
      )
      .subscribe();
  }

  private updateAgentsSimpleSubject = new BehaviorSubject<any>({} as any);
  private loadingUpdateAgentsSimpleSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingUpdateAgentsSimple$ = this.loadingUpdateAgentsSimpleSubject.asObservable();
  public readonly updateAgentsSimple$ = this.updateAgentsSimpleSubject.asObservable();

  fetchUpdateAgentsSimple(
    storeData: AgentsDataRequest = {} as AgentsDataRequest,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingUpdateAgentsSimpleSubject.getValue()) return;
    this.loadingUpdateAgentsSimpleSubject.next(true);
    this.agentsInteractor
      .getUpdateAgentsSimple(storeData)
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
      this.getAgents();
    } else if (response && response.error === true) {
      notificationService.error(response.message);
    }
  }
}
