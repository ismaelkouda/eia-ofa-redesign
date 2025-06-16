import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';

@Injectable({ providedIn: 'root' })
export class HistoryInteractor {
  public baseUrl;

  constructor(
    private envService: EnvService,
    private http: HttpClient,
  ) {
    this.baseUrl = this.envService.apiUrl;
  }

  public loadHistoryDatas(
    page: number,
    dateDebut: string,
    dateFin: string,
    module?: string,
    idModel?: string,
    typeModel?: string,
    matriculeInitiePar?: string,
    typeAction?: string,
  ): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.HISTORY}?page=${page}&module=${module}&idModel=${idModel}&typeModel=${typeModel}&matriculeInitiePar=${matriculeInitiePar}&typeAction=${typeAction}&dateDebut=${dateDebut}&dateFin=${dateFin}`,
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
