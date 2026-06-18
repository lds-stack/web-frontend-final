<template>

  <div class="message" :class="[role, { loading: isLoading }]">

    <div class="avatar">

      <svg v-if="role === 'assistant'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4z"/></svg>

      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    </div>

    <div class="bubble">

      <div class="message-content" v-if="isLoading">
        <span class="dots"><span>.</span><span>.</span><span>.</span></span>
      </div>

      <div class="message-content" v-else-if="type === 'image'">
        <img :src="content" alt="AI generated" class="msg-image" @click="previewImage" />
      </div>

      <div class="message-content" v-else-if="type === 'video'">
        <video :src="content" controls class="msg-video"></video>
      </div>

      <div class="message-content markdown-body" v-else v-html="renderedContent"></div>

      <div class="message-time" v-if="time">{{ time }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  role: { type: String, default: 'user' },
  content: { type: String, default: '' },
  type: { type: String, default: 'text' },
  time: { type: String, default: '' },
  isLoading: { type: Boolean, default: false }
})

const renderedContent = computed(() => {
  return props.content
    .replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code class="language-$1">$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>')
})

// 图片预览：新窗口打开大图
function previewImage() {
  window.open(props.content, '_blank')
}
</script>

<style scoped>

.message {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  animation: msgIn 0.3s ease;
}

@keyframes msgIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.message.user {
  flex-direction: row-reverse;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.message.assistant .avatar {
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
}

.message.user .avatar {
  background: var(--accent);
  color: white;
}

.bubble {
  max-width: 70%;
}

.message.assistant .bubble {
  order: 1;
}

.message.user .bubble {
  order: -1;
}

.message-content {
  padding: 14px 18px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
}

.message.assistant .message-content {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-bottom-left-radius: 4px;
}

.message.user .message-content {
  background: linear-gradient(135deg, var(--primary-dark), #6B0A1A);
  color: white;
  border-bottom-right-radius: 4px;
}

.msg-image {
  max-width: 300px;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s;
}

.msg-image:hover {
  transform: scale(1.02);
}

.msg-video {
  max-width: 100%;
  max-height: 300px;
  border-radius: 12px;
}

.message-time {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
  padding: 0 4px;
}

.message.user .message-time {
  text-align: right;
}

.dots span {
  animation: blink 1.4s infinite both;
  font-size: 24px;
  line-height: 1;
}

.dots span:nth-child(2) { animation-delay: 0.2s; }
.dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes blink {
  0%, 80%, 100% { opacity: 0; }
  40% { opacity: 1; }
}

.markdown-body :deep(pre) {
  background: #0f172a;
  padding: 14px;
  border-radius: 8px;
  overflow-x: auto;
  margin: 8px 0;
  border: 1px solid var(--border);
}

.markdown-body :deep(code) {
  font-family: 'Consolas', 'Monaco', monospace;
  font-size: 13px;
}

.markdown-body :deep(pre code) {
  background: transparent;
  padding: 0;
  color: #e2e8f0;
}

.markdown-body :deep(.token) { color: #e2e8f0; }

@media (max-width: 768px) {
  .bubble { max-width: 85%; }
}
</style>
