<script setup lang="ts">
import { ref, reactive, onMounted, onActivated } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import CaseFilterForm from "@/components/cases/CaseFilterForm.vue";
import CaseTable from "@/components/cases/CaseTable.vue";
import { getCaseList } from "@/api/case";
import type { CaseListItem, CaseListQuery } from "@/api/case";

defineOptions({ name: "CaseList" });

const router = useRouter();
const loading = ref(false);
const cases = ref<CaseListItem[]>([]);
const total = ref(0);
const pagination = reactive({ page: 1, page_size: 10 });
const filters = ref<CaseListQuery>({});

async function loadList() {
  loading.value = true;
  try {
    const res = await getCaseList({ ...filters.value, ...pagination });
    if (res.code === 0) {
      cases.value = res.data.items;
      total.value = res.data.pagination.total;
    }
  } finally {
    loading.value = false;
  }
}

function handleSearch(f: CaseListQuery) {
  filters.value = f;
  pagination.page = 1;
  loadList();
}

function handleReset() {
  filters.value = {};
  pagination.page = 1;
  loadList();
}

function handlePageChange(page: number) {
  pagination.page = page;
  loadList();
}

function handleSizeChange(size: number) {
  pagination.page_size = size;
  pagination.page = 1;
  loadList();
}

function handleDelete(id: string) {
  ElMessageBox.confirm("确定要删除该病例吗？此操作不可恢复。", "提示", {
    confirmButtonText: "删除",
    cancelButtonText: "取消",
    type: "warning"
  }).then(() => {
    ElMessage.info("删除功能待后端接口支持");
  });
}

onMounted(loadList);
onActivated(loadList);
</script>

<template>
  <div class="p-4">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-gray-700">病例列表</h2>
      <el-button type="primary" @click="router.push('/cases/create')">
        + 新建病例
      </el-button>
    </div>

    <CaseFilterForm @search="handleSearch" @reset="handleReset" />

    <el-card shadow="never">
      <CaseTable
        :data="cases"
        :loading="loading"
        @view="id => router.push(`/cases/${id}`)"
        @edit="id => router.push(`/cases/${id}/edit`)"
        @delete="handleDelete"
      />
      <div class="flex justify-end mt-4">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.page_size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>
