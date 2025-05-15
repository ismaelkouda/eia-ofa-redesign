import { Observable } from 'rxjs';
import { SignInPayload } from '@domain/models/auth.model';
import { ApiResponse } from '@domain/models/api-response.model';

export interface AuthRepository {
  signIn(payload: SignInPayload): Observable<ApiResponse>;
}
