// ============================================================
// 入口文件 — 创建 Vue 应用实例并挂载到 DOM
// Vue 3 应用启动流程：
//   1. createApp(App)       → 创建应用实例
//   2. .use(router)         → 注册 Vue Router（启用路由功能）
//   3. .mount('#app')       → 挂载到 index.html 中的 <div id="app">
// ============================================================

import { createApp } from 'vue'        // Vue 3 核心 API：创建应用
import App from './App.vue'            // 根组件（布局骨架）
import router from './router'          // 路由配置（定义路径 → 页面的映射）
import './style.css'                   // 全局样式（CSS 变量/主题/基础重置）

// 链式调用：创建 → 安装插件 → 挂载
createApp(App).use(router).mount('#app')
