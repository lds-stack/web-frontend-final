<template>

  <router-link to="/" class="logo">

    <div class="logo-icon">
      <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="#C41230"/>
        <text x="20" y="26" font-size="16" font-family="serif" font-weight="bold" fill="white" text-anchor="middle">杭</text>
      </svg>
    </div>

    <div class="logo-text">
      <span class="logo-title">杭电智数</span>
      <span class="logo-subtitle">HDU · AI Data Platform</span>
    </div>
  </router-link>
</template>

<style scoped>

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 4px 24px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
  text-decoration: none;
}

.logo-icon {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.logo-icon svg {
  width: 100%;
  height: 100%;
}

.logo-text {
  display: flex;
  flex-direction: column;
}

.logo-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 1px;
}

.logo-subtitle {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
</style>
