<!-- =============================================================
  Planning 页面 — 十四五规划中期评估报告
  =============================================================
  功能：
    - 展示杭电 "十四五" 规划中期报告
    - 分节显示：报告基础 → 六大维度成效 → 短板 → 攻坚方向 → 计算机学院专项
    - 每种章节使用不同颜色的徽标区分
  知识点：
    - 纯数据驱动的展示页面（无交互逻辑，只有 v-for 渲染）
    - 结构化内容组织：section > card > list
    - CSS 标记（.section-badge）用不同颜色类区分逻辑章节
  ============================================================= -->

<template>
  <div class="planning">
    <!-- ======== 页面头部 ======== -->
    <div class="page-header">
      <h2>十四五规划中期评估</h2>
      <p class="page-subtitle">杭州电子科技大学 · 2021-2025年事业发展规划中期报告</p>
    </div>

    <!-- ======== 章节一：报告基础 ======== -->
    <section class="section">
      <div class="section-badge overview">报告基础</div>
      <div class="card">
        <p>杭电于2023年10月召开"十四五"规划中期检查评估会议，对标规划五年目标，从人才培养、学科建设、科学研究、师资队伍、国际化办学、办学资源六大维度复盘前半周期建设成效，同时梳理短板并明确后半程攻坚方向，是学校推进高水平大学建设的关键阶段性总结。</p>
      </div>
    </section>

    <!-- ======== 章节二：六大维度建设成效 ======== -->
    <section class="section">
      <div class="section-badge achv">六大维度中期建设成效</div>
      <!-- 卡片网格：v-for 遍历 dimensions -->
      <div class="cards-grid">
        <div class="card dim-card" v-for="d in dimensions" :key="d.title">
          <div class="dim-header">
            <span class="dim-num">{{ d.num }}</span>     <!-- 序号圆标 -->
            <h3>{{ d.title }}</h3>
          </div>
          <ul class="dim-list">
            <li v-for="item in d.items" :key="item">{{ item }}</li>
          </ul>
        </div>
      </div>
    </section>

    <!-- ======== 章节三：存在的主要短板 ======== -->
    <section class="section">
      <div class="section-badge flaw">存在的主要短板</div>
      <div class="card flaw-card">
        <ul class="flaw-list">
          <li v-for="item in flaws" :key="item">{{ item }}</li>
        </ul>
      </div>
    </section>

    <!-- ======== 章节四：后半程重点攻坚方向 ======== -->
    <section class="section">
      <div class="section-badge goal">后半程重点攻坚方向</div>
      <div class="cards-grid">
        <div class="card dir-card" v-for="(d, i) in directions" :key="i">
          <span class="dir-num">{{ i + 1 }}</span>
          <p>{{ d }}</p>
        </div>
      </div>
    </section>

    <!-- ======== 章节五：计算机学院专项进展 ======== -->
    <section class="section">
      <div class="section-badge cs">计算机学院专项进展</div>
      <div class="card cs-card">
        <p class="cs-desc">作为学校核心学院，计算机学院紧扣学校规划，在"十四五"中期重点推进：</p>
        <ul class="dim-list">
          <li v-for="item in csItems" :key="item">{{ item }}</li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup>
// ============================================================
// 所有报告内容以静态数据形式定义
// 真实项目可从 API 获取或在服务器端渲染
// ============================================================

// 六大维度
const dimensions = [
  {
    num: '1',
    title: '人才培养',
    items: [
      '本科层面：计算机、软件工程等专业保持国家级一流本科专业建设水平；计算机拔尖人才培养模式获批教育部试点',
      '实践育人：与华为、海康威视等共建实践基地；ACM 8次闯入全球总决赛，2025年省级以上竞赛获奖人数同比增长30.3%',
      '课程建设：AI、大数据、脑机交互等前沿方向课程体系逐步完善'
    ]
  },
  {
    num: '2',
    title: '学科建设',
    items: [
      '计算机科学与技术入选浙江省登峰学科，第五轮学科评估提档升级，ESI排名进入全球前2‰',
      '工程学学科跻身ESI全球前千分之一，学科整体实力稳居省属高校第一梯队',
      '新增脑机协同智能、工业互联网等省级重点实验室与工程研究中心'
    ]
  },
  {
    num: '3',
    title: '科学研究',
    items: [
      '多项主持成果获浙江省科技进步一等奖，聚焦工业互联网、脑机智能、芯片设计等"卡脖子"领域攻关',
      '依托教育部重点实验室、国际联合研究中心等国家级平台承接重点研发项目',
      '入选国家知识产权示范高校创建单位'
    ]
  },
  {
    num: '4',
    title: '师资队伍',
    items: [
      '专任教师博士占比持续提升，国家级、省部级高层次人才规模稳步增长',
      '斩获浙江省教书育人杰出贡献奖特等奖、一等奖，教学团队获评国家级教学团队'
    ]
  },
  {
    num: '5',
    title: '国际化办学',
    items: [
      '搭建国际科技合作基地，推动师生海外交流与联合科研项目落地',
      '主办控制科学与工程、数字教育等领域前沿学术论坛，提升国际学术影响力'
    ]
  },
  {
    num: '6',
    title: '办学资源与保障',
    items: [
      '优化校园基础设施与科研实验室条件，重点升级计算机、人工智能相关专业实验设备',
      '修订业绩考核与资源配置机制，为后半程规划落地提供制度支撑'
    ]
  }
]

