import { defineStore } from "pinia";
import { store } from "../utils";
import { TERMINAL_TASK_STATUSES } from "@/utils/enums";
import { getInferenceTaskStatus } from "@/api/inference";

interface InferenceState {
  activeTaskId: string | null;
  activeTaskStatus: string | null;
  activeTaskProgress: number;
  pollingIntervalId: ReturnType<typeof setInterval> | null;
  pollingError: string | null;
}

export const useInferenceStore = defineStore("acs-inference", {
  state: (): InferenceState => ({
    activeTaskId: null,
    activeTaskStatus: null,
    activeTaskProgress: 0,
    pollingIntervalId: null,
    pollingError: null
  }),
  getters: {
    isPolling: state => state.pollingIntervalId !== null,
    isTerminal: state =>
      state.activeTaskStatus
        ? TERMINAL_TASK_STATUSES.includes(state.activeTaskStatus)
        : false
  },
  actions: {
    startPolling(taskId: string, onComplete?: (status: string) => void) {
      this.activeTaskId = taskId;
      this.activeTaskStatus = "pending";
      this.activeTaskProgress = 0;
      this.pollingError = null;

      this.pollingIntervalId = setInterval(async () => {
        try {
          const res = await getInferenceTaskStatus(taskId);
          if (res.code === 0) {
            this.activeTaskStatus = res.data.task_status;
            this.activeTaskProgress = res.data.progress ?? 0;
            if (TERMINAL_TASK_STATUSES.includes(res.data.task_status)) {
              this.stopPolling();
              onComplete?.(res.data.task_status);
            }
          }
        } catch {
          this.pollingError = "轮询推理状态时网络错误";
          this.stopPolling();
        }
      }, 3000);
    },
    stopPolling() {
      if (this.pollingIntervalId !== null) {
        clearInterval(this.pollingIntervalId);
        this.pollingIntervalId = null;
      }
    },
    reset() {
      this.stopPolling();
      this.activeTaskId = null;
      this.activeTaskStatus = null;
      this.activeTaskProgress = 0;
      this.pollingError = null;
    }
  }
});

export function useInferenceStoreHook() {
  return useInferenceStore(store);
}
