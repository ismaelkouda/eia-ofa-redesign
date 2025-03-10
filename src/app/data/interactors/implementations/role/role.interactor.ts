import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from "@angular/common/http";
import { EnvService } from "@core/services/env.service";
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { RoleRequest } from '@data/requests/role/role.request';

@Injectable({ providedIn: 'root' })
export class RoleInteractor {
    public baseUrl;

    constructor(
        private envService: EnvService,
        private http: HttpClient
    ) {
        this.baseUrl = this.envService.apiUrl;
    }

    public assignRole(data: RoleRequest): Observable<Result> {
        return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.OPERATIONS_RH_OP}`, data);
    }
}