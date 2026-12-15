<template>
  <div :class="['message-row', msg.role]">
    <div :class="['msg-avatar', msg.role === 'user' ? 'user-avatar' : 'ai-avatar']">
      <template v-if="msg.role === 'user'">U</template>
      <template v-else>
        <el-icon><Service /></el-icon>
      </template>
    </div>

    <div class="bubble-col">
      <!-- 助理消息顶部元信息栏 -->
      <div v-if="msg.role === 'assistant'" class="msg-meta-bar">
        <div class="meta-left">
          <span class="ai-name-tag">CloudMall AI 顾问</span>
          <span v-if="msg.traceId" class="trace-chip" :title="msg.traceId">
            #{{ msg.traceId.slice(0, 8) }}
          </span>
        </div>
        <button
          v-if="msg.content && !msg.streaming"
          type="button"
          class="copy-btn"
          @click="copyAnswer"
        >
          <el-icon><Check v-if="copied" /><CopyDocument v-else /></el-icon>
          <span>{{ copied ? '已复制' : '复制回答' }}</span>
        </button>
      </div>

      <div class="message-bubble">
        <!-- 思考与流式工具调度状态 -->
        <template v-if="msg.role === 'assistant' && !msg.content && !msg.interrupt">
          <div class="thinking-card">
            <div class="thinking-bar"></div>
            <div class="thinking-body">
              <span class="thinking-pulse">
                <el-icon class="is-loading"><Loading /></el-icon>
              </span>
              <div class="thinking-text-wrap">
                <div class="thinking-title">多智能体协同处理中</div>
                <div class="thinking-status">{{ msg.statusText || '正在识别您的意图并调用云平台工具...' }}</div>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <!-- 流式过程状态条（已有正文但仍在流式生成时） -->
          <div v-if="msg.role === 'assistant' && msg.streaming && msg.statusText" class="stream-status-pill">
            <el-icon class="is-loading"><Loading /></el-icon>
            <span>{{ msg.statusText }}</span>
          </div>

          <!-- Markdown 富文本正文（图片支持点击放大预览） -->
          <div
            v-if="msg.content"
            class="markdown-body"
            v-html="renderedHtml"
            @click="onMarkdownClick"
          ></div>

          <!-- 电商确认单风格 HITL 人工审批卡片 -->
          <div v-if="msg.interrupt" class="hitl-order-card">
            <div class="hitl-banner">
              <div class="hitl-banner-left">
                <el-icon class="hitl-warn-icon"><Warning /></el-icon>
                <span>高风险变更确认单</span>
                <span class="hitl-type-tag">{{ msg.interrupt.action_type || 'FINOPS' }}</span>
              </div>
              <span
                :class="[
                  'hitl-status-stamp',
                  msg.interruptDecision === 'approved'
                    ? 'is-approved'
                    : msg.interruptDecision === 'rejected'
                      ? 'is-rejected'
                      : 'is-pending',
                ]"
              >
                {{
                  msg.interruptDecision === 'approved'
                    ? '已批准执行'
                    : msg.interruptDecision === 'rejected'
                      ? '已拒绝取消'
                      : '待人工审批'
                }}
              </span>
            </div>

            <div class="hitl-spec-grid">
              <div v-if="msg.interrupt.action_id" class="hitl-kv">
                <span class="kv-label">提案编号</span>
                <code class="kv-code">{{ msg.interrupt.action_id }}</code>
              </div>
              <div v-if="msg.interrupt.instance_id" class="hitl-kv">
                <span class="kv-label">目标实例</span>
                <code class="kv-code">{{ msg.interrupt.instance_id }}</code>
              </div>
              <div v-if="msg.interrupt.current_spec || msg.interrupt.target_spec" class="hitl-kv hitl-kv-wide">
                <span class="kv-label">规格变更对比</span>
                <div class="spec-diff">
                  <span class="spec-old">{{ msg.interrupt.current_spec || '-' }}</span>
                  <el-icon><ArrowRight /></el-icon>
                  <strong class="spec-new">{{ msg.interrupt.target_spec || '-' }}</strong>
                </div>
              </div>
              <div v-if="msg.interrupt.estimated_monthly_saving" class="hitl-kv hitl-saving-box">
                <span class="kv-label">预计月度节省</span>
                <span class="saving-num tabular-nums">¥{{ msg.interrupt.estimated_monthly_saving }}/月</span>
              </div>
            </div>

            <p v-if="msg.interrupt.message" class="hitl-msg">{{ msg.interrupt.message }}</p>

            <div v-if="!msg.interruptDecision" class="hitl-actions">
              <el-button
                type="primary"
                size="small"
                :loading="msg.interruptSubmitting"
                @click="$emit('hitl-decision', index, 'approved')"
              >
                批准执行变更
              </el-button>
              <el-button
                size="small"
                :loading="msg.interruptSubmitting"
                @click="$emit('hitl-decision', index, 'rejected')"
              >
                拒绝并取消
              </el-button>
            </div>
          </div>

          <!-- 点赞 / 点踩反馈栏 -->
          <div v-if="msg.role === 'assistant' && !msg.streaming && msg.content" class="feedback-bar">
            <div class="feedback-buttons">
              <button
                type="button"
                :class="['fb-btn', { active: msg.feedback === 'up' }]"
                :disabled="Boolean(msg.feedback) || msg.feedbackSubmitting"
                @click="$emit('submit-feedback', index, 'up')"
                title="回答有帮助（点赞）"
              >
                👍 有帮助
              </button>
              <button
                type="button"
                :class="['fb-btn', 'down', { active: msg.feedback === 'down' }]"
                :disabled="Boolean(msg.feedback) || msg.feedbackSubmitting"
                @click="$emit('toggle-downvote', index)"
                title="回答不准确或未解决（点踩）"
              >
                👎 待改进
              </button>
              <span v-if="msg.feedbackNotice" class="feedback-notice">{{ msg.feedbackNotice }}</span>
            </div>

            <div v-if="msg.showDownComment && !msg.feedback" class="down-comment-box">
              <el-input
                v-model="msg.downComment"
                size="small"
                placeholder="可选：简要说明哪里不准确或未解决（连续2次将自动升级人工工单）..."
                @keydown.enter.prevent="$emit('submit-feedback', index, 'down')"
              />
              <el-button
                type="danger"
                size="small"
                plain
                :loading="msg.feedbackSubmitting"
                @click="$emit('submit-feedback', index, 'down')"
              >
                提交反馈
              </el-button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Check, CopyDocument, Loading, Service, Warning } from '@element-plus/icons-vue'
