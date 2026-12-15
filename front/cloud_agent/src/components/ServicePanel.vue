<template>
  <aside class="service-panel">
    <!-- 企业会员权益卡 -->
    <section class="member-card">
      <div class="member-top">
        <div>
          <div class="member-tier">
            <el-icon><Star /></el-icon>
            <span>企业钻享云购会员</span>
          </div>
          <div class="member-uid">{{ currentUserId }}</div>
        </div>
        <span class="mcp-pill">MCP 已鉴权</span>
      </div>
      <div class="member-actions">
        <button type="button" class="member-btn" @click="$emit('send', '帮我查一下我最近的订单记录')">
          <el-icon><List /></el-icon>
          <span>我的订单</span>
        </button>
        <button type="button" class="member-btn" @click="$emit('send', '查询我名下的所有运行中的实例')">
          <el-icon><Monitor /></el-icon>
          <span>运行中实例</span>
        </button>
      </div>
    </section>

    <!-- FinOps 待审批 / 近期提案 -->
    <section class="panel-section">
      <div class="panel-head">
        <div class="panel-title-wrap">
          <el-icon class="panel-icon"><Bell /></el-icon>
          <span class="panel-title">FinOps 审批队列</span>
        </div>
        <button
          type="button"
          class="refresh-btn"
          :disabled="actionsLoading"
          title="刷新提案列表"
          @click="$emit('refresh-actions')"
        >
          <el-icon :class="{ 'is-loading': actionsLoading }"><Refresh /></el-icon>
        </button>
      </div>

      <div v-if="actions.length === 0" class="empty-proposals">
        <p>{{ actionsOffline ? '后端未连接或暂无历史提案' : '暂无 FinOps 变更提案' }}</p>
        <button
          type="button"
          class="mini-trigger-btn"
          @click="$emit('send', '获取近7天CPU/内存/带宽数据并做降本建议')"
        >
          发起降本诊断
        </button>
      </div>

      <div v-else class="proposal-list">
        <div v-for="item in actions.slice(0, 4)" :key="item.action_id" class="proposal-item">
          <div class="prop-top">
            <span class="prop-inst">{{ item.instance_id || item.action_id }}</span>
            <span :class="['prop-status', `st-${item.status}`]">
              {{
                item.status === 'pending'
                  ? '待审批'
                  : item.status === 'approved'
                    ? '已批准'
                    : '已拒绝'
              }}
            </span>
          </div>
          <div class="prop-spec">
            <span>{{ item.action_type }}</span>
            <span v-if="item.target_spec"> → {{ item.target_spec }}</span>
          </div>
          <div v-if="item.estimated_monthly_saving" class="prop-saving tabular-nums">
            预计省 ¥{{ item.estimated_monthly_saving }}/月
          </div>
        </div>
      </div>
    </section>

    <!-- 电商虚线优惠券与权益速查 -->
    <section class="panel-section">
      <div class="panel-head">
        <div class="panel-title-wrap">
          <el-icon class="panel-icon"><Discount /></el-icon>
          <span class="panel-title">云商城优惠与售后券</span>
        </div>
      </div>

      <div class="coupon-list">
        <div v-for="cp in coupons" :key="cp.id" class="coupon-card">
          <div class="coupon-left">
            <span class="coupon-tag">{{ cp.tag }}</span>
            <span class="coupon-hl tabular-nums">{{ cp.highlight }}</span>
          </div>
          <div class="coupon-right">
            <div class="coupon-title">{{ cp.title }}</div>
            <div class="coupon-desc">{{ cp.desc }}</div>
            <button type="button" class="coupon-btn" @click="$emit('send', cp.query)">
              {{ cp.actionLabel }}
              <el-icon><ArrowRight /></el-icon>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 高频排错与运维直达 -->
    <section class="panel-section">
      <div class="panel-head">
        <div class="panel-title-wrap">
          <el-icon class="panel-icon"><Guide /></el-icon>
          <span class="panel-title">高频排错与运维指南</span>
        </div>
      </div>

      <div class="guide-links">
        <button
          type="button"
          class="guide-btn"
          @click="$emit('send', 'ECS 与 RDS 内网互通需要满足哪几个前置条件？')"
        >
          <span>ECS 与 RDS 内网互通前置条件</span>
          <el-icon><ArrowRight /></el-icon>
        </button>
        <button
          type="button"
          class="guide-btn"
          @click="$emit('send', '按量付费实例关机停机不收费的规则与限制是什么？')"
        >
          <span>按量付费停机不收费限制说明</span>
          <el-icon><ArrowRight /></el-icon>
        </button>
      </div>
    </section>
  </aside>
</template>

