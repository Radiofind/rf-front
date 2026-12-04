import type { TwoFactorMethod } from '../types/two-factor-method.type';

export interface ILoginData {
  email: string;
  password: string;
}

export interface IAuthResponse {
  challengeId: string | null;
  requiresTwoFactor: boolean;
  token: string | null;
  twoFactorMethod?: TwoFactorMethod | null;
  destination?: string | null;
}

export interface IAuthEndpoints {
  auth: string;
  register: string;
  login: string;
  twoFactorAuth: string;
  resendTwoFactorAuth: string;
  forgotPassword: string;
  resetPassword: string;
  validateResetToken: string;
  verifyBackupCode: string;
}

export interface IJwtPayload {
  exp: number;
  role?: string;
}

export interface ITwoFactorData {
  challengeId: string | null;
  code: string;
}

export interface ITwoFactorResponse {
  token: string;
  requiresTwoFactor: boolean;
  challengeId: null;
}

export interface IResendTwoFactorData {
  challengeId: string | null;
}

export interface IForgotPasswordData {
  email: string;
}

export interface IResetPasswordData {
  token: string | null;
  newPassword: string;
}

export interface IResetTokenValidData {
  token: string | null;
}

export interface IResetTokenValidResponse {
  valid: boolean;
}
