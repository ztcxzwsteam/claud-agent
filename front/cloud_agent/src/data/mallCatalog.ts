import type {
  CloudProduct,
  PromoCoupon,
  QuickServiceItem,
  ScenarioGroup,
  ServiceCategory,
} from '@/types/chat'

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { key: 'all', label: '全部服务' },
  { key: 'product', label: '产品选型' },
  { key: 'billing', label: '账单资产' },
  { key: 'finops', label: 'FinOps降本' },
  { key: 'promotion', label: '推广活动' },
]

export const QUICK_SERVICES: QuickServiceItem[] = [
  {
    id: 'qs-select',
    title: '云服务器选型',
    subtitle: 'AI 匹配规格与架构',
    category: 'product',
    tone: 'orange',
    iconName: 'Cpu',
    query: '我是Java接口服务+MySQL，8核16G够吗？推荐具体实例型号。',
  },
  {
    id: 'qs-orders',
    title: '近期订单查询',
    subtitle: '订单状态与费用核对',
    category: 'billing',
    tone: 'blue',
    iconName: 'List',
    query: '帮我查一下我最近的订单记录',
  },
  {
    id: 'qs-instances',
    title: '运行实例盘点',
    subtitle: '名下资产一键清单',
    category: 'billing',
    tone: 'indigo',
    iconName: 'Monitor',
    query: '查询我名下的所有运行中的实例',
  },
  {
    id: 'qs-finops',
    title: '7天降本诊断',
    subtitle: '低负载识别与缩容',
    category: 'finops',
    tone: 'emerald',
    iconName: 'DataLine',
    query: '获取近7天CPU/内存/带宽数据并做降本建议',
  },
  {
    id: 'qs-poster',
    title: '生成推广海报',
    subtitle: '一键出图与返佣链接',
    category: 'promotion',
    tone: 'rose',
    iconName: 'Promotion',
    query: '帮我生成一张 c7 计算型的推广海报',
  },
  {
    id: 'qs-refund',
    title: '退订与计费规则',
    subtitle: '5天无理由/停机政策',
    category: 'billing',
    tone: 'amber',
    iconName: 'Ticket',
    query: '包年包月和按量付费的计费与退款政策是什么？',
  },
]

export const FEATURED_PRODUCTS: CloudProduct[] = [
  {
    id: 'prod-g8a',
    name: 'ECS 第8代通用型 g8a',
    sku: 'ecs.g8a.xlarge',
    badge: '企业爆款',
    badgeTone: 'orange',
    specs: ['4 vCPU · 16 GiB', '10 Gbps 网络', 'ESSD PL1 兼容'],
    price: '¥398',
    unit: '/月起',
    discountTag: '年付 8.5 折 · 3年 5.5 折',
    category: 'product',
    primaryBtnLabel: '规格选型咨询',
    primaryQuery: '请详细介绍 ecs.g8a.xlarge 的性能参数、适用场景与存储约束',
    secondaryBtnLabel: '查降本建议',
    secondaryQuery: '获取近7天CPU/内存/带宽数据并做降本建议',
  },
  {
    id: 'prod-c7',
    name: 'ECS 第7代计算型 c7',
    sku: 'ecs.c7.large',
    badge: '高性价比',
    badgeTone: 'blue',
    specs: ['2 vCPU · 4 GiB', '5 Gbps 高并发', 'CPU:内存 1:2'],
    price: '¥168',
    unit: '/月起',
    discountTag: '推广享高额返佣',
    category: 'promotion',
    primaryBtnLabel: '问产品详情',
    primaryQuery: '云服务器ECS有哪些基本属性？c7计算型适合什么业务？',
    secondaryBtnLabel: '生成推广海报',
    secondaryQuery: '帮我生成一张 c7 计算型的推广海报',
  },
  {
    id: 'prod-gn7i',
    name: 'GPU 计算型 gn7i',
    sku: 'ecs.gn7i-c8g1.2xlarge',
    badge: 'AIGC优选',
    badgeTone: 'purple',
    specs: ['8 vCPU · 30 GiB', 'NVIDIA A10 24G', '16 Gbps 带宽'],
    price: '¥2,680',
    unit: '/月起',
    discountTag: '需搭 ESSD PL2 云盘',
    category: 'product',
    primaryBtnLabel: '架构与约束',
    primaryQuery: 'GPU实例 ecs.gn7i-c8g1.2xlarge 的硬件配置和系统盘约束是什么？',
    secondaryBtnLabel: '选型对比',
    secondaryQuery: '做深度学习推理和大模型部署推荐哪款实例？',
  },
  {
    id: 'prod-rds',
    name: '云数据库 RDS MySQL 高可用',
    sku: 'RDS MySQL 5.7 / 8.0',
    badge: '金融级容灾',
    badgeTone: 'emerald',
    specs: ['一主一备双可用区', '99.99% SLA', '支持读写分离'],
    price: '¥480',
    unit: '/月起',
    discountTag: '30秒自动容灾切换',
    category: 'billing',
    primaryBtnLabel: '查内网互通条件',
    primaryQuery: 'ECS 与 RDS 内网互通需要满足哪几个前置条件？',
    secondaryBtnLabel: '查我的实例',
    secondaryQuery: '查询我名下的所有运行中的实例',
  },
]

