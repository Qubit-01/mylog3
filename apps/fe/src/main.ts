import './style.scss';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import 'element-plus/theme-chalk/dark/css-vars.css';
import 'dayjs/locale/zh-cn';
import * as ElementIcons from '@element-plus/icons-vue';
import { router } from '@/router';
import App from './App.vue';

/** 先安装 Pinia，确保首次导航时登录守卫可以读取用户状态 */
const app = createApp(App);
app.use(createPinia());
app.use(router);

app.use(ElementPlus, { locale: zhCn });
// 外观设置等页面通过组件名动态渲染图标
for (const [name, icon] of Object.entries(ElementIcons)) {
  app.component(name, icon);
}

app.mount('#app');

/**
 * 新版本发布后，CDN 上旧 chunk 可能被清理，导致老用户懒加载失败
 * Vite 官方推荐：捕获 vite:preloadError，刷新页面拿最新 index.html
 */
window.addEventListener('vite:preloadError', () => {
  window.location.reload();
});
