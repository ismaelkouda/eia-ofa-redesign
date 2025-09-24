import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { ExercisesDataRequest } from '@data/requests/exercises-data/exercises-data';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { PaginatedResponse } from '@domain/models/pagination.model';
import { Exercise } from '@pages/admin-pvch/campaign/exercises/interfaces/exercises';

@Injectable({ providedIn: 'root' })
export class ExercisesInteractor {

  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) { }

  public getExercises(currentPage: number = 1, directionCode: string, organizationalEntityCode: string, classificationCode: string, employeeId: string, fullName: string): Observable<Result<PaginatedResponse<Exercise>>> {
    const exerciseFilterData = {
      directionCode,
      organizationalEntityCode,
      classificationCode,
      employeeId,
      fullName
    }
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES}?page=${currentPage}`,
      exerciseFilterData,
    );
  }

  public getExerciseDetails(id: string): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEE_DETAILS.replace(':id', id)}`,
    );
  }

  public getEmployeesSelectField(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES_SELECT_FIELD}`,
    );
  }

  public getStoreExercisesSimple(exerciseStoreData: ExercisesDataRequest): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STORE_SIMPLE}`,
      exerciseStoreData,
    );
  }

  public getUpdateExercisesSimple(exerciseUpdateData: any): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_UPDATE_SIMPLE.replace(':employeeId', exerciseUpdateData['employeeId'])}`,
      exerciseUpdateData,
    );
  }

  public getStoreExercisesBulk(exerciseStoreData: FormData): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STORE_BULK}`,
      exerciseStoreData,
    );
  }

  public getGeneralDirections(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_GENERAL_DIRECTIONS}`,
    );
  }

  public getStructures(directionCode: string): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STRUCTURES.replace(':directionCode', directionCode)}`,
    );
  }

  public getClassifications(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CLASSIFICATIONS}`,
    );
  }

  public getCategories(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CATEGORIES}`,
    );
  }

  public getSkills(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_SKILLS}`,
    );
  }

  public getDirectors(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_DIRECTORS}`,
    );
  }

  public getStructureManagers(directorId: string): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STRUCTURE_MANAGERS.replace(':directorId', directorId)}`,
    );
  }
}
