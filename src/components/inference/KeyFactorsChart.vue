<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import echarts from "@/plugins/echarts";
import { buildKeyFactorsBarOption } from "@/utils/echarts-config";
import type { KeyFactor } from "@/api/inference";

defineOptions({ name: "KeyFactorsChart" });
const props = defineProps<{ keyFactors: KeyFactor[] }>();

const chartRef = ref<HTMLDivElement>();
let chartInstance: ReturnType<typeof echarts.init> | null = null;

function renderChart() {
  if (!chartInstance || !props.keyFactors.length) return;
  chartInstance.setOption(buildKeyFactorsBarOption(props.keyFactors));
}

onMounted(() => {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value);
    renderChart();
  }
});

watch(() => props.keyFactors, renderChart, { deep: true });

onBeforeUnmount(() => {
  chartInstance?.dispose();
  chartInstance = null;
});
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">关键特征影响</span>
    </template>
    <div
      v-if="keyFactors.length === 0"
      class="flex items-center justify-center h-40"
    >
      <el-empty description="无特征解释数据" />
    </div>
    <div v-else ref="chartRef" class="w-full" style="height: 280px" />
  </el-card>
</template>
