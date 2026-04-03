<script setup lang="ts">
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { Minus } from "@element-plus/icons-vue";
import { useDictStoreHook } from "@/store/modules/dict";
import { uploadStructuredData } from "@/api/data";

defineOptions({ name: "StructuredDataUploadDialog" });
const props = defineProps<{ caseId: string; visible: boolean }>();
const emit = defineEmits<{
  (e: "update:visible", val: boolean): void;
  (e: "uploaded"): void;
}>();

const dict = useDictStoreHook();
const submitting = ref(false);

const form = reactive({
  modality: "lab",
  data_name: "",
  kvPairs: [{ key: "", value: "" }]
});

function addKvPair() {
  form.kvPairs.push({ key: "", value: "" });
}

function removeKvPair(index: number) {
  form.kvPairs.splice(index, 1);
}

async function doSubmit() {
  if (!form.data_name.trim()) {
    ElMessage.warning("请填写数据名称");
    return;
  }
  const data_content: Record<string, any> = {};
  for (const pair of form.kvPairs) {
    if (pair.key.trim()) data_content[pair.key.trim()] = pair.value;
  }

  submitting.value = true;
  try {
    const res = await uploadStructuredData(props.caseId, {
      modality: form.modality,
      data_name: form.data_name,
      data_content
    });
    if (res.code === 0) {
      ElMessage.success("数据上传成功");
      emit("uploaded");
      emit("update:visible", false);
      resetForm();
    } else {
      ElMessage.error(res.message || "上传失败");
    }
  } catch {
    ElMessage.error("上传失败，请重试");
  } finally {
    submitting.value = false;
  }
}

function resetForm() {
  form.modality = "lab";
  form.data_name = "";
  form.kvPairs = [{ key: "", value: "" }];
}

function handleClose() {
  if (submitting.value) return;
  emit("update:visible", false);
  resetForm();
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    title="上传结构化数据"
    width="560px"
    :close-on-click-modal="false"
    @close="handleClose"
    @update:model-value="emit('update:visible', $event)"
  >
    <el-form label-width="90px">
      <el-form-item label="模态类型">
        <el-select v-model="form.modality" style="width: 180px">
          <el-option
            v-for="opt in dict.modalityOptions.filter(
              o => o.value !== 'multimodal'
            )"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="数据名称">
        <el-input
          v-model="form.data_name"
          placeholder="例如：入院血常规"
          style="width: 280px"
        />
      </el-form-item>
      <el-form-item label="数据内容">
        <div class="w-full">
          <div
            v-for="(pair, idx) in form.kvPairs"
            :key="idx"
            class="flex gap-2 mb-2"
          >
            <el-input
              v-model="pair.key"
              placeholder="字段名"
              style="width: 140px"
            />
            <el-input
              v-model="pair.value"
              placeholder="值"
              style="width: 160px"
            />
            <el-button
              type="danger"
              circle
              size="small"
              :disabled="form.kvPairs.length <= 1"
              @click="removeKvPair(idx)"
            >
              <el-icon><Minus /></el-icon>
            </el-button>
          </div>
          <el-button size="small" @click="addKvPair">+ 添加字段</el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="doSubmit">
        提交
      </el-button>
    </template>
  </el-dialog>
</template>
