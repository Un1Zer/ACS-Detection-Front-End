<script setup lang="ts">
import { ref, onMounted } from "vue";
import { getHealth } from "@/api/health";
import type { HealthData } from "@/api/health";

defineOptions({ name: "SystemAbout" });

const healthData = ref<HealthData | null>(null);
const healthLoading = ref(false);

onMounted(async () => {
  healthLoading.value = true;
  try {
    const res = await getHealth();
    if (res.code === 0) healthData.value = res.data;
  } finally {
    healthLoading.value = false;
  }
});
</script>

<template>
  <div class="p-4 max-w-3xl">
    <h2 class="text-lg font-semibold text-gray-700 mb-6">关于系统</h2>

    <!-- System intro -->
    <el-card shadow="never" class="mb-4">
      <template #header><span class="font-semibold">系统介绍</span></template>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="系统名称"
          >ACS 综合诊断系统</el-descriptions-item
        >
        <el-descriptions-item label="功能定位">
          基于多模态数据的急性冠脉综合征（ACS）智能辅助诊断平台
        </el-descriptions-item>
        <el-descriptions-item label="支持模态">
          心电图（ECG）、实验室指标、临床数据、影像、病历文本
        </el-descriptions-item>
        <el-descriptions-item label="技术栈">
          Vue 3 + TypeScript + Element Plus + ECharts + Vite
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- Backend health -->
    <el-card v-loading="healthLoading" shadow="never">
      <template #header>
        <div class="flex items-center gap-2">
          <span class="font-semibold">后端服务状态</span>
          <el-tag
            v-if="healthData"
            :type="healthData.status === 'ok' ? 'success' : 'danger'"
            size="small"
          >
            {{ healthData.status === "ok" ? "正常" : "异常" }}
          </el-tag>
        </div>
      </template>
      <div v-if="healthData">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="服务">{{
            healthData.service
          }}</el-descriptions-item>
          <el-descriptions-item label="版本">{{
            healthData.version
          }}</el-descriptions-item>
          <el-descriptions-item label="模型服务">
            <el-tag
              :type="healthData.model_service === 'ok' ? 'success' : 'danger'"
              size="small"
            >
              {{ healthData.model_service }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="数据库">
            <el-tag
              :type="healthData.database === 'ok' ? 'success' : 'danger'"
              size="small"
            >
              {{ healthData.database }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="存储">
            <el-tag
              :type="healthData.storage === 'ok' ? 'success' : 'danger'"
              size="small"
            >
              {{ healthData.storage }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <el-empty v-else description="无法连接到后端服务" />
    </el-card>
  </div>
</template>
