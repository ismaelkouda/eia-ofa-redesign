import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, finalize, debounceTime, switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { AgentsDataRequest } from '@data/requests/agents-data/agents-data';
import { Result } from '@core/types/types';
import { NotificationService } from '@core/services/notification.service';
import { AgentsEntityInteractor } from '@data/interactors/implementations/agents-entity/agents-entity.interactor';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';

@Injectable({
  providedIn: 'root',
})

export class AgentsEntityService {
  constructor(private readonly agentsEntityInteractor: AgentsEntityInteractor, private notificationService: NotificationService) { }

  getAgents(
    currentPage: number = 1,
    directionCode: string = '', organizationnalEntityCode: string = ''
  ): Observable<Result> {
    return this.agentsEntityInteractor.getAgents(currentPage, directionCode, organizationnalEntityCode).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getAgentByEntityProfile(
    currentPage: number = 1,
    id: string = ''
  ): Observable<Result> {
    return this.agentsEntityInteractor.getAgentByEntityProfile(currentPage, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }


  getAgentsDetails(id: string): Observable<Result> {
    return this.agentsEntityInteractor.getAgentsDetails(id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  enableAgentEntity(id: string): Observable<Result> {
    return this.agentsEntityInteractor.enableAgentEntity(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  disableAgentEntity(id: string): Observable<Result> {
    return this.agentsEntityInteractor.disableAgentEntity(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getAgentWithoutEntity(): Observable<Result> {
    return this.agentsEntityInteractor.getAgentWithoutEntity().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  // getAgentByEntity(currentPage: number, id: string): Observable<Result> {
  //   return this.agentsEntityInteractor.getAgentByEntity(currentPage, id).pipe(
  //     tap((result) => {
  //       if (!result.error && result.data) {
  //       } else {
  //         this.notificationService.error(result.message || 'Erreur de connexion');
  //       }
  //     })
  //   );
  // }

  assignmentAgent(agents: AssignmentRequest): Observable<Result> {
    return this.agentsEntityInteractor.assignmentAgentEntity(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  removeAgent(agents: AssignmentRequest): Observable<Result> {
    return this.agentsEntityInteractor.retirerAgentEntity(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  reassignAgent(agents: AssignmentRequest): Observable<Result> {
    return this.agentsEntityInteractor.reassignAgentEntity(agents).pipe(
      tap((result) => {
        if (!result.error) {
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

    this.agentsEntityInteractor
      .getAgentDetails(id)
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.agentDetails.next(payload ?? {});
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

    this.agentsEntityInteractor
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

    this.agentsEntityInteractor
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

    this.agentsEntityInteractor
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

    this.agentsEntityInteractor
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

    this.agentsEntityInteractor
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

    this.agentsEntityInteractor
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

    this.agentsEntityInteractor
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

  private readonly structureManagersSubject = new BehaviorSubject<any[]>([]);
  private readonly loadingStructureManagersSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingStructureManagers$ = this.loadingStructureManagersSubject.asObservable();
  public readonly structureManagers$ = this.structureManagersSubject.asObservable();

  fetchStructureManagers(directorId: string): void {
    if (this.loadingStructureManagersSubject.getValue()) return;
    this.loadingStructureManagersSubject.next(true);

    this.agentsEntityInteractor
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
    this.agentsEntityInteractor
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
    this.agentsEntityInteractor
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
