<script setup lang="ts">
import { formatDate } from "@/utils/formatter";

defineOptions({ name: "ReportHeader" });
defineProps<{
  reportId: string;
  caseId: string;
  createdAt: string;
  patientName?: string;
}>();

function handlePrint() {
  window.print();
}
</script>

<template>
  <el-card shadow="never" class="mb-4 print-header">
    <div class="text-center">
      <h1 class="text-2xl font-bold text-gray-800 mb-2">ACS 综合诊断报告</h1>
      <div class="flex justify-center gap-8 text-sm text-gray-500 mt-3">
        <span>报告ID：{{ reportId }}</span>
        <span v-if="patientName">患者：{{ patientName }}</span>
        <span>病例ID：{{ caseId }}</span>
        <span>生成时间：{{ formatDate(createdAt) }}</span>
      </div>
    </div>
    <div class="flex justify-end mt-3">
      <el-button size="small" @click="handlePrint">打印报告</el-button>
    </div>
  </el-card>
</template>
