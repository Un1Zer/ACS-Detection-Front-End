<script setup lang="ts">
import { modalityLabel, formatProbability } from "@/utils/formatter";
import EmptyState from "@/components/common/EmptyState.vue";
import type { SubResult } from "@/api/inference";

defineOptions({ name: "SubResultsTable" });
defineProps<{ subResults: SubResult[] }>();
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">子模型结果</span>
    </template>
    <EmptyState v-if="subResults.length === 0" description="无子模型结果" />
    <el-table v-else :data="subResults" stripe style="width: 100%">
      <el-table-column
        label="模型名称"
        prop="model_name"
        min-width="140"
        show-overflow-tooltip
      />
      <el-table-column label="版本" prop="model_version" width="90" />
      <el-table-column label="模态" min-width="90">
        <template #default="{ row }">
          <el-tag size="small">{{ modalityLabel(row.modality) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="预测" prop="prediction" min-width="80">
        <template #default="{ row }">
          <span
            :class="
              row.prediction === 'ACS'
                ? 'text-red-500 font-semibold'
                : 'text-green-600'
            "
          >
            {{ row.prediction }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="概率" min-width="80">
        <template #default="{ row }">{{
          formatProbability(row.probability)
        }}</template>
      </el-table-column>
      <el-table-column label="置信度" min-width="80">
        <template #default="{ row }">{{
          formatProbability(row.confidence)
        }}</template>
      </el-table-column>
    </el-table>
  </el-card>
</template>
