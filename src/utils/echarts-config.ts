import echarts from "@/plugins/echarts";
import { GaugeChart } from "echarts/charts";
import type { EChartsOption } from "echarts";
import { riskLevelColor } from "./formatter";

// Register GaugeChart (not included in src/plugins/echarts.ts)
echarts.use([GaugeChart]);

export const RISK_COLORS = ["#67C23A", "#E6A23C", "#F56C6C", "#900000"];
export const RISK_LABELS = ["低风险", "中风险", "高风险", "极高风险"];

export interface KeyFactor {
  feature: string;
  importance: number;
  description: string;
}

export function buildPieOption(
  data: Array<{ value: number; name: string; itemStyle?: { color: string } }>
): EChartsOption {
  return {
    tooltip: { trigger: "item", formatter: "{b}: {c} ({d}%)" },
    legend: { orient: "vertical", right: "5%", top: "center" },
    series: [
      {
        type: "pie",
        radius: ["40%", "70%"],
        center: ["40%", "50%"],
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: { label: { show: true, fontSize: 14, fontWeight: "bold" } },
        labelLine: { show: false },
        data
      }
    ]
  };
}

export function buildLineOption(
  xData: string[],
  seriesData: number[]
): EChartsOption {
  return {
    tooltip: { trigger: "axis" },
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    xAxis: { type: "category", boundaryGap: false, data: xData },
    yAxis: { type: "value", minInterval: 1 },
    series: [
      {
        type: "line",
        smooth: true,
        data: seriesData,
        itemStyle: { color: "#409EFF" },
        areaStyle: { color: "rgba(64,158,255,0.1)" }
      }
    ]
  };
}

export function buildKeyFactorsBarOption(
  keyFactors: KeyFactor[]
): EChartsOption {
  const sorted = [...keyFactors].sort((a, b) => a.importance - b.importance);
  return {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: (params: any) => {
        const item = sorted[params[0].dataIndex];
        return `${item.feature}<br/>${item.description}<br/>重要性: ${(item.importance * 100).toFixed(1)}%`;
      }
    },
    grid: { left: "3%", right: "8%", bottom: "3%", containLabel: true },
    xAxis: {
      type: "value",
      max: 1,
      axisLabel: { formatter: (v: number) => `${(v * 100).toFixed(0)}%` }
    },
    yAxis: { type: "category", data: sorted.map(f => f.feature) },
    series: [
      {
        type: "bar",
        data: sorted.map(f => f.importance),
        itemStyle: { color: "#409EFF" },
        label: {
          show: true,
          position: "right",
          formatter: (p: any) => `${(p.value * 100).toFixed(1)}%`
        }
      }
    ]
  };
}

export function buildGaugeOption(
  probability: number,
  riskLevel: string
): EChartsOption {
  const color = riskLevelColor(riskLevel);
  const value = Math.round(probability * 100);
  return {
    series: [
      {
        type: "gauge",
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        splitNumber: 4,
        axisLine: {
          lineStyle: {
            width: 20,
            color: [
              [0.3, "#67C23A"],
              [0.6, "#E6A23C"],
              [0.8, "#F56C6C"],
              [1, "#900000"]
            ]
          }
        },
        pointer: { itemStyle: { color } },
        axisTick: {
          distance: -30,
          length: 8,
          lineStyle: { color: "#fff", width: 2 }
        },
        splitLine: {
          distance: -30,
          length: 30,
          lineStyle: { color: "#fff", width: 4 }
        },
        axisLabel: { color: "#464646", fontSize: 12, distance: -60 },
        detail: {
          valueAnimation: true,
          formatter: `{value}%\n ACS概率`,
          color,
          fontSize: 22,
          offsetCenter: [0, "60%"]
        },
        data: [{ value }]
      }
    ]
  };
}
