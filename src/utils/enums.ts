export const RiskLevel = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical"
} as const;
export type RiskLevelType = (typeof RiskLevel)[keyof typeof RiskLevel];

export const Gender = {
  MALE: "male",
  FEMALE: "female",
  UNKNOWN: "unknown"
} as const;
export type GenderType = (typeof Gender)[keyof typeof Gender];

export const VisitType = {
  EMERGENCY: "emergency",
  OUTPATIENT: "outpatient",
  INPATIENT: "inpatient",
  SCREENING: "screening"
} as const;
export type VisitTypeType = (typeof VisitType)[keyof typeof VisitType];

export const TaskStatus = {
  PENDING: "pending",
  QUEUED: "queued",
  RUNNING: "running",
  SUCCESS: "success",
  FAILED: "failed",
  CANCELLED: "cancelled"
} as const;
export type TaskStatusType = (typeof TaskStatus)[keyof typeof TaskStatus];

export const Modality = {
  CLINICAL: "clinical",
  ECG: "ecg",
  LAB: "lab",
  IMAGING: "imaging",
  TEXT: "text",
  MULTIMODAL: "multimodal"
} as const;
export type ModalityType = (typeof Modality)[keyof typeof Modality];

export const TERMINAL_TASK_STATUSES: string[] = [
  TaskStatus.SUCCESS,
  TaskStatus.FAILED,
  TaskStatus.CANCELLED
];
