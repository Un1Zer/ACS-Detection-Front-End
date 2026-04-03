<script setup lang="ts">
import { ref } from "vue";
import type { FormInstance } from "element-plus";
import { useDictStoreHook } from "@/store/modules/dict";
import type { VisitInfo } from "@/api/case";

defineOptions({ name: "VisitInfoForm" });
const props = defineProps<{ modelValue: VisitInfo }>();
const emit = defineEmits<{ (e: "update:modelValue", val: VisitInfo): void }>();

const dict = useDictStoreHook();
const formRef = ref<FormInstance>();

const rules = {
  visit_type: [
    { required: true, message: "请选择就诊类型", trigger: "change" }
  ],
  chief_complaint: [{ required: true, message: "请填写主诉", trigger: "blur" }]
};

function update(field: keyof VisitInfo, val: any) {
  emit("update:modelValue", { ...props.modelValue, [field]: val });
}

function validate() {
  return formRef.value?.validate();
}
defineExpose({ validate });
</script>

<template>
  <el-form ref="formRef" :model="modelValue" :rules="rules" label-width="80px">
    <el-row :gutter="16">
      <el-col :md="8">
        <el-form-item label="就诊类型" prop="visit_type">
          <el-select
            :model-value="modelValue.visit_type"
            placeholder="请选择"
            style="width: 100%"
            @update:model-value="update('visit_type', $event)"
          >
            <el-option
              v-for="opt in dict.visitTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :md="8">
        <el-form-item label="入院时间">
          <el-date-picker
            :model-value="modelValue.admission_time"
            type="datetime"
            placeholder="请选择入院时间"
            value-format="YYYY-MM-DDTHH:mm:ss"
            style="width: 100%"
            @update:model-value="update('admission_time', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="24">
        <el-form-item label="主诉" prop="chief_complaint">
          <el-input
            :model-value="modelValue.chief_complaint"
            type="textarea"
            :rows="3"
            placeholder="请描述患者主要症状及持续时间"
            @update:model-value="update('chief_complaint', $event)"
          />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
