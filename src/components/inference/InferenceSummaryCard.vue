<script setup lang="ts">
import RiskLevelTag from "@/components/common/RiskLevelTag.vue";
import { formatProbability } from "@/utils/formatter";
import type { InferenceSummary } from "@/api/inference";

defineOptions({ name: "InferenceSummaryCard" });
defineProps<{ summary: InferenceSummary }>();
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">推理结论</span>
    </template>
    <div class="flex flex-col items-center gap-4 py-4">
      <!-- Prediction label -->
      <div class="text-center">
        <div
          class="text-4xl font-bold mb-2"
          :class="
            summary.prediction === 'ACS' ? 'text-red-500' : 'text-green-500'
          "
        >
          {{ summary.prediction }}
        </div>
        <div class="text-sm text-gray-500">诊断结论</div>
      </div>

      <!-- Probability circle -->
      <el-progress
        type="circle"
        :percentage="Math.round(summary.probability * 100)"
        :stroke-width="10"
        :color="
          summary.probability > 0.8
            ? '#900000'
            : summary.probability > 0.6
              ? '#F56C6C'
              : summary.probability > 0.3
                ? '#E6A23C'
                : '#67C23A'
        "
      >
        <template #default="{ percentage }">
          <span class="text-xl font-bold">{{ percentage }}%</span>
          <div class="text-xs text-gray-500 mt-1">ACS概率</div>
        </template>
      </el-progress>

      <!-- Risk level -->
      <div class="text-center">
        <div class="text-sm text-gray-500 mb-1">风险等级</div>
        <RiskLevelTag :level="summary.risk_level" />
      </div>
    </div>

    <!-- Diagnosis suggestion -->
    <el-alert
      v-if="summary.diagnosis_suggestion"
      :title="summary.diagnosis_suggestion"
      type="info"
      :closable="false"
      show-icon
      class="mt-2"
    />
  </el-card>
</template>
