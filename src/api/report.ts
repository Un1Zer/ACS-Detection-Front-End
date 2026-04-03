import { http } from "@/utils/http";
import type { ApiResponse } from "./types";

export interface ReportContent {
  title: string;
  summary: string;
  risk_level: string;
  prediction: string;
  probability: number;
  clinical_advice: string[];
}

export interface CreateReportRequest {
  case_id: string;
  task_id: string;
  report_type: string;
  options?: {
    include_interpretation?: boolean;
    language?: string;
  };
}

export interface ReportItem {
  report_id: string;
  case_id: string;
  task_id: string;
  report_type: string;
  report_status: string;
  created_at: string;
}

export interface ReportDetail extends ReportItem {
  content: ReportContent;
  patient_name?: string;
}

export const createReport = (data: CreateReportRequest) =>
  http.request<ApiResponse<ReportItem>>("post", "/api/v1/reports", { data });

export const getReport = (reportId: string) =>
  http.request<ApiResponse<ReportDetail>>("get", `/api/v1/reports/${reportId}`);
