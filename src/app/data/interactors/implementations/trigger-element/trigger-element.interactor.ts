import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from "@angular/common/http";
import { EnvService } from "@core/services/env.service";
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';

@Injectable({ providedIn: 'root' })
export class TriggerElementInteractor {
    public baseUrl;

    constructor(
        private envService: EnvService,
        private http: HttpClient
    ) {
        this.baseUrl = this.envService.apiUrl;
    }

    public loadTriggerElementDatas(): Observable<Result> {
        return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.TRIGGER_ELEMENT}`);
    }

    public getTriggerElement(code: string): Observable<Result> {
        return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.TRIGGER_ELEMENT}/${code}`);
    }
}
