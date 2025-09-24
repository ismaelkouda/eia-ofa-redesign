import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { SkillsAffectedEndpoints } from '@core/constants/modules/skills-affected/skills-affected.endpoints';

export interface CreateSkillsAffectedRequest {
  code: string;
  name: string;
}

export interface UpdateSkillsAffectedRequest {
  code: string;
  name: string;
}

export interface CreateSkillsAffectedResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data?: {
    id: string;
  };
}

export interface UpdateSkillsAffectedResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data?: {
    id: string;
  };
}

export interface SkillsAffected {
  id: string;
  code: string;
  name: string;
  nameString: string;
  createdAt: string;
  updatedAt: string;
}

export interface SkillsAffectedsListResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: SkillsAffected[];
}

@Injectable({
  providedIn: 'root'
})
export class SkillsAffectedService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  createSkillsAffected(positionData: CreateSkillsAffectedRequest): Observable<CreateSkillsAffectedResponse> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.STORE}`;
    return this.http.post<CreateSkillsAffectedResponse>(url, positionData);
  }

  getSkillsAffected(): Observable<SkillsAffectedsListResponse> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.LIST}`;
    return this.http.get<SkillsAffectedsListResponse>(url);
  }

  updateSkillsAffected(id: string, positionData: UpdateSkillsAffectedRequest): Observable<UpdateSkillsAffectedResponse> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.UPDATE}/${id}/update`;
    return this.http.post<UpdateSkillsAffectedResponse>(url, positionData);
  }
}
