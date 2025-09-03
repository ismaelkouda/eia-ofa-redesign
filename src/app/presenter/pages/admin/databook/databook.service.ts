import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { DatabookEndpoints } from '@core/constants/modules/databook/databook.endpoints';

export interface DatabookHistoryResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: {
    employeeId: string;
    firstName: string;
    lastName: string;
    fullName: string;
    maritalStatus: string;
    contractType: string;
    civility: string;
    gender: string;
    direction: string;
    birthDate: string;
    hireDate: string | null;
    entryDate: string;
    position: string;
    category: string;
    structure1: string;
    structure2: string;
    structure3: string;
    age: string;
    seniorityInPosition: string;
    seniorityInCategory: string;
    seniorityInCompany: string;
  };
}

export interface TrainingHistoryResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: {
    total: number;
    count: number;
    perPage: number;
    currentPage: number;
    lastPage: number;
    data: Array<{
      year: string;
      employeeId: string;
      lastName: string;
      firstName: string;
      trainingTitle: string;
      location: string;
      category: string;
      trainingType: string;
      startDate: string;
      endDate: string;
      createdAt: string;
      updatedAt: string;
    }>;
  };
}

@Injectable({
  providedIn: 'root'
})
export class DatabookService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  getDatabookHistory(): Observable<DatabookHistoryResponse> {
    const url = `${this.baseUrl}${DatabookEndpoints.GET_MY_DATABOOK_HISTORY}`;
    
    console.log('Appel API Databook avec endpoint:', url);
    
    return this.http.get<DatabookHistoryResponse>(url);
  }

  getTrainingHistory(year?: string): Observable<TrainingHistoryResponse> {
    let url = `${this.baseUrl}${DatabookEndpoints.GET_MY_TRAINING_HISTORY}`;
    
    if (year) {
      const params = new HttpParams().set('year', year);
      url += `?year=${year}`;
    }
    
    console.log('Appel API Training History avec endpoint:', url);
    
    return this.http.get<TrainingHistoryResponse>(url);
  }
}
