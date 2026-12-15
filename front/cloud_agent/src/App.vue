<template>
  <div class="mall-workbench">
    <TopNavBar
      :categories="SERVICE_CATEGORIES"
      :active-category="activeCategory"
      :current-user-id="currentUserId"
      :users="DEMO_USERS"
      :pending-approvals-count="pendingApprovalsCount"
      :show-left-sidebar="showLeftSidebar"
      :show-right-panel="showRightPanel"
      @select-category="handleSelectCategory"
      @change-user="handleChangeUser"
      @toggle-left="showLeftSidebar = !showLeftSidebar"
      @toggle-right="showRightPanel = !showRightPanel"
      @open-approvals="openApprovalsPanel"
    />

    <div class="workbench-body">
      <SessionSidebar
        v-show="showLeftSidebar"
        :sessions="sessions"
        :current-session-id="currentSessionId"
        @create="createNewSession"
        @select="switchSession"
        @delete="deleteSession"
      />

      <main class="chat-stage">
        <div ref="messageListRef" class="stage-scroll">
          <WelcomeStorefront
            v-if="messages.length === 0"
            :active-category="activeCategory"
            :quick-services="QUICK_SERVICES"
            :products="FEATURED_PRODUCTS"
            :scenario-groups="SCENARIO_GROUPS"
            @send="sendQuery"
            @select-category="handleSelectCategory"
          />

          <div v-else class="messages-container">
            <MessageItem
              v-for="(msg, index) in messages"
              :key="`${currentSessionId}-${index}`"
              :msg="msg"
              :index="index"
              @toggle-downvote="toggleDownvote"
              @submit-feedback="submitFeedback"
              @hitl-decision="submitHitlDecision"
              @preview-image="previewImageUrl = $event"
            />
          </div>
        </div>

        <ChatComposer
          v-model="inputQuery"
          :is-loading="isLoading"
          :current-user-id="currentUserId"
          :chips="COMPOSER_CHIPS"
          @send="sendQuery"
        />
      </main>

      <ServicePanel
        v-show="showRightPanel"
        :current-user-id="currentUserId"
        :actions="actionProposals"
        :actions-loading="actionsLoading"
        :actions-offline="actionsOffline"
        :coupons="PROMO_COUPONS"
        @send="sendQuery"
        @refresh-actions="fetchActionProposals"
      />
    </div>

    <!-- 海报或附图放大预览弹窗 -->
    <el-dialog
      v-model="previewDialogVisible"
      title="物料大图预览"
      width="min(720px, 92vw)"
      align-center
      destroy-on-close
    >
      <div class="preview-image-wrap">
        <img v-if="previewImageUrl" :src="previewImageUrl" alt="推广物料预览" class="preview-img" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import TopNavBar from '@/components/TopNavBar.vue'
import SessionSidebar from '@/components/SessionSidebar.vue'
import WelcomeStorefront from '@/components/WelcomeStorefront.vue'
import MessageItem from '@/components/MessageItem.vue'
import ChatComposer from '@/components/ChatComposer.vue'
import ServicePanel from '@/components/ServicePanel.vue'
import {
  COMPOSER_CHIPS,
  DEMO_USERS,
  FEATURED_PRODUCTS,
  PROMO_COUPONS,
  QUICK_SERVICES,
  SCENARIO_GROUPS,
  SERVICE_CATEGORIES,
} from '@/data/mallCatalog'
import type {
  ActionProposal,
  Message,
  ServiceCategoryKey,
  SessionItem,
} from '@/types/chat'

const STORAGE_SESSIONS_KEY = 'cloud_agent_sessions_v1'
const TAB_SESSION_KEY = 'cloud_agent_tab_session_v1'
const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000/api'

const inputQuery = ref('')
const isLoading = ref(false)
const messageListRef = ref<HTMLElement | null>(null)
const currentSessionId = ref('session_default_1')
const currentUserId = ref('user_1001')
const activeCategory = ref<ServiceCategoryKey>('all')

const showLeftSidebar = ref(true)
const showRightPanel = ref(true)

const actionProposals = ref<ActionProposal[]>([])
const actionsLoading = ref(false)
const actionsOffline = ref(false)

const previewImageUrl = ref<string | null>(null)
const previewDialogVisible = computed({
  get: () => Boolean(previewImageUrl.value),
  set: (val: boolean) => {
    if (!val) previewImageUrl.value = null
  },
})

const sessions = ref<SessionItem[]>([
  { id: 'session_default_1', name: '新对话', messages: [] },
])

const messages = computed<Message[]>({
  get() {
    const found = sessions.value.find((s) => s.id === currentSessionId.value)
    return found ? found.messages : []
  },
  set(val: Message[]) {
    const found = sessions.value.find((s) => s.id === currentSessionId.value)
    if (found) {
      found.messages = val
    }
  },
})

const pendingApprovalsCount = computed(() => {
  const fromApi = actionProposals.value.filter((a) => a.status === 'pending').length
  if (fromApi > 0) return fromApi
  return messages.value.filter((m) => Boolean(m.interrupt) && !m.interruptDecision).length
})

