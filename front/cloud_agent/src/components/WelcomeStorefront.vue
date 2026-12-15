<template>
  <div class="storefront-wrap">
    <!-- ① 电商主视觉 Hero Banner -->
    <section class="hero-banner">
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-left">
        <div class="hero-kicker">
          <span class="kicker-badge">Multi-Agent × FinOps</span>
          <span class="kicker-text">企业云商城智能导购 &amp; 降本管家</span>
        </div>
        <h1 class="hero-title">选云、查单、降本、推广，一句话搞定</h1>
        <p class="hero-desc">
          融合 Neo4j 云产品图谱、MCP 沙箱账单直连与 FinOps 智能诊断，为您的每一台云主机提供精准配置与省钱方案。
        </p>
        <div class="hero-actions">
          <button
            type="button"
            class="cta-primary"
            @click="$emit('send', '获取近7天CPU/内存/带宽数据并做降本建议')"
          >
            <el-icon><DataLine /></el-icon>
            <span>立即做 7 天降本诊断</span>
          </button>
          <button
            type="button"
            class="cta-secondary"
            @click="$emit('send', '我是Java接口服务+MySQL，8核16G够吗？推荐具体实例型号。')"
          >
            <el-icon><Cpu /></el-icon>
            <span>AI 智能选型推荐</span>
          </button>
        </div>
      </div>

      <div class="hero-stats">
        <div class="stat-card">
          <div class="stat-val tabular-nums">99.995%</div>
          <div class="stat-lbl">ECS 单实例可用性</div>
        </div>
        <div class="stat-card highlight">
          <div class="stat-val tabular-nums">最高省 45%</div>
          <div class="stat-lbl">FinOps 闲置降本空间</div>
        </div>
        <div class="stat-card">
          <div class="stat-val tabular-nums">毫秒级</div>
          <div class="stat-lbl">L1 语义缓存 &amp; 账单直连</div>
        </div>
      </div>
    </section>

    <!-- ② 电商金刚区快捷入口 -->
    <section class="quick-grid" aria-label="快捷云服务入口">
      <button
        v-for="item in quickServices"
        :key="item.id"
        type="button"
        class="quick-tile"
        @click="$emit('send', item.query)"
      >
        <span :class="['quick-icon', `tone-${item.tone}`]">
          <el-icon>
            <Cpu v-if="item.iconName === 'Cpu'" />
            <List v-else-if="item.iconName === 'List'" />
            <Monitor v-else-if="item.iconName === 'Monitor'" />
            <DataLine v-else-if="item.iconName === 'DataLine'" />
            <Promotion v-else-if="item.iconName === 'Promotion'" />
            <Ticket v-else />
          </el-icon>
        </span>
        <span class="quick-title">{{ item.title }}</span>
        <span class="quick-sub">{{ item.subtitle }}</span>
      </button>
    </section>

    <!-- ③ 热销云产品精选货架 -->
    <section class="section-block">
      <div class="section-head">
        <div class="section-title-group">
          <span class="section-bar"></span>
          <h2 class="section-title">热销云产品精选</h2>
          <span class="section-tag">官方图谱真实规格</span>
        </div>
        <button
          v-if="activeCategory !== 'all'"
          type="button"
          class="reset-filter-btn"
          @click="$emit('select-category', 'all')"
        >
          查看全部产品
          <el-icon><ArrowRight /></el-icon>
        </button>
      </div>

      <div class="product-grid">
        <article v-for="prod in displayedProducts" :key="prod.id" class="product-card">
          <div class="product-top">
            <span :class="['prod-badge', `badge-${prod.badgeTone}`]">{{ prod.badge }}</span>
            <span class="prod-sku">{{ prod.sku }}</span>
          </div>

          <h3 class="prod-name">{{ prod.name }}</h3>

          <div class="prod-specs">
            <span v-for="spec in prod.specs" :key="spec" class="spec-chip">{{ spec }}</span>
          </div>

          <div class="product-price-row">
            <div class="price-main tabular-nums">
              <span class="price-num">{{ prod.price }}</span>
              <span class="price-unit">{{ prod.unit }}</span>
            </div>
            <span class="discount-pill">{{ prod.discountTag }}</span>
          </div>

          <div class="product-actions">
            <button
              type="button"
              class="prod-btn-primary"
              @click="$emit('send', prod.primaryQuery)"
            >
              {{ prod.primaryBtnLabel }}
            </button>
            <button
              type="button"
              class="prod-btn-ghost"
              @click="$emit('send', prod.secondaryQuery)"
            >
              {{ prod.secondaryBtnLabel }}
            </button>
          </div>
        </article>
      </div>
    </section>

    <!-- ④ 四大高频咨询场景 Bento 网格 -->
    <section class="section-block">
      <div class="section-head">
        <div class="section-title-group">
          <span class="section-bar"></span>
          <h2 class="section-title">常见云服务咨询场景</h2>
          <span class="section-tag">点击即刻唤起对应专家智能体</span>
        </div>
      </div>

      <div class="scenario-grid">
        <div
          v-for="group in scenarioGroups"
          :key="group.id"
          :class="['scenario-card', { highlighted: activeCategory === group.category }]"
        >
          <div class="sc-header">
            <div class="sc-title-wrap">
              <span :class="['sc-icon', `tone-${group.tone}`]">
                <el-icon>
                  <Monitor v-if="group.iconName === 'Monitor'" />
                  <List v-else-if="group.iconName === 'List'" />
                  <DataLine v-else-if="group.iconName === 'DataLine'" />
                  <Share v-else />
                </el-icon>
              </span>
              <div>
                <div class="sc-title-row">
                  <span class="sc-title">{{ group.title }}</span>
                  <span class="sc-badge">{{ group.badge }}</span>
                </div>
                <p class="sc-desc">{{ group.description }}</p>
              </div>
            </div>
          </div>

          <div class="sc-items">
            <button
              v-for="item in group.items"
              :key="item.query"
              type="button"
              class="sc-item-btn"
              @click="$emit('send', item.query)"
            >
              <span class="sc-item-text">{{ item.label }}</span>
              <el-icon class="sc-arrow"><ArrowRight /></el-icon>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  ArrowRight,
  Cpu,
  DataLine,
  List,
  Monitor,
  Promotion,
  Share,
  Ticket,
} from '@element-plus/icons-vue'
import type {
  CloudProduct,
  QuickServiceItem,
  ScenarioGroup,
  ServiceCategoryKey,
} from '@/types/chat'

