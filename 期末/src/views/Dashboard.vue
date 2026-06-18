<template>
  <div class="dashboard">

    <div class="dash-header">
      <h2>校园数据看板</h2>
      <div class="dash-controls">

        <select v-model="timeRange" class="dash-select">
          <option value="week">本周</option>
          <option value="month">本月</option>
          <option value="quarter">本季度</option>
        </select>

        <button class="refresh-btn" @click="refreshData" :class="{ spinning: refreshing }">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          刷新
        </button>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat-card" v-for="s in stats" :key="s.label">
        <div class="stat-icon" v-html="s.icon"></div>
        <div class="stat-info">
          <span class="stat-value">{{ s.value }}</span>
          <span class="stat-label">{{ s.label }}</span>
        </div>

        <div class="stat-change" :class="s.change > 0 ? 'up' : 'down'">
          {{ s.change > 0 ? '+' : '' }}{{ s.change }}%
        </div>
      </div>
    </div>

    <div class="charts-grid">

      <div class="chart-card card-full">
        <div class="card-header">
          <h3>月度科研经费趋势</h3>
          <span class="card-badge">单位：万元</span>
        </div>

        <div ref="lineChartRef" class="chart-container"></div>
      </div>

      <div class="chart-card">
        <div class="card-header">
          <h3>学院科研占比</h3>
        </div>
        <div ref="pieChartRef" class="chart-container"></div>
      </div>

      <div class="chart-card">
        <div class="card-header">
          <h3>学科分布</h3>
        </div>
        <div ref="barChartRef" class="chart-container"></div>
      </div>
    </div>

    <div class="data-table-section">
      <div class="card-header">
        <h3>详细数据</h3>
      </div>
      <div class="table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>月份</th>
              <th>科研经费(万元)</th>
              <th>项目数</th>
              <th>参与人数</th>
              <th>完成率</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in tableData" :key="row.month">
              <td>{{ row.month }}</td>
              <td>{{ row.funding }}</td>
              <td>{{ row.projects }}</td>
              <td>{{ row.users }}</td>
              <td>{{ row.rate }}%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'

const timeRange = ref('month')
const refreshing = ref(false)

const stats = ref([
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>', label: '在校生总数', value: '28,500', change: 3.2 },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>', label: '科研项目', value: '486', change: 12.5 },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>', label: '年度论文', value: '2,156', change: 8.7 },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>', label: '就业率', value: '96.8%', change: 1.5 }
])

const tableData = ref([
  { month: '3月', funding: 85, projects: 128, users: 3200, rate: 4.0 },
  { month: '4月', funding: 92, projects: 145, users: 3500, rate: 4.1 },
  { month: '5月', funding: 108, projects: 162, users: 4100, rate: 4.0 },
  { month: '6月', funding: 95, projects: 138, users: 3800, rate: 3.6 },
  { month: '7月', funding: 120, projects: 178, users: 4600, rate: 3.9 },
  { month: '8月', funding: 135, projects: 195, users: 5200, rate: 3.8 }
])

const lineChartRef = ref(null)
const pieChartRef = ref(null)
const barChartRef = ref(null)

let lineChart = null
let pieChart = null
let barChart = null

function initCharts() {
  initLineChart()
  initPieChart()
  initBarChart()
}

function initLineChart() {
  if (!lineChartRef.value) return
  lineChart = echarts.init(lineChartRef.value)
  lineChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    legend: { data: ['科研经费', '项目数'], textStyle: { color: '#94a3b8' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: ['3月','4月','5月','6月','7月','8月'], axisLine: { lineStyle: { color: '#334155' } }, axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#94a3b8' } },
    series: [
      {
        name: '科研经费',
        type: 'line',
        smooth: true,
        data: [85, 92, 108, 95, 120, 135],
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: { color: '#C41230', width: 3 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(196,18,48,0.3)' },
            { offset: 1, color: 'rgba(196,18,48,0.01)' }
          ])
        },
        itemStyle: { color: '#C41230' }
      },
      {
        name: '项目数',
        type: 'line',
        smooth: true,
        data: [128, 145, 162, 138, 178, 195],
        symbol: 'diamond',
        symbolSize: 8,
        lineStyle: { color: '#F5A623', width: 3 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245,166,35,0.3)' },
            { offset: 1, color: 'rgba(245,166,35,0.01)' }
          ])
        },
        itemStyle: { color: '#F5A623' }
      }
    ]
  })
}

