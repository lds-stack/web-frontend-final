<template>

  <div class="app-container">

    <aside class="sidebar">
      <Logo />
      <NavBar />

      <div class="sidebar-footer">
        <div class="version-badge">v2.0.0</div>
      </div>
    </aside>

    <main class="main-content">

      <router-view v-slot="{ Component }">

        <transition name="fade" mode="out-in">

          <component :is="Component" />
        </transition>
      </router-view>
    </main>
  </div>
</template>

<script setup>

import Logo from './components/Logo.vue'
import NavBar from './components/NavBar.vue'
</script>

<style scoped>

.app-container {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 240px;
  background: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 100;
  transition: transform var(--transition);
}

.sidebar-footer {
  margin-top: auto;
  text-align: center;
  padding-top: 16px;
}

.version-badge {
  font-size: 12px;
  color: var(--text-muted);
  background: var(--bg);
  padding: 4px 12px;
  border-radius: 20px;
  display: inline-block;
}

.main-content {
  flex: 1;
  margin-left: 240px;
  padding: 32px;
  min-height: 100vh;
  max-width: 1400px;
}

@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%);
    width: 100%;
    max-width: 280px;
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
    padding: 16px;
  }
}
</style>
