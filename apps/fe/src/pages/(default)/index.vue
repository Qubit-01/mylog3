<!--
index 首页：
- 公开 Log 竖向列表，滚动到底部自动加载下一页
-->
<script lang="ts" setup>
import { useLogList } from '@/stores/log';

const { logs, footerText, fetchMore } = useLogList('public');
</script>

<template>
  <ElScrollbar
    class="index default-scrollbar"
    wrap-class="wrap"
    view-class="view"
    :distance="720"
    @end-reached="(d) => d === 'bottom' && fetchMore()"
  >
    <!-- 公开日志和分页提示 -->
    <LogCard v-for="log in logs" :key="log.id" :log />
    <div v-if="footerText" class="footer">{{ footerText }}</div>
  </ElScrollbar>
</template>

<style lang="scss" scoped>
.index {
  .footer {
    padding: 16px 0;
    text-align: center;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}
</style>
