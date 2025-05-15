export interface SignInPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  passwordConfirmation: string;
}

export interface ChangePasswordPayload {
  lastPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}
