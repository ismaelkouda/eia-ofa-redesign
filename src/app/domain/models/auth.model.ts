export interface SignInPayload {
  username: string;
  password: string;
}

export interface ForgotPasswordPayload {
  username: string;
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
