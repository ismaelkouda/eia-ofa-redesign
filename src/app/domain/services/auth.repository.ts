import { Observable } from 'rxjs';
import {
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  SignInPayload,
} from '@domain/models/auth.model';
import { ApiResponse } from '@domain/models/api-response.model';

export interface AuthRepository {
  signIn(payload: SignInPayload): Observable<ApiResponse>;
  forgotPassword(payload: ForgotPasswordPayload): Observable<ApiResponse>;
  resetPassword(payload: ResetPasswordPayload): Observable<ApiResponse>;
  changePassword(payload: ChangePasswordPayload): Observable<ApiResponse>;
  signOut(): Observable<ApiResponse>;
}
