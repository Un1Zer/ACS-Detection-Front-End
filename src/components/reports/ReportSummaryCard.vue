<script setup lang="ts">
import RiskLevelTag from "@/components/common/RiskLevelTag.vue";
import { formatProbability } from "@/utils/formatter";
import type { ReportContent } from "@/api/report";

defineOptions({ name: "ReportSummaryCard" });
defineProps<{ content: ReportContent }>();
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Risk level and prediction -->
    <el-card shadow="never">
      <template #header><span class="font-semibold">诊断结论</span></template>
      <div class="flex items-center gap-6 py-2">
        <div class="text-center">
          <div
            class="text-3xl font-bold mb-1"
            :class="
              content.prediction === 'ACS' ? 'text-red-500' : 'text-green-600'
            "
          >
            {{ content.prediction }}
          </div>
          <div class="text-xs text-gray-500">诊断</div>
        </div>
        <el-divider direction="vertical" style="height: 60px" />
        <div class="text-center">
          <div class="text-3xl font-bold text-gray-700 mb-1">
            {{ formatProbability(content.probability) }}
          </div>
          <div class="text-xs text-gray-500">ACS概率</div>
        </div>
        <el-divider direction="vertical" style="height: 60px" />
        <div class="text-center">
          <RiskLevelTag :level="content.risk_level" />
          <div class="text-xs text-gray-500 mt-1">风险等级</div>
        </div>
      </div>
    </el-card>

    <!-- Summary -->
    <el-card shadow="never">
      <template #header><span class="font-semibold">摘要</span></template>
      <p class="text-gray-700 leading-relaxed">{{ content.summary }}</p>
    </el-card>

    <!-- Clinical advice -->
    <el-card v-if="content.clinical_advice?.length" shadow="never">
      <template #header><span class="font-semibold">临床建议</span></template>
      <el-timeline>
        <el-timeline-item
          v-for="(advice, idx) in content.clinical_advice"
          :key="idx"
          :hollow="true"
          type="primary"
        >
          {{ advice }}
        </el-timeline-item>
      </el-timeline>
    </el-card>
  </div>
</template>
