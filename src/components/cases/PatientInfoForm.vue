<script setup lang="ts">
import { ref } from "vue";
import type { FormInstance } from "element-plus";
import { useDictStoreHook } from "@/store/modules/dict";
import type { PatientInfo } from "@/api/case";

defineOptions({ name: "PatientInfoForm" });
const props = defineProps<{ modelValue: PatientInfo }>();
const emit = defineEmits<{
  (e: "update:modelValue", val: PatientInfo): void;
}>();

const dict = useDictStoreHook();
const formRef = ref<FormInstance>();

const rules = {
  name: [{ required: true, message: "请输入患者姓名", trigger: "blur" }],
  age: [{ required: true, message: "请输入年龄", trigger: "blur" }],
  gender: [{ required: true, message: "请选择性别", trigger: "change" }]
};

function update(field: keyof PatientInfo, val: any) {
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
        <el-form-item label="患者姓名" prop="name">
          <el-input
            :model-value="modelValue.name"
            placeholder="请输入姓名"
            @update:model-value="update('name', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="8">
        <el-form-item label="性别" prop="gender">
          <el-select
            :model-value="modelValue.gender"
            placeholder="请选择"
            style="width: 100%"
            @update:model-value="update('gender', $event)"
          >
            <el-option
              v-for="opt in dict.genderOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :md="8">
        <el-form-item label="年龄" prop="age">
          <el-input-number
            :model-value="modelValue.age"
            :min="0"
            :max="150"
            style="width: 100%"
            @update:model-value="update('age', $event)"
          />
        </el-form-item>
      </el-col>
      <el-col :md="8">
        <el-form-item label="联系电话">
          <el-input
            :model-value="modelValue.phone"
            placeholder="请输入手机号"
            @update:model-value="update('phone', $event)"
          />
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>
