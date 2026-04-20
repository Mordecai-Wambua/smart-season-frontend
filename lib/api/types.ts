export type Role = "ADMIN" | "FIELD_AGENT";
export type FieldStatus = "Active" | "At Risk" | "Completed";

export interface User {
  id: number;
  username: string;
  role: Role;
}

export interface FieldUpdate {
  id: number;
  field: number;
  agent: number;
  agent_name: string;
  note: string;
  is_issue: boolean;
  created_at: string;
}

export interface Field {
  id: number;
  name: string;
  crop_type: string;
  planting_date: string;
  stage: string;
  status: FieldStatus;
  agent: number | null;
  agent_name: string | null;
  created_at: string;
  updated_at: string;
  updates: FieldUpdate[];
}

export interface FieldParams {
  search?: string;
  status?: string;
  assignment?: string;
  page?: number;
}

export interface PaginatedFields {
  count: number;
  next: string | null;
  previous: string | null;
  results: Field[];
}

export interface TokenResponse {
  access: string;
  refresh: string;
}

export interface DashboardResponse {
  role: Role;
  total_fields: number;
  status_breakdown: {
    Active: number;
    "At Risk": number;
    Completed: number;
  };
  insights: {
    message: string;
  };
  fields: Field[];
}
