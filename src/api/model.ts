import { http } from "@/utils/http";
import type { ApiResponse } from "./types";

export interface ModelItem {
  model_name: string;
  model_version: string;
  modality: string;
  status: string;
  description?: string;
}

export const getModelList = () =>
  http.request<ApiResponse<{ items: ModelItem[] }>>("get", "/api/v1/models");
