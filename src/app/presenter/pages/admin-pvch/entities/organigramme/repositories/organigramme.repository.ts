import { Observable } from 'rxjs';
import { ApiResponse } from '@domain/models/api-response.model';

export interface OrganigrammeRepository {
  variables(): Observable<ApiResponse>;
}