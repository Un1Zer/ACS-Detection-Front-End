<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { ArrowLeft } from "@element-plus/icons-vue";
import ReportHeader from "@/components/reports/ReportHeader.vue";
import ReportSummaryCard from "@/components/reports/ReportSummaryCard.vue";
import { getReport } from "@/api/report";
import type { ReportDetail } from "@/api/report";

defineOptions({ name: "ReportDetail" });

const route = useRoute();
const router = useRouter();
const reportId = route.params.reportId as string;

const loading = ref(true);
const report = ref<ReportDetail | null>(null);

onMounted(async () => {
  const res = await getReport(reportId);
  if (res.code === 0) {
    report.value = res.data;
  } else {
    ElMessage.error(res.message || "获取报告失败");
  }
  loading.value = false;
});
</script>

<template>
  <div v-loading="loading" class="p-4">
    <div class="flex items-center gap-3 mb-4">
      <el-button link @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h2 class="text-lg font-semibold text-gray-700">诊断报告</h2>
    </div>

    <template v-if="report">
      <div class="max-w-4xl mx-auto">
        <ReportHeader
          :report-id="report.report_id"
          :case-id="report.case_id"
          :created-at="report.created_at"
          :patient-name="report.patient_name"
        />
        <ReportSummaryCard :content="report.content" />
      </div>
    </template>

    <el-empty v-else-if="!loading" description="报告不存在或已删除" />
  </div>
</template>
