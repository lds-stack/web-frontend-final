<!-- =============================================================
  Home 页面 — 品牌首页/概览页
  =============================================================
  功能：
    - 展示品牌标题和标语
    - 提供"开始对话"和"查看数据"两个主要 CTA 按钮
    - 四个特性卡片，引导用户进入不同功能模块
  知识点：
    - <router-link> 声明式导航跳转到其他页面
    - v-for 遍历渲染特性卡片列表
    - v-html 渲染 SVG 图标
    - CSS 渐变文字（background-clip: text）
    - 响应式 flex/grid 布局
  ============================================================= -->

<template>
  <div class="home">
    <!-- ======== Hero 区域：品牌展示 ======== -->
    <section class="hero">
      <!-- 顶部徽标：学校 + AI 标签 -->
      <div class="hero-badge">杭州电子科技大学 · AI 驱动</div>
      <!-- 大标题：渐变色文字 -->
      <h1 class="hero-title">杭电智数</h1>
      <!-- 描述语 -->
      <p class="hero-desc">笃学力行、守正求新<br/>基于先进大语言模型与数据可视化技术的智慧校园平台</p>
      <!-- 行动按钮 -->
      <div class="hero-actions">
        <router-link to="/chat" class="btn btn-primary">
          <!-- 对话图标 -->
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          开始对话
        </router-link>
        <router-link to="/dashboard" class="btn btn-secondary">
          <!-- 网格图标 -->
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          查看数据
        </router-link>
      </div>
    </section>

    <!-- ======== 特性卡片区域 ======== -->
    <section class="features">
      <!-- v-for 遍历 features 数组，每个渲染一个卡片 -->
      <!-- router-link 包裹：点击整个卡片跳转到对应页面 -->
      <router-link
        v-for="f in features"
        :key="f.title"
        :to="f.path"
        class="feature-card"
      >
        <!-- SVG 图标渲染 -->
        <div class="feature-icon" v-html="f.icon"></div>
        <h3>{{ f.title }}</h3>
        <p>{{ f.desc }}</p>
      </router-link>
    </section>
  </div>
</template>

<script setup>
// 特性数据列表
const features = [
  {
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    title: 'AI 校园助手',
    path: '/chat',
    desc: '基于大语言模型的智能问答，支持课程咨询、学术指导、校园信息查询。'
  },
  {
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    title: '教学数据可视化',
    path: '/dashboard',
    desc: '校园教学数据、科研产出、学生发展等多维度数据动态图表展示。'
  },
  {
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    title: '科研数据分析',
    path: '/dashboard',
    desc: '对接校园科研数据接口，实时分析论文产出、项目成果与学术趋势。'
  },
  {
    icon: `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
    title: '校园媒体资源',
    path: '/gallery',
    desc: '汇聚校园图片、视频、文档等多媒体资源，打造沉浸式展示体验。'
  }
]
</script>

<style scoped>
/* 页面淡入动画 */
.home {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* --- Hero 区域 --- */
.hero {
  text-align: center;
  padding: 60px 20px 40px;
}

.hero-badge {
  display: inline-block;
  padding: 6px 20px;
  border-radius: 20px;
  background: linear-gradient(135deg, rgba(196,18,48,0.2), rgba(245,166,35,0.15));
  color: var(--secondary);
  font-size: 13px;
  font-weight: 500;
  margin-bottom: 24px;
  border: 1px solid rgba(245,166,35,0.3);
}

/* 渐变文字效果：background-clip + transparent text fill */
.hero-title {
  font-size: 56px;
  font-weight: 800;
  background: linear-gradient(135deg, var(--primary-light), var(--secondary));
  -webkit-background-clip: text;        /* 让背景只在文字区域显示 */
  -webkit-text-fill-color: transparent; /* 文字本身透明，露出背景 */
  background-clip: text;
  margin-bottom: 16px;
  letter-spacing: -1px;
}

.hero-desc {
  font-size: 18px;
  color: var(--text-muted);
  line-height: 1.8;
  margin-bottom: 32px;
}

.hero-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}

/* --- 按钮样式 --- */
.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  border-radius: var(--radius);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition);
  text-decoration: none;
}

.btn-primary {
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  border: none;
  box-shadow: 0 4px 16px rgba(196,18,48,0.4);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(196,18,48,0.5);
}

.btn-secondary {
  background: var(--bg-card);
  color: var(--text);
  border: 1px solid var(--border);
}

.btn-secondary:hover {
  border-color: var(--primary);
  color: var(--primary-light);
}

/* --- 特性卡片网格 --- */
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-top: 40px;
}

.feature-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 28px;
  transition: all var(--transition);
  text-decoration: none;
  color: inherit;
}

.feature-card:hover {
  transform: translateY(-4px);
  border-color: var(--primary);
  box-shadow: 0 8px 32px rgba(196,18,48,0.15);
}

.feature-icon {
  color: var(--primary-light);
  margin-bottom: 16px;
}

.feature-card h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text);
}

.feature-card p {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.7;
}

/* --- 移动端响应式 --- */
@media (max-width: 768px) {
  .hero-title { font-size: 36px; }
  .hero-desc { font-size: 15px; }
  .hero-actions { flex-direction: column; align-items: center; }
}
</style>
