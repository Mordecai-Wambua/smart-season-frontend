import { api } from "../client";
import { DashboardResponse } from "../types";

export async function getDashboard(): Promise<DashboardResponse> {
  const { data } = await api.get("/dashboard/");
  return data;
}
