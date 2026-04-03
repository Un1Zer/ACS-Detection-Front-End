<script setup lang="ts">
import RiskLevelTag from "@/components/common/RiskLevelTag.vue";
import { genderLabel, formatDate } from "@/utils/formatter";
import type { CaseListItem } from "@/api/case";

defineOptions({ name: "RecentCasesTable" });
defineProps<{ cases: CaseListItem[] }>();
const emit = defineEmits<{ (e: "view-case", id: string): void }>();
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">近期病例</span>
    </template>
    <el-table
      :data="cases"
      stripe
      style="width: 100%"
      row-class-name="cursor-pointer"
      @row-click="row => emit('view-case', row.case_id)"
    >
      <el-table-column label="患者姓名" prop="patient_name" min-width="90" />
      <el-table-column label="性别" min-width="60">
        <template #default="{ row }">{{ genderLabel(row.gender) }}</template>
      </el-table-column>
      <el-table-column label="年龄" prop="age" min-width="60" />
      <el-table-column
        label="主诉"
        prop="chief_complaint"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column label="风险等级" min-width="100">
        <template #default="{ row }">
          <RiskLevelTag v-if="row.risk_level" :level="row.risk_level" />
          <span v-else class="text-gray-400">未评估</span>
        </template>
      </el-table-column>
      <el-table-column label="入院时间" min-width="130">
        <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
      </el-table-column>
    </el-table>
  </el-card>
</template>
