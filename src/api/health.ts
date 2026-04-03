import { http } from "@/utils/http";
import type { ApiResponse } from "./types";

export interface HealthData {
  service: string;
  status: string;
  version: string;
  model_service: string;
  database: string;
  storage: string;
}

export const getHealth = () =>
  http.request<ApiResponse<HealthData>>("get", "/api/v1/health");
