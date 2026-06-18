<template>
  <div class="chat-page">

    <div class="chat-header">
      <div class="header-left">
        <h2>AI 智能对话</h2>
        <p class="chat-subtitle">与 AI 助手交流，获取数据分析与智能建议</p>
      </div>

      <button class="settings-btn" @click="showSettings = true" title="API 设置">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
      </button>
    </div>

    <div class="chat-container" ref="chatContainer">

      <div class="welcome" v-if="messages.length === 0">
        <div class="welcome-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4z"/></svg>
        </div>
        <h3>杭电 AI 助手</h3>
        <p>当前模型：<strong>{{ currentProviderName }}</strong> | 点击右上角设置</p>
      </div>

      <ChatMessage
        v-for="(msg, i) in messages"
        :key="i"
        :role="msg.role"
        :content="msg.content"
        :type="msg.type || 'text'"
        :time="msg.time"
        :is-loading="msg.isLoading"
      />
    </div>

    <div class="chat-input-bar">
      <div class="input-wrapper">

        <textarea
          v-model="inputText"
          @keydown.enter.prevent="sendMessage"
          placeholder="输入您的问题..."
          rows="1"
          ref="inputRef"
        ></textarea>

        <button class="send-btn" @click="sendMessage" :disabled="!inputText.trim() || loading">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
    </div>

    <Teleport to="body">

      <div v-if="showSettings" class="modal-overlay" @click.self="showSettings = false">
        <div class="settings-modal">
          <h3>AI 模型设置</h3>

          <div class="provider-list">

            <label
              v-for="(p, key) in providers"
              :key="key"
              :class="['provider-option', { active: selectedProvider === key }]"
            >

              <input type="radio" :value="key" v-model="selectedProvider" @change="onProviderChange" />
              <div class="provider-info">
                <span class="provider-name">{{ p.name }}</span>
                <span class="provider-desc">{{ p.desc }}</span>
              </div>

              <span class="provider-check" v-if="selectedProvider === key">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </span>
            </label>
          </div>

          <p class="settings-desc">
            从 <a :href="currentProviderDoc" target="_blank">{{ currentProviderName }}</a> 获取 API 密钥
          </p>

          <div class="input-group">
            <input
              v-model="apiKeyInput"
              type="password"
              placeholder="输入 API 密钥..."
              class="api-key-input"
            />
            <button class="save-btn" @click="saveApiKey">保存</button>
          </div>

          <p class="settings-hint" v-if="apiKeySaved">密钥已保存</p>
          <button class="close-btn" @click="showSettings = false">关闭</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import ChatMessage from '../components/ChatMessage.vue'

import {
  chatSend, setApiKey, setProvider,
  getProviders, getCurrentProvider, getProviderApiKey
} from '../api'

const messages = ref([])
const inputText = ref('')
const loading = ref(false)
const chatContainer = ref(null)
const inputRef = ref(null)
const showSettings = ref(false)
const apiKeyInput = ref('')
const apiKeySaved = ref(false)
const selectedProvider = ref(getCurrentProvider())

const providers = getProviders()

const currentProviderName = computed(() => providers[selectedProvider.value]?.name || '通义千问 Qwen')

const currentProviderDoc = computed(() => providers[selectedProvider.value]?.docs || '#')

function getTime() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {

  const saved = getProviderApiKey()
  if (saved) {
    apiKeyInput.value = saved
  }
  inputRef.value?.focus()
})

function onProviderChange() {
  setProvider(selectedProvider.value)
  apiKeyInput.value = getProviderApiKey() || ''
  apiKeySaved.value = false
}