import { marked } from 'marked'
import type { Message } from '@/types/chat'

const props = defineProps<{
  msg: Message
  index: number
}>()

const emit = defineEmits<{
  (e: 'toggle-downvote', index: number): void
  (e: 'submit-feedback', index: number, rating: 'up' | 'down'): void
  (e: 'hitl-decision', index: number, decision: 'approved' | 'rejected'): void
  (e: 'preview-image', src: string): void
}>()

const copied = ref(false)

const renderedHtml = computed(() => {
  if (!props.msg.content) return ''
  return marked.parse(props.msg.content, {
    async: false,
    gfm: true,
    breaks: true,
  }) as string
})

const copyAnswer = async () => {
  if (!props.msg.content) return
  try {
    await navigator.clipboard.writeText(props.msg.content)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    // 忽略剪贴板权限受限场景
  }
}

const onMarkdownClick = (ev: MouseEvent) => {
  const target = ev.target as HTMLElement | null
  if (target && target.tagName === 'IMG') {
    const src = (target as HTMLImageElement).src
    if (src) {
      emit('preview-image', src)
    }
  }
}
</script>

<style scoped>
.message-row {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  max-width: 88%;
  align-items: flex-start;
}

.message-row.user {
  flex-direction: row-reverse;
  margin-left: auto;
}

.msg-avatar {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
  margin-top: 2px;
}

.user-avatar {
  background: var(--cm-dark);
  color: #fff;
  box-shadow: 0 4px 10px rgba(28, 25, 23, 0.16);
}

.ai-avatar {
  background: var(--cm-primary-gradient);
  color: #fff;
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(255, 106, 0, 0.25);
}

.bubble-col {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  max-width: 100%;
}

.msg-meta-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 2px;
}

.meta-left {
  display: flex;
  align-items: center;
  gap: 7px;
}

