<script setup lang="ts">
import { riskLevelLabel, riskLevelTagType } from "@/utils/formatter";

defineOptions({ name: "RiskLevelTag" });
defineProps<{ level: string }>();
</script>

<template>
  <el-tag :type="riskLevelTagType(level)" effect="dark" round>
    {{ riskLevelLabel(level) }}
  </el-tag>
</template>
