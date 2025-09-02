import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { EiaHistoryEndpoints } from '@core/constants/modules/eia-history/eia-history.endpoints';

export interface EiaHistoryResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: {
    total: number;
    count: number;
    perPage: number;
    currentPage: number;
    lastPage: number;
    data: EiaHistoryItem[];
  };
}

export interface EiaHistoryItem {
  eiaNumber: string;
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
export class EiaHistoryService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  getEiaHistory(year?: string): Observable<EiaHistoryResponse> {
    let url = `${this.baseUrl}${EiaHistoryEndpoints.GET_MY_INDIVIDUAL_ANNUAL_EVAL_HISTORY}`;
    
    if (year) {
      const params = new HttpParams().set('year', year);
      url += `?year=${year}`;
    }
    
    console.log('Appel API EIA History avec endpoint:', url);
    return this.http.get<EiaHistoryResponse>(url);
  }
}
