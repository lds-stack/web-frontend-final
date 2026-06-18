<template>
  <div class="dashboard">
    <div class="dash-header">
      <h2>校园数据看板</h2>
      <div class="dash-controls">
        <label class="range-label">从</label>
        <select v-model.number="monthStart" class="dash-select" @change="onRangeChange">
          <option v-for="m in 12" :key="m" :value="m">{{ m }}月</option>
        </select>
        <label class="range-label">到</label>
        <select v-model.number="monthEnd" class="dash-select" @change="onRangeChange">
          <option v-for="m in 12" :key="m" :value="m">{{ m }}月</option>
        </select>
        <button class="refresh-btn" @click="refreshData" :class="{ spinning: refreshing }">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          刷新
        </button>
      </div>
    </div>

    <div v-if="errorMsg" class="error-banner">{{ errorMsg }}</div>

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
          <h3>月度科研经费与项目数趋势</h3>
          <span class="card-badge">单位：经费（万元） / 项目数（个）</span>
        </div>
        <div ref="lineChartRef" class="chart-container"></div>
      </div>
      <div class="chart-card">
        <div class="card-header">
          <h3>学院科研占比</h3>
          <span class="card-badge">{{ currentMonthLabel }}</span>
        </div>
        <div ref="pieChartRef" class="chart-container"></div>
      </div>
      <div class="chart-card">
        <div class="card-header">
          <h3>项目类型分布</h3>
          <span class="card-badge">{{ currentMonthLabel }}</span>
        </div>
        <div ref="barChartRef" class="chart-container"></div>
      </div>
    </div>

    <div class="data-table-section">
      <div class="card-header">
        <h3>月度详细数据</h3>
        <span class="card-badge">{{ monthStart }}月 - {{ monthEnd }}月</span>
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
              <td>{{ row.label }}</td>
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
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import * as echarts from 'echarts'
import { fetchChartData } from '../api/index.js'

const monthStart = ref(1)
const monthEnd = ref(6)
const refreshing = ref(false)
const errorMsg = ref('')

const rawData = ref([])
const categories = ref([])
const projectTypes = ref([])

const stats = ref([
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>', label: '总科研经费', value: '0', change: 0 },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>', label: '总项目数', value: '0', change: 0 },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>', label: '参与总人次', value: '0', change: 0 },
  { icon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>', label: '平均完成率', value: '0', change: 0 }
])

const tableData = computed(() => {
  return rawData.value.filter(d => d.month >= monthStart.value && d.month <= monthEnd.value)
})

const currentMonthLabel = computed(() => {
  return monthEnd.value + '月'
})

const lineChartRef = ref(null)
const pieChartRef = ref(null)
const barChartRef = ref(null)

let lineChart = null
let pieChart = null
let barChart = null

async function loadData() {
  errorMsg.value = ''
  try {
    const res = await fetchChartData()
    rawData.value = res.data || []
    categories.value = res.categories || []
    projectTypes.value = res.projectTypes || []
    updateStats()
    nextTick(initCharts)
  } catch (e) {
    console.error('Failed to load chart data:', e)
    errorMsg.value = '数据加载失败，请确保后端服务已启动（npm run server）'
  }
}

function updateStats() {
  const filtered = tableData.value
  if (!filtered.length) return
  const totalFunding = filtered.reduce((s, d) => s + d.funding, 0)
  const totalProjects = filtered.reduce((s, d) => s + d.projects, 0)
  const totalUsers = filtered.reduce((s, d) => s + d.users, 0)
  const avgRate = filtered.reduce((s, d) => s + d.rate, 0) / filtered.length

  const prevFiltered = rawData.value.filter(d => {
    const range = monthEnd.value - monthStart.value
    return d.month >= Math.max(1, monthStart.value - range - 1) && d.month < monthStart.value
  })
  const prevFunding = prevFiltered.reduce((s, d) => s + d.funding, 0) || totalFunding
  const fundingChange = ((totalFunding - prevFunding) / prevFunding * 100).toFixed(1)

  const prevProjects = prevFiltered.reduce((s, d) => s + d.projects, 0) || totalProjects
  const projChange = ((totalProjects - prevProjects) / prevProjects * 100).toFixed(1)

  const prevUsers = prevFiltered.reduce((s, d) => s + d.users, 0) || totalUsers
  const usersChange = ((totalUsers - prevUsers) / prevUsers * 100).toFixed(1)

  const prevRate = prevFiltered.length ? prevFiltered.reduce((s, d) => s + d.rate, 0) / prevFiltered.length : avgRate
  const rateChange = ((avgRate - prevRate) / prevRate * 100).toFixed(1)

  stats.value = [
    { icon: stats.value[0].icon, label: '总科研经费', value: totalFunding.toFixed(0), change: parseFloat(fundingChange) },
    { icon: stats.value[1].icon, label: '总项目数', value: totalProjects.toFixed(0), change: parseFloat(projChange) },
    { icon: stats.value[2].icon, label: '参与总人次', value: totalUsers.toFixed(0), change: parseFloat(usersChange) },
    { icon: stats.value[3].icon, label: '平均完成率', value: avgRate.toFixed(1) + '%', change: parseFloat(rateChange) }
  ]
}

