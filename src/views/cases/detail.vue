<script setup lang="ts">
import { ref, onMounted, onActivated, onBeforeUnmount, computed } from "vue";
import { ArrowLeft } from "@element-plus/icons-vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import CaseBasicCard from "@/components/cases/CaseBasicCard.vue";
import CaseVisitCard from "@/components/cases/CaseVisitCard.vue";
import CaseDataList from "@/components/cases/CaseDataList.vue";
import FileUploadDialog from "@/components/cases/FileUploadDialog.vue";
import StructuredDataUploadDialog from "@/components/cases/StructuredDataUploadDialog.vue";
import RiskLevelTag from "@/components/common/RiskLevelTag.vue";
import TaskStatusTag from "@/components/common/TaskStatusTag.vue";
import { getCaseDetail } from "@/api/case";
import { getCaseDataList } from "@/api/data";
import { createInferenceTask } from "@/api/inference";
import { useInferenceStoreHook } from "@/store/modules/inference";
import { formatDate } from "@/utils/formatter";
import type { CaseDetail } from "@/api/case";
import type { CaseDataItem } from "@/api/data";

defineOptions({ name: "CaseDetail" });

const route = useRoute();
const router = useRouter();
const caseId = route.params.id as string;
const inferenceStore = useInferenceStoreHook();

const loading = ref(true);
const caseData = ref<CaseDetail | null>(null);
const dataList = ref<CaseDataItem[]>([]);
const showFileDialog = ref(false);
const showDataDialog = ref(false);
const startingInference = ref(false);

const symptoms = computed(
  () => caseData.value?.clinical_features?.symptoms ?? []
);
const vitalSigns = computed(
  () => caseData.value?.clinical_features?.vital_signs ?? {}
);
const history = computed(
  () => caseData.value?.clinical_features?.history ?? {}
);

async function loadData() {
  loading.value = true;
  try {
    const [detail, data] = await Promise.all([
      getCaseDetail(caseId),
      getCaseDataList(caseId)
    ]);
    if (detail.code === 0) caseData.value = detail.data;
    if (data.code === 0) dataList.value = data.data.items;
  } finally {
    loading.value = false;
  }
}

async function handleDataUploaded() {
  const res = await getCaseDataList(caseId);
  if (res.code === 0) dataList.value = res.data.items;
}

async function startInference() {
  if (inferenceStore.isPolling) {
    ElMessage.warning("推理任务正在进行中");
    return;
  }

  startingInference.value = true;
  try {
    const modalities = [...new Set(dataList.value.map(d => d.modality))];
    const res = await createInferenceTask({
      case_id: caseId,
      task_type: "acs_diagnosis",
      input: {
        use_modalities: modalities.length > 0 ? modalities : ["clinical"]
      },
      options: { return_interpretation: true }
    });

    if (res.code === 0) {
      const taskId = res.data.task_id;
      ElMessage.success("推理任务已创建，正在等待执行...");
      inferenceStore.startPolling(taskId, status => {
        if (status === "success") {
          ElMessage.success("推理完成！");
          router.push(`/inference/tasks/${taskId}`);
        } else if (status === "failed") {
          ElMessage.error("推理任务失败");
        }
      });
    } else {
      ElMessage.error(res.message || "创建推理任务失败");
    }
  } finally {
    startingInference.value = false;
  }
}

onMounted(() => {
  loadData();
});
onActivated(() => {
  loadData();
});
onBeforeUnmount(() => {
  if (inferenceStore.isPolling) inferenceStore.stopPolling();
});
</script>

