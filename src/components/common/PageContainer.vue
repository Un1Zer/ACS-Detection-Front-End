<script setup lang="ts">
defineOptions({ name: "PageContainer" });
defineProps<{ title?: string }>();
</script>

<template>
  <div class="p-4">
    <div v-if="title" class="mb-4 text-lg font-semibold text-gray-700">
      {{ title }}
    </div>
    <slot />
  </div>
</template>
