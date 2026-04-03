<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import TaskStatusTag from "@/components/common/TaskStatusTag.vue";
import EmptyState from "@/components/common/EmptyState.vue";
import { useInferenceStoreHook } from "@/store/modules/inference";
import { formatDate } from "@/utils/formatter";

defineOptions({ name: "InferenceTaskList" });

const router = useRouter();
const inferenceStore = useInferenceStoreHook();

// The backend API spec does not include a GET /inference/tasks list endpoint.
// We show the current active task from the store plus placeholder guidance.
const hasActiveTask = ref(false);

onMounted(() => {
  hasActiveTask.value = !!inferenceStore.activeTaskId;
});
</script>

<template>
  <div class="p-4">
    <h2 class="text-lg font-semibold text-gray-700 mb-4">推理任务</h2>

    <!-- Active task banner -->
    <el-card v-if="inferenceStore.activeTaskId" shadow="never" class="mb-4">
      <template #header
        ><span class="font-semibold">当前推理任务</span></template
      >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div>
            <div class="text-sm text-gray-500">任务ID</div>
            <div class="font-mono text-sm">
              {{ inferenceStore.activeTaskId }}
            </div>
          </div>
          <div>
            <div class="text-sm text-gray-500">状态</div>
            <TaskStatusTag
              :status="inferenceStore.activeTaskStatus ?? 'pending'"
            />
          </div>
          <div v-if="inferenceStore.isPolling">
            <div class="text-sm text-gray-500">进度</div>
            <el-progress
              :percentage="Math.round(inferenceStore.activeTaskProgress * 100)"
              style="width: 160px"
            />
          </div>
        </div>
        <div class="flex gap-2">
          <el-button
            v-if="inferenceStore.isTerminal"
            type="primary"
            size="small"
            @click="
              router.push(`/inference/tasks/${inferenceStore.activeTaskId}`)
            "
          >
            查看结果
          </el-button>
          <el-button
            v-if="inferenceStore.isPolling"
            type="danger"
            size="small"
            @click="inferenceStore.stopPolling()"
          >
            停止轮询
          </el-button>
        </div>
      </div>
    </el-card>

    <!-- Guidance when no active task -->
    <el-card v-else shadow="never">
      <EmptyState
        description="暂无推理任务。请前往「病例管理」打开病例并点击「开始推理」。"
      >
        <template #default>
          <div class="flex justify-center mt-4">
            <el-button type="primary" @click="router.push('/cases/list')">
              前往病例列表
            </el-button>
          </div>
        </template>
      </EmptyState>
    </el-card>

    <!-- Info note -->
    <el-alert
      type="info"
      :closable="false"
      class="mt-4"
      title="说明：任务历史记录功能需要后端提供 GET /inference/tasks 接口支持。目前仅显示当前会话中的活跃任务。"
    />
  </div>
</template>
