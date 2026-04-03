<script setup lang="ts">
import { taskStatusLabel, taskStatusTagType } from "@/utils/formatter";

defineOptions({ name: "TaskStatusTag" });
defineProps<{ status: string }>();
</script>

<template>
  <el-tag :type="taskStatusTagType(status)">
    {{ taskStatusLabel(status) }}
  </el-tag>
</template>
