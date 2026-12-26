<!--
AsideUser 侧边栏用户卡片：
- 展示当前用户头像与昵称，并提供常用入口
-->
<script lang="ts" setup>
import PictureImg from 'shared/PictureImg'
import { useUserStore } from '@/stores/user'

const router = useRouter()
/** 当前登录用户；undefined 表示未登录 */
const { user } = storeToRefs(useUserStore())
</script>

<template>
  <div class="AsideUser m-panel">
    <!-- 已登录时提供个人页和写日志入口 -->
    <template v-if="user">
      <div class="avatar">
        <ElAvatar :src="user.avatar ?? undefined" :size="56">
          {{ user.name.slice(0, 1) }}
        </ElAvatar>
        <PictureImg class="badge" src="/favicon.png" />
      </div>
      <div class="name" @click="router.push('/profile')">
        {{ user.name }}
      </div>
      <ElButton type="primary" round @click="router.push('/mine')">
        去写一篇
      </ElButton>
    </template>
    <!-- 访客登录入口 -->
    <template v-else>
      <ElAvatar :size="56">?</ElAvatar>
      <div class="name">未登录</div>
      <ElButton type="primary" round @click="router.push('/sign-in')">
        去登录
      </ElButton>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.AsideUser {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;

  > .avatar {
    position: relative;
    display: flex;

    > .badge {
      position: absolute;
      top: -2px;
      left: -2px;
      width: 18px;
      height: 18px;
    }
  }

  > .name {
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      color: var(--el-color-primary);
    }
  }
}
</style>
