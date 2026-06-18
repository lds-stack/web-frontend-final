import axios from 'axios'

const request = axios.create({
  baseURL: '/api',
  timeout: 60000
})

request.interceptors.response.use(
  response => response.data,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

export function fetchChartData() {
  return request.get('/chart-data')
}

export function fetchMediaList() {
  return request.get('/media-list')
}

// 获取杭州实时天气数据（来源于 Open-Meteo 真实气象数据）
export function fetchWeatherData() {
  return request.get('/weather')
}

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

const STORAGE_KEY = 'ai_provider'
const API_KEY_PREFIX = 'ai_api_key_'

function getStoredProvider() {
  return localStorage.getItem(STORAGE_KEY) || 'qwen'
}

function getApiKey(provider) {
  return localStorage.getItem(API_KEY_PREFIX + provider)
    || import.meta.env[`VITE_${provider.toUpperCase()}_API_KEY`]
    || ''
}

export function getProviders() {
  return providers
}

export function getCurrentProvider() {
  const key = getStoredProvider()
  return providers[key] ? key : 'qwen'
}

export function setProvider(provider) {
  localStorage.setItem(STORAGE_KEY, provider)
}

export function setApiKey(provider, key) {
  localStorage.setItem(API_KEY_PREFIX + provider, key)
}

export async function chatSend(messages) {
  const providerKey = getStoredProvider()
  const provider = providers[providerKey]
  if (!provider) throw new Error('未知的 AI 提供商')

  const apiKey = getApiKey(providerKey)
  if (!apiKey) {
    throw new Error(`请先设置 ${provider.name} 的 API 密钥`)
  }

  const systemPrompt = {
    role: 'system',
    content: '你是一个专业的数据分析助手，擅长数据分析、图表解读和可视化建议。用中文回答，保持专业简洁。'
  }

  const res = await axios.post(provider.endpoint, {
    model: provider.model,
    messages: [systemPrompt, ...messages],
    temperature: 0.7,
    max_tokens: 2048
  }, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    timeout: 120000
  })

  return res.data.choices[0].message.content
}

export function getProviderApiKey() {
  const key = getStoredProvider()
  return getApiKey(key)
}