.ai-name-tag {
  font-size: 12px;
  font-weight: 600;
  color: var(--cm-text-regular);
}

.trace-chip {
  font-size: 10.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--cm-text-muted);
  background: var(--cm-bg-subtle);
  padding: 1px 6px;
  border-radius: 999px;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: var(--cm-text-muted);
  font-size: 11.5px;
  padding: 2px 6px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.copy-btn:hover {
  background: var(--cm-surface);
  color: var(--cm-primary);
}

.message-bubble {
  background: var(--cm-surface);
  padding: 14px 18px;
  border-radius: 16px;
  border: 1px solid var(--cm-border);
  box-shadow: var(--cm-shadow-sm);
  line-height: 1.65;
  color: var(--cm-text-primary);
  font-size: 14px;
  overflow-x: auto;
}

.message-row.assistant .message-bubble {
  border-top-left-radius: 4px;
}

.message-row.user .message-bubble {
  background: var(--cm-primary-gradient);
  color: #fff;
  border-color: transparent;
  border-top-right-radius: 4px;
  box-shadow: var(--cm-shadow-orange);
}

/* 思考状态卡 */
.thinking-card {
  position: relative;
  overflow: hidden;
  border-radius: 10px;
  background: var(--cm-primary-soft);
  border: 1px solid var(--cm-primary-border);
  min-width: 240px;
}

.thinking-bar {
  height: 3px;
  width: 100%;
  background: linear-gradient(90deg, transparent, #ff6a00, #ffb480, transparent);
  background-size: 200% 100%;
  animation: shimmerBar 1.4s infinite linear;
}

@keyframes shimmerBar {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.thinking-body {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
}

.thinking-pulse {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #fff;
  color: var(--cm-primary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.thinking-title {
  font-size: 12px;
  font-weight: 700;
  color: #9a3412;
}

.thinking-status {
  font-size: 12.5px;
  color: var(--cm-text-regular);
}

.stream-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--cm-primary);
  background: var(--cm-primary-soft);
  border: 1px solid var(--cm-primary-border);
  border-radius: 999px;
  padding: 3px 10px;
  margin-bottom: 10px;
}

/* Markdown 排版深化 */
.markdown-body :deep(p) {
  margin: 0 0 10px;
}

.markdown-body :deep(p:last-child) {
  margin-bottom: 0;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  margin: 14px 0 8px;
  font-weight: 700;
  color: var(--cm-text-primary);
  line-height: 1.35;
}

.markdown-body :deep(h1:first-child),
.markdown-body :deep(h2:first-child),
.markdown-body :deep(h3:first-child) {
  margin-top: 0;
}

.markdown-body :deep(strong) {
  font-weight: 700;
}

.message-row.assistant .markdown-body :deep(strong) {
  color: #1c1917;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin: 6px 0 10px;
  padding-left: 20px;
}

.markdown-body :deep(li) {
  margin-bottom: 4px;
}

.markdown-body :deep(blockquote) {
  margin: 10px 0;
  padding: 8px 12px;
  border-left: 3px solid var(--cm-primary);
  background: var(--cm-primary-soft);
  border-radius: 0 8px 8px 0;
  color: #7c2d12;
}

.markdown-body :deep(pre) {
  background: #1c1917;
  color: #f5f5f4;
  padding: 12px 14px;
  border-radius: 10px;
  overflow-x: auto;
  font-size: 12.5px;
  margin: 10px 0;
}

.markdown-body :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.9em;
}

.markdown-body :deep(:not(pre) > code) {
  background: var(--cm-bg);
  color: #c2410c;
  padding: 1px 6px;
  border-radius: 5px;
  border: 1px solid var(--cm-border);
}

.message-row.user .markdown-body :deep(:not(pre) > code) {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border-color: transparent;
}

.markdown-body :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0;
  font-size: 13px;
  border: 1px solid var(--cm-border);
  border-radius: 10px;
  overflow: hidden;
}

.markdown-body :deep(thead) {
  background: var(--cm-bg);
}

.markdown-body :deep(th) {
  font-weight: 700;
  color: var(--cm-text-primary);
  text-align: left;
  padding: 8px 11px;
  border-bottom: 1px solid var(--cm-border-strong);
}