const persistSessions = () => {
  try {
    // 剥离瞬态 UI 加载标记，避免刷新后卡在 loading 状态
    const serializable = sessions.value.map((s) => ({
      id: s.id,
      name: s.name,
      messages: s.messages.map((m) => ({
        ...m,
        streaming: false,
        feedbackSubmitting: false,
        interruptSubmitting: false,
      })),
    }))
    localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(serializable))
  } catch (e) {
    console.warn('Failed to persist sessions:', e)
  }
}

const loadSessionsFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        sessions.value = parsed
      }
    }
    const savedTabSession = sessionStorage.getItem(TAB_SESSION_KEY)
    if (savedTabSession && sessions.value.some((s) => s.id === savedTabSession)) {
      currentSessionId.value = savedTabSession
    } else if (sessions.value[0]) {
      currentSessionId.value = sessions.value[0].id
    }
  } catch (e) {
    console.warn('Failed to load sessions:', e)
  }
}

const syncResponsivePanels = () => {
  const w = window.innerWidth
  if (w < 960) {
    showLeftSidebar.value = false
    showRightPanel.value = false
  } else if (w < 1280) {
    showLeftSidebar.value = true
    showRightPanel.value = false
  } else {
    showLeftSidebar.value = true
    showRightPanel.value = true
  }
}