function initPieChart() {
  if (!pieChartRef.value) return
  pieChart = echarts.init(pieChartRef.value)
  pieChart.setOption({
    tooltip: { trigger: 'item', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    legend: { orient: 'vertical', right: '10%', top: 'center', textStyle: { color: '#94a3b8' } },
    series: [{
      name: '学院科研',
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['35%', '50%'],
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#e2e8f0' },
        itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' }
      },
      data: [
        { value: 28, name: '计算机学院', itemStyle: { color: '#C41230' } },
        { value: 22, name: '电子信息学院', itemStyle: { color: '#D4465A' } },
        { value: 18, name: '自动化学院', itemStyle: { color: '#F5A623' } },
        { value: 15, name: '管理学院', itemStyle: { color: '#E8751A' } },
        { value: 10, name: '理学院', itemStyle: { color: '#9E0E25' } },
        { value: 7, name: '其他学院', itemStyle: { color: '#6B0A1A' } }
      ]
    }]
  })
}

function initBarChart() {
  if (!barChartRef.value) return
  barChart = echarts.init(barChartRef.value)
  barChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: ['工学', '理学', '管理学', '人文'], axisLine: { lineStyle: { color: '#334155' } }, axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#94a3b8' } },
    series: [{
      type: 'bar',
      barWidth: '40%',
      data: [
        { value: 45, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#C41230' }, { offset: 1, color: '#D4465A' }]) } },
        { value: 28, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#F5A623' }, { offset: 1, color: '#F7C44D' }]) } },
        { value: 17, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#E8751A' }, { offset: 1, color: '#F09B3A' }]) } },
        { value: 10, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#9E0E25' }, { offset: 1, color: '#C41230' }]) } }
      ],
      borderRadius: [6, 6, 0, 0],
      label: { show: true, position: 'top', color: '#94a3b8', formatter: '{c}%' }
    }]
  })
}

function refreshData() {
  refreshing.value = true
  setTimeout(() => {
    initCharts()
    refreshing.value = false
  }, 800)
}

function handleResize() {
  lineChart?.resize()
  pieChart?.resize()
  barChart?.resize()
}

onMounted(() => {
  nextTick(initCharts)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  lineChart?.dispose()
  pieChart?.dispose()
  barChart?.dispose()
})
</script>

<style scoped>
.dashboard { animation: fadeIn 0.5s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.dash-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
.dash-header h2 { font-size: 24px; font-weight: 700; }
.dash-controls { display: flex; gap: 12px; align-items: center; }
.dash-select { background: var(--bg-card); color: var(--text); border: 1px solid var(--border); border-radius: 8px; padding: 8px 12px; font-size: 13px; cursor: pointer; outline: none; }
.refresh-btn { display: flex; align-items: center; gap: 6px; padding: 8px 16px; background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; color: var(--text); font-size: 13px; cursor: pointer; transition: all var(--transition); }
.refresh-btn:hover { border-color: var(--primary); color: var(--primary-light); box-shadow: 0 2px 12px rgba(196,18,48,0.15); }
.refresh-btn.spinning svg { animation: spin 0.8s linear; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.stats-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; display: flex; align-items: center; gap: 16px; transition: all var(--transition); }
.stat-card:hover { border-color: var(--primary); transform: translateY(-2px); box-shadow: 0 4px 20px rgba(196,18,48,0.1); }
.stat-icon { color: var(--primary-light); opacity: 0.7; }
.stat-info { flex: 1; display: flex; flex-direction: column; }
.stat-value { font-size: 24px; font-weight: 700; }
.stat-label { font-size: 12px; color: var(--text-muted); }
.stat-change { padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
.stat-change.up { background: rgba(34,197,94,0.15); color: var(--success); }
.stat-change.down { background: rgba(239,68,68,0.15); color: var(--danger); }
.charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
.card-full { grid-column: 1 / -1; }
.chart-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.card-header h3 { font-size: 16px; font-weight: 600; }
.card-badge { font-size: 12px; color: var(--text-muted); padding: 2px 10px; background: var(--bg); border-radius: 4px; }
.chart-container { width: 100%; height: 320px; }
.data-table-section { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
.table-wrapper { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.data-table th { text-align: left; padding: 12px 16px; color: var(--text-muted); font-weight: 500; border-bottom: 1px solid var(--border); font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
.data-table td { padding: 12px 16px; border-bottom: 1px solid rgba(51, 65, 85, 0.5); }
.data-table tr:hover td { background: rgba(196,18,48,0.05); }
@media (max-width: 768px) { .charts-grid { grid-template-columns: 1fr; } .chart-container { height: 250px; } .stat-value { font-size: 20px; } }
</style>
