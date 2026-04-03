import { defineStore } from "pinia";
import { store } from "../utils";
import {
  Gender,
  VisitType,
  RiskLevel,
  TaskStatus,
  Modality
} from "@/utils/enums";
import {
  genderLabel,
  visitTypeLabel,
  riskLevelLabel,
  taskStatusLabel,
  modalityLabel
} from "@/utils/formatter";

function toOptions(
  enumObj: Record<string, string>,
  labelFn: (v: string) => string
) {
  return Object.values(enumObj).map(v => ({ value: v, label: labelFn(v) }));
}

export const useDictStore = defineStore("acs-dict", {
  state: () => ({
    genderOptions: toOptions(Gender, genderLabel),
    visitTypeOptions: toOptions(VisitType, visitTypeLabel),
    riskLevelOptions: toOptions(RiskLevel, riskLevelLabel),
    taskStatusOptions: toOptions(TaskStatus, taskStatusLabel),
    modalityOptions: toOptions(Modality, modalityLabel)
  })
});

export function useDictStoreHook() {
  return useDictStore(store);
}
