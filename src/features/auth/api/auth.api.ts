import api from "../../../api/axios";
import type { LoginRequest, LoginResponse, MeResponse } from "../types/auth.types";

export async function loginAdmin(payload: LoginRequest) {
  const response = await api.post<LoginResponse>("/auth/login", payload);
  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get<MeResponse>("/auth/me");
  return response.data.data.user;
}
