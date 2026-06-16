<script setup lang="ts">
import type { RidePost } from "@baishitong/shared/domain";
import { message } from "ant-design-vue";
import { onMounted, ref } from "vue";
import { listAllPosts, removePost } from "../api";

const loading = ref(false);
const items = ref<RidePost[]>([]);

const statusText: Record<string, string> = {
  pending: "待审核",
  approved: "已通过",
  rejected: "已拒绝",
  removed: "已下架"
};

async function load() {
  loading.value = true;
  try {
    items.value = (await listAllPosts()).items;
  } finally {
    loading.value = false;
  }
}

async function handleRemove(record: RidePost) {
  await removePost(record.postId);
  message.success("已下架");
  await load();
}

const columns = [
  { title: "状态", dataIndex: "status", key: "status" },
  { title: "类型", dataIndex: "rideType", key: "rideType" },
  { title: "路线", key: "route" },
  { title: "出发时间", dataIndex: "departureTime", key: "departureTime" },
  { title: "发布人", dataIndex: "authorNickname", key: "authorNickname" },
  { title: "操作", key: "actions", width: 120 }
];

onMounted(load);
</script>

<template>
  <div class="panel">
    <div class="panel-toolbar">
      <div>
        <div class="panel-title">内容管理</div>
        <div class="muted">查看全部顺风车信息，必要时下架</div>
      </div>
      <a-button @click="load">刷新</a-button>
    </div>
    <a-table :columns="columns" :data-source="items" :loading="loading" row-key="postId">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'status'">
          <a-tag>{{ statusText[record.status] }}</a-tag>
        </template>
        <template v-else-if="column.key === 'rideType'">
          {{ record.rideType === "driver_offer" ? "车找人" : "人找车" }}
        </template>
        <template v-else-if="column.key === 'route'">
          {{ record.origin }} → {{ record.destination }}
        </template>
        <template v-else-if="column.key === 'actions'">
          <a-button danger size="small" :disabled="record.status === 'removed'" @click="handleRemove(record)">
            下架
          </a-button>
        </template>
      </template>
    </a-table>
  </div>
</template>
