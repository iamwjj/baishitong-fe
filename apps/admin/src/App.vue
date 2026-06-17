<script setup lang="ts">
import { computed, ref, watch } from "vue";
import ReviewQueue from "./pages/ReviewQueue.vue";
import PostManagement from "./pages/PostManagement.vue";
import UserManagement from "./pages/UserManagement.vue";
import ReportManagement from "./pages/ReportManagement.vue";

const selectedKeys = ref<string[]>(["review"]);
const activeKey = ref("review");

watch(selectedKeys, (keys) => {
  activeKey.value = keys[0] || "review";
});

const activeTitle = computed(() => {
  const titles: Record<string, string> = {
    review: "审核台",
    posts: "内容管理",
    users: "用户管理",
    reports: "举报处理"
  };

  return titles[activeKey.value];
});
</script>

<template>
  <a-layout class="admin-shell">
    <a-layout-sider class="admin-sider" :width="216">
      <div class="brand">
        <div class="brand-mark">顺</div>
        <div>
          <div class="brand-title">同乡顺风车</div>
          <div class="brand-subtitle">运营后台</div>
        </div>
      </div>
      <a-menu v-model:selectedKeys="selectedKeys" mode="inline" class="side-menu">
        <a-menu-item key="review">审核台</a-menu-item>
        <a-menu-item key="posts">内容管理</a-menu-item>
        <a-menu-item key="users">用户管理</a-menu-item>
        <a-menu-item key="reports">举报处理</a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="admin-header">
        <div>
          <div class="page-title">{{ activeTitle }}</div>
          <div class="page-subtitle">顺风车 MVP 内容、用户与积分运营</div>
        </div>
        <div class="header-actions">
          <div class="status-pill">
            <span class="status-dot"></span>
            本地联调
          </div>
          <div class="date-pill">MVP 阶段</div>
        </div>
      </a-layout-header>
      <a-layout-content class="admin-content">
        <ReviewQueue v-if="activeKey === 'review'" />
        <PostManagement v-else-if="activeKey === 'posts'" />
        <UserManagement v-else-if="activeKey === 'users'" />
        <ReportManagement v-else />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>
