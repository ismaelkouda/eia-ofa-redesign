import { Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '@domain/models/api-response.model';
import { OrganigrammeRepository } from './organigramme.repository';

@Injectable({ providedIn: 'root' })
export class OrganigrammeRepositoryImpl implements OrganigrammeRepository {
    private readonly baseUrl = 'https://hr-value-saas-service-api.paas.imako.digital';

    constructor(private http: HttpClient) { }

    variables(): Observable<ApiResponse> {
        return this.http.get<ApiResponse>(`${this.baseUrl}/variables`);
    }
}

export const ORGANIGRAMME_REPOSITORY = new InjectionToken<OrganigrammeRepository>(
    'ORGANIGRAMME_REPOSITORY'
);