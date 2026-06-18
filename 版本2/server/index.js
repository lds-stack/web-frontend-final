// ============================================================
// Mock API 服务器 — Express.js
// ============================================================
// 用途：
//   在开发阶段提供模拟数据接口，使前端可以独立开发和调试
//   生产环境下应替换为真实后端服务
//
// 启动方式：
//   node server/index.js          → 监听 3001 端口
//   npm run server (同上)
//   npm start  (同时启动前端 + 后端)
//
// 代理配置：
//   前端 Vite 开发服务器将 /api/* 代理到此服务
//   配置在 vite.config.js 的 server.proxy 中
// ============================================================

import express from 'express'
import cors from 'cors'

const app = express()

// 中间件
app.use(cors())              // 允许跨域请求
app.use(express.json())      // 解析 JSON 请求体

// ============================================================
// POST /api/chat — AI 聊天接口（模拟回复）
// ============================================================
// 接收：
//   { messages: [{ role, content }, ...] }
// 返回：
//   { reply: "AI 回复内容" }
// ============================================================
app.post('/api/chat', (req, res) => {
  const { messages } = req.body
  const lastMsg = messages?.[messages.length - 1]?.content || ''

  let reply = ''

  // 简单的关键词匹配逻辑，模拟 AI 的不同回复
  if (lastMsg.includes('图表') || lastMsg.includes('数据')) {
    reply = `根据您的问题，为您展示杭电最新数据：\n\n**校园数据分析结果**\n\n1. 科研经费投入呈**上升态势**，本年度同比增长约 12.5%\n2. 高水平论文发表数量保持在较高水平\n3. 建议重点关注**交叉学科**项目培育\n\n\`\`\`javascript\nconst report = { fundingGrowth: '12.5%', focus: 'interdisciplinary' }\nconsole.log('HDU Analysis:', report)\n\`\`\``
  } else if (lastMsg.includes('图片') || lastMsg.includes('生成')) {
    reply = 'https://picsum.photos/seed/' + Date.now() + '/600/400'
  } else if (lastMsg.includes('视频')) {
    reply = 'https://www.w3schools.com/html/mov_bbb.mp4'
  } else {
    reply = `您好！我是杭电智数 AI 助手。\n\n我可以帮您：\n- **校园数据分析** — 解读杭电教学与科研趋势\n- **图表生成** — 自动生成可视化图表\n- **代码编写** — 提供代码示例与最佳实践\n- **问题解答** — 回答各类技术问题\n\n请问有什么可以帮您的？`
  }

  res.json({ reply })
})

// ============================================================
// 各月核心数据（12 个月）
// ============================================================
const monthlyCore = {
  1:  { funding: 78, projects: 115, users: 2800, rate: 3.8 },
  2:  { funding: 82, projects: 122, users: 2900, rate: 3.9 },
  3:  { funding: 85, projects: 128, users: 3200, rate: 4.0 },
  4:  { funding: 92, projects: 145, users: 3500, rate: 4.1 },
  5:  { funding: 108, projects: 162, users: 4100, rate: 4.0 },
  6:  { funding: 95, projects: 138, users: 3800, rate: 3.6 },
  7:  { funding: 120, projects: 178, users: 4600, rate: 3.9 },
  8:  { funding: 135, projects: 195, users: 5200, rate: 3.8 },
  9:  { funding: 128, projects: 185, users: 4900, rate: 4.2 },
  10: { funding: 142, projects: 210, users: 5400, rate: 4.3 },
  11: { funding: 150, projects: 225, users: 5800, rate: 4.1 },
  12: { funding: 165, projects: 240, users: 6100, rate: 4.5 }
}