function onRangeChange() {
  if (monthStart.value > monthEnd.value) {
    monthEnd.value = monthStart.value
  }
  updateStats()
  nextTick(initCharts)
}

function initCharts() {
  initLineChart()
  initPieChart()
  initBarChart()
}

function initLineChart() {
  if (!lineChartRef.value) return
  const filtered = tableData.value
  if (!filtered.length) return

  lineChart = echarts.init(lineChartRef.value)
  lineChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    legend: { data: ['科研经费', '项目数'], textStyle: { color: '#94a3b8' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: filtered.map(d => d.label), axisLine: { lineStyle: { color: '#334155' } }, axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#94a3b8' } },
    series: [
      {
        name: '科研经费',
        type: 'line',
        smooth: true,
        data: filtered.map(d => d.funding),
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
        data: filtered.map(d => d.projects),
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

  const pieColors = ['#C41230', '#D4465A', '#F5A623', '#E8751A', '#9E0E25', '#6B0A1A']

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
      data: categories.value.map((c, i) => ({
        name: c.name,
        value: c.value,
        itemStyle: { color: pieColors[i % pieColors.length] }
      }))
    }]
  })
}

function initBarChart() {
  if (!barChartRef.value) return
  barChart = echarts.init(barChartRef.value)

  const barColors = ['#C41230', '#F5A623', '#E8751A', '#9E0E25']

  barChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: projectTypes.value.map(p => p.name), axisLine: { lineStyle: { color: '#334155' } }, axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#94a3b8' } },
    series: [{
      type: 'bar',
      barWidth: '50%',
      data: projectTypes.value.map((p, i) => ({
        value: p.value,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: barColors[i % barColors.length] },
            { offset: 1, color: barColors[(i + 1) % barColors.length] }
          ])
        }
      })),
      borderRadius: [6, 6, 0, 0],
      label: { show: true, position: 'top', color: '#94a3b8', formatter: '{c}%' }
    }]
  })
}

function refreshData() {
  refreshing.value = true
  loadData().finally(() => {
    setTimeout(() => { refreshing.value = false }, 400)
  })
}

function handleResize() {
  lineChart?.resize()
  pieChart?.resize()
  barChart?.resize()
}

onMounted(() => {
  loadData()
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
.dashboard {
  animation: fadeIn 0.5s ease;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
.dash-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}
.dash-header h2 {
  font-size: 24px;
  font-weight: 700;
}
.dash-controls {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.range-label {
  font-size: 13px;
  color: var(--text-muted);
}
.dash-select {
  background: var(--bg-card);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  cursor: pointer;
  outline: none;
}
.refresh-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
  transition: all var(--transition);
}
.refresh-btn:hover {
  border-color: var(--primary);
  color: var(--primary-light);
  box-shadow: 0 2px 12px rgba(196,18,48,0.15);
}
.refresh-btn.spinning svg {
  animation: spin 0.8s linear;
}
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.error-banner {
  background: rgba(239,68,68,0.12);
  color: #ef4444;
  border: 1px solid rgba(239,68,68,0.3);
  padding: 12px 16px;
  border-radius: var(--radius);
  margin-bottom: 20px;
  font-size: 14px;
}
.stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
.stat-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all var(--transition);
}
.stat-card:hover {
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(196,18,48,0.1);
}
.stat-icon {
  color: var(--primary-light);
  opacity: 0.7;
}
.stat-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.stat-value {
  font-size: 24px;
  font-weight: 700;
}
.stat-label {
  font-size: 12px;
  color: var(--text-muted);
}
.stat-change {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}
.stat-change.up {
  background: rgba(34,197,94,0.15);
  color: var(--success);
}
.stat-change.down {
  background: rgba(239,68,68,0.15);
  color: var(--danger);
}
.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}
.card-full {
  grid-column: 1 / -1;
}
.chart-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.card-header h3 {
  font-size: 16px;
  font-weight: 600;
}
.card-badge {
  font-size: 12px;
  color: var(--text-muted);
  padding: 2px 10px;
  background: var(--bg);
  border-radius: 4px;
}
.chart-container {
  width: 100%;
  height: 320px;
}
.data-table-section {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}
.table-wrapper {
  overflow-x: auto;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.data-table th {
  text-align: left;
  padding: 12px 16px;
  color: var(--text-muted);
  font-weight: 500;
  border-bottom: 1px solid var(--border);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.data-table td {
  padding: 12px 16px;
  border-bottom: 1px solid rgba(51, 65, 85, 0.5);
}
.data-table tr:hover td {
  background: rgba(196,18,48,0.05);
}
@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  .chart-container {
    height: 250px;
  }
  .stat-value {
    font-size: 20px;
  }
}
</style>
