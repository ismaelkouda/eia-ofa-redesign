import { BehaviorSubject, of } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { Inject, Injectable } from '@angular/core';
import { OrganigrammeRepository } from '../repositories/organigramme.repository';
import { ApiResponse } from '@domain/models/api-response.model';
import { ORGANIGRAMME_REPOSITORY } from '../repositories/organigramme.repositoryImpl';

@Injectable()
export class OrganigrammeService {
  private readonly variablesSubject = new BehaviorSubject<any>(null);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);

  public readonly variables$ = this.variablesSubject.asObservable();
  public readonly loading$ = this.loadingSubject.asObservable();

  constructor(@Inject(ORGANIGRAMME_REPOSITORY) private organigrammeInteractor: OrganigrammeRepository) { }

  fetchVariable(): void {
    if (this.loadingSubject.getValue()) return;
    this.loadingSubject.next(true);

    this.organigrammeInteractor
      .variables()
      .pipe(
        tap((response: ApiResponse) => {
          this.variablesSubject.next(response?.data ?? {});
        }),
        catchError((error) => {
          console.error('Erreur lors de la récupération des variables:', error);
          this.variablesSubject.next({});
          return of(null);
        }),
        finalize(() => this.loadingSubject.next(false))
      )
      .subscribe();
  }
}
