// ============================================================
// API 层 — 封装所有后端请求与 AI 模型配置
// ============================================================
// 职责：
//   1. 创建 Axios 实例，统一 baseURL 和超时时间
//   2. 封装业务 API（chart-data, media-list）
//   3. 管理多个 AI 大模型提供商（Qwen / DeepSeek / Kimi）
//   4. 处理 API Key 的本地存储与读取
// ============================================================

import axios from 'axios'

// ============================================================
// 创建 Axios 实例
// baseURL: '/api' → Vite 开发服务器会代理到 http://localhost:3001
// 配置见 vite.config.js 的 proxy 设置
// ============================================================
const request = axios.create({
  baseURL: '/api',
  timeout: 60000        // 60 秒超时
})

// 响应拦截器：自动提取 response.data，简化调用方代码
// 调用方直接得到数据，不需要每次都 res.data
request.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// ============================================================
// 业务 API — 调用 Mock 服务器
// ============================================================

// 获取图表数据（科研经费、项目数、学院分布、项目类型）
// months 参数：'1-6'、'3'、'1,3,5'，不传则返回全部
export function fetchChartData(months) {
  const params = months ? { months } : {}
  return request.get('/chart-data', { params })
}

// 获取媒体列表（图片、视频）
export function fetchMediaList() {
  return request.get('/media-list')
}

// 获取杭州实时天气数据（来源于 Open-Meteo 真实气象数据）
export function fetchWeatherData() {
  return request.get('/weather')
}

// ============================================================
// AI 大模型提供商配置
// ============================================================
// 每个提供商需要：
//   - name：显示名称
//   - desc：简要说明
//   - endpoint：API 请求地址（OpenAI 兼容格式）
//   - model：模型名称
//   - docs：获取 API Key 的文档链接
//   - apiKeyLabel：配置页面的标签文字
// ============================================================
const providers = {
  qwen: {
    name: '通义千问 Qwen',
    desc: '阿里云 · 免费额度',
    endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    model: 'qwen-turbo',
    docs: 'https://bailian.console.aliyun.com/',
    apiKeyLabel: '通义千问 API Key'
  },
  deepseek: {
    name: 'DeepSeek',
    desc: '需付费充值',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    docs: 'https://platform.deepseek.com/',
    apiKeyLabel: 'DeepSeek API Key'
  },
  moonshot: {
    name: 'Kimi (Moonshot)',
    desc: '注册送 15M tokens',
    endpoint: 'https://api.moonshot.cn/v1/chat/completions',
    model: 'moonshot-v1-8k',
    docs: 'https://platform.moonshot.cn/console/api-keys',
    apiKeyLabel: 'Moonshot API Key'
  }
}

// localStorage 存储键名
const STORAGE_KEY = 'ai_provider'           // 存储当前选中的提供商 key
const API_KEY_PREFIX = 'ai_api_key_'        // 前缀 + 提供商 key = 存储键

// 从 localStorage 读取上次选择的提供商，默认为 qwen
function getStoredProvider() {
  return localStorage.getItem(STORAGE_KEY) || 'qwen'
}

// 读取指定提供商的 API Key
// 优先从 localStorage 读取，其次从环境变量读取（vite 的 import.meta.env）
function getApiKey(provider) {
  return localStorage.getItem(API_KEY_PREFIX + provider)
    || import.meta.env[`VITE_${provider.toUpperCase()}_API_KEY`]
    || ''
}

// ============================================================
// 导出供 Chat 页面使用的函数
// ============================================================

// 获取所有提供商配置
export function getProviders() {
  return providers
}

// 获取当前选中的提供商 key
export function getCurrentProvider() {
  const key = getStoredProvider()
  return providers[key] ? key : 'qwen'
}

// 切换当前提供商（用户选择后调用）
export function setProvider(provider) {
  localStorage.setItem(STORAGE_KEY, provider)
}

// 保存指定提供商的 API Key
export function setApiKey(provider, key) {
  localStorage.setItem(API_KEY_PREFIX + provider, key)
}

// ============================================================
// 发送聊天消息 — 调用 AI 大模型
// 遵循 OpenAI Chat Completions API 格式
// ============================================================
export async function chatSend(messages) {
  const providerKey = getStoredProvider()     // 当前选择的提供商
  const provider = providers[providerKey]
  if (!provider) throw new Error('未知的 AI 提供商')

  const apiKey = getApiKey(providerKey)       // 获取 API Key
  if (!apiKey) {
    throw new Error(`请先设置 ${provider.name} 的 API 密钥`)
  }

  // system prompt：给 AI 设定角色和行为规范
  const systemPrompt = {
    role: 'system',
    content: '你是一个专业的数据分析助手，擅长数据分析、图表解读和可视化建议。用中文回答，保持专业简洁。'
  }

  // 直接调用大模型的 API（OpenAI 兼容接口）
  const res = await axios.post(provider.endpoint, {
    model: provider.model,                    // 模型名称
    messages: [systemPrompt, ...messages],    // 消息列表：system + 历史对话
    temperature: 0.7,                         // 生成随机性（0-2，越高越有创意）
    max_tokens: 2048                          // 最大回复 token 数
  }, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,    // 认证头
      'Content-Type': 'application/json'
    },
    timeout: 120000                           // 120 秒超时（大模型响应较慢）
  })

  // 提取 AI 的回复文本
  return res.data.choices[0].message.content
}

// ============================================================
// 便捷函数：获取当前提供商已保存的 API Key
// 用于 Chat 页面初始化时回填输入框
// ============================================================
export function getProviderApiKey() {
  const key = getStoredProvider()
  return getApiKey(key)
}
