<!-- =============================================================
  Gallery 页面 — 校园媒体中心
  =============================================================
  功能：
    - 选项卡切换：图片 / 视频 / 文档
    - 图片和视频网格展示，点击全屏预览
    - 文档列表展示，点击弹出全文阅读
    - 使用 Teleport 渲染预览弹窗
  知识点：
    - v-if / v-else / v-else-if 条件渲染不同标签页内容
    - Teleport 将弹窗渲染到 body（避免父组件 overflow 裁剪）
    - @click.self：只当点击元素自身（而非子元素）时触发
  ============================================================= -->

<template>
  <div class="gallery">
    <!-- ======== 页面头部 ======== -->
    <div class="gallery-header">
      <h2>校园媒体中心</h2>
      <p class="gallery-subtitle">杭州电子科技大学校园风采与学术资源展示</p>
    </div>

    <!-- ======== 选项卡导航 ======== -->
    <div class="gallery-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-btn', { active: activeTab === tab.key }]"
        @click="activeTab = tab.key"
      >
        <span v-html="tab.icon"></span>
        {{ tab.label }}
      </button>
    </div>

    <!-- ======== 内容区域（根据 activeTab 切换） ======== -->
    <div class="gallery-grid">
      <!-- ===== 图片标签页 ===== -->
      <div v-if="activeTab === 'image'" class="media-grid">
        <div
          class="media-card"
          v-for="(item, i) in imageList"
          :key="i"
          @click="previewMedia(item)"
        >
          <div class="media-thumb">
            <!-- 有 src 显示真实图片，否则显示占位图 -->
            <img v-if="item.src" :src="item.src" :alt="item.title" class="thumb-img" />
            <div v-else class="placeholder-img">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
          </div>
          <div class="media-info">
            <h4>{{ item.title }}</h4>
            <span class="media-date">{{ item.date }}</span>
          </div>
        </div>
      </div>

      <!-- ===== 视频标签页 ===== -->
      <div v-else-if="activeTab === 'video'" class="media-grid">
        <div class="media-card video-card" v-for="(item, i) in videoList" :key="i" @click="playVideo(item)">
          <div class="media-thumb video-thumb">
            <video v-if="item.src" :src="item.src" class="thumb-video" preload="metadata"></video>
            <div v-else class="placeholder-img video-placeholder">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
            </div>
            <!-- 播放按钮覆盖层 -->
            <div class="play-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </div>
          </div>
          <div class="media-info">
            <h4>{{ item.title }}</h4>
            <span class="media-date">{{ item.duration }} · {{ item.date }}</span>
          </div>
        </div>
      </div>

      <!-- ===== 文档标签页 ===== -->
      <div v-else class="text-list">
        <div class="text-card" v-for="(item, i) in textList" :key="i" @click="previewText(item)">
          <div class="text-card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </div>
          <div class="text-card-content">
            <h4>{{ item.title }}</h4>
            <p>{{ item.desc }}</p>
            <span class="text-card-date">{{ item.date }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ======== 预览弹窗（Teleport 到 body） ======== -->
    <Teleport to="body">
      <!-- @click.self：只有点击蒙层本身（非弹窗内容）才关闭 -->
      <div v-if="previewItem" class="modal-overlay" @click.self="previewItem = null">
        <div class="modal-content">
          <!-- 关闭按钮 -->
          <button class="modal-close" @click="previewItem = null">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <!-- 根据类型渲染不同内容 -->
          <div v-if="previewItem.isText" class="preview-text">{{ previewItem.content }}</div>
          <video v-else-if="previewItem.isVideo" :src="previewItem.src" class="preview-video" controls autoplay></video>
          <img v-else :src="previewItem.src" :alt="previewItem.title" class="preview-img" />
          <!-- 标题 -->
          <div class="preview-caption">{{ previewItem.title }}</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// ============================================================
// 状态
// ============================================================
const activeTab = ref('image')          // 当前激活的标签页
const previewItem = ref(null)           // 正在预览的项目（null = 关闭）

// 选项卡配置
const tabs = [
  { key: 'image', label: '图片', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>' },
  { key: 'video', label: '视频', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>' },
  { key: 'text', label: '文档', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>' }
]

// ============================================================
// 模拟数据 — 真实项目中应通过 API 获取
// ============================================================

// 图片列表
const imageList = ref([
  { title: '杭电校园全景', src: '/images/杭电校园全景.jpg', date: '2026-05-20' },
  { title: '下沙校区图书馆', src: '/images/下沙校区图书馆.jpg', date: '2026-05-18' },
  { title: '计算机学院大楼', src: '/images/计算机学院大楼.jpg', date: '2026-05-15' },
  { title: '校园樱花大道', src: '/images/校园樱花大道.jpg', date: '2026-05-12' },
  { title: '体育馆外景', src: '/images/体育馆外景.jpg', date: '2026-05-10' },
  { title: '月雅湖风光', src: '/images/月雅湖风光.jpg', date: '2026-05-08' }
])

// 视频列表
const videoList = ref([
  { title: '杭电宣传片', src: '/videos/杭电宣传片.mp4', duration: '04:30', date: '2026-05-22' },
  { title: '愿此去繁花似锦', src: '/videos/愿此去繁花似锦.mp4', duration: '03:00', date: '2026-05-19' },
  { title: '杭电风景', src: '/videos/杭电风景.mp4', duration: '02:00', date: '2026-05-16' },
  { title: '杭电毕业视频', src: '/videos/杭电毕业视频.mp4', duration: '05:00', date: '2026-05-13' }
])

// 文档列表（含长文本内容）
const textList = ref([
  {
    title: '杭电「十四五」规划中期报告',
    desc: '点击查看完整报告内容',
    date: '2026-05-18',
    content: `杭州电子科技大学"十四五"事业发展规划中期评估报告核心内容

一、报告基础概况

杭电于2023年10月召开"十四五"规划中期检查评估会议，对标规划五年目标，从人才培养、学科建设、科学研究、师资队伍、国际化办学、办学资源六大维度复盘前半周期建设成效，同时梳理短板并明确后半程攻坚方向，是学校推进高水平大学建设的关键阶段性总结。

二、六大维度中期建设成效

1. 人才培养：夯实拔尖与产教融合体系
- 本科层面：持续优化工程教育专业认证体系，计算机、软件工程等王牌专业保持国家级一流本科专业建设水平
- 实践育人：深化产教融合，与华为、海康威视等头部企业共建实践基地；学科竞赛成绩稳居全国前列
- 课程建设：国家级、省级一流课程数量稳步增长，AI、大数据、脑机交互等前沿方向课程体系逐步完善

2. 学科建设：冲刺登峰与高水平学科
- 核心学科突破：计算机科学与技术入选浙江省登峰学科，第五轮学科评估提档升级
- 平台能级跃升：新增脑机协同智能、工业互联网新型工业控制等省部级科研平台

3. 科学研究：服务产业与国家战略需求
- 科研奖项：多项主持成果获浙江省科技进步一等奖
- 平台建设：依托教育部重点实验室等国家级平台承接重点研发项目

4. 师资队伍：引育并举强化人才梯队
- 国家级、省部级高层次人才规模稳步增长
- 斩获浙江省教书育人杰出贡献奖特等奖

5. 国际化办学：拓展中外协同育人
- 搭建国际科技合作基地，推动师生海外交流
- 主办前沿学术论坛，提升国际学术影响力

6. 办学资源与保障：完善软硬件支撑
- 重点升级计算机、人工智能相关专业实验设备
- 修订考核与资源配置机制

三、存在的主要短板
- 顶尖学科的国际影响力有待进一步提升
- 国家级重大科研项目数量仍需突破
- 新兴交叉学科融合建设深度不足
- 高层次人才引进与留存仍需持续发力

四、后半程重点攻坚方向
1. 对标"双一流196工程"全力冲刺核心学科更高层级评估
2. 集中资源攻关脑机智能、工业互联网等领域成果产业化
3. 深化拔尖创新人才培养改革
4. 扩大国际化办学合作版图
5. 完善资源统筹与考核机制`
  },
  { title: '2026年科研工作报告', desc: '全面总结年度科研成果，涵盖论文发表、项目立项、产学研合作等核心指标。', date: '2026-05-25' },
  { title: 'AI 赋能智慧校园建设方案', desc: '探讨大语言模型在校园信息化、智能教学与科研辅助中的创新应用。', date: '2026-05-22' },
  { title: '校园数据治理白皮书', desc: '基于校园大数据平台的数据标准、治理框架与应用实践。', date: '2026-05-14' },
  { title: '智能教学系统设计', desc: 'AI 驱动的个性化教学辅助系统架构设计与应用效果分析。', date: '2026-05-10' }
])

// ============================================================
// 预览方法
// ============================================================
function previewMedia(item) {
  previewItem.value = item          // 设置预览项目 → 弹窗显示
}

function playVideo(item) {
  if (item.src) {
    previewItem.value = { ...item, isVideo: true }   // 添加标记：视频
  }
}

function previewText(item) {
  if (item.content) {
    previewItem.value = { ...item, isText: true }    // 添加标记：文本
  }
}
</script>

<style scoped>
.gallery {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.gallery-header {
  margin-bottom: 24px;
}

.gallery-header h2 {
  font-size: 24px;
  font-weight: 700;
}

.gallery-subtitle {
  color: var(--text-muted);
  font-size: 14px;
  margin-top: 4px;
}

/* --- 选项卡 --- */
.gallery-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-muted);
  font-size: 14px;
  cursor: pointer;
  transition: all var(--transition);
}

.tab-btn:hover {
  background: rgba(99,102,241,0.08);
  color: var(--text);
}

.tab-btn.active {
  background: rgba(99,102,241,0.15);
  border-color: var(--primary);
  color: var(--primary-light);
  font-weight: 600;
}

/* --- 媒体网格 --- */
.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

.media-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition);
}

.media-card:hover {
  transform: translateY(-4px);
  border-color: var(--primary);
  box-shadow: 0 8px 24px rgba(99,102,241,0.15);
}

.media-thumb {
  height: 180px;
  overflow: hidden;
  position: relative;          /* 为播放按钮定位 */
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;           /* 图片裁剪填充，不变形 */
}

.placeholder-img {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(196,18,48,0.1), rgba(245,166,35,0.1));
  color: var(--text-muted);
}

