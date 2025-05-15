import { Observable } from 'rxjs';
import { AuthResponse, SignInPayload } from '@domain/models/auth.model';

export interface AuthRepository {
  signIn(payload: SignInPayload): Observable<AuthResponse>;
}
