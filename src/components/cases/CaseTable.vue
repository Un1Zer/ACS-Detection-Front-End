<script setup lang="ts">
import RiskLevelTag from "@/components/common/RiskLevelTag.vue";
import EmptyState from "@/components/common/EmptyState.vue";
import { genderLabel, formatDate } from "@/utils/formatter";
import type { CaseListItem } from "@/api/case";

defineOptions({ name: "CaseTable" });
defineProps<{ data: CaseListItem[]; loading?: boolean }>();
const emit = defineEmits<{
  (e: "view", id: string): void;
  (e: "edit", id: string): void;
  (e: "delete", id: string): void;
}>();
</script>

<template>
  <el-table v-loading="loading" :data="data" stripe style="width: 100%">
    <el-table-column type="index" label="#" width="50" />
    <el-table-column
      label="病例ID"
      prop="case_id"
      min-width="120"
      show-overflow-tooltip
    />
    <el-table-column label="患者姓名" prop="patient_name" min-width="90" />
    <el-table-column label="年龄" prop="age" width="60" />
    <el-table-column label="性别" width="65">
      <template #default="{ row }">{{ genderLabel(row.gender) }}</template>
    </el-table-column>
    <el-table-column
      label="主诉"
      prop="chief_complaint"
      min-width="150"
      show-overflow-tooltip
    />
    <el-table-column label="风险等级" min-width="100">
      <template #default="{ row }">
        <RiskLevelTag v-if="row.risk_level" :level="row.risk_level" />
        <span v-else class="text-gray-400 text-sm">未评估</span>
      </template>
    </el-table-column>
    <el-table-column label="创建时间" min-width="130">
      <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
    </el-table-column>
    <el-table-column label="操作" width="160" fixed="right">
      <template #default="{ row }">
        <el-button
          type="primary"
          link
          size="small"
          @click="emit('view', row.case_id)"
        >
          查看
        </el-button>
        <el-button
          type="warning"
          link
          size="small"
          @click="emit('edit', row.case_id)"
        >
          编辑
        </el-button>
        <el-popconfirm
          title="确定删除该病例？"
          @confirm="emit('delete', row.case_id)"
        >
          <template #reference>
            <el-button type="danger" link size="small">删除</el-button>
          </template>
        </el-popconfirm>
      </template>
    </el-table-column>
    <template #empty>
      <EmptyState description="暂无病例数据" />
    </template>
  </el-table>
</template>
