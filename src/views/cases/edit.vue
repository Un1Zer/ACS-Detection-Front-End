<script setup lang="ts">
import { ref, reactive, onMounted } from "vue";
import { ArrowLeft } from "@element-plus/icons-vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import PatientInfoForm from "@/components/cases/PatientInfoForm.vue";
import VisitInfoForm from "@/components/cases/VisitInfoForm.vue";
import ClinicalFeaturesForm from "@/components/cases/ClinicalFeaturesForm.vue";
import { getCaseDetail, updateCase } from "@/api/case";
import type { PatientInfo, VisitInfo, ClinicalFeatures } from "@/api/case";

defineOptions({ name: "CaseEdit" });

const route = useRoute();
const router = useRouter();
const caseId = route.params.id as string;

const loading = ref(true);
const submitting = ref(false);

const patientFormRef = ref<InstanceType<typeof PatientInfoForm>>();
const visitFormRef = ref<InstanceType<typeof VisitInfoForm>>();

const patientInfo = reactive<PatientInfo>({});
const visitInfo = reactive<VisitInfo>({});
const clinicalFeatures = reactive<ClinicalFeatures>({});

onMounted(async () => {
  const res = await getCaseDetail(caseId);
  if (res.code === 0) {
    Object.assign(patientInfo, res.data.patient_info ?? {});
    Object.assign(visitInfo, res.data.visit_info ?? {});
    Object.assign(clinicalFeatures, res.data.clinical_features ?? {});
  }
  loading.value = false;
});

async function onSubmit() {
  try {
    await Promise.all([
      patientFormRef.value?.validate(),
      visitFormRef.value?.validate()
    ]);
  } catch {
    ElMessage.warning("请检查必填项");
    return;
  }

  submitting.value = true;
  try {
    const payload = {
      patient_info: { ...patientInfo },
      visit_info: { ...visitInfo },
      clinical_features: { ...clinicalFeatures }
    };
    const res = await updateCase(caseId, payload);
    if (res.code === 0) {
      ElMessage.success("病例更新成功");
      router.push(`/cases/${caseId}`);
    } else {
      ElMessage.error(res.message || "更新失败");
    }
  } catch (err) {
    console.error("Update error:", err);
    ElMessage.error("更新失败，请检查网络连接");
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div v-loading="loading" class="p-4 max-w-5xl">
    <div class="flex items-center gap-3 mb-6">
      <el-button link @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h2 class="text-lg font-semibold text-gray-700">编辑病例</h2>
    </div>

    <el-card shadow="never" class="mb-4">
      <template #header
        ><span class="font-semibold">患者基本信息</span></template
      >
      <PatientInfoForm
        ref="patientFormRef"
        :model-value="patientInfo"
        @update:model-value="val => Object.assign(patientInfo, val)"
      />
    </el-card>

    <el-card shadow="never" class="mb-4">
      <template #header><span class="font-semibold">就诊信息</span></template>
      <VisitInfoForm
        ref="visitFormRef"
        :model-value="visitInfo"
        @update:model-value="val => Object.assign(visitInfo, val)"
      />
    </el-card>

    <el-card shadow="never" class="mb-6">
      <template #header
        ><span class="font-semibold">临床特征（选填）</span></template
      >
      <ClinicalFeaturesForm
        :model-value="clinicalFeatures"
        @update:model-value="val => Object.assign(clinicalFeatures, val)"
      />
    </el-card>

    <div class="flex gap-3">
      <el-button type="primary" :loading="submitting" @click="onSubmit">
        保存修改
      </el-button>
      <el-button @click="router.back()">取消</el-button>
    </div>
  </div>
</template>
