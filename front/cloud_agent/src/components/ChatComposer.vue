<template>
  <div class="composer-dock">
    <!-- 预测快捷提问胶囊 -->
    <div class="chips-rail" aria-label="高频快捷提问">
      <span class="rail-label">猜你想问</span>
      <div class="chips-scroll">
        <button
          v-for="chip in chips"
          :key="chip.query"
          type="button"
          class="suggest-chip"
          :disabled="isLoading"
          @click="$emit('send', chip.query)"
        >
          {{ chip.label }}
        </button>
      </div>
    </div>

    <!-- 一体化圆角输入框 -->
    <div class="composer-box">
      <el-input
        :model-value="modelValue"
        type="textarea"
        :autosize="{ minRows: 2, maxRows: 5 }"
        resize="none"
        class="composer-textarea"
        placeholder="输入您的云选型、账单查询、7天降本或海报生成需求（Enter 发送，Shift + Enter 换行）"
        :disabled="isLoading"
        @update:model-value="$emit('update:modelValue', $event)"
        @keydown.enter.prevent="handleEnter"
      />

      <div class="composer-toolbar">
        <div class="toolbar-left">
          <span class="account-badge">
            <el-icon><User /></el-icon>
            <span>当前身份：{{ currentUserId }}</span>
          </span>
          <span class="shortcut-hint">Enter 发送 · Shift + Enter 换行</span>
        </div>

        <div class="toolbar-right">
          <button
            v-if="modelValue.trim()"
            type="button"
            class="clear-text-btn"
            :disabled="isLoading"
            @click="$emit('update:modelValue', '')"
          >
            清空
          </button>
          <button
            type="button"
            class="send-cta-btn"
            :disabled="!modelValue.trim() || isLoading"
            @click="$emit('send', modelValue)"
          >
            <el-icon v-if="isLoading" class="is-loading"><Loading /></el-icon>
            <el-icon v-else><Position /></el-icon>
            <span>{{ isLoading ? '发送中' : '发送咨询' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Loading, Position, User } from '@element-plus/icons-vue'

const props = defineProps<{
  modelValue: string
  isLoading: boolean
  currentUserId: string
  chips: Array<{ label: string; query: string }>
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void
  (e: 'send', query: string): void
}>()

const handleEnter = (e: KeyboardEvent) => {
  if (e.shiftKey) return
  if (props.modelValue.trim() && !props.isLoading) {
    emit('send', props.modelValue)
  }
}
</script>

<style scoped>
.composer-dock {
  flex-shrink: 0;
  padding: 10px 24px 16px;
  background: linear-gradient(180deg, rgba(246, 245, 242, 0) 0%, #f6f5f2 28%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chips-rail {
  max-width: 1020px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.rail-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--cm-text-muted);
  white-space: nowrap;
}

.chips-scroll {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.chips-scroll::-webkit-scrollbar {
  height: 3px;
}

.suggest-chip {
  flex-shrink: 0;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface);
  color: var(--cm-text-regular);
  font-size: 12px;
  font-weight: 500;
  padding: 4px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.16s ease;
}

.suggest-chip:hover:not(:disabled) {
  border-color: var(--cm-primary-border);
  background: var(--cm-primary-soft);
  color: var(--cm-primary);
}

.suggest-chip:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.composer-box {
  max-width: 1020px;
  width: 100%;
  margin: 0 auto;
  background: var(--cm-surface);
  border: 1.5px solid var(--cm-border);
  border-radius: 18px;
  padding: 10px 14px 10px;
  box-shadow: var(--cm-shadow-md);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.composer-box:focus-within {
  border-color: var(--cm-primary);
  box-shadow:
    0 0 0 3px rgba(255, 106, 0, 0.12),
    var(--cm-shadow-md);
}

.composer-textarea :deep(.el-textarea__inner) {
  border: none !important;
  box-shadow: none !important;
  padding: 2px 0;
  background: transparent;
  font-size: 14px;
  color: var(--cm-text-primary);
  line-height: 1.55;
}

.composer-textarea :deep(.el-textarea__inner::placeholder) {
  color: var(--cm-text-muted);
}

.composer-toolbar {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--cm-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.account-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--cm-text-regular);
  background: var(--cm-bg);
  padding: 3px 9px;
  border-radius: 999px;
}

.shortcut-hint {
  font-size: 11.5px;
  color: var(--cm-text-muted);
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.clear-text-btn {
  border: none;
  background: transparent;
  color: var(--cm-text-secondary);
  font-size: 12px;
  padding: 5px 8px;
  border-radius: 8px;
  cursor: pointer;
}

.clear-text-btn:hover:not(:disabled) {
  background: var(--cm-bg);
  color: var(--cm-text-primary);
}

.send-cta-btn {
  height: 34px;
  padding: 0 16px;
  border: none;
  border-radius: 10px;
  background: var(--cm-primary-gradient);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(255, 106, 0, 0.25);
  transition: transform 0.16s ease, filter 0.16s ease;
}

.send-cta-btn:hover:not(:disabled) {
  filter: brightness(1.05);
  transform: translateY(-1px);
}

.send-cta-btn:disabled {
  background: #e7e5e4;
  color: #a8a29e;
  box-shadow: none;
  cursor: not-allowed;
}

@media (max-width: 780px) {
  .composer-dock {
    padding: 8px 14px 12px;
  }
  .shortcut-hint {
    display: none;
  }
}
</style>
