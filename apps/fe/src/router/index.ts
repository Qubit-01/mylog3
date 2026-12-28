import { createRouter, createWebHistory } from 'vue-router';
import { routes, handleHotUpdate } from 'vue-router/auto-routes';
import { useUserStore } from '@/stores/user';

declare module 'vue-router' {
  interface RouteMeta {
    /** 页面标题 */
    title?: string;
    /** 是否需要登录 */
    auth?: boolean;
  }
}

/** 路由实例 */
export const router = createRouter({
  history: createWebHistory(),
  routes,
});

/**
 * 全局登录守卫：读取路由 meta.auth，未登录跳登录页并带 redirect + 轻提示。
 * 首次进入等待 userStore.fetchMe 完成，避免刷新时误判为未登录。
 * meta 由各页面通过 `definePage({ meta: { auth: true } })` 声明。
 */
router.beforeEach(async (to) => {
  if (!to.meta.auth) return;
  const userStore = useUserStore();
  await userStore.fetchMe();
  if (userStore.signed) return;
  ElMessage.warning('请先登录');
  return {
    path: '/sign-in',
    query: { redirect: to.fullPath },
    // Tab 导航使用 replace；此处显式恢复 push，避免登录页覆盖进入前的页面。
    replace: false,
  };
});

// 路由热更新，无需刷新页面
if (import.meta.hot) handleHotUpdate(router);

/**
 * 切换标签页标题：`meta.title` 存在时拼成 `XX - 多元记`，否则只显示应用名。
 * meta 由各页面通过 `definePage({ meta: { title: 'XX' } })` 声明。
 */
router.afterEach((to) => {
  const title = to.meta.title;
  document.title = title ? `${title} - 多元记` : '多元记';
});
