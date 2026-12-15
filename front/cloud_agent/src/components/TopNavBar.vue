<template>
  <header class="top-navbar">
    <div class="nav-left">
      <button
        type="button"
        class="icon-toggle-btn"
        :title="showLeftSidebar ? '收起会话栏' : '展开会话栏'"
        @click="$emit('toggle-left')"
      >
        <el-icon><Fold v-if="showLeftSidebar" /><Expand v-else /></el-icon>
      </button>

      <div class="brand-lockup" @click="$emit('select-category', 'all')">
        <div class="brand-emblem" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="10" fill="url(#cmBrandGrad)" />
            <path
              d="M10 17.5C10 14.4624 12.4624 12 15.5 12C17.9977 12 20.1066 13.6645 20.7752 15.9441C22.5877 16.2905 23.9583 17.8825 23.9583 19.7917C23.9583 21.9547 22.2047 23.7083 20.0417 23.7083H11.8333C9.71624 23.7083 8 21.9921 8 19.875C8 18.8886 8.37282 17.9891 8.98542 17.3095"
              stroke="white"
              stroke-width="2"
              stroke-linecap="round"
            />
            <path
              d="M15.5 8.5V10.5M20.5 10L19 11.5M10.5 10L12 11.5"
              stroke="white"
              stroke-width="1.8"
              stroke-linecap="round"
            />
            <defs>
              <linearGradient id="cmBrandGrad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FF7A18" />
                <stop offset="1" stop-color="#FF5000" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div class="brand-text">
          <div class="brand-title-row">
            <span class="brand-name">CloudMall</span>
            <span class="brand-sub">云选智能客服</span>
          </div>
          <div class="brand-status">
            <span class="status-dot"></span>
            <span>AI 多智能体导购在线 · 7×24h 极速响应</span>
          </div>
        </div>
      </div>
    </div>

    <nav class="nav-categories" aria-label="服务分类导航">
      <button
        v-for="cat in categories"
        :key="cat.key"
        type="button"
        :class="['cat-pill', { active: activeCategory === cat.key }]"
        @click="$emit('select-category', cat.key)"
      >
        {{ cat.label }}
      </button>
    </nav>

    <div class="nav-right">
      <button
        type="button"
        class="approval-pill-btn"
        :class="{ 'has-pending': pendingApprovalsCount > 0 }"
        @click="$emit('open-approvals')"
      >
        <el-icon><Bell /></el-icon>
        <span>待审批提案</span>
        <span class="approval-badge tabular-nums">{{ pendingApprovalsCount }}</span>
      </button>

      <el-dropdown trigger="click" @command="onSelectUser">
        <button type="button" class="user-chip">
          <span class="user-dot">{{ userInitial }}</span>
          <span class="user-id">{{ currentUserId }}</span>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="u in users"
              :key="u.id"
              :command="u.id"
              :disabled="u.id === currentUserId"
            >
              <span class="dropdown-user-row">
                <el-icon v-if="u.id === currentUserId"><Check /></el-icon>
                <el-icon v-else><User /></el-icon>
                <span>{{ u.label }}</span>
              </span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <button
        type="button"
        class="icon-toggle-btn"
        :title="showRightPanel ? '收起云购服务栏' : '展开云购服务栏'"
        @click="$emit('toggle-right')"
      >
        <el-icon><ShoppingBag /></el-icon>
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Bell, Check, Expand, Fold, ShoppingBag, User } from '@element-plus/icons-vue'
import type { ServiceCategory, ServiceCategoryKey } from '@/types/chat'

const props = defineProps<{
  categories: ServiceCategory[]
  activeCategory: ServiceCategoryKey
  currentUserId: string
  users: Array<{ id: string; label: string }>
  pendingApprovalsCount: number
  showLeftSidebar: boolean
  showRightPanel: boolean
}>()

const emit = defineEmits<{
  (e: 'select-category', category: ServiceCategoryKey): void
  (e: 'change-user', userId: string): void
  (e: 'toggle-left'): void
  (e: 'toggle-right'): void
  (e: 'open-approvals'): void
}>()

const userInitial = computed(() => props.currentUserId.slice(-2).toUpperCase())

const onSelectUser = (cmd: string) => {
  emit('change-user', cmd)
}
</script>

<style scoped>
.top-navbar {
  height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 18px;
  background: var(--cm-surface-glass);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--cm-border);
  z-index: 20;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.icon-toggle-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface);
  color: var(--cm-text-regular);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.icon-toggle-btn:hover {
  border-color: var(--cm-primary-border);
  color: var(--cm-primary);
  background: var(--cm-primary-soft);
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  min-width: 0;
}

.brand-emblem {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
}

.brand-emblem svg {
  width: 100%;
  height: 100%;
  display: block;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-title-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.brand-name {
  font-size: 16px;
  font-weight: 800;
  color: var(--cm-text-primary);
  letter-spacing: -0.3px;
}

.brand-sub {
  font-size: 12px;
  font-weight: 600;
  color: var(--cm-primary);
  background: var(--cm-primary-soft);
  padding: 1px 7px;
  border-radius: 999px;
}

.brand-status {
  margin-top: 2px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: var(--cm-text-secondary);
  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--cm-emerald);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
  animation: pulseDot 2s infinite;
}

@keyframes pulseDot {
  0%,
  100% {
    box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.22);
  }
  50% {
    box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.08);
  }
}

.nav-categories {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: var(--cm-bg);
  border: 1px solid var(--cm-border);
  border-radius: 999px;
  overflow-x: auto;
}

.cat-pill {
  border: none;
  background: transparent;
  color: var(--cm-text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  padding: 6px 13px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.cat-pill:hover {
  color: var(--cm-text-primary);
  background: rgba(255, 255, 255, 0.7);
}

.cat-pill.active {
  background: var(--cm-surface);
  color: var(--cm-primary);
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(28, 25, 23, 0.06);
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.approval-pill-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface);
  color: var(--cm-text-regular);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.approval-pill-btn:hover {
  border-color: var(--cm-primary-border);
  background: var(--cm-primary-soft);
  color: var(--cm-primary);
}

.approval-pill-btn.has-pending {
  border-color: #fde68a;
  background: #fffbeb;
  color: #b45309;
}

.approval-badge {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--cm-bg-subtle);
  color: var(--cm-text-secondary);
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.approval-pill-btn.has-pending .approval-badge {
  background: var(--cm-primary);
  color: #fff;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 11px 0 5px;
  border-radius: 999px;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface);
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-chip:hover {
  border-color: var(--cm-primary-border);
}

.user-dot {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--cm-dark);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  display: grid;
  place-items: center;
}

.user-id {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--cm-text-primary);
}

.dropdown-user-row {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

@media (max-width: 1080px) {
  .brand-status {
    display: none;
  }
  .nav-categories {
    display: none;
  }
}

@media (max-width: 680px) {
  .approval-pill-btn span:not(.approval-badge) {
    display: none;
  }
  .brand-sub {
    display: none;
  }
}
</style>
