import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { DigitalSpaceRepository } from '@domain/services/digital-space.repository';
import { DigitalSpaceResponse } from '@domain/entities/digital-space.entity';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { DashboardEndpoints } from '@core/constants/modules/dashboard/dashboard.endpoints';

@Injectable()
export class DigitalSpaceRepositoryImpl implements DigitalSpaceRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) {}

  getDigitalSpace(): Observable<DigitalSpaceResponse> {
    const url = `${this.baseUrl}${DashboardEndpoints.GET_DIGITAL_SPACE}`;
    return this.http.get<DigitalSpaceResponse>(url).pipe(
      map((response) => {
        // La réponse est déjà dans le bon format
        return response;
      })
    );
  }
} 