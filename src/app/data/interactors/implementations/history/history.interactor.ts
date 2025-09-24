import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable({ providedIn: 'root' })
export class HistoryInteractor {

  constructor(
    private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string
  ) {
  }

  public loadHistoryDatas(
    page: number,
    dateDebut: string,
    dateFin: string,
    module?: string,
    action?: string,
    typeModel?: string,
    matriculeInitiePar?: string,
    typeAction?: string,
    ipAdress?:string
  ): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.HISTORY}?page=${page}&module=${module}&action=${action}&typeModel=${typeModel}&matriculeInitiePar=${matriculeInitiePar}&typeAction=${typeAction}&ipAdress=${ipAdress}`,
    );
  }

  public getHistory(idModel: string, typeModel: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.HISTORY}/${idModel}?typeModel=${typeModel}`,
    );
  }

  public getLogFileFormation(file: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.FILE_FORMATION}/${file}/journal-dossier-formations`,
    );
  }
}
