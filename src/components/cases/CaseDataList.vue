<script setup lang="ts">
import EmptyState from "@/components/common/EmptyState.vue";
import { modalityLabel, formatDate } from "@/utils/formatter";
import type { CaseDataItem } from "@/api/data";

defineOptions({ name: "CaseDataList" });
defineProps<{ items: CaseDataItem[] }>();
</script>

<template>
  <el-card shadow="never">
    <template #header>
      <span class="font-semibold">已上传数据</span>
    </template>
    <EmptyState v-if="items.length === 0" description="尚未上传任何数据" />
    <el-table v-else :data="items" stripe style="width: 100%">
      <el-table-column
        label="数据名称"
        prop="data_name"
        min-width="120"
        show-overflow-tooltip
      />
      <el-table-column label="模态类型" min-width="100">
        <template #default="{ row }">
          <el-tag size="small">{{ modalityLabel(row.modality) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="上传时间" min-width="130">
        <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
      </el-table-column>
      <el-table-column label="文件" width="100">
        <template #default="{ row }">
          <el-link
            v-if="row.file_url"
            :href="row.file_url"
            target="_blank"
            type="primary"
            size="small"
          >
            下载
          </el-link>
          <span v-else class="text-gray-400 text-sm">结构化数据</span>
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>
