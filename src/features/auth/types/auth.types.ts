export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthEmployeeSummary {
  id: string;
  employeeNumber: string;
  firstName: string;
  lastName: string | null;
}

export interface LoginUser {
  id: string;
  employeeId: string | null;
  companyId?: string | null;
  email: string;
  roles: string[];
  permissions?: string[];
  employee?: AuthEmployeeSummary | null;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: LoginUser;
  };
}

export interface MeResponse {
  success: boolean;
  message: string;
  data: {
    user: LoginUser;
  };
}
