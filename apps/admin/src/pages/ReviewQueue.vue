<script setup lang="ts">
import type { RidePost } from "@baishitong/shared/domain";
import { message, Modal } from "ant-design-vue";
import { h, onMounted, ref } from "vue";
import { listPendingPosts, reviewPost } from "../api";

const loading = ref(false);
const items = ref<RidePost[]>([]);

async function load() {
  loading.value = true;
  try {
    items.value = (await listPendingPosts()).items;
  } finally {
    loading.value = false;
  }
}

async function approve(post: RidePost) {
  await reviewPost(post.postId, "approved");
  message.success("已通过");
  await load();
}

function reject(post: RidePost) {
  let reason = "";
  Modal.confirm({
    title: "拒绝发布",
    content: () =>
      h("textarea", {
        class: "ant-input",
        rows: 4,
        placeholder: "填写拒绝原因",
        onInput: (event: Event) => {
          reason = (event.target as HTMLTextAreaElement).value;
        }
      }),
    async onOk() {
      await reviewPost(post.postId, "rejected", reason || "不符合发布规则");
      message.success("已拒绝");
      await load();
    }
  });
}

const columns = [
  { title: "类型", dataIndex: "rideType", key: "rideType" },
  { title: "路线", key: "route" },
  { title: "时间", dataIndex: "departureTime", key: "departureTime" },
  { title: "说明", dataIndex: "content", key: "content" },
  { title: "发布人", dataIndex: "authorNickname", key: "authorNickname" },
  { title: "操作", key: "actions", width: 180 }
];

onMounted(load);
</script>

<template>
  <div class="panel">
    <div class="panel-toolbar">
      <div>
        <div class="panel-title">待审核行程</div>
        <div class="muted">发布内容先审核，通过后才进入首页</div>
      </div>
      <a-button @click="load">刷新</a-button>
    </div>
    <a-table :columns="columns" :data-source="items" :loading="loading" row-key="postId" :pagination="false">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'rideType'">
          <a-tag :color="record.rideType === 'driver_offer' ? 'blue' : 'green'">
            {{ record.rideType === "driver_offer" ? "车找人" : "人找车" }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'route'">
          <strong>{{ record.origin }}</strong>
          <span class="muted"> → </span>
          <strong>{{ record.destination }}</strong>
        </template>
        <template v-else-if="column.key === 'actions'">
          <a-space>
            <a-button type="primary" size="small" @click="approve(record)">通过</a-button>
            <a-button danger size="small" @click="reject(record)">拒绝</a-button>
          </a-space>
        </template>
      </template>
    </a-table>
  </div>
</template>
