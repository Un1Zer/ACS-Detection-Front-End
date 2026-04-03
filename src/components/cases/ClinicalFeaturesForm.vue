<script setup lang="ts">
import { ref, computed } from "vue";
import type { FormInstance } from "element-plus";
import type { ClinicalFeatures } from "@/api/case";

defineOptions({ name: "ClinicalFeaturesForm" });
const props = defineProps<{ modelValue: ClinicalFeatures }>();
const emit = defineEmits<{
  (e: "update:modelValue", val: ClinicalFeatures): void;
}>();

const formRef = ref<FormInstance>();
const newSymptom = ref("");

const symptoms = computed(() => props.modelValue.symptoms ?? []);
const vitalSigns = computed(() => props.modelValue.vital_signs ?? {});
const history = computed(() => props.modelValue.history ?? {});

function addSymptom() {
  const val = newSymptom.value.trim();
  if (!val || symptoms.value.includes(val)) return;
  emitUpdate("symptoms", [...symptoms.value, val]);
  newSymptom.value = "";
}

function removeSymptom(s: string) {
  emitUpdate(
    "symptoms",
    symptoms.value.filter(x => x !== s)
  );
}

function updateVitalSign(field: string, val: any) {
  emitUpdate("vital_signs", { ...vitalSigns.value, [field]: val });
}

function updateHistory(field: string, val: string | number | boolean) {
  emitUpdate("history", { ...history.value, [field]: Boolean(val) });
}

function emitUpdate(field: keyof ClinicalFeatures, val: any) {
  emit("update:modelValue", { ...props.modelValue, [field]: val });
}

function validate() {
  return formRef.value?.validate();
}
defineExpose({ validate });
</script>

<template>
  <el-form ref="formRef" :model="modelValue" label-width="100px">
    <!-- Symptoms -->
    <el-form-item label="症状">
      <div class="flex flex-wrap gap-2 mb-2">
        <el-tag
          v-for="s in symptoms"
          :key="s"
          closable
          @close="removeSymptom(s)"
        >
          {{ s }}
        </el-tag>
      </div>
      <div class="flex gap-2">
        <el-input
          v-model="newSymptom"
          placeholder="输入症状后按回车添加"
          style="width: 220px"
          @keyup.enter="addSymptom"
        />
        <el-button @click="addSymptom">添加</el-button>
      </div>
    </el-form-item>

    <!-- Vital signs -->
    <el-divider content-position="left">生命体征</el-divider>
    <el-row :gutter="16">
      <el-col :md="6">
        <el-form-item label="心率 (bpm)">
          <el-input-number
            :model-value="vitalSigns.heart_rate"
            :min="0"
            :max="300"
            style="width: 100%"
            @update:model-value="updateVitalSign('heart_rate', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="6">
        <el-form-item label="收缩压">
          <el-input-number
            :model-value="vitalSigns.sbp"
            :min="0"
            :max="300"
            style="width: 100%"
            @update:model-value="updateVitalSign('sbp', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="6">
        <el-form-item label="舒张压">
          <el-input-number
            :model-value="vitalSigns.dbp"
            :min="0"
            :max="200"
            style="width: 100%"
            @update:model-value="updateVitalSign('dbp', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="6">
        <el-form-item label="血氧 (%)">
          <el-input-number
            :model-value="vitalSigns.spo2"
            :min="0"
            :max="100"
            style="width: 100%"
            @update:model-value="updateVitalSign('spo2', $event)"
          />
        </el-form-item>
      </el-col>
    </el-row>

    <!-- Medical history -->
    <el-divider content-position="left">既往史</el-divider>
    <el-row :gutter="16">
      <el-col :md="6">
        <el-form-item label="高血压">
          <el-switch
            :model-value="history.hypertension"
            @update:model-value="updateHistory('hypertension', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="6">
        <el-form-item label="糖尿病">
          <el-switch
            :model-value="history.diabetes"
            @update:model-value="updateHistory('diabetes', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="6">
        <el-form-item label="吸烟史">
          <el-switch
            :model-value="history.smoking"
            @update:model-value="updateHistory('smoking', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="6">
        <el-form-item label="冠心病家族史">
          <el-switch
            :model-value="history.family_history_cad"
            @update:model-value="updateHistory('family_history_cad', $event)"
          />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
