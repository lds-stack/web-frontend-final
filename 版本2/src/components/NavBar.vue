<!-- =============================================================
  NavBar 组件 — 侧边栏导航菜单
  =============================================================
  知识点：
    - v-for 遍历 navItems 数组动态渲染菜单项
    - router-link 的 active class 自动匹配当前路由
    - :class 动态绑定：根据 $route.path 判断是否激活
    - v-html 渲染 SVG 图标字符串
  ============================================================= -->

<template>
  <!-- 导航容器：flex 列排列所有菜单项 -->
  <nav class="nav">
    <!-- v-for 遍历 navItems，每个渲染一个 router-link -->
    <router-link
      v-for="item in navItems"
      :key="item.path"
      :to="item.path"
      class="nav-item"
      :class="{ active: $route.path === item.path }"
    >
      <!-- v-html 将 SVG 字符串渲染为真实 DOM -->
      <span class="nav-icon" v-html="item.icon"></span>
      <span class="nav-label">{{ item.label }}</span>
    </router-link>
  </nav>
</template>

<script setup>
// 导航菜单数据：path（路由路径）、label（显示文字）、icon（SVG）
const navItems = [
  {
    path: '/',
    label: '首页概览',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`
  },
  {
    path: '/chat',
    label: 'AI 对话',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
  },
  {
    path: '/dashboard',
    label: '数据看板',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`
  },
  {
    path: '/gallery',
    label: '媒体中心',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`
  },
  {
    path: '/weather',
    label: '实时天气',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`
  }
]
</script>

<style scoped>
.nav {
  display: flex;
  flex-direction: column;    /* 垂直排列菜单项 */
  gap: 4px;
}

/* 每个导航项 */
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: var(--radius);
  color: var(--text-muted);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all var(--transition);
}

/* hover 时：淡红色背景 + 更亮的文字 */
.nav-item:hover {
  background: rgba(196, 18, 48, 0.1);
  color: var(--text);
}

/* 当前激活的路由：渐变色背景 + 主色文字 + 加粗 */
.nav-item.active {
  background: linear-gradient(135deg, rgba(196, 18, 48, 0.2), rgba(139, 26, 43, 0.1));
  color: var(--primary-light);
  font-weight: 600;
}

.nav-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
}
</style>