.markdown-body :deep(td) {
  padding: 8px 11px;
  border-bottom: 1px solid var(--cm-border);
  color: var(--cm-text-regular);
}

.markdown-body :deep(tbody tr:nth-child(even)) {
  background: #faf9f7;
}

.markdown-body :deep(img) {
  max-width: min(360px, 100%);
  border-radius: 12px;
  margin-top: 10px;
  border: 1px solid var(--cm-border);
  box-shadow: var(--cm-shadow-md);
  cursor: zoom-in;
  transition: transform 0.2s ease;
}

.markdown-body :deep(img:hover) {
  transform: scale(1.015);
}

.markdown-body :deep(a) {
  color: var(--cm-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.message-row.user .markdown-body :deep(a) {
  color: #fff;
}

/* HITL 确认单卡片 */
.hitl-order-card {
  margin-top: 12px;
  border-radius: 14px;
  border: 1px solid #fcd34d;
  background: #fffdf7;
  overflow: hidden;
}

.hitl-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: linear-gradient(90deg, #fffbeb 0%, #fef3c7 100%);
  border-bottom: 1px solid #fde68a;
}

.hitl-banner-left {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 700;
  color: #92400e;
}

.hitl-warn-icon {
  color: #d97706;
  font-size: 16px;
}

.hitl-type-tag {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(217, 119, 6, 0.14);
  color: #b45309;
}

.hitl-status-stamp {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 999px;
}

.hitl-status-stamp.is-pending {
  background: #ffedd5;
  color: #c2410c;
}

.hitl-status-stamp.is-approved {
  background: #d1fae5;
  color: #047857;
}

.hitl-status-stamp.is-rejected {
  background: #f5f5f4;
  color: #57534e;
}

.hitl-spec-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 14px 8px;
}

.hitl-kv {
  display: flex;
  flex-direction: column;
  gap: 3px;
  background: #fff;
  border: 1px solid var(--cm-border);
  border-radius: 10px;
  padding: 8px 10px;
}

.hitl-kv-wide {
  grid-column: 1 / -1;
}

.hitl-saving-box {
  grid-column: 1 / -1;
  background: #ecfdf5;
  border-color: #a7f3d0;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.kv-label {
  font-size: 11px;
  color: var(--cm-text-secondary);
}

.kv-code {
  font-size: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--cm-text-primary);
  word-break: break-all;
}

.spec-diff {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  flex-wrap: wrap;
}

.spec-old {
  color: var(--cm-text-secondary);
  text-decoration: line-through;
}

.spec-new {
  color: var(--cm-primary);
  font-weight: 700;
}

.saving-num {
  font-size: 17px;
  font-weight: 800;
  color: #059669;
}

.hitl-msg {
  margin: 0;
  padding: 0 14px 10px;
  font-size: 12.5px;
  color: #78350f;
}

.hitl-actions {
  padding: 10px 14px 12px;
  border-top: 1px dashed #fde68a;
  display: flex;
  gap: 8px;
}

/* 反馈条 */
.feedback-bar {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--cm-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.feedback-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.fb-btn {
  border: 1px solid var(--cm-border);
  background: var(--cm-bg);
  color: var(--cm-text-regular);
  font-size: 12px;
  padding: 4px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.18s ease;
}

.fb-btn:hover:not(:disabled) {
  border-color: var(--cm-primary-border);
  color: var(--cm-primary);
  background: var(--cm-primary-soft);
}

.fb-btn.down:hover:not(:disabled) {
  border-color: #fda4af;
  color: #e11d48;
  background: #fff1f2;
}

.fb-btn.active {
  background: var(--cm-primary-soft);
  border-color: var(--cm-primary);
  color: #c2410c;
  font-weight: 600;
}

.fb-btn.down.active {
  background: #fff1f2;
  border-color: #e11d48;
  color: #e11d48;
}

.fb-btn:disabled {
  opacity: 0.72;
  cursor: default;
}

.feedback-notice {
  font-size: 12px;
  color: var(--cm-text-secondary);
}

.down-comment-box {
  display: flex;
  gap: 8px;
  align-items: center;
}

@media (max-width: 780px) {
  .message-row {
    max-width: 96%;
  }
  .hitl-spec-grid {
    grid-template-columns: 1fr;
  }
}
</style>
