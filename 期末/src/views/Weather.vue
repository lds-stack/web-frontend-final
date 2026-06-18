<template>
  <div class="weather">
    <div class="page-header">
      <h2>杭州实时天气</h2>
      <p class="page-subtitle">数据来源：Open-Meteo 全球气象站 · 每小时间步更新</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>正在获取实时天气数据...</p>
    </div>

    <div v-else-if="error" class="error-banner">{{ error }}</div>

    <template v-else>
      <div class="current-weather">
        <div class="cw-main">
          <div class="cw-temp">{{ current.temperature }}<span class="cw-unit">°C</span></div>
          <div class="cw-desc">{{ current.weatherDesc }}</div>
        </div>
        <div class="cw-details">
          <div class="cw-item">
            <span class="cw-label">体感温度</span>
            <span class="cw-value">{{ current.apparentTemp }}°C</span>
          </div>
          <div class="cw-item">
            <span class="cw-label">湿度</span>
            <span class="cw-value">{{ current.humidity }}%</span>
          </div>
          <div class="cw-item">
            <span class="cw-label">风速</span>
            <span class="cw-value">{{ current.windSpeed }} km/h</span>
          </div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card card-full">
          <div class="card-header">
            <h3>未来7天温度趋势</h3>
          </div>
          <div ref="lineChartRef" class="chart-container"></div>
        </div>
        <div class="chart-card">
          <div class="card-header">
            <h3>天气状况</h3>
          </div>
          <div ref="pieChartRef" class="chart-container"></div>
        </div>
        <div class="chart-card">
          <div class="card-header">
            <h3>降水概率</h3>
          </div>
          <div ref="barChartRef" class="chart-container"></div>
        </div>
      </div>

      <div class="forecast-table">
        <div class="card-header">
          <h3>逐日预报</h3>
        </div>
        <div class="table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>日期</th>
                <th>天气</th>
                <th>最高温</th>
                <th>最低温</th>
                <th>降水概率</th>
                <th>风速</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in daily" :key="d.date">
                <td>{{ d.date }}</td>
                <td><span class="weather-tag" :class="weatherClass(d.weatherCode)">{{ d.weatherDesc }}</span></td>
                <td>{{ d.tempMax }}°C</td>
                <td>{{ d.tempMin }}°C</td>
                <td>{{ d.precipProb }}%</td>
                <td>{{ d.windSpeed }} km/h</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { fetchWeatherData } from '../api/index.js'

const loading = ref(true)
const error = ref('')
const current = ref({})
const daily = ref([])

const lineChartRef = ref(null)
const pieChartRef = ref(null)
const barChartRef = ref(null)
let lineChart = null, pieChart = null, barChart = null

function weatherClass(code) {
  if (code === 0 || code === 1) return 'sunny'
  if (code === 2) return 'cloudy'
  if (code === 3 || code === 45 || code === 48) return 'overcast'
  if (code >= 51 && code <= 55) return 'drizzle'
  if (code >= 61 && code <= 65) return 'rainy'
  if (code >= 71 && code <= 75) return 'snowy'
  if (code >= 80 && code <= 82) return 'shower'
  if (code >= 95) return 'storm'
  return ''
}

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetchWeatherData()
    current.value = res.current
    daily.value = res.daily
  } catch (e) {
    error.value = '获取天气数据失败，请检查网络连接后刷新'
  }
  loading.value = false
  await nextTick()
  initCharts()
}

function initCharts() {
  initLineChart()
  initPieChart()
  initBarChart()
}

function initLineChart() {
  if (!lineChartRef.value || !daily.value.length) return
  lineChart = echarts.init(lineChartRef.value)
  lineChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    legend: { data: ['最高温', '最低温'], textStyle: { color: '#94a3b8' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: daily.value.map(d => d.date.slice(5)), axisLine: { lineStyle: { color: '#334155' } }, axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#94a3b8' }, name: '°C' },
    series: [
      {
        name: '最高温', type: 'line', smooth: true, data: daily.value.map(d => d.tempMax),
        symbol: 'circle', symbolSize: 8, lineStyle: { color: '#C41230', width: 3 },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(196,18,48,0.3)' }, { offset: 1, color: 'rgba(196,18,48,0.01)' }]) },
        itemStyle: { color: '#C41230' }
      },
      {
        name: '最低温', type: 'line', smooth: true, data: daily.value.map(d => d.tempMin),
        symbol: 'diamond', symbolSize: 8, lineStyle: { color: '#3b82f6', width: 3 },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(59,130,246,0.3)' }, { offset: 1, color: 'rgba(59,130,246,0.01)' }]) },
        itemStyle: { color: '#3b82f6' }
      }
    ]
  })
}