export const SCENARIO_GROUPS: ScenarioGroup[] = [
  {
    id: 'sc-product',
    category: 'product',
    title: '产品咨询与推荐',
    badge: '智能选型',
    description: '基于 Neo4j 产品图谱与文档库精准问答，杜绝规格幻觉',
    iconName: 'Monitor',
    tone: 'blue',
    items: [
      {
        label: '云服务器ECS有哪些基本属性？',
        query: '云服务器ECS有哪些基本属性？',
      },
      {
        label: 'Java服务+MySQL，推荐具体实例型号',
        query: '我是Java接口服务+MySQL，8核16G够吗？推荐具体实例型号。',
      },
    ],
  },
  {
    id: 'sc-billing',
    category: 'billing',
    title: '账单与实例查询',
    badge: 'MCP 沙箱隔离',
    description: '安全鉴权直连云资产库，秒级拉取订单流水与实例状态',
    iconName: 'List',
    tone: 'orange',
    items: [
      {
        label: '帮我查一下我最近的订单记录',
        query: '帮我查一下我最近的订单记录',
      },
      {
        label: '查询我名下的所有运行中的实例',
        query: '查询我名下的所有运行中的实例',
      },
    ],
  },
  {
    id: 'sc-finops',
    category: 'finops',
    title: '资源优化与降本',
    badge: 'FinOps 接力',
    description: '分析近 7 天 CPU/内存/带宽遥测，生成 HITL 审批降本方案',
    iconName: 'DataLine',
    tone: 'emerald',
    items: [
      {
        label: '获取近7天资源监控并做降本建议',
        query: '获取近7天CPU/内存/带宽数据并做降本建议',
      },
      {
        label: '服务器利用率低，怎么省钱？',
        query: '服务器利用率低，怎么省钱？',
      },
    ],
  },
  {
    id: 'sc-promotion',
    category: 'promotion',
    title: '产品推广活动',
    badge: '营销物料',
    description: '一键获取专属返佣海报与推广文案，助力裂变增收',
    iconName: 'Share',
    tone: 'rose',
    items: [
      {
        label: '我想推广云服务器ECS，有海报吗？',
        query: '我想推广云服务器ECS，有海报吗？',
      },
      {
        label: '帮我生成一张 c7 计算型的推广海报',
        query: '帮我生成一张 c7 计算型的推广海报',
      },
    ],
  },
]

export const COMPOSER_CHIPS: Array<{ label: string; query: string }> = [
  { label: '查近期订单', query: '帮我查一下我最近的订单记录' },
  { label: '查运行实例', query: '查询我名下的所有运行中的实例' },
  { label: '7天降本诊断', query: '获取近7天CPU/内存/带宽数据并做降本建议' },
  { label: 'Java+MySQL选型', query: '我是Java接口服务+MySQL，8核16G够吗？推荐具体实例型号。' },
  { label: 'c7推广海报', query: '帮我生成一张 c7 计算型的推广海报' },
  { label: 'ECS/RDS内网互通', query: 'ECS 与 RDS 内网互通需要满足哪几个前置条件？' },
]

export const PROMO_COUPONS: PromoCoupon[] = [
  {
    id: 'cp-sub',
    tag: '包年特惠',
    highlight: '5.5折',
    title: '包年包月长期采购优惠',
    desc: '按年购享 8.5 折，3 年期直降 5.5 折',
    actionLabel: '咨询详情',
    query: '包年包月购买有什么折扣？支持五天无理由退款吗？',
  },
  {
    id: 'cp-refund',
    tag: '售后保障',
    highlight: '5天全退',
    title: '新购实例无忧退订权益',
    desc: '5天内全额退款，超5天按规核退',
    actionLabel: '看规则',
    query: '新购云服务器超过5天退订怎么扣费？',
  },
  {
    id: 'cp-promo',
    tag: '分销返佣',
    highlight: '出海报',
    title: 'ECS c7 计算型推广物料',
    desc: '生成专属推广海报与分销引导文案',
    actionLabel: '去生成',
    query: '帮我生成一张 c7 计算型的推广海报',
  },
]

export const DEMO_USERS = [
  { id: 'user_1001', label: 'user_1001（默认企业账号）' },
  { id: 'user_1002', label: 'user_1002（测试租户 B）' },
  { id: 'user_1003', label: 'user_1003（测试租户 C）' },
]
