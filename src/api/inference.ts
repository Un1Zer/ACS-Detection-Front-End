import { http } from "@/utils/http";
import type { ApiResponse } from "./types";

// --- Request types ---
export interface InferenceInput {
  use_modalities?: string[];
  clinical_data?: Record<string, any>;
  lab_data?: Record<string, any>;
  ecg_data_refs?: any[];
  imaging_data_refs?: any[];
  text_data?: Record<string, any>;
  extra_features?: Record<string, any>;
}

export interface InferenceTaskRequest {
  case_id?: string;
  task_type: string;
  input: InferenceInput;
  options?: {
    model_version?: string;
    return_interpretation?: boolean;
    return_raw_output?: boolean;
    timeout_sec?: number;
  };
  extensions?: Record<string, any>;
}

// --- Response types ---
export interface SubResult {
  model_name: string;
  model_version: string;
  modality: string;
  prediction: string;
  probability: number;
  confidence: number;
}

export interface KeyFactor {
  feature: string;
  importance: number;
  description: string;
}

export interface InferenceSummary {
  prediction: string;
  probability: number;
  risk_level: string;
  diagnosis_suggestion: string;
}

export interface InferenceResult {
  task_id: string;
  case_id: string;
  task_status: string;
  summary: InferenceSummary;
  sub_results: SubResult[];
  interpretation: {
    key_factors: KeyFactor[];
  };
  raw_output?: any;
  generated_at: string;
}

export interface TaskStatusData {
  task_id: string;
  case_id: string;
  task_type: string;
  task_status: string;
  progress: number;
  current_stage: string;
  created_at: string;
  updated_at: string;
}

export interface TaskItem {
  task_id: string;
  case_id: string;
  task_type: string;
  task_status: string;
  progress: number;
  created_at: string;
  updated_at: string;
}

// --- API functions ---
export const createInferenceTask = (data: InferenceTaskRequest) =>
  http.request<
    ApiResponse<{
      task_id: string;
      case_id: string;
      task_status: string;
      created_at: string;
    }>
  >("post", "/api/v1/inference/tasks", { data });

export const getInferenceTaskStatus = (taskId: string) =>
  http.request<ApiResponse<TaskStatusData>>(
    "get",
    `/api/v1/inference/tasks/${taskId}`
  );

export const getInferenceResult = (taskId: string) =>
  http.request<ApiResponse<InferenceResult>>(
    "get",
    `/api/v1/inference/tasks/${taskId}/result`
  );

export const cancelInferenceTask = (taskId: string) =>
  http.request<ApiResponse<{ task_id: string; task_status: string }>>(
    "post",
    `/api/v1/inference/tasks/${taskId}/cancel`
  );
