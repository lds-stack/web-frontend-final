<template>
  <div class="gallery">

    <div class="gallery-header">
      <h2>校园媒体中心</h2>
      <p class="gallery-subtitle">杭州电子科技大学校园风采与学术资源展示</p>
    </div>

    <div class="gallery-tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-btn', { active: activeTab === tab.key }]"
        @click="activeTab = tab.key"
      >
        <span v-html="tab.icon"></span>
        {{ tab.label }}
      </button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>正在加载数据...</p>
    </div>

    <div v-else class="gallery-grid">

      <div v-if="activeTab === 'image'" class="media-grid">
        <div
          class="media-card"
          v-for="(item, i) in imageList"
          :key="i"
          @click="previewMedia(item)"
        >
          <div class="media-thumb">

            <img v-if="item.src" :src="item.src" :alt="item.title" class="thumb-img" />
            <div v-else class="placeholder-img">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
          </div>
          <div class="media-info">
            <h4>{{ item.title }}</h4>
            <span class="media-date">{{ item.date }}</span>
          </div>
        </div>
      </div>

      <div v-else-if="activeTab === 'video'" class="media-grid">
        <div class="media-card video-card" v-for="(item, i) in videoList" :key="i" @click="playVideo(item)">
          <div class="media-thumb video-thumb">
            <video v-if="item.src" :src="item.src" class="thumb-video" preload="metadata"></video>
            <div v-else class="placeholder-img video-placeholder">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
            </div>

            <div class="play-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            </div>
          </div>
          <div class="media-info">
            <h4>{{ item.title }}</h4>
            <span class="media-date">{{ item.duration }} · {{ item.date }}</span>
          </div>
        </div>
      </div>

      <div v-else class="text-list">
        <div class="text-card" v-for="(item, i) in textList" :key="i" @click="previewText(item)">
          <div class="text-card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </div>
          <div class="text-card-content">
            <h4>{{ item.title }}</h4>
            <p>{{ item.desc }}</p>
            <span class="text-card-date">{{ item.date }}</span>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">

      <div v-if="previewItem" class="modal-overlay" @click.self="previewItem = null">
        <div class="modal-content">

          <button class="modal-close" @click="previewItem = null">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>

          <div v-if="previewItem.isText" class="preview-text">{{ previewItem.content }}</div>
          <video v-else-if="previewItem.isVideo" :src="previewItem.src" class="preview-video" controls autoplay></video>
          <img v-else :src="previewItem.src" :alt="previewItem.title" class="preview-img" />

          <div class="preview-caption">{{ previewItem.title }}</div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { fetchMediaList } from '../api'

const activeTab = ref('image')
const previewItem = ref(null)
const loading = ref(true)