<template>
  <div v-loading="loading" class="p-4">
    <!-- Back button + title -->
    <div class="flex items-center gap-3 mb-4">
      <el-button link @click="router.push('/cases/list')">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h2 class="text-lg font-semibold text-gray-700">病例详情</h2>
      <el-tag v-if="caseData" type="info" size="small">{{
        caseData.case_id
      }}</el-tag>
    </div>

    <template v-if="caseData">
      <el-row :gutter="16">
        <!-- Left column -->
        <el-col :md="14">
          <div class="flex flex-col gap-4">
            <CaseBasicCard
              :case-data="caseData"
              @edit="router.push(`/cases/${caseId}/edit`)"
            />
            <CaseVisitCard :case-data="caseData" />

            <!-- Clinical features summary -->
            <el-card
              v-if="symptoms.length || Object.keys(vitalSigns).length"
              shadow="never"
            >
              <template #header
                ><span class="font-semibold">临床特征</span></template
              >
              <div v-if="symptoms.length" class="mb-3">
                <div class="text-sm text-gray-500 mb-1">症状</div>
                <div class="flex flex-wrap gap-2">
                  <el-tag v-for="s in symptoms" :key="s" size="small">{{
                    s
                  }}</el-tag>
                </div>
              </div>
              <div v-if="Object.keys(vitalSigns).length">
                <div class="text-sm text-gray-500 mb-1">生命体征</div>
                <el-descriptions :column="4" size="small">
                  <el-descriptions-item
                    v-if="vitalSigns.heart_rate != null"
                    label="心率"
                  >
                    {{ vitalSigns.heart_rate }} bpm
                  </el-descriptions-item>
                  <el-descriptions-item
                    v-if="vitalSigns.sbp != null"
                    label="收缩压"
                  >
                    {{ vitalSigns.sbp }} mmHg
                  </el-descriptions-item>
                  <el-descriptions-item
                    v-if="vitalSigns.dbp != null"
                    label="舒张压"
                  >
                    {{ vitalSigns.dbp }} mmHg
                  </el-descriptions-item>
                  <el-descriptions-item
                    v-if="vitalSigns.spo2 != null"
                    label="血氧"
                  >
                    {{ vitalSigns.spo2 }}%
                  </el-descriptions-item>
                </el-descriptions>
              </div>
            </el-card>
          </div>
        </el-col>

        <!-- Right column -->
        <el-col :md="10">
          <div class="flex flex-col gap-4">
            <!-- Inference action card -->
            <el-card shadow="never">
              <template #header
                ><span class="font-semibold">ACS 推理</span></template
              >
              <div v-if="inferenceStore.isPolling" class="mb-3">
                <el-alert type="info" :closable="false" show-icon>
                  <template #title>
                    推理进行中（{{
                      Math.round(inferenceStore.activeTaskProgress * 100)
                    }}%）
                  </template>
                </el-alert>
                <el-progress
                  :percentage="
                    Math.round(inferenceStore.activeTaskProgress * 100)
                  "
                  class="mt-2"
                />
              </div>
              <div class="flex gap-2 flex-wrap">
                <el-button
                  type="primary"
                  :loading="startingInference"
                  :disabled="inferenceStore.isPolling"
                  @click="startInference"
                >
                  开始推理
                </el-button>
                <el-button
                  v-if="
                    inferenceStore.activeTaskId && inferenceStore.isTerminal
                  "
                  type="success"
                  @click="
                    router.push(
                      `/inference/tasks/${inferenceStore.activeTaskId}`
                    )
                  "
                >
                  查看结果
                </el-button>
              </div>
            </el-card>

            <!-- Upload card -->
            <el-card shadow="never">
              <template #header
                ><span class="font-semibold">数据上传</span></template
              >
              <div class="flex gap-2">
                <el-button @click="showFileDialog = true">上传文件</el-button>
                <el-button @click="showDataDialog = true"
                  >上传结构化数据</el-button
                >
              </div>
            </el-card>

            <!-- Data list -->
            <CaseDataList :items="dataList" />
          </div>
        </el-col>
      </el-row>
    </template>

    <!-- Upload dialogs -->
    <FileUploadDialog
      v-model:visible="showFileDialog"
      :case-id="caseId"
      @uploaded="handleDataUploaded"
    />
    <StructuredDataUploadDialog
      v-model:visible="showDataDialog"
      :case-id="caseId"
      @uploaded="handleDataUploaded"
    />
  </div>
</template>