<script setup lang="ts">
import {
  ArrowRight,
  Bell,
  Discount,
  Guide,
  List,
  Monitor,
  Refresh,
  Star,
} from '@element-plus/icons-vue'
import type { ActionProposal, PromoCoupon } from '@/types/chat'

defineProps<{
  currentUserId: string
  actions: ActionProposal[]
  actionsLoading: boolean
  actionsOffline: boolean
  coupons: PromoCoupon[]
}>()

defineEmits<{
  (e: 'send', query: string): void
  (e: 'refresh-actions'): void
}>()
</script>

<style scoped>
.service-panel {
  width: 300px;
  flex-shrink: 0;
  height: 100%;
  overflow-y: auto;
  background: var(--cm-surface);
  border-left: 1px solid var(--cm-border);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* 企业会员权益卡 */
.member-card {
  border-radius: 16px;
  padding: 14px;
  background: linear-gradient(135deg, #1c1917 0%, #312e2b 58%, #6d2809 100%);
  color: #fff;
  box-shadow: 0 10px 22px rgba(28, 25, 23, 0.14);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.member-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.member-tier {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #fdba74;
}

.member-uid {
  margin-top: 3px;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.2px;
}

.mcp-pill {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.18);
  border: 1px solid rgba(52, 211, 153, 0.35);
  color: #6ee7b7;
  white-space: nowrap;
}

.member-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.member-btn {
  height: 32px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: background-color 0.16s ease;
}

.member-btn:hover {
  background: rgba(255, 106, 0, 0.32);
  border-color: rgba(255, 148, 77, 0.5);
}

/* 通用面板块 */
.panel-section {
  background: var(--cm-bg);
  border: 1px solid var(--cm-border);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}

.panel-icon {
  color: var(--cm-primary);
  font-size: 15px;
}

.panel-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--cm-text-primary);
}

.refresh-btn {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface);
  color: var(--cm-text-secondary);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.refresh-btn:hover:not(:disabled) {
  color: var(--cm-primary);
  border-color: var(--cm-primary-border);
}

.empty-proposals {
  background: var(--cm-surface);
  border: 1px dashed var(--cm-border-strong);
  border-radius: 10px;
  padding: 12px;
  text-align: center;
}

.empty-proposals p {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--cm-text-secondary);
}

.mini-trigger-btn {
  border: none;
  border-radius: 8px;
  background: var(--cm-primary-soft);
  color: var(--cm-primary);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 12px;
  cursor: pointer;
}

.mini-trigger-btn:hover {
  background: var(--cm-primary);
  color: #fff;
}

.proposal-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.proposal-item {
  background: var(--cm-surface);
  border: 1px solid var(--cm-border);
  border-radius: 10px;
  padding: 9px 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.prop-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.prop-inst {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--cm-text-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.prop-status {
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  flex-shrink: 0;
}

.st-pending {
  background: #ffedd5;
  color: #c2410c;
}
.st-approved {
  background: #d1fae5;
  color: #047857;
}
.st-rejected {
  background: #f5f5f4;
  color: #57534e;
}

.prop-spec {
  font-size: 11.5px;
  color: var(--cm-text-secondary);
}

.prop-saving {
  font-size: 12px;
  font-weight: 700;
  color: #059669;
}

/* 优惠券 */
.coupon-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.coupon-card {
  display: flex;
  background: var(--cm-surface);
  border: 1px solid var(--cm-primary-border);
  border-radius: 11px;
  overflow: hidden;
}

.coupon-left {
  width: 78px;
  flex-shrink: 0;
  background: var(--cm-primary-soft);
  border-right: 1px dashed var(--cm-primary-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px 4px;
  text-align: center;
}

.coupon-tag {
  font-size: 10px;
  color: #c2410c;
  font-weight: 600;
}

.coupon-hl {
  font-size: 15px;
  font-weight: 800;
  color: var(--cm-primary);
  margin-top: 2px;
}

.coupon-right {
  flex: 1;
  padding: 8px 10px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.coupon-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--cm-text-primary);
}

.coupon-desc {
  font-size: 11px;
  color: var(--cm-text-secondary);
  line-height: 1.35;
}

.coupon-btn {
  align-self: flex-start;
  margin-top: 4px;
  border: none;
  background: transparent;
  padding: 0;
  color: var(--cm-primary);
  font-size: 11.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
}

.coupon-btn:hover {
  text-decoration: underline;
}

/* 排错直达 */
.guide-links {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.guide-btn {
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface);
  color: var(--cm-text-regular);
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  transition: all 0.16s ease;
}

.guide-btn:hover {
  border-color: var(--cm-primary-border);
  background: var(--cm-primary-soft);
  color: #c2410c;
}
</style>
