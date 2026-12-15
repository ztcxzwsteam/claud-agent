export type ServiceCategoryKey = 'all' | 'product' | 'billing' | 'finops' | 'promotion'

export interface HitlInterrupt {
  action_id?: string
  instance_id?: string
  current_spec?: string
  action_type?: string
  target_spec?: string
  estimated_monthly_saving?: number
  message?: string
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
  query?: string
  traceId?: string
  statusText?: string
  streaming?: boolean
  timestamp?: string
  feedback?: 'up' | 'down' | null
  showDownComment?: boolean
  downComment?: string
  feedbackSubmitting?: boolean
  feedbackNotice?: string
  interrupt?: HitlInterrupt | null
  interruptDecision?: 'approved' | 'rejected' | null
  interruptSubmitting?: boolean
}

export interface SessionItem {
  id: string
  name: string
  messages: Message[]
}

export interface ActionProposal {
  action_id: string
  instance_id: string
  action_type: string
  target_spec: string
  estimated_monthly_saving?: number | null
  reason?: string
  status: 'pending' | 'approved' | 'rejected' | string
  decision_comment?: string
  created_at?: string
}

export interface ServiceCategory {
  key: ServiceCategoryKey
  label: string
}

export interface QuickServiceItem {
  id: string
  title: string
  subtitle: string
  category: Exclude<ServiceCategoryKey, 'all'>
  tone: 'orange' | 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo'
  iconName: 'Cpu' | 'List' | 'Monitor' | 'DataLine' | 'Promotion' | 'Ticket'
  query: string
}

export interface CloudProduct {
  id: string
  name: string
  sku: string
  badge: string
  badgeTone: 'orange' | 'blue' | 'purple' | 'emerald'
  specs: string[]
  price: string
  unit: string
  discountTag: string
  category: Exclude<ServiceCategoryKey, 'all'>
  primaryBtnLabel: string
  primaryQuery: string
  secondaryBtnLabel: string
  secondaryQuery: string
}

export interface ScenarioGroup {
  id: string
  category: Exclude<ServiceCategoryKey, 'all'>
  title: string
  badge: string
  description: string
  iconName: 'Monitor' | 'List' | 'DataLine' | 'Share'
  tone: 'blue' | 'orange' | 'emerald' | 'rose'
  items: Array<{
    label: string
    query: string
  }>
}

export interface PromoCoupon {
  id: string
  tag: string
  highlight: string
  title: string
  desc: string
  actionLabel: string
  query: string
}
