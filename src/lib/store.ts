import { create } from "zustand"
import type { Conversation, Message, UserProfile, Team, AISettings } from "@/types"

// ─── Auth Store ──────────────────────────────
interface AuthState {
  user: UserProfile | null
  team: Team | null
  isLoading: boolean
  setUser: (user: UserProfile | null) => void
  setTeam: (team: Team | null) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  team: null,
  isLoading: true,
  setUser: (user) => set({ user }),
  setTeam: (team) => set({ team }),
  setLoading: (isLoading) => set({ isLoading }),
}))

// ─── Chat Store ──────────────────────────────
interface ChatState {
  conversations: Conversation[]
  activeConversation: Conversation | null
  messages: Message[]
  isStreaming: boolean
  setConversations: (conversations: Conversation[]) => void
  setActiveConversation: (conversation: Conversation | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  setIsStreaming: (isStreaming: boolean) => void
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  isStreaming: false,
  setConversations: (conversations) => set({ conversations }),
  setActiveConversation: (activeConversation) => set({ activeConversation }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setIsStreaming: (isStreaming) => set({ isStreaming }),
}))

// ─── Settings Store ──────────────────────────
interface SettingsState {
  aiSettings: AISettings | null
  theme: "light" | "dark" | "system"
  sidebarOpen: boolean
  setAISettings: (settings: AISettings | null) => void
  setTheme: (theme: "light" | "dark" | "system") => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  aiSettings: null,
  theme: "system",
  sidebarOpen: true,
  setAISettings: (aiSettings) => set({ aiSettings }),
  setTheme: (theme) => set({ theme }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}))

// ─── UI Store ────────────────────────────────
interface UIState {
  isMobileMenuOpen: boolean
  notifications: number
  setMobileMenuOpen: (open: boolean) => void
  setNotifications: (count: number) => void
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  notifications: 0,
  setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),
  setNotifications: (notifications) => set({ notifications }),
}))
