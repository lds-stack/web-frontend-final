<!-- =============================================================
  根组件 App.vue — 应用布局骨架
  =============================================================
  布局结构：
    ┌──────────┬──────────────────────────┐
    │          │                          │
    │  Sidebar │    Main Content          │
    │  (240px) │    <router-view>         │
    │  固定高度 │    路由页面渲染区域       │
    │          │                          │
    │  Logo    │    ┌──────────────────┐  │
    │  NavBar  │    │  Home / Chat /   │  │
    │  Version │    │  Dashboard / ... │  │
    │          │    └──────────────────┘  │
    └──────────┴──────────────────────────┘

  关键 Vue 3 知识点：
    - <script setup> 语法糖：组件内更简洁的组合式 API
    - <router-view> 插槽 + v-slot：访问路由组件实例
    - <transition> 包裹：页面切换时的淡入淡出动画
  ============================================================= -->

<template>
  <!-- 最外层容器：flex 布局实现侧边栏 + 主区域并排 -->
  <div class="app-container">
    <!-- 左侧固定侧边栏 -->
    <aside class="sidebar">
      <Logo />                     <!-- 品牌 Logo 组件 -->
      <NavBar />                   <!-- 导航菜单组件 -->
      <!-- 侧边栏底部：版本号徽标，mt-auto 推到底部 -->
      <div class="sidebar-footer">
        <div class="version-badge">v2.0.0</div>
      </div>
    </aside>

    <!-- 右侧主内容区域 -->
    <main class="main-content">
      <!-- router-view 插槽解构出 Component -->
      <!-- v-slot="{ Component }" 拿到当前路由匹配的组件 -->
      <router-view v-slot="{ Component }">
        <!-- transition 实现页面切换动画 -->
        <!-- mode="out-in" → 先离开动画，再进入动画 -->
        <transition name="fade" mode="out-in">
          <!-- :is="Component" → 动态组件，渲染当前路由页面 -->
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>
// =============================================================
// <script setup> 是 Vue 3 的组合式 API 语法糖
// - 顶层的 import、变量、函数直接在模板中可用
// - 无需 export default {}，代码更少更清晰
// =============================================================

import Logo from './components/Logo.vue'        // 品牌标识组件
import NavBar from './components/NavBar.vue'    // 导航菜单组件
</script>

<style scoped>
/* scoped 属性：样式仅作用于当前组件，不会泄漏到全局 */

/* --- Flex 布局：侧边栏 + 主区域 --- */
.app-container {
  display: flex;
  min-height: 100vh;         /* 至少撑满视口高度 */
}

/* --- 侧边栏 --- */
.sidebar {
  width: 240px;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;    /* 上下排列：Logo → NavBar → footer */
  padding: 24px 16px;
  position: fixed;           /* 固定定位，不随页面滚动 */
  top: 0;
  left: 0;
  height: 100vh;             /* 撑满全高 */
  z-index: 100;
  transition: transform var(--transition);
}

/* 侧边栏底部（版本号），margin-top: auto 将其推到 flex 容器最底部 */
.sidebar-footer {
  margin-top: auto;
  text-align: center;
  padding-top: 16px;
}

.version-badge {
  font-size: 12px;
  color: var(--text-muted);
  background: var(--bg);
  padding: 4px 12px;
  border-radius: 20px;
  display: inline-block;
}

/* --- 主内容区 --- */
.main-content {
  flex: 1;                   /* 填充剩余宽度 */
  margin-left: 240px;        /* 为固定侧边栏留出空间 */
  padding: 32px;
  min-height: 100vh;
  max-width: 1400px;         /* 最大宽度，防止在大屏上拉伸过宽 */
}

/* --- 移动端响应式 --- */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);   /* 默认隐藏到左侧 */
    width: 100%;
    max-width: 280px;
  }

  .sidebar.open {
    transform: translateX(0);       /* 打开时滑入（需配合汉堡菜单） */
  }

  .main-content {
    margin-left: 0;                 /* 取消侧边栏占位 */
    padding: 16px;
  }
}
</style>
