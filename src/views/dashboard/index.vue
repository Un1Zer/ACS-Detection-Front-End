<script setup lang="ts">
import { ref, onMounted, onActivated } from "vue";
import { useRouter } from "vue-router";
import {
  getDashboardOverview,
  getRiskDistribution,
  getCaseTrend
} from "@/api/dashboard";
import { getCaseList } from "@/api/case";
import OverviewCards from "@/components/dashboard/OverviewCards.vue";
import RiskDistributionChart from "@/components/dashboard/RiskDistributionChart.vue";
import CaseTrendChart from "@/components/dashboard/CaseTrendChart.vue";
import RecentCasesTable from "@/components/dashboard/RecentCasesTable.vue";
import type {
  OverviewData,
  RiskDistributionItem,
  CaseTrendItem
} from "@/api/dashboard";
import type { CaseListItem } from "@/api/case";

defineOptions({ name: "DashboardIndex" });

const router = useRouter();
const loading = ref(true);

const overview = ref<OverviewData>({
  total_cases: 0,
  today_cases: 0,
  high_risk_cases: 0,
  completed_tasks: 0,
  failed_tasks: 0
});
const riskDistribution = ref<RiskDistributionItem[]>([]);
const trendItems = ref<CaseTrendItem[]>([]);
const recentCases = ref<CaseListItem[]>([]);
const granularity = ref<"day" | "week" | "month">("day");

async function loadAll() {
  loading.value = true;
  try {
    const [ov, rd, trend, cases] = await Promise.allSettled([
      getDashboardOverview(),
      getRiskDistribution(),
      getCaseTrend({ granularity: granularity.value }),
      getCaseList({ page: 1, page_size: 8 })
    ]);

    if (ov.status === "fulfilled" && ov.value.code === 0) {
      overview.value = ov.value.data;
    } else if (ov.status === "rejected") {
      console.error("Failed to load overview:", ov.reason);
    }

    if (rd.status === "fulfilled" && rd.value.code === 0) {
      riskDistribution.value = rd.value.data.items;
    } else if (rd.status === "rejected") {
      console.error("Failed to load risk distribution:", rd.reason);
    }

    if (trend.status === "fulfilled" && trend.value.code === 0) {
      trendItems.value = trend.value.data.items;
    } else if (trend.status === "rejected") {
      console.error("Failed to load case trend:", trend.reason);
    }

    if (cases.status === "fulfilled" && cases.value.code === 0) {
      recentCases.value = cases.value.data.items;
    } else if (cases.status === "rejected") {
      console.error("Failed to load recent cases:", cases.reason);
    }
  } catch (err) {
    console.error("Dashboard load error:", err);
  } finally {
    loading.value = false;
  }
}

async function handleGranularityChange(val: "day" | "week" | "month") {
  granularity.value = val;
  const res = await getCaseTrend({ granularity: val });
  if (res.code === 0) trendItems.value = res.data.items;
}

onMounted(loadAll);
onActivated(loadAll);
</script>

<template>
  <div v-loading="loading" class="p-4">
    <!-- Overview cards -->
    <OverviewCards
      :total-cases="overview.total_cases"
      :today-cases="overview.today_cases"
      :high-risk-cases="overview.high_risk_cases"
      :completed-tasks="overview.completed_tasks"
    />

    <!-- Charts row -->
    <el-row :gutter="16" class="mt-4">
      <el-col :xs="24" :md="10">
        <RiskDistributionChart :items="riskDistribution" />
      </el-col>
      <el-col :xs="24" :md="14">
        <CaseTrendChart
          :items="trendItems"
          :granularity="granularity"
          @granularity-change="handleGranularityChange"
        />
      </el-col>
    </el-row>

    <!-- Recent cases -->
    <div class="mt-4">
      <RecentCasesTable
        :cases="recentCases"
        @view-case="id => router.push(`/cases/${id}`)"
      />
    </div>
  </div>
</template>