const tabs = [
  { key: 'image', label: '图片', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>' },
  { key: 'video', label: '视频', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>' },
  { key: 'text', label: '文档', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>' }
]

const imageList = ref([])
const videoList = ref([])
const textList = ref([])

async function loadMedia() {
  loading.value = true
  try {
    const res = await fetchMediaList()
    imageList.value = res.images || []
    videoList.value = res.videos || []
    textList.value = res.texts || []
  } catch (e) {
    console.error('获取媒体数据失败，使用本地数据:', e)
    imageList.value = [
      { title: '杭电校园全景', src: '/images/杭电校园全景.jpg', date: '2026-05-20' },
      { title: '下沙校区图书馆', src: '/images/下沙校区图书馆.jpg', date: '2026-05-18' },
      { title: '计算机学院大楼', src: '/images/计算机学院大楼.jpg', date: '2026-05-15' },
      { title: '校园樱花大道', src: '/images/校园樱花大道.jpg', date: '2026-05-12' },
      { title: '体育馆外景', src: '/images/体育馆外景.jpg', date: '2026-05-10' },
      { title: '月雅湖风光', src: '/images/月雅湖风光.jpg', date: '2026-05-08' }
    ]
    videoList.value = [
      { title: '杭电宣传片', src: '/videos/杭电宣传片.mp4', duration: '04:30', date: '2026-05-22' },
      { title: '愿此去繁花似锦', src: '/videos/愿此去繁花似锦.mp4', duration: '03:00', date: '2026-05-19' },
      { title: '杭电风景', src: '/videos/杭电风景.mp4', duration: '02:00', date: '2026-05-16' },
      { title: '杭电毕业视频', src: '/videos/杭电毕业视频.mp4', duration: '05:00', date: '2026-05-13' }
    ]
    textList.value = [
      { title: '杭电「十四五」规划中期报告', desc: '点击查看完整报告内容', date: '2026-05-18', content: '（API离线，数据暂不可用）' }
    ]
  }
  loading.value = false
}

function previewMedia(item) {
  previewItem.value = item
}

function playVideo(item) {
  if (item.src) {
    previewItem.value = { ...item, isVideo: true }
  }
}

function previewText(item) {
  if (item.content) {
    previewItem.value = { ...item, isText: true }
  }
}

onMounted(loadMedia)
</script>

<style scoped>
.gallery {
  animation: fadeIn 0.5s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.gallery-header {
  margin-bottom: 24px;
}

.gallery-header h2 {
  font-size: 24px;
  font-weight: 700;
}

.gallery-subtitle {
  color: var(--text-muted);
  font-size: 14px;
  margin-top: 4px;
}

.gallery-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 12px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-muted);
  font-size: 14px;
  cursor: pointer;
  transition: all var(--transition);
}

.tab-btn:hover {
  background: rgba(99,102,241,0.08);
  color: var(--text);
}

.tab-btn.active {
  background: rgba(99,102,241,0.15);
  border-color: var(--primary);
  color: var(--primary-light);
  font-weight: 600;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

.media-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  cursor: pointer;
  transition: all var(--transition);
}

.media-card:hover {
  transform: translateY(-4px);
  border-color: var(--primary);
  box-shadow: 0 8px 24px rgba(99,102,241,0.15);
}

.media-thumb {
  height: 180px;
  overflow: hidden;
  position: relative;
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placeholder-img {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(196,18,48,0.1), rgba(245,166,35,0.1));
  color: var(--text-muted);
}

.play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.media-card:hover .play-icon {
  transform: translate(-50%, -50%) scale(1.1);
}

.media-info {
  padding: 14px 16px;
}

.media-info h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.media-date {
  font-size: 12px;
  color: var(--text-muted);
}

.text-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.text-card {
  display: flex;
  gap: 16px;
  padding: 20px;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: all var(--transition);
  cursor: pointer;
}

.text-card:hover {
  border-color: var(--primary);
  transform: translateX(4px);
}

.text-card-icon {
  color: var(--primary-light);
  flex-shrink: 0;
  margin-top: 2px;
}

.text-card-content h4 {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 6px;
}

.text-card-content p {
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
  margin-bottom: 8px;
}

.text-card-date {
  font-size: 12px;
  color: var(--text-muted);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.modal-content {
  position: relative;
  max-width: 80vw;
  max-height: 80vh;
  text-align: center;
}

.modal-close {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.modal-close:hover {
  opacity: 1;
}

.preview-img {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 12px;
}

.preview-video {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 12px;
}

.preview-text {
  max-width: 700px;
  max-height: 70vh;
  overflow-y: auto;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 28px;
  text-align: left;
  font-size: 14px;
  line-height: 1.9;
  color: var(--text-muted);
  white-space: pre-wrap;
}

.thumb-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-caption {
  color: var(--text);
  margin-top: 16px;
  font-size: 16px;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: var(--text-muted);
}
.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 16px;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .media-grid {
    grid-template-columns: 1fr;
  }

  .modal-content {
    max-width: 95vw;
  }
}
</style>
