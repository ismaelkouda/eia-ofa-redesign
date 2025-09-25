import { Observable, BehaviorSubject, of } from 'rxjs';
import { catchError, finalize, debounceTime, switchMap, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { ExercisesInteractor } from '@data/interactors/implementations/exercises/exercises.interactor';
import { ExercisesDataRequest } from '@data/requests/exercises-data/exercises-data';
import { Result } from '@core/types/types';
import { NotificationService } from '@core/services/notification.service';

@Injectable({
  providedIn: 'root',
})
export class ExercisesService {
  constructor(private readonly exercisesInteractor: ExercisesInteractor, private notificationService: NotificationService) { }

  getExercises(
    currentPage: number = 1,
    directionCode: string = '', organizationalEntityCode: string = '', classificationCode: string = '', employeeId: string = '', fullName: string = ''
  ): Observable<Result> {
    return this.exercisesInteractor.getExercises(currentPage, directionCode, organizationalEntityCode, classificationCode, employeeId, fullName).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  private readonly exerciseDetails = new BehaviorSubject<any>({} as any);
  private readonly loadingExerciseDetailsSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingExerciseDetails$ = this.loadingExerciseDetailsSubject.asObservable();
  public readonly exerciseDetails$ = this.exerciseDetails.asObservable();

  fetchExerciseDetails(id: string): void {
    if (this.loadingExerciseDetailsSubject.getValue()) return;
    this.loadingExerciseDetailsSubject.next(true);

    this.exercisesInteractor
      .getExerciseDetails(id)
      .pipe(
        tap((response: Result) => {
          const payload = response?.data;
          this.exerciseDetails.next(payload ?? {});
        }),
        catchError((error) => {
          return of(null);
        }),
        finalize(() => this.loadingExerciseDetailsSubject.next(false)),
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

    this.exercisesInteractor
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

    this.exercisesInteractor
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

    this.exercisesInteractor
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

    this.exercisesInteractor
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

    this.exercisesInteractor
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

    this.exercisesInteractor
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

    this.exercisesInteractor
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
    return this.exercisesInteractor.getGeneralDirections().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadClassifications(): Observable<Result> {
    return this.exercisesInteractor.getClassifications().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadStructures(directionCode: string): Observable<Result> {
    return this.exercisesInteractor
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

    this.exercisesInteractor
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

  private createExercisesSimpleSubject = new BehaviorSubject<any>({} as any);
  private loadingCreateExercisesSimpleSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingCreateExercisesSimple$ = this.loadingCreateExercisesSimpleSubject.asObservable();
  public readonly createExercisesSimple$ = this.createExercisesSimpleSubject.asObservable();

  fetchCreateExercisesSimple(
    storeData: ExercisesDataRequest = {} as ExercisesDataRequest,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingCreateExercisesSimpleSubject.getValue()) return;
    this.loadingCreateExercisesSimpleSubject.next(true);
    this.exercisesInteractor
      .getStoreExercisesSimple(storeData)
      .pipe(
        debounceTime(1000),
        switchMap((response: any) => {
          const createExercisesSimple = response;
          this.createExercisesSimpleSubject.next(createExercisesSimple);
          this.handleSuccessFullFetch(response, notificationService, goOut);
          return of(response);
        }),
        catchError((error) => {
          console.error('Error fetching createExercisesSimple', error);
          return of([]);
        }),
        finalize(() => this.loadingCreateExercisesSimpleSubject.next(false)),
      )
      .subscribe();
  }

  private createExercisesBulkSubject = new BehaviorSubject<any>({} as any);
  private loadingCreateExercisesBulkSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingCreateExercisesBulk$ = this.loadingCreateExercisesBulkSubject.asObservable();
  public readonly createExercisesBulk$ = this.createExercisesBulkSubject.asObservable();

  fetchCreateExercisesBulk(
    storeData: FormData,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingCreateExercisesBulkSubject.getValue()) return;
    this.loadingCreateExercisesBulkSubject.next(true);
    this.exercisesInteractor
      .getStoreExercisesBulk(storeData)
      .pipe(
        debounceTime(1000),
        switchMap((response: any) => {
          const createExercisesBulk = response;
          this.createExercisesBulkSubject.next(createExercisesBulk);
          this.handleSuccessFullFetch(response, notificationService, goOut);
          return of(response);
        }),
        catchError((error) => {
          console.error('Error fetching createExercisesBulk', error);
          return of([]);
        }),
        finalize(() => this.loadingCreateExercisesBulkSubject.next(false)),
      )
      .subscribe();
  }

  private updateExercisesSimpleSubject = new BehaviorSubject<any>({} as any);
  private loadingUpdateExercisesSimpleSubject = new BehaviorSubject<boolean>(false);
  public readonly loadingUpdateExercisesSimple$ = this.loadingUpdateExercisesSimpleSubject.asObservable();
  public readonly updateExercisesSimple$ = this.updateExercisesSimpleSubject.asObservable();

  fetchUpdateExercisesSimple(
    storeData: ExercisesDataRequest = {} as ExercisesDataRequest,
    notificationService: NotificationService,
    goOut?: () => void,
  ): void {
    if (this.loadingUpdateExercisesSimpleSubject.getValue()) return;
    this.loadingUpdateExercisesSimpleSubject.next(true);
    this.exercisesInteractor
      .getUpdateExercisesSimple(storeData)
      .pipe(
        debounceTime(1000),
        switchMap((response: any) => {
          const updateExercisesSimple = response;
          this.updateExercisesSimpleSubject.next(updateExercisesSimple);
          this.handleSuccessFullFetch(response, notificationService, goOut);
          return of(response);
        }),
        catchError((error) => {
          console.error('Error fetching updateExercisesSimple', error);
          return of([]);
        }),
        finalize(() => this.loadingUpdateExercisesSimpleSubject.next(false)),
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
      this.getExercises();
    } else if (response && response.error === true) {
      notificationService.error(response.message);
    }
  }
}