const fetchActionProposals = async () => {
  actionsLoading.value = true
  try {
    const resp = await fetch(
      `${API_BASE}/actions?user_id=${encodeURIComponent(currentUserId.value)}`
    )
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`)
    }
    const data = await resp.json()
    actionProposals.value = Array.isArray(data.data) ? data.data : []
    actionsOffline.value = false
  } catch {
    actionsOffline.value = true
    actionProposals.value = []
  } finally {
    actionsLoading.value = false
  }
}

const onStorageSync = (ev: StorageEvent) => {
  if (ev.key === STORAGE_SESSIONS_KEY && ev.newValue) {
    try {
      const parsed = JSON.parse(ev.newValue)
      if (Array.isArray(parsed) && parsed.length > 0) {
        sessions.value = parsed
      }
    } catch {
      // ignore
    }
  }
}

onMounted(() => {
  loadSessionsFromStorage()
  syncResponsivePanels()
  fetchActionProposals()
  window.addEventListener('storage', onStorageSync)
  window.addEventListener('resize', syncResponsivePanels)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', onStorageSync)
  window.removeEventListener('resize', syncResponsivePanels)
})

watch(
  sessions,
  () => {
    persistSessions()
  },
  { deep: true }
)

const scrollToBottom = async () => {
  await nextTick()
  if (messageListRef.value) {
    messageListRef.value.scrollTop = messageListRef.value.scrollHeight
  }
}

const createNewSession = () => {
  const newId = `session_${Date.now()}`
  sessions.value.unshift({ id: newId, name: '新对话', messages: [] })
  currentSessionId.value = newId
  sessionStorage.setItem(TAB_SESSION_KEY, newId)
}

const switchSession = (id: string) => {
  if (currentSessionId.value === id) return
  currentSessionId.value = id
  sessionStorage.setItem(TAB_SESSION_KEY, id)
  scrollToBottom()
}

const deleteSession = (id: string) => {
  const idx = sessions.value.findIndex((s) => s.id === id)
  if (idx === -1) return
  sessions.value.splice(idx, 1)
  if (sessions.value.length === 0) {
    const fallbackId = `session_${Date.now()}`
    sessions.value.push({ id: fallbackId, name: '新对话', messages: [] })
    currentSessionId.value = fallbackId
  } else if (currentSessionId.value === id) {
    currentSessionId.value = sessions.value[0]?.id || 'session_default_1'
  }
  sessionStorage.setItem(TAB_SESSION_KEY, currentSessionId.value)
}

const handleSelectCategory = (category: ServiceCategoryKey) => {
  activeCategory.value = category
  // 若用户正在对话中点击顶栏分类，切回或新建一个空白商城首页以便浏览对应品类
  if (messages.value.length > 0 && category !== 'all') {
    const existingEmpty = sessions.value.find((s) => s.messages.length === 0)
    if (existingEmpty) {
      currentSessionId.value = existingEmpty.id
      sessionStorage.setItem(TAB_SESSION_KEY, existingEmpty.id)
    } else {
      createNewSession()
    }
  }
}

const handleChangeUser = (userId: string) => {
  if (currentUserId.value === userId) return
  currentUserId.value = userId
  fetchActionProposals()
}

const openApprovalsPanel = () => {
  showRightPanel.value = true
  fetchActionProposals()
}

const readSseStream = async (response: Response, targetMsg: Message) => {
  const reader = response.body?.getReader()
  const decoder = new TextDecoder('utf-8')
  if (!reader) return

  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      const dataStr = line.slice(6).trim()
      if (!dataStr || dataStr === '[DONE]') continue
      try {
        const data = JSON.parse(dataStr)
        if (data.status) {
          targetMsg.statusText = data.status
        }
        if (data.content) {
          targetMsg.content += data.content
          scrollToBottom()
        }
        if (data.interrupt) {
          targetMsg.interrupt = data.interrupt
          fetchActionProposals()
          scrollToBottom()
        }
        if (data.trace_id) {
          targetMsg.traceId = data.trace_id
        }
        if (data.done) {
          targetMsg.streaming = false
        }
      } catch (e) {
        console.error('Error parsing SSE data:', e, dataStr)
      }
    }
  }
}

const sendQuery = async (query: string) => {
  if (!query.trim() || isLoading.value) return

  const text = query.trim()
  inputQuery.value = ''

  const activeSession = sessions.value.find((s) => s.id === currentSessionId.value)
  if (activeSession && activeSession.name === '新对话') {
    activeSession.name = text.length > 14 ? `${text.slice(0, 14)}...` : text
  }

  messages.value.push({ role: 'user', content: text })
  scrollToBottom()

  isLoading.value = true

  const assistantMessage: Message = {
    role: 'assistant',
    content: '',
    query: text,
    streaming: true,
    feedback: null,
  }
  messages.value.push(assistantMessage)
  const currentMsgIndex = messages.value.length - 1
  const reactiveMsg = messages.value[currentMsgIndex]

  try {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: text,
        user_id: currentUserId.value,
        session_id: currentSessionId.value,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    isLoading.value = false
    if (reactiveMsg) {
      await readSseStream(response, reactiveMsg)
    }
  } catch (error) {
    console.error('API Error:', error)
    if (reactiveMsg) {
      reactiveMsg.content = '❌ 请求失败，请检查后端服务是否启动 (FastAPI port 5000)。'
    }
  } finally {
    if (reactiveMsg) {
      reactiveMsg.streaming = false
    }
    isLoading.value = false
    scrollToBottom()
  }
}

const toggleDownvote = (index: number) => {
  const msg = messages.value[index]
  if (!msg || msg.feedback) return
  msg.showDownComment = !msg.showDownComment
}

const submitFeedback = async (index: number, rating: 'up' | 'down') => {
  const msg = messages.value[index]
  if (!msg || msg.feedback || msg.feedbackSubmitting) return

  msg.feedbackSubmitting = true
  try {
    const resp = await fetch(`${API_BASE}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: currentSessionId.value,
        trace_id: msg.traceId || '',
        query: msg.query || '',
        answer: msg.content,
        rating,
        resolved: rating === 'up',
        comment: msg.downComment || '',
        user_id: currentUserId.value,
      }),
    })
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`)
    }
    const data = await resp.json()
    msg.feedback = rating
    msg.showDownComment = false
    if (rating === 'up') {
      msg.feedbackNotice = '感谢反馈，已记录优质回答'
    } else if (data.escalated_ticket_id) {
      msg.feedbackNotice = `已记录反馈并自动升级人工工单：${data.escalated_ticket_id}`
    } else {
      msg.feedbackNotice = '已记录反馈，将用于优化回答质量'
    }
  } catch (e) {
    console.error('Feedback Error:', e)
    msg.feedbackNotice = '反馈提交失败，请稍后重试'
  } finally {
    msg.feedbackSubmitting = false
  }
}

const submitHitlDecision = async (index: number, decision: 'approved' | 'rejected') => {
  const msg = messages.value[index]
  if (!msg || !msg.interrupt || msg.interruptDecision || msg.interruptSubmitting) return

  msg.interruptSubmitting = true
  try {
    let executionTicketId = ''
    if (msg.interrupt.action_id) {
      const actionResp = await fetch(`${API_BASE}/actions/${msg.interrupt.action_id}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          comment: decision === 'approved' ? '前端用户确认批准' : '前端用户拒绝取消',
          user_id: currentUserId.value,
        }),
      })
      if (actionResp.ok) {
        const actionData = await actionResp.json()
        executionTicketId = actionData.execution_ticket_id || ''
      }
    }

    msg.interruptDecision = decision
    msg.streaming = true
    const resumeResp = await fetch(`${API_BASE}/chat/resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        session_id: currentSessionId.value,
        decision,
        comment: decision === 'approved' ? '前端用户确认批准' : '前端用户拒绝取消',
        action_id: msg.interrupt.action_id || null,
        execution_ticket_id: executionTicketId || null,
        user_id: currentUserId.value,
      }),
    })
    if (resumeResp.ok) {
      await readSseStream(resumeResp, msg)
    }
    fetchActionProposals()
  } catch (e) {
    console.error('HITL Resume Error:', e)
  } finally {
    msg.streaming = false
    msg.interruptSubmitting = false
    scrollToBottom()
  }
}
</script>

<style scoped>
.mall-workbench {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--cm-bg);
  overflow: hidden;
}

.workbench-body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}

.chat-stage {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: var(--cm-bg);
  position: relative;
}

.stage-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 24px 8px;
  scroll-behavior: smooth;
}

.messages-container {
  max-width: 1020px;
  margin: 0 auto;
  padding-bottom: 12px;
}

.preview-image-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
}

.preview-img {
  max-width: 100%;
  max-height: 75vh;
  border-radius: 12px;
  box-shadow: var(--cm-shadow-md);
}

@media (max-width: 780px) {
  .stage-scroll {
    padding: 14px 14px 6px;
  }
}
</style>
