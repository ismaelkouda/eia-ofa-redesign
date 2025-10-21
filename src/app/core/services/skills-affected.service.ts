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

  getCompetences(currentPage: number = 1, positionCode: string = ''): Observable<any> {
    const params = {
      page: String(currentPage),
      positionCode: positionCode,
    };
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.ALL}`;
    return this.http.get<UpdateSkillsAffectedResponse>(url, { params, responseType: 'json' });
  }

  getPostAssignedSkills(currentPage: number = 1, positionCode: string): Observable<any> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.ALL}/${positionCode}/assigned-skills?page=${currentPage}`;
    return this.http.get<UpdateSkillsAffectedResponse>(url);
  }

  getPostUnassignedSkills(positionCode: string): Observable<any> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.ALL}/${positionCode}/unassigned-skills`;
    return this.http.get<UpdateSkillsAffectedResponse>(url);
  }

  getSkillLevels(): Observable<any> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.SKILL_LEVELS}`;
    return this.http.get<UpdateSkillsAffectedResponse>(url);
  }


  assignSkillsAssignedPost(skills: Array<{ skillLevelReferenceCode: string; skillCode: string }>, positionCode: string): Observable<any> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.ALL}/assign-skills`;
    return this.http.post<UpdateSkillsAffectedResponse>(url, { skills, positionCode });
  }


  removePostAssignedSkills(skillCodes: Array<string>, positionCode: string): Observable<any> {
    const url = `${this.baseUrl}${SkillsAffectedEndpoints.ALL}/remove-skills`;
    return this.http.post<UpdateSkillsAffectedResponse>(url, { skillCodes, positionCode });
  }
}
