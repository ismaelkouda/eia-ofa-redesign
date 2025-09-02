import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ApiHistoryEndpoints } from '@core/constants/modules/api-history/api-history.endpoints';

export interface ApiHistoryResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: {
    total: number;
    count: number;
    perPage: number;
    currentPage: number;
    lastPage: number;
    data: ApiHistoryItem[];
  };
}

export interface ApiHistoryItem {
  apiNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  organizationalEntity: string;
  classification: string;
  position: string;
  category: string;
  campaign: {
    name: string;
    year: string;
    type: string;
    startDate: string;
    endDate: string;
    status: string;
  };
  status: string;
  normalScore: string;
  normalAppreciation: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiHistoryService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  getApiHistory(year?: string): Observable<ApiHistoryResponse> {
    let url = `${this.baseUrl}${ApiHistoryEndpoints.GET_MY_INDIVIDUAL_PERF_AGREEMENT_HISTORY}`;
    
    if (year) {
      const params = new HttpParams().set('year', year);
      url += `?year=${year}`;
    }
    
    console.log('Appel API API History avec endpoint:', url);
    return this.http.get<ApiHistoryResponse>(url);
  }
}
