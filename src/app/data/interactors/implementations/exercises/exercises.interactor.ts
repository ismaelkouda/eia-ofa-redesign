import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { ExercisesDataRequest } from '@data/requests/exercises-data/exercises-data';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { PaginatedResponse } from '@domain/models/pagination.model';
import { Exercise } from '@pages/admin-pvch/campaign/exercises/interfaces/exercises';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';

@Injectable({ providedIn: 'root' })
export class ExercisesInteractor {

  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) { }

  public getExercises(currentPage: number = 1): Observable<Result<PaginatedResponse<Exercise>>> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}?page=${currentPage}`);
  }

  public getExerciseDetails(id: string, currentPage: number = 1): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/${id}?page=${currentPage}`,
    );
  }

  // public getYearsSelectField(): Observable<Result<Exercise>> {
  //   return this.http.get<Result>(
  //     `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES_SELECT_FIELD}`,
  //   );
  // }

  public enableExercise(id: string): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/${id}/enable`, {});
  }

  public disableExercise(id: string): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/${id}/disable`, {});
  }

  public storeExercise(agents: AssignmentRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/store`, agents);
  }

  public updateExercise(agents: AssignmentRequest, id: string): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/${id}/update`, agents);
  }

  public getGeneralDirections(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_GENERAL_DIRECTIONS}`,
    );
  }

  public getClassifications(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CLASSIFICATIONS}`,
    );
  }
}