// 主要短板
const flaws = [
  '部分核心指标对标高水平大学仍有差距，顶尖学科的国际影响力有待进一步提升',
  '国家级重大科研项目、顶尖原创性科研成果数量仍需突破',
  '新兴交叉学科（如人工智能+医疗、工业元宇宙）的融合建设深度不足',
  '高层次人才的引进与留存仍需持续发力'
]

// 攻坚方向
const directions = [
  '对标"双一流196工程"与浙江省登峰学科建设要求，全力冲刺计算机、电子信息等核心学科更高层级评估',
  '集中资源攻关国家级重大科研项目，推动脑机智能、工业互联网等领域成果产业化',
  '深化拔尖创新人才培养改革，做强现代产业学院，强化AI、大数据等新工科方向建设',
  '扩大国际化办学合作版图，提升学校在电子信息领域的国际话语权',
  '完善资源统筹与考核机制，确保超额完成"十四五"规划既定目标'
]

// 计算机学院专项
const csItems = [
  '学科登峰：计算机科学与技术学科冲刺A类评估，做强登峰学科建设',
  '科研平台：依托两大省级重点实验室，开展AI对话、数据可视化、脑机交互等前沿技术研究',
  '教学改革：将Vue、大模型、数据可视化等技术融入课程与项目实训，匹配新工科人才培养需求',
  '竞赛科创：持续提升ACM、ICT产教融合等赛事成绩，以科创带动人才培养质量提升'
]
</script>

<style scoped>
.planning {
  animation: fadeIn 0.5s ease;
  max-width: 1000px;
  margin: 0 auto;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 32px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 4px;
}

.page-subtitle {
  color: var(--text-muted);
  font-size: 14px;
}

.section {
  margin-bottom: 36px;
}

/* --- 章节徽标 --- */
.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 14px;
  letter-spacing: 0.5px;
}

/* 不同颜色区分章节类型 */
.section-badge.overview { background: rgba(196,18,48,0.12); color: #D4465A; border: 1px solid rgba(196,18,48,0.25); }
.section-badge.achv    { background: rgba(245,166,35,0.12); color: #F5A623; border: 1px solid rgba(245,166,35,0.25); }
.section-badge.flaw    { background: rgba(239,68,68,0.12); color: #ef4444; border: 1px solid rgba(239,68,68,0.25); }
.section-badge.goal    { background: rgba(34,197,94,0.12); color: #22c55e; border: 1px solid rgba(34,197,94,0.25); }
.section-badge.cs      { background: rgba(99,102,241,0.12); color: #818cf8; border: 1px solid rgba(99,102,241,0.25); }

/* --- 卡片通用样式 --- */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  line-height: 1.8;
  font-size: 14px;
  color: var(--text-muted);
}

.card p {
  color: var(--text-muted);
  line-height: 1.9;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.dim-card {
  padding: 20px;
  transition: all var(--transition);
}

.dim-card:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(196,18,48,0.08);
}

.dim-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

/* 序号圆标：渐变色背景 */
.dim-num {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.dim-header h3 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

.dim-list {
  list-style: none;
  padding: 0;
}

.dim-list li {
  position: relative;
  padding-left: 16px;
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.7;
  margin-bottom: 8px;
}

/* 小圆点列表标记 */
.dim-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 9px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--primary);
  opacity: 0.5;
}

/* 短板卡片：左边框红色 */
.flaw-card {
  border-left: 3px solid #ef4444;
}

.flaw-list {
  list-style: none;
  padding: 0;
}

.flaw-list li {
  position: relative;
  padding-left: 18px;
  font-size: 14px;
  color: var(--text-muted);
  line-height: 1.8;
  margin-bottom: 10px;
}

.flaw-list li::before {
  content: '!';
  position: absolute;
  left: 0;
  top: 0;
  color: #ef4444;
  font-weight: 700;
  font-size: 14px;
}

.dir-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 20px;
}

/* 绿色序号圆 */
.dir-num {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(34,197,94,0.15);
  color: #22c55e;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}

.dir-card p {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.7;
}

/* 计算机学院卡片：左边框紫色 */
.cs-card {
  border-left: 3px solid #818cf8;
}

.cs-desc {
  margin-bottom: 12px;
  font-weight: 500;
  color: var(--text) !important;
}

@media (max-width: 768px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }
}
</style>
