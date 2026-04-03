<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import echarts from "@/plugins/echarts";
import { buildGaugeOption } from "@/utils/echarts-config";

defineOptions({ name: "RiskGaugeChart" });
const props = defineProps<{ probability: number; riskLevel: string }>();

const chartRef = ref<HTMLDivElement>();
let chartInstance: ReturnType<typeof echarts.init> | null = null;

function renderChart() {
  if (!chartInstance) return;
  chartInstance.setOption(buildGaugeOption(props.probability, props.riskLevel));
}

onMounted(() => {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value);
    renderChart();
  }
});

watch(() => [props.probability, props.riskLevel], renderChart);

onBeforeUnmount(() => {
  chartInstance?.dispose();
  chartInstance = null;
});
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">风险评估仪表盘</span>
    </template>
    <div ref="chartRef" class="w-full" style="height: 260px" />
  </el-card>
</template>
