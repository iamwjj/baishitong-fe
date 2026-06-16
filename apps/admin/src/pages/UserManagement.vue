<script setup lang="ts">
import type { UserProfile } from "@baishitong/shared/domain";
import { message, Modal } from "ant-design-vue";
import { h, onMounted, ref } from "vue";
import { adjustUserPoints, listUsers } from "../api";

const loading = ref(false);
const items = ref<UserProfile[]>([]);

async function load() {
  loading.value = true;
  try {
    items.value = (await listUsers()).items;
  } finally {
    loading.value = false;
  }
}

function openPointModal(user: UserProfile) {
  let amount = 10;
  let reason = "运营手动发放";

  Modal.confirm({
    title: "调整积分",
    content: () =>
      h("div", { class: "point-form" }, [
        h("input", {
          class: "ant-input",
          type: "number",
          value: amount,
          onInput: (event: Event) => {
            amount = Number((event.target as HTMLInputElement).value);
          }
        }),
        h("input", {
          class: "ant-input point-reason",
          value: reason,
          onInput: (event: Event) => {
            reason = (event.target as HTMLInputElement).value;
          }
        })
      ]),
    async onOk() {
      await adjustUserPoints(user.userId, amount, reason);
      message.success("积分已调整");
      await load();
    }
  });
}

const columns = [
  { title: "用户", dataIndex: "nickname", key: "nickname" },
  { title: "手机号", dataIndex: "phone", key: "phone" },
  { title: "绑定状态", dataIndex: "phoneBound", key: "phoneBound" },
  { title: "积分", dataIndex: "pointsBalance", key: "pointsBalance" },
  { title: "状态", dataIndex: "status", key: "status" },
  { title: "操作", key: "actions", width: 140 }
];

onMounted(load);
</script>

<template>
  <div class="panel">
    <div class="panel-toolbar">
      <div>
        <div class="panel-title">用户管理</div>
        <div class="muted">MVP 阶段在这里手动发放或扣减积分</div>
      </div>
      <a-button @click="load">刷新</a-button>
    </div>
    <a-table :columns="columns" :data-source="items" :loading="loading" row-key="userId">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'phoneBound'">
          <a-tag :color="record.phoneBound ? 'green' : 'orange'">
            {{ record.phoneBound ? "已绑定" : "未绑定" }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'actions'">
          <a-button type="primary" size="small" @click="openPointModal(record)">调积分</a-button>
        </template>
      </template>
    </a-table>
  </div>
</template>

<style scoped>
.point-form {
  display: grid;
  gap: 10px;
}

.point-reason {
  margin-top: 4px;
}
</style>