const props = defineProps<{
  activeCategory: ServiceCategoryKey
  quickServices: QuickServiceItem[]
  products: CloudProduct[]
  scenarioGroups: ScenarioGroup[]
}>()

defineEmits<{
  (e: 'send', query: string): void
  (e: 'select-category', category: ServiceCategoryKey): void
}>()

const displayedProducts = computed(() => {
  if (props.activeCategory === 'all') return props.products
  const filtered = props.products.filter((p) => p.category === props.activeCategory)
  return filtered.length > 0 ? filtered : props.products
})
</script>

<style scoped>
.storefront-wrap {
  max-width: 1020px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 12px;
}

/* Hero Banner */
.hero-banner {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 24px 26px;
  background: linear-gradient(128deg, #1c1917 0%, #292524 52%, #7c2d12 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  box-shadow: 0 14px 32px rgba(28, 25, 23, 0.14);
}

.hero-glow {
  position: absolute;
  right: -60px;
  top: -80px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 106, 0, 0.42) 0%, rgba(255, 106, 0, 0) 70%);
  pointer-events: none;
}

.hero-left {
  position: relative;
  z-index: 1;
  max-width: 560px;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.kicker-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(255, 106, 0, 0.25);
  border: 1px solid rgba(255, 148, 77, 0.45);
  color: #fdba74;
}

.kicker-text {
  font-size: 12px;
  color: #d6d3d1;
}

.hero-title {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.3px;
  color: #fff;
}

.hero-desc {
  margin: 8px 0 16px;
  font-size: 13.5px;
  line-height: 1.6;
  color: #d6d3d1;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.cta-primary {
  height: 38px;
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
  box-shadow: 0 6px 18px rgba(255, 106, 0, 0.35);
  transition: transform 0.18s ease, filter 0.18s ease;
}

.cta-primary:hover {
  transform: translateY(-1px);
  filter: brightness(1.06);
}

.cta-secondary {
  height: 38px;
  padding: 0 15px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  backdrop-filter: blur(6px);
  transition: background-color 0.18s ease;
}

.cta-secondary:hover {
  background: rgba(255, 255, 255, 0.18);
}

.hero-stats {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  min-width: 190px;
  flex-shrink: 0;
}

.stat-card {
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
}

.stat-card.highlight {
  background: rgba(255, 106, 0, 0.18);
  border-color: rgba(255, 148, 77, 0.35);
}

.stat-val {
  font-size: 16px;
  font-weight: 800;
  color: #fff;
  line-height: 1.25;
}

.stat-card.highlight .stat-val {
  color: #fdba74;
}

.stat-lbl {
  font-size: 11px;
  color: #d6d3d1;
  margin-top: 2px;
}

/* 金刚区 */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}

.quick-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 13px 8px;
  background: var(--cm-surface);
  border: 1px solid var(--cm-border);
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--cm-shadow-sm);
}

.quick-tile:hover {
  transform: translateY(-2px);
  border-color: var(--cm-primary-border);
  box-shadow: var(--cm-shadow-md);
}

.quick-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 18px;
  margin-bottom: 8px;
}

