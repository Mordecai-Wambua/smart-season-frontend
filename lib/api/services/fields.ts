import { api } from "../client";
import { Field, FieldParams, PaginatedFields } from "../types";

export async function getFields(params?: FieldParams): Promise<PaginatedFields | Field[]> {
  const cleanParams: Partial<FieldParams> = {};

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        cleanParams[key as keyof FieldParams] = value as any;
      }
    });
  }

  const { data } = await api.get("/fields/", { params: cleanParams });
  return data;
}

export async function getField(id: string | number): Promise<Field> {
  const { data } = await api.get(`/fields/${id}/`);
  return data;
}

export async function createField(payload: Partial<Field>): Promise<Field> {
  const { data } = await api.post("/fields/", payload);
  return data;
}

export async function updateField(id: string | number, payload: Partial<Field>): Promise<Field> {
  const { data } = await api.patch(`/fields/${id}/`, payload);
  return data;
}

export async function deleteField(id: string | number): Promise<void> {
  await api.delete(`/fields/${id}/`);
}
