<script setup lang="ts">
import { visitTypeLabel, formatDate } from "@/utils/formatter";
import type { CaseDetail } from "@/api/case";

defineOptions({ name: "CaseVisitCard" });
defineProps<{ caseData: CaseDetail }>();
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">就诊信息</span>
    </template>
    <el-descriptions :column="2" border>
      <el-descriptions-item label="就诊类型">
        {{ visitTypeLabel(caseData.visit_info?.visit_type ?? "") }}
      </el-descriptions-item>
      <el-descriptions-item label="入院时间">
        {{ formatDate(caseData.visit_info?.admission_time ?? "") }}
      </el-descriptions-item>
      <el-descriptions-item label="主诉" :span="2">
        {{ caseData.visit_info?.chief_complaint ?? "--" }}
      </el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>
