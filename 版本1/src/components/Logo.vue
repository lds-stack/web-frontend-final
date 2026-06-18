<!-- =============================================================
  Logo 组件 — 品牌标识
  =============================================================
  知识点：
    - <router-link to="/">：声明式导航，点击回到首页
    - 内联 SVG：无需额外图片资源，纯代码绘制图标
    - 组件化：将 Logo 封装为独立组件，方便复用和修改
  ============================================================= -->

<template>
  <!-- router-link → 点击跳转到首页（/） -->
  <router-link to="/" class="logo">
    <!-- SVG 图标：红色圆角方块 + "杭"字 -->
    <div class="logo-icon">
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="#C41230"/>
        <text x="20" y="26" font-size="16" font-family="serif" font-weight="bold" fill="white" text-anchor="middle">杭</text>
      </svg>
    </div>
    <!-- 文字部分：中文名称 + 英文副标题 -->
    <div class="logo-text">
      <span class="logo-title">杭电智数</span>
      <span class="logo-subtitle">HDU · AI Data Platform</span>
    </div>
  </router-link>
</template>

<style scoped>
/* 整个 Logo 区域使用 flex 水平对齐 */
.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 4px 24px;       /* 底部留出较大内边距 */
  border-bottom: 1px solid var(--border);   /* 与导航栏的分隔线 */
  margin-bottom: 16px;
  text-decoration: none;        /* 去掉下划线 */
}

.logo-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.logo-icon svg {
  width: 100%;
  height: 100%;
}

.logo-text {
  display: flex;
  flex-direction: column;       /* 上下排列中文名 + 副标题 */
}

.logo-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 1px;
}

.logo-subtitle {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.5px;
  text-transform: uppercase;    /* 全大写 */
}
</style>
