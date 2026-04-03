<script setup lang="ts">
import { ref, onMounted, onActivated } from "vue";
import { getModelList } from "@/api/model";
import { modalityLabel } from "@/utils/formatter";
import type { ModelItem } from "@/api/model";

defineOptions({ name: "ModelList" });

const loading = ref(false);
const models = ref<ModelItem[]>([]);

async function loadModels() {
  loading.value = true;
  try {
    const res = await getModelList();
    if (res.code === 0) models.value = res.data.items;
  } finally {
    loading.value = false;
  }
}

onMounted(loadModels);
onActivated(loadModels);
</script>

<template>
  <div class="p-4">
    <h2 class="text-lg font-semibold text-gray-700 mb-4">模型列表</h2>
    <el-table v-loading="loading" :data="models" stripe style="width: 100%">
      <el-table-column label="模型名称" prop="model_name" min-width="150" />
      <el-table-column label="版本" prop="model_version" width="100" />
      <el-table-column label="模态" min-width="100">
        <template #default="{ row }">
          <el-tag size="small">{{ modalityLabel(row.modality) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" min-width="100">
        <template #default="{ row }">
          <el-tag
            :type="row.status === 'active' ? 'success' : 'info'"
            size="small"
          >
            {{ row.status === "active" ? "运行中" : row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="描述"
        prop="description"
        min-width="200"
        show-overflow-tooltip
      />
      <template #empty>
        <el-empty description="暂无模型数据" />
      </template>
    </el-table>
  </div>
</template>
