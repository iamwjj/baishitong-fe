<script setup lang="ts">
import { message } from "ant-design-vue";
import { onMounted, ref } from "vue";
import type { ReportRecord } from "../api";
import { listReports, resolveReport } from "../api";

const loading = ref(false);
const items = ref<ReportRecord[]>([]);

const reasonText: Record<string, string> = {
  fake: "虚假信息",
  harassment: "骚扰",
  fraud: "诈骗",
  ad: "广告",
  other: "其他"
};

async function load() {
  loading.value = true;
  try {
    items.value = (await listReports()).items;
  } finally {
    loading.value = false;
  }
}

async function handleResolve(record: ReportRecord, removePostAfterResolve = false) {
  await resolveReport(record.reportId, record.postId, removePostAfterResolve);
  message.success(removePostAfterResolve ? "已处理并下架" : "已标记处理");
  await load();
}

const columns = [
  { title: "状态", dataIndex: "status", key: "status" },
  { title: "帖子", dataIndex: "postId", key: "postId" },
  { title: "原因", dataIndex: "reason", key: "reason" },
  { title: "说明", dataIndex: "detail", key: "detail" },
  { title: "举报人", dataIndex: "reporterUserId", key: "reporterUserId" },
  { title: "操作", key: "actions", width: 220 }
];

onMounted(load);
</script>

<template>
  <div class="panel">
    <div class="panel-toolbar">
      <div>
        <div class="panel-title">举报处理</div>
        <div class="muted">处理虚假、骚扰、诈骗等风险信息</div>
      </div>
      <a-button @click="load">刷新</a-button>
    </div>
    <a-table :columns="columns" :data-source="items" :loading="loading" row-key="reportId">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <a-tag :color="record.status === 'pending' ? 'orange' : 'green'">
            {{ record.status === "pending" ? "待处理" : "已处理" }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'reason'">
          {{ reasonText[record.reason] || record.reason }}
        </template>
        <template v-else-if="column.key === 'actions'">
          <a-space>
            <a-button size="small" :disabled="record.status === 'resolved'" @click="handleResolve(record)">
              标记处理
            </a-button>
            <a-button
              danger
              size="small"
              :disabled="record.status === 'resolved'"
              @click="handleResolve(record, true)"
            >
              处理并下架
            </a-button>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>