/* 播放按钮覆盖层：居中定位 */
.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.media-card:hover .play-icon {
  transform: translate(-50%, -50%) scale(1.1);
}

.media-info {
  padding: 14px 16px;
}

.media-info h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.media-date {
  font-size: 12px;
  color: var(--text-muted);
}

/* --- 文档列表 --- */
.text-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.text-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: all var(--transition);
  cursor: pointer;
}

.text-card:hover {
  border-color: var(--primary);
  transform: translateX(4px);     /* 向右微移 */
}

.text-card-icon {
  color: var(--primary-light);
  flex-shrink: 0;
  margin-top: 2px;
}

.text-card-content h4 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 6px;
}

.text-card-content p {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
  margin-bottom: 8px;
}

.text-card-date {
  font-size: 12px;
  color: var(--text-muted);
}

/* --- 预览弹窗 --- */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.modal-content {
  position: relative;
  max-width: 80vw;
  max-height: 80vh;
  text-align: center;
}

.modal-close {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.modal-close:hover {
  opacity: 1;
}

.preview-img {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 12px;
}

.preview-video {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 12px;
}

.preview-text {
  max-width: 700px;
  max-height: 70vh;
  overflow-y: auto;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 28px;
  text-align: left;
  font-size: 14px;
  line-height: 1.9;
  color: var(--text-muted);
  white-space: pre-wrap;         /* 保留换行和空格 */
}

.thumb-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-caption {
  color: var(--text);
  margin-top: 16px;
  font-size: 16px;
}

@media (max-width: 768px) {
  .media-grid {
    grid-template-columns: 1fr;
  }

  .modal-content {
    max-width: 95vw;
  }
}
</style>
