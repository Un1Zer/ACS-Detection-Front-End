<script setup lang="ts">
defineOptions({ name: "ReportList" });
</script>

<template>
  <div class="p-4">
    <h2 class="text-lg font-semibold text-gray-700 mb-4">诊断报告</h2>
    <el-empty
      description="报告从病例详情页的推理结果中生成，请前往「病例管理」查看病例并执行推理。"
    >
      <el-button type="primary" @click="$router.push('/cases/list')">
        前往病例列表
      </el-button>
    </el-empty>
  </div>
</template>
