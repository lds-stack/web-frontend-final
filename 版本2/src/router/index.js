// ============================================================
// Vue Router 配置 — 管理 SPA 的路径与视图映射
//
// 关键概念：
//   - createRouter()    → 创建路由器实例
//   - createWebHistory() → 使用 HTML5 History 模式（URL 不带 #）
//   - 懒加载 (() => import()) → 按需加载页面组件，减小首屏体积
//
// 路由匹配规则：
//   /           → Home.vue     首页概览
//   /chat       → Chat.vue     AI 对话
//   /dashboard  → Dashboard.vue 数据看板
//   /gallery    → Gallery.vue  媒体中心
//   （注意：Planning.vue 在代码中定义了但未注册到路由，需要通过
//     Gallery 中的链接或直接访问，可自行添加路由条目）
// ============================================================

import { createRouter, createWebHistory } from 'vue-router'

// routes 数组：每个对象定义一条路由规则
const routes = [
  {
    path: '/',                              // 浏览器 URL 路径
    name: 'Home',                           // 路由名称（可用于编程式导航）
    component: () => import('../views/Home.vue')  // 懒加载：访问时才下载该组件
  },
  {
    path: '/chat',
    name: 'Chat',
    component: () => import('../views/Chat.vue')
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue')
  },
  {
    path: '/gallery',
    name: 'Gallery',
    component: () => import('../views/Gallery.vue')
  },
  {
    path: '/weather',
    name: 'Weather',
    component: () => import('../views/Weather.vue')
  }
]

// 创建路由器实例
const router = createRouter({
  history: createWebHistory(),  // 使用 History 模式（需后端配合，否则部署时需 fallback）
  routes                        // 简写：routes: routes
})

export default router  // 导出供 main.js 使用
