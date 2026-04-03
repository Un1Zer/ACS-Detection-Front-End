<script setup lang="ts">
import {
  ref,
  watch,
  nextTick,
  onMounted,
  onActivated,
  onBeforeUnmount
} from "vue";
import echarts from "@/plugins/echarts";
import {
  buildPieOption,
  RISK_COLORS,
  RISK_LABELS
} from "@/utils/echarts-config";
import { riskLevelColor, riskLevelLabel } from "@/utils/formatter";
import type { RiskDistributionItem } from "@/api/dashboard";

defineOptions({ name: "RiskDistributionChart" });
const props = defineProps<{ items: RiskDistributionItem[] }>();

const chartRef = ref<HTMLDivElement>();
let chartInstance: ReturnType<typeof echarts.init> | null = null;

function renderChart() {
  if (!chartInstance || !props.items.length) return;
  const data = props.items.map(item => ({
    value: item.count,
    name: riskLevelLabel(item.risk_level),
    itemStyle: { color: riskLevelColor(item.risk_level) }
  }));
  chartInstance.setOption(buildPieOption(data));
}

onMounted(() => {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value);
    renderChart();
  }
});

watch(
  () => props.items,
  () => {
    nextTick(() => {
      if (!chartInstance && chartRef.value) {
        chartInstance = echarts.init(chartRef.value);
      }
      renderChart();
    });
  },
  { deep: true }
);

onActivated(() => {
  chartInstance?.resize();
});

onBeforeUnmount(() => {
  chartInstance?.dispose();
  chartInstance = null;
});
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">风险等级分布</span>
    </template>
    <div
      v-if="items.length === 0"
      class="flex items-center justify-center h-48"
    >
      <el-empty description="暂无数据" />
    </div>
    <div v-else ref="chartRef" class="w-full" style="height: 260px" />
  </el-card>
</template>
