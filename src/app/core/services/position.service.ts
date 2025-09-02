import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { PositionsEndpoints } from '@core/constants/modules/positions/positions.endpoints';

export interface CreatePositionRequest {
  code: string;
  name: string;
}

export interface UpdatePositionRequest {
  code: string;
  name: string;
}

export interface CreatePositionResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data?: {
    id: string;
  };
}

export interface UpdatePositionResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data?: {
    id: string;
  };
}

export interface Position {
  id: string;
  code: string;
  name: string;
  nameString: string;
  createdAt: string;
  updatedAt: string;
}

export interface PositionsListResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: Position[];
}

@Injectable({
  providedIn: 'root'
})
export class PositionService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  createPosition(positionData: CreatePositionRequest): Observable<CreatePositionResponse> {
    const url = `${this.baseUrl}${PositionsEndpoints.STORE}`;
    return this.http.post<CreatePositionResponse>(url, positionData);
  }

  getPositions(): Observable<PositionsListResponse> {
    const url = `${this.baseUrl}${PositionsEndpoints.LIST}`;
    return this.http.get<PositionsListResponse>(url);
  }

  updatePosition(id: string, positionData: UpdatePositionRequest): Observable<UpdatePositionResponse> {
    const url = `${this.baseUrl}${PositionsEndpoints.UPDATE}/${id}/update`;
    return this.http.post<UpdatePositionResponse>(url, positionData);
  }
}