function initPieChart() {
  if (!pieChartRef.value || !daily.value.length) return
  pieChart = echarts.init(pieChartRef.value)
  const weatherMap = {}
  daily.value.forEach(d => { weatherMap[d.weatherDesc] = (weatherMap[d.weatherDesc] || 0) + 1 })
  const colorMap = {
    '晴天': '#fbbf24', '大部晴': '#fde68a', '多云': '#94a3b8', '阴天': '#64748b',
    '雾': '#cbd5e1', '小雨': '#60a5fa', '中雨': '#3b82f6', '大雨': '#2563eb',
    '小雪': '#e0e7ff', '中雪': '#a5b4fc', '大雪': '#818cf8',
    '小阵雨': '#7dd3fc', '中阵雨': '#38bdf8', '大阵雨': '#0ea5e9',
    '雷暴': '#ef4444', '雷暴伴冰雹': '#dc2626'
  }
  pieChart.setOption({
    tooltip: { trigger: 'item', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    legend: { orient: 'vertical', right: '10%', top: 'center', textStyle: { color: '#94a3b8' } },
    series: [{
      name: '天气', type: 'pie', radius: ['40%', '70%'], center: ['35%', '50%'], label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold', color: '#e2e8f0' }, itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      data: Object.entries(weatherMap).map(([name, value]) => ({ name, value, itemStyle: { color: colorMap[name] || '#94a3b8' } }))
    }]
  })
}

function initBarChart() {
  if (!barChartRef.value || !daily.value.length) return
  barChart = echarts.init(barChartRef.value)
  barChart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#e2e8f0' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: daily.value.map(d => d.date.slice(5)), axisLine: { lineStyle: { color: '#334155' } }, axisLabel: { color: '#94a3b8' } },
    yAxis: { type: 'value', max: 100, splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#94a3b8', formatter: '{value}%' } },
    series: [{
      type: 'bar', barWidth: '50%',
      data: daily.value.map(d => ({
        value: d.precipProb,
        itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: d.precipProb > 50 ? '#3b82f6' : '#60a5fa' }, { offset: 1, color: d.precipProb > 50 ? '#2563eb' : '#93c5fd' }]) }
      })),
      borderRadius: [6, 6, 0, 0],
      label: { show: true, position: 'top', color: '#94a3b8', formatter: '{c}%' }
    }]
  })
}

function handleResize() { lineChart?.resize(); pieChart?.resize(); barChart?.resize() }

onMounted(() => { loadData(); window.addEventListener('resize', handleResize) })
onUnmounted(() => { window.removeEventListener('resize', handleResize); lineChart?.dispose(); pieChart?.dispose(); barChart?.dispose() })
</script>

<style scoped>
.weather { animation: fadeIn 0.5s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.page-header { margin-bottom: 24px; }
.page-header h2 { font-size: 24px; font-weight: 700; }
.page-subtitle { color: var(--text-muted); font-size: 13px; margin-top: 4px; }
.error-banner { background: rgba(239,68,68,0.12); color: #ef4444; border: 1px solid rgba(239,68,68,0.3); padding: 12px 16px; border-radius: var(--radius); margin-bottom: 20px; font-size: 14px; }
.loading-state { display: flex; flex-direction: column; align-items: center; padding: 80px 0; color: var(--text-muted); }
.loading-spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 16px; }
@keyframes spin { to { transform: rotate(360deg); } }
.current-weather { background: linear-gradient(135deg, var(--bg-card), rgba(196,18,48,0.05)); border: 1px solid var(--border); border-radius: var(--radius); padding: 32px; margin-bottom: 24px; display: flex; align-items: center; gap: 48px; flex-wrap: wrap; }
.cw-main { text-align: center; }
.cw-temp { font-size: 64px; font-weight: 800; background: linear-gradient(135deg, var(--primary-light), #fbbf24); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.cw-unit { font-size: 28px; }
.cw-desc { font-size: 16px; color: var(--text-muted); margin-top: 4px; }
.cw-details { display: flex; gap: 32px; flex-wrap: wrap; }
.cw-item { display: flex; flex-direction: column; gap: 4px; }
.cw-label { font-size: 12px; color: var(--text-muted); }
.cw-value { font-size: 22px; font-weight: 700; }
.charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
.card-full { grid-column: 1 / -1; }
.chart-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
.card-header { margin-bottom: 16px; }
.card-header h3 { font-size: 16px; font-weight: 600; }
.chart-container { width: 100%; height: 320px; }
.forecast-table { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
.table-wrapper { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.data-table th { text-align: left; padding: 12px 16px; color: var(--text-muted); font-weight: 500; border-bottom: 1px solid var(--border); font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
.data-table td { padding: 12px 16px; border-bottom: 1px solid rgba(51, 65, 85, 0.5); }
.data-table tr:hover td { background: rgba(196,18,48,0.05); }
.weather-tag { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; }
.weather-tag.sunny { background: rgba(251,191,36,0.15); color: #fbbf24; }
.weather-tag.cloudy { background: rgba(148,163,184,0.15); color: #94a3b8; }
.weather-tag.overcast { background: rgba(100,116,139,0.15); color: #64748b; }
.weather-tag.drizzle { background: rgba(96,165,250,0.15); color: #60a5fa; }
.weather-tag.rainy { background: rgba(59,130,246,0.15); color: #3b82f6; }
.weather-tag.snowy { background: rgba(224,231,255,0.15); color: #a5b4fc; }
.weather-tag.shower { background: rgba(125,211,252,0.15); color: #7dd3fc; }
.weather-tag.storm { background: rgba(239,68,68,0.15); color: #ef4444; }
@media (max-width: 768px) { .charts-grid { grid-template-columns: 1fr; } .chart-container { height: 250px; } .current-weather { flex-direction: column; gap: 24px; } .cw-temp { font-size: 48px; } }
</style>
