import { http } from "@/utils/http";
import type { ApiResponse } from "./types";

export interface OverviewData {
  total_cases: number;
  today_cases: number;
  high_risk_cases: number;
  completed_tasks: number;
  failed_tasks: number;
}

export interface RiskDistributionItem {
  risk_level: string;
  count: number;
}

export interface CaseTrendItem {
  time: string;
  count: number;
}

export const getDashboardOverview = () =>
  http.request<ApiResponse<OverviewData>>("get", "/api/v1/dashboard/overview");

export const getRiskDistribution = () =>
  http.request<ApiResponse<{ items: RiskDistributionItem[] }>>(
    "get",
    "/api/v1/dashboard/risk-distribution"
  );

export const getCaseTrend = (params: {
  granularity?: "day" | "week" | "month";
}) =>
  http.request<ApiResponse<{ items: CaseTrendItem[] }>>(
    "get",
    "/api/v1/dashboard/case-trend",
    { params }
  );