.tone-orange {
  background: #fff4ec;
  color: #ff6a00;
}
.tone-blue {
  background: #eff6ff;
  color: #2563eb;
}
.tone-indigo {
  background: #eef2ff;
  color: #4f46e5;
}
.tone-emerald {
  background: #ecfdf5;
  color: #059669;
}
.tone-rose {
  background: #fff1f2;
  color: #e11d48;
}
.tone-amber {
  background: #fffbeb;
  color: #d97706;
}

.quick-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--cm-text-primary);
  line-height: 1.3;
}

.quick-sub {
  font-size: 11px;
  color: var(--cm-text-secondary);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* 区块标题 */
.section-block {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-bar {
  width: 4px;
  height: 16px;
  border-radius: 4px;
  background: var(--cm-primary-gradient);
}

.section-title {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--cm-text-primary);
}

.section-tag {
  font-size: 11.5px;
  color: var(--cm-text-secondary);
  background: var(--cm-bg-subtle);
  padding: 2px 8px;
  border-radius: 999px;
}

.reset-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: var(--cm-primary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

/* 商品货架卡片 */
.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.product-card {
  background: var(--cm-surface);
  border: 1px solid var(--cm-border);
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: var(--cm-shadow-sm);
  transition: all 0.2s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  border-color: var(--cm-primary-border);
  box-shadow: var(--cm-shadow-md);
}

.product-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.prod-badge {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 6px;
}

.badge-orange {
  background: #fff4ec;
  color: #ea580c;
}
.badge-blue {
  background: #eff6ff;
  color: #2563eb;
}
.badge-purple {
  background: #f5f3ff;
  color: #7c3aed;
}
.badge-emerald {
  background: #ecfdf5;
  color: #059669;
}

.prod-sku {
  font-size: 11px;
  color: var(--cm-text-muted);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.prod-name {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: var(--cm-text-primary);
  line-height: 1.35;
}

.prod-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.spec-chip {
  font-size: 11px;
  color: var(--cm-text-regular);
  background: var(--cm-bg);
  border-radius: 6px;
  padding: 2px 7px;
}

.product-price-row {
  margin-top: auto;
  padding-top: 6px;
  border-top: 1px dashed var(--cm-border);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.price-main {
  display: flex;
  align-items: baseline;
  gap: 2px;
}

.price-num {
  font-size: 19px;
  font-weight: 800;
  color: var(--cm-primary);
}

.price-unit {
  font-size: 11.5px;
  color: var(--cm-text-secondary);
}

.discount-pill {
  font-size: 11px;
  color: #c2410c;
  font-weight: 500;
}

.product-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.prod-btn-primary {
  height: 30px;
  border: none;
  border-radius: 8px;
  background: var(--cm-primary-soft);
  color: var(--cm-primary);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.prod-btn-primary:hover {
  background: var(--cm-primary);
  color: #fff;
}

.prod-btn-ghost {
  height: 30px;
  border: 1px solid var(--cm-border);
  border-radius: 8px;
  background: var(--cm-surface);
  color: var(--cm-text-regular);
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.prod-btn-ghost:hover {
  border-color: var(--cm-border-strong);
  background: var(--cm-bg);
}

/* 常见咨询场景 Bento 网格 */
.scenario-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.scenario-card {
  background: var(--cm-surface);
  border: 1px solid var(--cm-border);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: var(--cm-shadow-sm);
  transition: all 0.2s ease;
}

.scenario-card.highlighted {
  border-color: var(--cm-primary);
  box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.1);
}

.sc-title-wrap {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.sc-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 17px;
  flex-shrink: 0;
}

.sc-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sc-title {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--cm-text-primary);
}

.sc-badge {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--cm-text-secondary);
  background: var(--cm-bg);
  padding: 1px 7px;
  border-radius: 999px;
}

.sc-desc {
  margin: 3px 0 0;
  font-size: 12px;
  color: var(--cm-text-secondary);
  line-height: 1.45;
}

.sc-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sc-item-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--cm-border);
  background: var(--cm-surface-hover);
  color: var(--cm-text-regular);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.18s ease;
}

.sc-item-btn:hover {
  background: var(--cm-primary-soft);
  border-color: var(--cm-primary-border);
  color: #c2410c;
  transform: translateX(2px);
}

.sc-arrow {
  color: var(--cm-text-muted);
  font-size: 13px;
  flex-shrink: 0;
  transition: transform 0.18s ease, color 0.18s ease;
}

.sc-item-btn:hover .sc-arrow {
  color: var(--cm-primary);
  transform: translateX(2px);
}

@media (max-width: 1120px) {
  .product-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .quick-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 780px) {
  .hero-banner {
    flex-direction: column;
    align-items: flex-start;
  }
  .hero-stats {
    width: 100%;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .scenario-grid {
    grid-template-columns: 1fr;
  }
  .product-grid {
    grid-template-columns: 1fr;
  }
}
</style>
