import { api } from "../client";
import { FieldUpdate } from "../types";

export async function createFieldUpdate(payload: { field: number; note: string; is_issue: boolean }): Promise<FieldUpdate> {
  const { data } = await api.post("/updates/", payload);
  return data;
}
