<script setup lang="ts">
import { ref } from "vue";
import { ArrowLeft } from "@element-plus/icons-vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import PatientInfoForm from "@/components/cases/PatientInfoForm.vue";
import VisitInfoForm from "@/components/cases/VisitInfoForm.vue";
import ClinicalFeaturesForm from "@/components/cases/ClinicalFeaturesForm.vue";
import { createCase } from "@/api/case";
import type { PatientInfo, VisitInfo, ClinicalFeatures } from "@/api/case";

defineOptions({ name: "CaseCreate" });

const router = useRouter();
const submitting = ref(false);

const patientFormRef = ref<InstanceType<typeof PatientInfoForm>>();
const visitFormRef = ref<InstanceType<typeof VisitInfoForm>>();
const clinicalFormRef = ref<InstanceType<typeof ClinicalFeaturesForm>>();

const patientInfo = ref<PatientInfo>({});
const visitInfo = ref<VisitInfo>({});
const clinicalFeatures = ref<ClinicalFeatures>({});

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
    const res = await createCase({
      patient_info: { ...patientInfo.value },
      visit_info: { ...visitInfo.value },
      clinical_features: { ...clinicalFeatures.value }
    });
    if (res.code === 0) {
      ElMessage.success("病例创建成功");
      router.push(`/cases/${res.data.case_id}`);
    } else {
      ElMessage.error(res.message || "创建失败");
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="p-4 max-w-5xl">
    <div class="flex items-center gap-3 mb-6">
      <el-button link @click="router.back()">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <h2 class="text-lg font-semibold text-gray-700">新建病例</h2>
    </div>

    <!-- Patient info -->
    <el-card shadow="never" class="mb-4">
      <template #header>
        <span class="font-semibold">患者基本信息</span>
      </template>
      <PatientInfoForm ref="patientFormRef" v-model="patientInfo" />
    </el-card>

    <!-- Visit info -->
    <el-card shadow="never" class="mb-4">
      <template #header>
        <span class="font-semibold">就诊信息</span>
      </template>
      <VisitInfoForm ref="visitFormRef" v-model="visitInfo" />
    </el-card>

    <!-- Clinical features -->
    <el-card shadow="never" class="mb-6">
      <template #header>
        <span class="font-semibold">临床特征（选填）</span>
      </template>
      <ClinicalFeaturesForm ref="clinicalFormRef" v-model="clinicalFeatures" />
    </el-card>

    <div class="flex gap-3">
      <el-button type="primary" :loading="submitting" @click="onSubmit">
        创建病例
      </el-button>
      <el-button @click="router.back()">取消</el-button>
    </div>
  </div>
</template>
