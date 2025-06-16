import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';

@Injectable({ providedIn: 'root' })
export class AccessLogInteractor {
  public baseUrl;

  constructor(
    private envService: EnvService,
    private http: HttpClient,
  ) {
    this.baseUrl = this.envService.apiUrl;
  }

  public loadAccessLogDatas(page: number): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/journal-authentifications?page=${page}`,
    );
  }

  public searchAccessLog(
    page: number,
    matricule: string,
    email: string,
    dateDebut: string,
    dateFin: string,
  ): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/journal-authentifications?page=${page}&matriculeUtilise=${matricule}&emailUtilise=${email}&dateDebut=${dateDebut}&dateFin=${dateFin}`,
    );
  }
}
