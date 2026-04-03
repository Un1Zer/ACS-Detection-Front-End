import { http } from "@/utils/http";
import type { ApiResponse } from "./types";

export interface UploadStructuredDataRequest {
  modality: string;
  data_name?: string;
  data_content: Record<string, any>;
  extensions?: Record<string, any>;
}

export interface CaseDataItem {
  data_id?: string;
  file_id?: string;
  modality: string;
  data_name: string;
  file_url?: string;
  file_name?: string;
  created_at: string;
}

export const uploadStructuredData = (
  caseId: string,
  data: UploadStructuredDataRequest
) =>
  http.request<
    ApiResponse<{
      data_id: string;
      case_id: string;
      modality: string;
      created_at: string;
    }>
  >("post", `/api/v1/cases/${caseId}/data`, { data });

export const uploadFile = (caseId: string, formData: FormData) =>
  http.request<
    ApiResponse<{
      file_id: string;
      case_id: string;
      file_name: string;
      file_url: string;
      modality: string;
      created_at: string;
    }>
  >("post", `/api/v1/cases/${caseId}/files`, {
    data: formData,
    headers: { "Content-Type": "multipart/form-data" }
  });

export const getCaseDataList = (caseId: string) =>
  http.request<ApiResponse<{ items: CaseDataItem[] }>>(
    "get",
    `/api/v1/cases/${caseId}/data`
  );