// 各月学院分布（动态变化）
const monthlyCategories = {
  1:  [{ name: '计算机学院', value: 30 }, { name: '电子信息学院', value: 24 }, { name: '自动化学院', value: 18 }, { name: '管理学院', value: 14 }, { name: '理学院', value: 8 }, { name: '其他学院', value: 6 }],
  2:  [{ name: '计算机学院', value: 31 }, { name: '电子信息学院', value: 23 }, { name: '自动化学院', value: 19 }, { name: '管理学院', value: 13 }, { name: '理学院', value: 8 }, { name: '其他学院', value: 6 }],
  3:  [{ name: '计算机学院', value: 28 }, { name: '电子信息学院', value: 22 }, { name: '自动化学院', value: 18 }, { name: '管理学院', value: 15 }, { name: '理学院', value: 10 }, { name: '其他学院', value: 7 }],
  4:  [{ name: '计算机学院', value: 32 }, { name: '电子信息学院', value: 25 }, { name: '自动化学院', value: 17 }, { name: '管理学院', value: 12 }, { name: '理学院', value: 9 }, { name: '其他学院', value: 5 }],
  5:  [{ name: '计算机学院', value: 29 }, { name: '电子信息学院', value: 26 }, { name: '自动化学院', value: 20 }, { name: '管理学院', value: 11 }, { name: '理学院', value: 8 }, { name: '其他学院', value: 6 }],
  6:  [{ name: '计算机学院', value: 27 }, { name: '电子信息学院', value: 24 }, { name: '自动化学院', value: 21 }, { name: '管理学院', value: 13 }, { name: '理学院', value: 9 }, { name: '其他学院', value: 6 }],
  7:  [{ name: '计算机学院', value: 33 }, { name: '电子信息学院', value: 22 }, { name: '自动化学院', value: 19 }, { name: '管理学院', value: 12 }, { name: '理学院', value: 8 }, { name: '其他学院', value: 6 }],
  8:  [{ name: '计算机学院', value: 34 }, { name: '电子信息学院', value: 21 }, { name: '自动化学院', value: 18 }, { name: '管理学院', value: 14 }, { name: '理学院', value: 7 }, { name: '其他学院', value: 6 }],
  9:  [{ name: '计算机学院', value: 30 }, { name: '电子信息学院', value: 23 }, { name: '自动化学院', value: 20 }, { name: '管理学院', value: 13 }, { name: '理学院', value: 8 }, { name: '其他学院', value: 6 }],
  10: [{ name: '计算机学院', value: 31 }, { name: '电子信息学院', value: 24 }, { name: '自动化学院', value: 19 }, { name: '管理学院', value: 12 }, { name: '理学院', value: 9 }, { name: '其他学院', value: 5 }],
  11: [{ name: '计算机学院', value: 35 }, { name: '电子信息学院', value: 22 }, { name: '自动化学院', value: 18 }, { name: '管理学院', value: 11 }, { name: '理学院', value: 8 }, { name: '其他学院', value: 6 }],
  12: [{ name: '计算机学院', value: 33 }, { name: '电子信息学院', value: 25 }, { name: '自动化学院', value: 17 }, { name: '管理学院', value: 12 }, { name: '理学院', value: 7 }, { name: '其他学院', value: 6 }]
}

// ============================================================
// GET /api/chart-data?months=1-12 — 图表数据接口
// ============================================================
// months 参数格式：
//   - 单个月份：?months=3
//   - 范围：?months=1-6
//   - 逗号分隔：?months=1,3,5
//   不传则默认返回 1-12 月全部数据
// ============================================================
app.get('/api/chart-data', (req, res) => {
  const monthsParam = req.query.months || '1-12'
  let selectedMonths = []

  if (monthsParam.includes('-')) {
    const [start, end] = monthsParam.split('-').map(Number)
    for (let m = start; m <= end; m++) selectedMonths.push(m)
  } else if (monthsParam.includes(',')) {
    selectedMonths = monthsParam.split(',').map(Number)
  } else {
    selectedMonths = [Number(monthsParam)]
  }

  const validMonths = selectedMonths.filter(m => m >= 1 && m <= 12)

  const data = validMonths.map(m => ({
    month: m,
    label: m + '月',
    funding: monthlyCore[m].funding,
    projects: monthlyCore[m].projects,
    users: monthlyCore[m].users,
    rate: monthlyCore[m].rate
  }))

  // 取最后一个选中月的学院分布 / 项目类型（支持按月变化）
  const last = validMonths[validMonths.length - 1] || 12
  const categories = monthlyCategories[last]

  const projectTypes = [
    { name: '纵向项目', value: 40 + Math.floor(last * 1.2) % 15 },
    { name: '横向项目', value: 22 + last % 8 },
    { name: '国际合作', value: 12 + last % 7 },
    { name: '校企合作', value: 8 + last % 5 }
  ]

  res.json({ data, categories, projectTypes })
})

