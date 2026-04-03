<script setup lang="ts">
import { genderLabel } from "@/utils/formatter";
import type { CaseDetail } from "@/api/case";

defineOptions({ name: "CaseBasicCard" });
defineProps<{ caseData: CaseDetail }>();
const emit = defineEmits<{ (e: "edit"): void }>();
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <div class="flex items-center justify-between">
        <span class="font-semibold">患者基本信息</span>
        <el-button size="small" @click="emit('edit')">编辑</el-button>
      </div>
    </template>
    <el-descriptions :column="3" border>
      <el-descriptions-item label="患者姓名">
        {{ caseData.patient_info?.name ?? "--" }}
      </el-descriptions-item>
      <el-descriptions-item label="性别">
        {{ genderLabel(caseData.patient_info?.gender ?? "") }}
      </el-descriptions-item>
      <el-descriptions-item label="年龄">
        {{ caseData.patient_info?.age ?? "--" }} 岁
      </el-descriptions-item>
      <el-descriptions-item label="联系电话">
        {{ caseData.patient_info?.phone ?? "--" }}
      </el-descriptions-item>
      <el-descriptions-item label="病例ID" :span="2">
        {{ caseData.case_id }}
      </el-descriptions-item>
    </el-descriptions>
  </el-card>
</template>
