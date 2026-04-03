import dayjs from "dayjs";

export const formatDate = (iso: string, fmt = "YYYY-MM-DD HH:mm") =>
  iso ? dayjs(iso).format(fmt) : "--";

export const genderLabel = (v: string): string =>
  ({ male: "男", female: "女", unknown: "未知" })[v] ?? v;

export const visitTypeLabel = (v: string): string =>
  ({
    emergency: "急诊",
    outpatient: "门诊",
    inpatient: "住院",
    screening: "筛查"
  })[v] ?? v;

export const riskLevelLabel = (v: string): string =>
  ({
    low: "低风险",
    medium: "中风险",
    high: "高风险",
    critical: "极高风险"
  })[v] ?? v;

/** Returns Element Plus el-tag type prop */
export const riskLevelTagType = (
  v: string
): "success" | "warning" | "danger" | "info" | "primary" => {
  const map = {
    low: "success",
    medium: "warning",
    high: "danger",
    critical: "danger"
  } as const;
  return (
    (
      map as Record<
        string,
        "success" | "warning" | "danger" | "info" | "primary"
      >
    )[v] ?? "info"
  );
};

/** Returns CSS hex color for ECharts and badges */
export const riskLevelColor = (v: string): string =>
  ({
    low: "#67C23A",
    medium: "#E6A23C",
    high: "#F56C6C",
    critical: "#900000"
  })[v] ?? "#909399";

export const taskStatusLabel = (v: string): string =>
  ({
    pending: "等待中",
    queued: "排队中",
    running: "执行中",
    success: "已完成",
    failed: "失败",
    cancelled: "已取消"
  })[v] ?? v;

export const taskStatusTagType = (
  v: string
): "success" | "warning" | "danger" | "info" | "primary" => {
  const map = {
    pending: "info",
    queued: "info",
    running: "primary",
    success: "success",
    failed: "danger",
    cancelled: "warning"
  } as const;
  return (
    (
      map as Record<
        string,
        "success" | "warning" | "danger" | "info" | "primary"
      >
    )[v] ?? "info"
  );
};

export const modalityLabel = (v: string): string =>
  ({
    clinical: "临床数据",
    ecg: "心电图",
    lab: "实验室",
    imaging: "影像",
    text: "病历文本",
    multimodal: "多模态"
  })[v] ?? v;

export const formatProbability = (v: number): string =>
  v != null ? `${(v * 100).toFixed(1)}%` : "--";
