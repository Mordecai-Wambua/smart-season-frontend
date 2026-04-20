import { api } from "../client";
import { TokenResponse, User, Role } from "../types";

export async function login(credentials: Record<string, string>): Promise<TokenResponse> {
  const { data } = await api.post("/auth/jwt/create/", credentials);
  return data;
}

export async function registerUser(credentials: Record<string, string>): Promise<User> {
  const { data } = await api.post("/auth/users/", credentials);
  return data;
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get("/auth/users/me/");
  return data;
}

export async function getUsers(): Promise<User[]> {
  const { data } = await api.get("/auth/users/");
  return data;
}

export async function updateUserRole(userId: number, role: Role): Promise<User> {
  const { data } = await api.patch(`/auth/users/${userId}/`, { role });
  return data;
}
