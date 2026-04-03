<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useDictStoreHook } from "@/store/modules/dict";
import { uploadFile } from "@/api/data";

defineOptions({ name: "FileUploadDialog" });
const props = defineProps<{ caseId: string; visible: boolean }>();
const emit = defineEmits<{
  (e: "update:visible", val: boolean): void;
  (e: "uploaded"): void;
}>();

const dict = useDictStoreHook();
const modality = ref("ecg");
const uploading = ref(false);
const uploadProgress = ref(0);
const selectedFile = ref<File | null>(null);

function handleFileChange(file: any) {
  selectedFile.value = file.raw;
}

async function doUpload() {
  if (!selectedFile.value) {
    ElMessage.warning("请先选择文件");
    return;
  }
  uploading.value = true;
  uploadProgress.value = 0;

  const formData = new FormData();
  formData.append("file", selectedFile.value);
  formData.append("modality", modality.value);

  try {
    const res = await uploadFile(props.caseId, formData);
    if (res.code === 0) {
      ElMessage.success("文件上传成功");
      emit("uploaded");
      emit("update:visible", false);
      selectedFile.value = null;
      uploadProgress.value = 0;
    } else {
      ElMessage.error(res.message || "上传失败");
    }
  } catch {
    ElMessage.error("上传失败，请重试");
  } finally {
    uploading.value = false;
  }
}

function handleClose() {
  if (uploading.value) return;
  emit("update:visible", false);
  selectedFile.value = null;
  uploadProgress.value = 0;
}
</script>

<template>
  <el-dialog
    :model-value="visible"
    title="上传文件"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
    @update:model-value="emit('update:visible', $event)"
  >
    <el-form label-width="80px">
      <el-form-item label="模态类型">
        <el-select v-model="modality" style="width: 180px">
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
      <el-form-item label="选择文件">
        <el-upload
          :auto-upload="false"
          :limit="1"
          :on-change="handleFileChange"
          :on-exceed="() => ElMessage.warning('只能上传一个文件')"
        >
          <el-button>点击选择文件</el-button>
        </el-upload>
      </el-form-item>
      <el-form-item v-if="uploading" label="上传进度">
        <el-progress :percentage="uploadProgress" style="width: 100%" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="uploading" @click="doUpload">
        上传
      </el-button>
    </template>
  </el-dialog>
</template>
