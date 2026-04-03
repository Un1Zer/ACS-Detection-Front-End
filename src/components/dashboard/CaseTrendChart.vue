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
import { buildLineOption } from "@/utils/echarts-config";
import type { CaseTrendItem } from "@/api/dashboard";

defineOptions({ name: "CaseTrendChart" });
const props = defineProps<{
  items: CaseTrendItem[];
  granularity: "day" | "week" | "month";
}>();
const emit = defineEmits<{
  (e: "granularity-change", val: "day" | "week" | "month"): void;
}>();

const chartRef = ref<HTMLDivElement>();
let chartInstance: ReturnType<typeof echarts.init> | null = null;

function renderChart() {
  if (!chartInstance) return;
  const xData = props.items.map(i => i.time);
  const seriesData = props.items.map(i => i.count);
  chartInstance.setOption(buildLineOption(xData, seriesData));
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
      <div class="flex items-center justify-between">
        <span class="font-semibold">病例趋势</span>
        <el-radio-group
          :model-value="granularity"
          size="small"
          @update:model-value="emit('granularity-change', $event as any)"
        >
          <el-radio-button value="day">日</el-radio-button>
          <el-radio-button value="week">周</el-radio-button>
          <el-radio-button value="month">月</el-radio-button>
        </el-radio-group>
      </div>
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
