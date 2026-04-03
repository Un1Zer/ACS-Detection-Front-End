<script setup lang="ts">
import { reactive } from "vue";
import { useDictStoreHook } from "@/store/modules/dict";
import type { CaseListQuery } from "@/api/case";

defineOptions({ name: "CaseFilterForm" });
const emit = defineEmits<{
  (e: "search", filters: CaseListQuery): void;
  (e: "reset"): void;
}>();

const dict = useDictStoreHook();
const form = reactive<CaseListQuery & { dateRange: [string, string] | null }>({
  keyword: "",
  risk_level: "",
  dateRange: null
});

function onSearch() {
  const filters: CaseListQuery = {
    keyword: form.keyword,
    risk_level: form.risk_level || undefined
  };
  if (form.dateRange) {
    filters.start_time = form.dateRange[0];
    filters.end_time = form.dateRange[1];
  }
  emit("search", filters);
}

function onReset() {
  form.keyword = "";
  form.risk_level = "";
  form.dateRange = null;
  emit("reset");
}
</script>

<template>
  <el-card shadow="never" class="mb-4">
    <el-form :model="form" inline class="flex flex-wrap gap-2">
      <el-form-item label="关键字">
        <el-input
          v-model="form.keyword"
          placeholder="患者姓名 / 主诉"
          clearable
          style="width: 200px"
          @keyup.enter="onSearch"
        />
      </el-form-item>
      <el-form-item label="风险等级">
        <el-select
          v-model="form.risk_level"
          placeholder="全部"
          clearable
          style="width: 120px"
        >
          <el-option
            v-for="opt in dict.riskLevelOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="日期范围">
        <el-date-picker
          v-model="form.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DDTHH:mm:ss"
          style="width: 260px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSearch">查询</el-button>
        <el-button @click="onReset">重置</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>
