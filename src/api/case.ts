import { http } from "@/utils/http";
import type { ApiResponse, PaginatedData } from "./types";

// --- Request types ---
export interface PatientInfo {
  patient_id?: string;
  name?: string;
  gender?: string;
  age?: number;
  phone?: string;
}

export interface VisitInfo {
  visit_id?: string;
  visit_type?: string;
  admission_time?: string;
  chief_complaint?: string;
}

export interface VitalSigns {
  heart_rate?: number;
  sbp?: number;
  dbp?: number;
  spo2?: number;
  temperature?: number;
  respiratory_rate?: number;
}

export interface MedicalHistory {
  hypertension?: boolean;
  diabetes?: boolean;
  smoking?: boolean;
  family_history_cad?: boolean;
  previous_mi?: boolean;
}

export interface ClinicalFeatures {
  symptoms?: string[];
  vital_signs?: VitalSigns;
  history?: MedicalHistory;
}

export interface CreateCaseRequest {
  patient_info: PatientInfo;
  visit_info: VisitInfo;
  clinical_features?: ClinicalFeatures;
  extensions?: Record<string, any>;
}

// --- Response types ---
export interface CaseDetail {
  case_id: string;
  patient_info: PatientInfo;
  visit_info: VisitInfo;
  clinical_features: ClinicalFeatures;
  extensions: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface CaseListItem {
  case_id: string;
  patient_name: string;
  age: number;
  gender: string;
  chief_complaint: string;
  risk_level: string;
  created_at: string;
}

export interface CaseListQuery {
  page?: number;
  page_size?: number;
  keyword?: string;
  risk_level?: string;
  start_time?: string;
  end_time?: string;
}

export interface VisualizationData {
  risk_gauge?: any;
  factor_bar?: Array<{
    feature: string;
    importance: number;
    description: string;
  }>;
  timeline?: any[];
}

// --- API functions ---
export const createCase = (data: CreateCaseRequest) =>
  http.request<
    ApiResponse<{
      case_id: string;
      patient_id: string;
      visit_id: string;
      created_at: string;
    }>
  >("post", "/api/v1/cases", { data });

export const getCaseList = (params: CaseListQuery) =>
  http.request<ApiResponse<PaginatedData<CaseListItem>>>(
    "get",
    "/api/v1/cases",
    { params }
  );

export const getCaseDetail = (caseId: string) =>
  http.request<ApiResponse<CaseDetail>>("get", `/api/v1/cases/${caseId}`);

export const updateCase = (caseId: string, data: Partial<CreateCaseRequest>) =>
  http.request<ApiResponse<{ case_id: string; updated_at: string }>>(
    "put",
    `/api/v1/cases/${caseId}`,
    { data }
  );

export const getCaseVisualization = (caseId: string) =>
  http.request<ApiResponse<VisualizationData>>(
    "get",
    `/api/v1/cases/${caseId}/visualization`
  );
