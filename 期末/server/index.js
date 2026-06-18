import express from 'express'
import cors from 'cors'

const app = express()

app.use(cors())
app.use(express.json())

// ============================================================
// Mock API — 校园数据分析（模拟数据）
// ============================================================
app.post('/api/chat', (req, res) => {
  const { messages } = req.body
  const lastMsg = messages?.[messages.length - 1]?.content || ''

  let reply = ''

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

app.get('/api/chart-data', (req, res) => {
  res.json({
    funding: [85, 92, 108, 95, 120, 135],
    projects: [1200, 1350, 1500, 1280, 1680, 1850],
    categories: [
      { name: '计算机学院', value: 35 },
      { name: '电子信息学院', value: 25 },
      { name: '自动化学院', value: 20 },
      { name: '管理学院', value: 12 },
      { name: '其他学院', value: 8 }
    ],
    projectTypes: [
      { name: '纵向项目', value: 45 },
      { name: '横向项目', value: 25 },
      { name: '国际合作', value: 18 },
      { name: '校企合作', value: 12 }
    ]
  })
})

app.get('/api/media-list', (req, res) => {
  res.json({
    images: [
      { title: '杭电校园全景', src: '/images/杭电校园全景.jpg', date: '2026-05-20' },
      { title: '下沙校区图书馆', src: '/images/下沙校区图书馆.jpg', date: '2026-05-18' },
      { title: '计算机学院大楼', src: '/images/计算机学院大楼.jpg', date: '2026-05-15' },
      { title: '校园樱花大道', src: '/images/校园樱花大道.jpg', date: '2026-05-12' },
      { title: '体育馆外景', src: '/images/体育馆外景.jpg', date: '2026-05-10' },
      { title: '月雅湖风光', src: '/images/月雅湖风光.jpg', date: '2026-05-08' }
    ],
    videos: [
      { title: '杭电宣传片', src: '/videos/杭电宣传片.mp4', duration: '04:30', date: '2026-05-22' },
      { title: '愿此去繁花似锦', src: '/videos/愿此去繁花似锦.mp4', duration: '03:00', date: '2026-05-19' },
      { title: '杭电风景', src: '/videos/杭电风景.mp4', duration: '02:00', date: '2026-05-16' },
      { title: '杭电毕业视频', src: '/videos/杭电毕业视频.mp4', duration: '05:00', date: '2026-05-13' }
    ],
    texts: [
      {
        title: '杭电「十四五」规划中期报告',
        desc: '点击查看完整报告内容',
        date: '2026-05-18',
        content: '杭州电子科技大学"十四五"事业发展规划中期评估报告核心内容...'
      },
      {
        title: '2026年科研工作报告',
        desc: '全面总结年度科研成果，涵盖论文发表、项目立项、产学研合作等核心指标。',
        date: '2026-05-25',
        content: '2026年科研工作报告核心内容...'
      },
      {
        title: 'AI 赋能智慧校园建设方案',
        desc: '探讨大语言模型在校园信息化、智能教学与科研辅助中的创新应用。',
        date: '2026-05-22',
        content: 'AI赋能智慧校园建设方案核心内容...'
      }
    ]
  })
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

app.listen(3001, () => {
  console.log('Mock API Server running on http://localhost:3001')
  console.log('  /api/chat → 模拟AI对话')
  console.log('  /api/chart-data → 校园图表数据')
  console.log('  /api/media-list → 媒体资源')
  console.log('  /api/weather → Open-Meteo 真实天气')
})
