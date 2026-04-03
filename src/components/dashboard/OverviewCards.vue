<script setup lang="ts">
import {
  Document,
  Calendar,
  WarningFilled,
  Finished
} from "@element-plus/icons-vue";
defineOptions({ name: "OverviewCards" });
defineProps<{
  totalCases: number;
  todayCases: number;
  highRiskCases: number;
  completedTasks: number;
}>();
</script>

<template>
  <el-row :gutter="16">
    <el-col :xs="24" :sm="12" :md="6">
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <el-icon class="card-icon text-blue-500" :size="36">
            <Document />
          </el-icon>
          <div class="card-info">
            <div class="card-value">{{ totalCases }}</div>
            <div class="card-label">病例总数</div>
          </div>
        </div>
      </el-card>
    </el-col>
    <el-col :xs="24" :sm="12" :md="6">
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <el-icon class="card-icon text-green-500" :size="36">
            <Calendar />
          </el-icon>
          <div class="card-info">
            <div class="card-value">{{ todayCases }}</div>
            <div class="card-label">今日新增</div>
          </div>
        </div>
      </el-card>
    </el-col>
    <el-col :xs="24" :sm="12" :md="6">
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <el-icon class="card-icon text-red-500" :size="36">
            <WarningFilled />
          </el-icon>
          <div class="card-info">
            <div class="card-value text-red-500">{{ highRiskCases }}</div>
            <div class="card-label">高风险病例</div>
          </div>
        </div>
      </el-card>
    </el-col>
    <el-col :xs="24" :sm="12" :md="6">
      <el-card shadow="hover" class="overview-card">
        <div class="card-content">
          <el-icon class="card-icon text-purple-500" :size="36">
            <Finished />
          </el-icon>
          <div class="card-info">
            <div class="card-value">{{ completedTasks }}</div>
            <div class="card-label">已完成推理</div>
          </div>
        </div>
      </el-card>
    </el-col>
  </el-row>
</template>

<style scoped>
.overview-card {
  margin-bottom: 16px;
}

.card-content {
  display: flex;
  gap: 16px;
  align-items: center;
}

.card-icon {
  flex-shrink: 0;
}

.card-info {
  flex: 1;
}

.card-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  color: #303133;
}

.card-label {
  margin-top: 4px;
  font-size: 13px;
  color: #909399;
}
</style>
