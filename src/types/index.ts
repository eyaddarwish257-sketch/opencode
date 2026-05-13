// ─── Auth ───────────────────────────────────
export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: "owner" | "admin" | "member"
  team_id: string
  credits: number
  preferences: Record<string, any>
  created_at: string
}

// ─── Team ───────────────────────────────────
export interface Team {
  id: string
  name: string
  slug: string
  logo_url: string | null
  plan: "free" | "starter" | "growth" | "enterprise"
  credits_used: number
  credits_limit: number
  settings: Record<string, any>
  created_at: string
}

// ─── Conversations ──────────────────────────
export type ConversationStatus = "active" | "waiting" | "resolved" | "escalated" | "closed"
export type ConversationPriority = "low" | "normal" | "high" | "urgent"
export type Platform = "web" | "whatsapp" | "telegram" | "instagram" | "messenger" | "email" | "api"

export interface Conversation {
  id: string
  team_id: string
  customer_email: string | null
  customer_name: string | null
  customer_phone: string | null
  platform: Platform
  status: ConversationStatus
  priority: ConversationPriority
  assigned_to: string | null
  is_ai_active: boolean
  metadata: Record<string, any>
  message_count: number
  last_message_at: string
  created_at: string
}

// ─── Messages ──────────────────────────────
export type MessageRole = "user" | "assistant" | "system" | "agent"

export interface Message {
  id: string
  conversation_id: string
  role: MessageRole
  content: string
  content_html: string | null
  sender_name: string | null
  sender_avatar: string | null
  platform: string
  metadata: Record<string, any>
  created_at: string
}

// ─── AI ─────────────────────────────────────
export interface AISettings {
  id: string
  team_id: string
  model: string
  temperature: number
  max_tokens: number
  system_prompt: string
  personality: string
  language: string
  brand_name: string | null
  brand_color: string
  welcome_message: string
}

export interface AIMemory {
  id: string
  team_id: string
  conversation_id: string | null
  customer_email: string | null
  memory_type: "fact" | "preference" | "context" | "history" | "summary"
  key: string
  value: string
  importance: number
  created_at: string
}

// ─── Knowledge ──────────────────────────────
export interface KnowledgeDocument {
  id: string
  team_id: string
  title: string
  content: string
  content_type: "text" | "html" | "markdown"
  category: string
  tags: string[]
  is_published: boolean
  file_url: string | null
  file_type: string | null
  created_at: string
}

export interface FAQ {
  id: string
  team_id: string
  question: string
  answer: string
  category: string
  tags: string[]
  is_published: boolean
  times_used: number
  created_at: string
}

// ─── Customer ───────────────────────────────
export interface Customer {
  id: string
  team_id: string
  email: string | null
  name: string | null
  phone: string | null
  avatar_url: string | null
  platform: string
  total_conversations: number
  last_contacted_at: string
  created_at: string
}

// ─── Analytics ──────────────────────────────
export interface AnalyticsEvent {
  id: string
  team_id: string
  event_type: string
  event_data: Record<string, any>
  created_at: string
}

export interface DailyStats {
  id: string
  team_id: string
  date: string
  conversations_count: number
  messages_count: number
  ai_messages_count: number
  human_messages_count: number
  resolved_count: number
  escalated_count: number
  new_customers_count: number
  avg_response_time_seconds: number
  satisfaction_score: number | null
}

// ─── Subscription ────────────────────────────
export interface Subscription {
  id: string
  team_id: string
  plan: "free" | "starter" | "growth" | "enterprise"
  status: "active" | "canceled" | "past_due" | "trialing"
  credits_limit: number
  current_period_end: string | null
}

// ─── API Responses ──────────────────────────
export interface APIResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  total: number
  page: number
  limit: number
  hasMore: boolean
}
