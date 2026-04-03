<script setup lang="ts">
defineOptions({ name: "EmptyState" });
defineProps<{ description?: string }>();
</script>

<template>
  <div class="flex items-center justify-center py-12">
    <el-empty :description="description ?? '暂无数据'" />
  </div>
</template>
