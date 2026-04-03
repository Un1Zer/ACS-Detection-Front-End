<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { ArrowLeft } from "@element-plus/icons-vue";
import InferenceSummaryCard from "@/components/inference/InferenceSummaryCard.vue";
import SubResultsTable from "@/components/inference/SubResultsTable.vue";
import KeyFactorsChart from "@/components/inference/KeyFactorsChart.vue";
import RiskGaugeChart from "@/components/inference/RiskGaugeChart.vue";
import { getInferenceResult } from "@/api/inference";
import { createReport } from "@/api/report";
import type { InferenceResult } from "@/api/inference";

defineOptions({ name: "InferenceTaskResult" });

const route = useRoute();
const router = useRouter();
const taskId = route.params.taskId as string;

const loading = ref(true);
const result = ref<InferenceResult | null>(null);
const generatingReport = ref(false);

onMounted(async () => {
  const res = await getInferenceResult(taskId);
  if (res.code === 0) {
    result.value = res.data;
  } else {
    ElMessage.error(res.message || "获取推理结果失败");
  }
  loading.value = false;
});

async function generateReport() {
  if (!result.value) return;
  generatingReport.value = true;
  try {
    const res = await createReport({
      case_id: result.value.case_id,
      task_id: taskId,
      report_type: "summary",
      options: { include_interpretation: true }
    });
    if (res.code === 0) {
      router.push(`/reports/${res.data.report_id}`);
    } else {
      ElMessage.error(res.message || "生成报告失败");
    }
  } finally {
    generatingReport.value = false;
  }
}

const keyFactors = () => result.value?.interpretation?.key_factors ?? [];
</script>

<template>
  <div v-loading="loading" class="p-4">
    <!-- Header -->
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <el-button
          link
          @click="
            result?.case_id
              ? router.push(`/cases/${result.case_id}`)
              : router.back()
          "
        >
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <h2 class="text-lg font-semibold text-gray-700">推理结果</h2>
        <el-tag type="info" size="small">{{ taskId }}</el-tag>
      </div>
      <el-button
        v-if="result?.task_status === 'success'"
        type="primary"
        :loading="generatingReport"
        @click="generateReport"
      >
        生成诊断报告
      </el-button>
    </div>

    <template v-if="result">
      <el-row :gutter="16">
        <!-- Left: summary + gauge -->
        <el-col :md="8">
          <div class="flex flex-col gap-4">
            <InferenceSummaryCard :summary="result.summary" />
            <RiskGaugeChart
              :probability="result.summary.probability"
              :risk-level="result.summary.risk_level"
            />
          </div>
        </el-col>

        <!-- Right: sub-results + key factors -->
        <el-col :md="16">
          <div class="flex flex-col gap-4">
            <SubResultsTable :sub-results="result.sub_results ?? []" />
            <KeyFactorsChart :key-factors="keyFactors()" />
          </div>
        </el-col>
      </el-row>
    </template>

    <el-empty v-else-if="!loading" description="暂无推理结果" />
  </div>
</template>
