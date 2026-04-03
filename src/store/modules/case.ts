import { defineStore } from "pinia";
import { store } from "../utils";
import type { CaseListItem, CaseListQuery } from "@/api/case";

interface CaseState {
  caseList: CaseListItem[];
  total: number;
  currentPage: number;
  pageSize: number;
  filters: CaseListQuery;
  loading: boolean;
  currentCaseId: string | null;
  currentCaseData: any | null;
}

export const useCaseStore = defineStore("acs-case", {
  state: (): CaseState => ({
    caseList: [],
    total: 0,
    currentPage: 1,
    pageSize: 10,
    filters: {},
    loading: false,
    currentCaseId: null,
    currentCaseData: null
  }),
  actions: {
    setFilters(filters: CaseListQuery) {
      this.filters = filters;
    },
    setPagination(page: number, size: number) {
      this.currentPage = page;
      this.pageSize = size;
    },
    setCurrentCase(id: string, data: any) {
      this.currentCaseId = id;
      this.currentCaseData = data;
    },
    clearCurrentCase() {
      this.currentCaseId = null;
      this.currentCaseData = null;
    }
  }
});

export function useCaseStoreHook() {
  return useCaseStore(store);
}
