export interface ILoginForm {
  email: string;
  password: string;
}

export interface IRegisterForm {
  name: string;
  surname: string;
  email: string;
  recoveryEmail: string;
  dateOfBirth: Date | null;
  password: string;
  confirmPassword: string;
}