// ============================================================
// GET /api/media-list — 媒体资源列表
// ============================================================
app.get('/api/media-list', (req, res) => {
  res.json({
    images: [
      { title: '学院科研成果分布', date: '2026-05-20' },
      { title: '科研经费趋势图', date: '2026-05-18' },
      { title: '学生画像词云', date: '2026-05-15' }
    ],
    videos: [
      { title: '杭电科研数据教程', duration: '12:30', date: '2026-05-22' },
      { title: '校园AI应用案例', duration: '08:45', date: '2026-05-19' }
    ]
  })
})

// ============================================================
// 启动服务器
// ============================================================
app.listen(3001, () => {
  console.log('Mock API Server running on http://localhost:3001')
})

// ============================================================
// GET /api/weather — 杭州真实天气数据
// 数据来源：Open-Meteo（免费开源，无需 API Key）
// ============================================================
app.get('/api/weather', async (req, res) => {
  try {
    const resp = await fetch(
      'https://api.open-meteo.com/v1/forecast' +
      '?latitude=30.2741&longitude=120.1551' +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
      '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,wind_speed_10m_max' +
      '&timezone=Asia%2FShanghai&forecast_days=7'
    )
    const raw = await resp.json()

    const WMO_CODES = {
      0: '晴天', 1: '大部晴', 2: '多云', 3: '阴天',
      45: '雾', 48: '雾凇', 51: '小毛毛雨', 53: '中毛毛雨', 55: '大毛毛雨',
      61: '小雨', 63: '中雨', 65: '大雨', 71: '小雪', 73: '中雪', 75: '大雪',
      80: '小阵雨', 81: '中阵雨', 82: '大阵雨', 95: '雷暴', 96: '雷暴伴冰雹'
    }

    res.json({
      current: {
        temperature: raw.current.temperature_2m,
        humidity: raw.current.relative_humidity_2m,
        apparentTemp: raw.current.apparent_temperature,
        windSpeed: raw.current.wind_speed_10m,
        weatherCode: raw.current.weather_code,
        weatherDesc: WMO_CODES[raw.current.weather_code] || `未知(${raw.current.weather_code})`
      },
      daily: raw.daily.time.map((date, i) => ({
        date,
        tempMax: raw.daily.temperature_2m_max[i],
        tempMin: raw.daily.temperature_2m_min[i],
        precipProb: raw.daily.precipitation_probability_max[i] ?? 0,
        weatherCode: raw.daily.weather_code[i],
        weatherDesc: WMO_CODES[raw.daily.weather_code[i]] || `未知(${raw.daily.weather_code[i]})`,
        windSpeed: raw.daily.wind_speed_10m_max[i]
      }))
    })
  } catch (e) {
    console.error('真实天气API请求失败，使用备用数据:', e.message)
    res.json({
      current: { temperature: 28, humidity: 65, apparentTemp: 30, windSpeed: 10, weatherCode: 2, weatherDesc: '多云' },
      daily: [
        { date: '2026-06-17', tempMax: 32, tempMin: 24, precipProb: 10, weatherCode: 2, weatherDesc: '多云', windSpeed: 12 },
        { date: '2026-06-18', tempMax: 30, tempMin: 23, precipProb: 40, weatherCode: 61, weatherDesc: '小雨', windSpeed: 15 },
        { date: '2026-06-19', tempMax: 28, tempMin: 22, precipProb: 60, weatherCode: 63, weatherDesc: '中雨', windSpeed: 10 },
        { date: '2026-06-20', tempMax: 29, tempMin: 21, precipProb: 30, weatherCode: 3, weatherDesc: '阴天', windSpeed: 8 },
        { date: '2026-06-21', tempMax: 33, tempMin: 25, precipProb: 5, weatherCode: 0, weatherDesc: '晴天', windSpeed: 6 },
        { date: '2026-06-22', tempMax: 34, tempMin: 26, precipProb: 15, weatherCode: 1, weatherDesc: '大部晴', windSpeed: 7 },
        { date: '2026-06-23', tempMax: 31, tempMin: 24, precipProb: 20, weatherCode: 2, weatherDesc: '多云', windSpeed: 9 }
      ]
    })
  }
})
