<!-- =============================================================
  ChatMessage 组件 — AI 对话消息气泡
  =============================================================
  功能：
    - 根据 role（user/assistant）渲染不同的样式和头像
    - 支持纯文本（Markdown 渲染）、图片、视频三种消息类型
    - 加载状态显示"点点点"动画
  知识点：
    - defineProps：接收父组件传来的属性
    - computed 计算属性：将 Markdown 文本转为 HTML
    - CSS 动画：关键帧 @keyframes 实现打字指示器效果
  ============================================================= -->

<template>
  <!--
    :class 动态绑定：
      - role：决定是用户消息（右侧）还是 AI 消息（左侧）
      - loading：加载状态样式
  -->
  <div class="message" :class="[role, { loading: isLoading }]">
    <!-- 头像区域：不同 role 显示不同 SVG 图标 -->
    <div class="avatar">
      <!-- AI 头像：机器人图标 -->
      <svg v-if="role === 'assistant'" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/><path d="M16 14H8a4 4 0 0 0-4 4v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4z"/></svg>
      <!-- 用户头像：人物图标 -->
      <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
    </div>

    <!-- 消息气泡 -->
    <div class="bubble">
      <!-- 加载状态：三个点的跳动动画 -->
      <div class="message-content" v-if="isLoading">
        <span class="dots"><span>.</span><span>.</span><span>.</span></span>
      </div>

      <!-- 图片类型消息 -->
      <div class="message-content" v-else-if="type === 'image'">
        <img :src="content" alt="AI generated" class="msg-image" @click="previewImage" />
      </div>

      <!-- 视频类型消息 -->
      <div class="message-content" v-else-if="type === 'video'">
        <video :src="content" controls class="msg-video"></video>
      </div>

      <!-- 文本类型消息：渲染为 Markdown HTML -->
      <div class="message-content markdown-body" v-else v-html="renderedContent"></div>

      <!-- 消息时间 -->
      <div class="message-time" v-if="time">{{ time }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// =============================================================
// defineProps：声明组件接收的属性（无需 import）
// 父组件通过 <ChatMessage :role="..." :content="..." /> 传入
// =============================================================
const props = defineProps({
  role: { type: String, default: 'user' },          // 消息角色：user / assistant
  content: { type: String, default: '' },           // 消息内容（文本/URL）
  type: { type: String, default: 'text' },          // 消息类型：text / image / video
  time: { type: String, default: '' },              // 发送时间
  isLoading: { type: Boolean, default: false }      // 是否正在加载
})

// =============================================================
// 计算属性：将简单 Markdown 语法转为 HTML
// 替换规则（顺序重要）：
//   1. ```code``` → <pre><code>  代码块
//   2. `code`     → <code>       行内代码
//   3. **text**   → <strong>     加粗
//   4. \n         → <br/>        换行
// =============================================================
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
/* --- 消息行：flex 水平排列 --- */
.message {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  animation: msgIn 0.3s ease;    /* 入场动画：淡入 + 上移 */
}

@keyframes msgIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* 用户消息 → 反转 flex 方向，气泡靠右 */
.message.user {
  flex-direction: row-reverse;
}

/* --- 头像样式 --- */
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

/* --- 气泡样式 --- */
.bubble {
  max-width: 70%;               /* 气泡最大宽度，防止过长 */
}

.message.assistant .bubble {
  order: 1;                     /* AI 消息气泡在左 */
}

.message.user .bubble {
  order: -1;                    /* 用户消息气泡在右 */
}

.message-content {
  padding: 14px 18px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;       /* 长单词自动断行 */
}

/* AI 气泡：卡片风格，左下角小圆角 */
.message.assistant .message-content {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-bottom-left-radius: 4px;
}

/* 用户气泡：渐变色，右下角小圆角 */
.message.user .message-content {
  background: linear-gradient(135deg, var(--primary-dark), #6B0A1A);
  color: white;
  border-bottom-right-radius: 4px;
}

/* --- 图片和视频 --- */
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

/* --- 消息时间 --- */
.message-time {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
  padding: 0 4px;
}

.message.user .message-time {
  text-align: right;
}

/* --- 加载动画：三个点依次跳动 --- */
.dots span {
  animation: blink 1.4s infinite both;    /* infinite = 无限循环 */
  font-size: 24px;
  line-height: 1;
}

.dots span:nth-child(2) { animation-delay: 0.2s; }  /* 第二个点延迟 */
.dots span:nth-child(3) { animation-delay: 0.4s; }  /* 第三个点延迟 */

@keyframes blink {
  0%, 80%, 100% { opacity: 0; }    /* 大部分时间隐藏 */
  40% { opacity: 1; }               /* 短暂显示 */
}

/* --- Markdown 代码块样式 --- */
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

/* --- 移动端适配 --- */
@media (max-width: 768px) {
  .bubble { max-width: 85%; }
}
</style>
