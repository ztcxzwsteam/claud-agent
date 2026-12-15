<template>
  <aside class="session-sidebar">
    <div class="sidebar-top">
      <button type="button" class="new-chat-btn" @click="$emit('create')">
        <el-icon><Plus /></el-icon>
        <span>发起新咨询</span>
      </button>

      <div class="search-box">
        <el-icon class="search-icon"><Search /></el-icon>
        <input
          v-model="searchKeyword"
          type="text"
          class="search-input"
          placeholder="搜索历史咨询会话..."
        />
        <button
          v-if="searchKeyword"
          type="button"
          class="clear-search"
          @click="searchKeyword = ''"
          aria-label="清空搜索"
        >
          <el-icon><Close /></el-icon>
        </button>
      </div>
    </div>

    <div class="list-header">
      <span>历史咨询 ({{ filteredSessions.length }})</span>
    </div>

    <div class="session-list">
      <div
        v-for="session in filteredSessions"
        :key="session.id"
        :class="['session-item', { active: currentSessionId === session.id }]"
        @click="$emit('select', session.id)"
      >
        <div class="session-icon">
          <el-icon><ChatDotRound /></el-icon>
        </div>
        <div class="session-meta">
          <div class="session-name" :title="session.name">{{ session.name }}</div>
          <div class="session-sub tabular-nums">
            {{ session.messages.length ? `${session.messages.length} 条记录` : '等待开启提问' }}
          </div>
        </div>
        <button
          v-if="sessions.length > 1 || session.messages.length > 0"
          type="button"
          class="delete-btn"
          title="删除此会话"
          @click.stop="$emit('delete', session.id)"
        >
          <el-icon><Delete /></el-icon>
        </button>
      </div>

      <div v-if="filteredSessions.length === 0" class="no-session-tip">
        未找到匹配“{{ searchKeyword }}”的会话
      </div>
    </div>

    <div class="trust-card">
      <div class="trust-title">
        <el-icon><CircleCheck /></el-icon>
        <span>企业云选服务保障</span>
      </div>
      <div class="trust-grid">
        <div class="trust-pill">7×24h 极速响应</div>
        <div class="trust-pill">L1 语义缓存</div>
        <div class="trust-pill">MCP 越权防护</div>
        <div class="trust-pill">5天无理由退订</div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ChatDotRound, CircleCheck, Close, Delete, Plus, Search } from '@element-plus/icons-vue'
import type { SessionItem } from '@/types/chat'

const props = defineProps<{
  sessions: SessionItem[]
  currentSessionId: string
}>()

defineEmits<{
  (e: 'create'): void
  (e: 'select', id: string): void
  (e: 'delete', id: string): void
}>()

const searchKeyword = ref('')

const filteredSessions = computed(() => {
  const kw = searchKeyword.value.trim().toLowerCase()
  if (!kw) return props.sessions
  return props.sessions.filter(
    (s) =>
      s.name.toLowerCase().includes(kw) ||
      s.messages.some((m) => m.content.toLowerCase().includes(kw))
  )
})
</script>

<style scoped>
.session-sidebar {
  width: 264px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: var(--cm-surface);
  border-right: 1px solid var(--cm-border);
  height: 100%;
  overflow: hidden;
}

.sidebar-top {
  padding: 14px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.new-chat-btn {
  width: 100%;
  height: 40px;
  border: none;
  border-radius: 12px;
  background: var(--cm-primary-gradient);
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  cursor: pointer;
  box-shadow: var(--cm-shadow-orange);
  transition: transform 0.18s ease, filter 0.18s ease;
}

.new-chat-btn:hover {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.new-chat-btn:active {
  transform: translateY(0);
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 10px;
  background: var(--cm-bg);
  border: 1px solid var(--cm-border);
  border-radius: 10px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.search-box:focus-within {
  background: var(--cm-surface);
  border-color: var(--cm-primary-border);
}

.search-icon {
  color: var(--cm-text-muted);
  font-size: 14px;
  margin-right: 7px;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 12.5px;
  color: var(--cm-text-primary);
  min-width: 0;
}

.search-input::placeholder {
  color: var(--cm-text-muted);
}

.clear-search {
  border: none;
  background: transparent;
  color: var(--cm-text-muted);
  cursor: pointer;
  padding: 2px;
  display: grid;
  place-items: center;
}

.clear-search:hover {
  color: var(--cm-text-primary);
}

.list-header {
  padding: 6px 16px 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--cm-text-muted);
  letter-spacing: 0.3px;
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.session-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px;
  border-radius: 12px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.18s ease;
}

.session-item:hover {
  background: var(--cm-surface-hover);
}

.session-item.active {
  background: var(--cm-primary-soft);
  border-color: var(--cm-primary-border);
}

.session-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 9px;
  bottom: 9px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--cm-primary);
}

.session-icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--cm-bg);
  color: var(--cm-text-secondary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 14px;
  transition: all 0.18s ease;
}

.session-item.active .session-icon {
  background: #fff;
  color: var(--cm-primary);
  box-shadow: 0 2px 6px rgba(255, 106, 0, 0.15);
}

.session-meta {
  flex: 1;
  min-width: 0;
}

.session-name {
  font-size: 13px;
  font-weight: 500;
  color: var(--cm-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.session-item.active .session-name {
  font-weight: 600;
  color: #9a3412;
}

.session-sub {
  font-size: 11px;
  color: var(--cm-text-muted);
  margin-top: 1px;
}

.delete-btn {
  opacity: 0;
  border: none;
  background: transparent;
  color: var(--cm-text-muted);
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: grid;
  place-items: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.15s ease;
}

.session-item:hover .delete-btn,
.session-item.active .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: #fee2e2;
  color: #dc2626;
}

.no-session-tip {
  text-align: center;
  padding: 24px 12px;
  font-size: 12px;
  color: var(--cm-text-muted);
}

.trust-card {
  margin: 10px 12px 14px;
  padding: 12px;
  border-radius: 14px;
  background: linear-gradient(145deg, #fff9f5 0%, #f8f6f2 100%);
  border: 1px solid var(--cm-primary-border);
}

.trust-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #9a3412;
  margin-bottom: 8px;
}

.trust-title .el-icon {
  color: var(--cm-primary);
  font-size: 14px;
}

.trust-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.trust-pill {
  font-size: 11px;
  color: var(--cm-text-regular);
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid var(--cm-border);
  border-radius: 7px;
  padding: 4px 6px;
  text-align: center;
  white-space: nowrap;
}
</style>