function saveApiKey() {
  const key = apiKeyInput.value.trim()
  if (!key) return
  setApiKey(selectedProvider.value, key)
  apiKeySaved.value = true
  setTimeout(() => { showSettings.value = false; apiKeySaved.value = false }, 1000)
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || loading.value) return

  messages.value.push({
    role: 'user',
    content: text,
    type: 'text',
    time: getTime()
  })

  inputText.value = ''
  loading.value = true

  const loadingMsg = {
    role: 'assistant',
    content: '',
    isLoading: true,
    time: getTime()
  }
  messages.value.push(loadingMsg)
  scrollToBottom()

  try {

    const history = messages.value
      .filter(m => !m.isLoading && m.type === 'text' && m.role === 'user')
      .slice(-6)
      .map(m => ({ role: m.role, content: m.content }))

    const reply = await chatSend(history)

    messages.value.pop()
    messages.value.push({
      role: 'assistant',
      content: reply,
      type: 'text',
      time: getTime()
    })
  } catch (e) {

    messages.value.pop()

    const status = e.response?.status
    let hint = ''
    if (status === 402) {
      hint = '账户余额不足，请充值后继续使用。'
    } else if (status === 401 || status === 403) {
      hint = 'API 密钥无效，请检查是否正确。'
    } else {
      hint = `请求失败: ${e.message}`
    }

    messages.value.push({
      role: 'assistant',
      content: `**请求失败**\n\n${hint}\n\n点击右上角齿轮图标检查和设置 API 密钥。`,
      type: 'text',
      time: getTime()
    })
  }

  loading.value = false
  scrollToBottom()
}

function scrollToBottom() {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}
</script>

<style scoped>

.chat-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px);
  max-width: 900px;
  margin: 0 auto;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.header-left h2 {
  font-size: 24px;
  font-weight: 700;
}

.chat-subtitle {
  color: var(--text-muted);
  font-size: 14px;
  margin-top: 4px;
}

.settings-btn {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition);
  flex-shrink: 0;
}

.settings-btn:hover {
  border-color: var(--primary);
  color: var(--primary-light);
}

.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px 0;
}

.welcome {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-muted);
}

.welcome-icon {
  color: var(--primary-light);
  margin-bottom: 16px;
  opacity: 0.6;
}

.welcome h3 {
  font-size: 20px;
  color: var(--text);
  margin-bottom: 8px;
}

.welcome p {
  font-size: 14px;
}

.chat-input-bar {
  padding: 16px 0;
  border-top: 1px solid var(--border);
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 8px 8px 8px 16px;
  transition: border-color var(--transition);
}

.input-wrapper:focus-within {
  border-color: var(--primary);
}

textarea {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  max-height: 120px;
  font-family: inherit;
}

textarea::placeholder {
  color: var(--text-muted);
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition);
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  box-shadow: 0 4px 16px rgba(196,18,48,0.4);
  transform: scale(1.05);
}

.send-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.settings-modal {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 32px;
  width: 440px;
  max-width: 90vw;
  text-align: center;
}

.settings-modal h3 {
  font-size: 18px;
  margin-bottom: 16px;
}

.provider-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.provider-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 10px;
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all var(--transition);
  text-align: left;
}

.provider-option:hover {
  border-color: var(--text-muted);
}

.provider-option.active {
  border-color: var(--primary);
  background: rgba(99,102,241,0.08);
}

.provider-option input {
  display: none;
}

.provider-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.provider-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.provider-desc {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 2px;
}

.provider-check {
  color: var(--primary-light);
}

.settings-desc {
  color: var(--text-muted);
  font-size: 13px;
  margin-bottom: 16px;
}

.settings-desc a {
  color: var(--primary-light);
}

.input-group {
  display: flex;
  gap: 8px;
}

.api-key-input {
  flex: 1;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 13px;
  outline: none;
}

.api-key-input:focus {
  border-color: var(--primary);
}

.save-btn {
  padding: 10px 20px;
  border-radius: 8px;
  border: none;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.save-btn:hover {
  box-shadow: 0 4px 16px rgba(99,102,241,0.4);
}

.settings-hint {
  color: var(--success);
  font-size: 13px;
  margin-top: 12px;
}

.close-btn {
  margin-top: 16px;
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 13px;
}

.close-btn:hover {
  color: var(--text);
}

@media (max-width: 768px) {
  .chat-page {
    height: calc(100vh - 32px);
  }
}
</style>
