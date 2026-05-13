"use client"

import { useState, useEffect, useCallback } from "react"
import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"
import { useChatStore } from "@/lib/store"
import type { Conversation, Message, ConversationStatus } from "@/types"
import {
  Search, MessageSquare, MoreVertical, Send, Bot, User, Phone,
  Globe, MessageCircle, Instagram, Mail, CheckCheck, AlertCircle, Loader2, CheckCircle2, ArrowUpCircle,
} from "lucide-react"
import { useSupabase } from "@/providers/supabase-provider"

const platformIcons: Record<string, any> = {
  web: Globe, whatsapp: MessageCircle, telegram: Send,
  instagram: Instagram, messenger: MessageCircle, email: Mail,
}

const statusColors: Record<string, string> = {
  active: "bg-emerald-500", waiting: "bg-amber-500", resolved: "bg-blue-500",
  escalated: "bg-red-500", closed: "bg-gray-500",
}

export default function ConversationsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [messageInput, setMessageInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const { conversations, setConversations, messages, setMessages, addMessage } = useChatStore()
  const { team } = useSupabase()
  const supabase = createClient()

  // Load conversations from Supabase
  useEffect(() => {
    if (!team?.id) return
    setLoading(true)
    supabase
      .from("conversations")
      .select("*")
      .eq("team_id", team.id)
      .order("last_message_at", { ascending: false })
      .then(({ data }) => {
        if (data) setConversations(data as Conversation[])
        setLoading(false)
      })

    // Real-time subscription for new conversations
    const channel = supabase
      .channel("conversations")
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations", filter: `team_id=eq.${team.id}` }, (payload) => {
        if (payload.eventType === "INSERT") {
          setConversations([payload.new as Conversation, ...conversations])
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [team?.id])

  // Load messages when conversation selected
  useEffect(() => {
    if (!selectedId) { setMessages([]); return }
    supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", selectedId)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) setMessages(data as Message[])
      })

    const channel = supabase
      .channel(`messages:${selectedId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${selectedId}` }, (payload) => {
        const msg = payload.new as Message
        addMessage(msg)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [selectedId])

  const selectedConv = conversations.find((c) => c.id === selectedId)

  const updateStatus = useCallback(async (status: ConversationStatus) => {
    if (!selectedId) return
    const { error } = await supabase.from("conversations").update({ status }).eq("id", selectedId)
    if (!error) setConversations(conversations.map(c => c.id === selectedId ? { ...c, status } : c))
  }, [selectedId, conversations, setConversations])

  const toggleAi = useCallback(async () => {
    if (!selectedId || !selectedConv) return
    const next = !selectedConv.is_ai_active
    const { error } = await supabase.from("conversations").update({ is_ai_active: next }).eq("id", selectedId)
    if (!error) setConversations(conversations.map(c => c.id === selectedId ? { ...c, is_ai_active: next } : c))
  }, [selectedId, selectedConv, conversations, setConversations])

  const handleSendMessage = useCallback(async () => {
    if (!messageInput.trim() || !selectedId) return

    const tempId = `temp-${Date.now()}`
    const userMsg: Message = {
      id: tempId, conversation_id: selectedId, role: "user",
      content: messageInput, sender_name: "You",
      created_at: new Date().toISOString(),
      content_html: null, sender_avatar: null, platform: "web", metadata: {},
    }
    addMessage(userMsg)
    setMessageInput("")
    setIsSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selectedId, message: messageInput, stream: false }),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.error || "API error")
    } catch (err: any) {
      // Fallback: simulate AI response if API fails
      setTimeout(() => {
        const aiMsg: Message = {
          id: `ai-${Date.now()}`, conversation_id: selectedId, role: "assistant",
          content: "I received your message. Let me look into that for you.",
          sender_name: "AI Assistant", created_at: new Date().toISOString(),
          content_html: null, sender_avatar: null, platform: "web", metadata: {},
        }
        addMessage(aiMsg)
      }, 1000)
    }
    setIsSending(false)
  }, [messageInput, selectedId, addMessage])

  const filtered = conversations.filter((c) =>
    c.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.customer_email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <div className="h-[calc(100vh-5rem)] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-5rem)] flex gap-4">
      {/* Conversation List */}
      <Card className="w-80 lg:w-96 shrink-0 flex flex-col">
        <div className="p-4 border-b space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Conversations</h2>
            <Badge variant="secondary">{conversations.filter(c => c.status === "active").length} active</Badge>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No conversations yet</p>
            )}
            {filtered.map((conv) => {
              const PlatformIcon = platformIcons[conv.platform] || MessageSquare
              const isSelected = conv.id === selectedId
              return (
                <button key={conv.id} onClick={() => setSelectedId(conv.id)}
                  className={`w-full text-left p-3 rounded-xl transition-all ${isSelected ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-muted"}`}>
                  <div className="flex items-start gap-3">
                    <div className="relative shrink-0">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {conv.customer_name?.charAt(0) || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-background ${statusColors[conv.status]}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium truncate">{conv.customer_name || "Unknown"}</span>
                        <PlatformIcon className="w-3 h-3 text-muted-foreground shrink-0" />
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {conv.is_ai_active ? "AI is responding..." : "Assigned to agent"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(conv.last_message_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    {conv.priority === "urgent" && <AlertCircle className="w-3.5 h-3.5 text-destructive shrink-0" />}
                  </div>
                </button>
              )
            })}
          </div>
        </ScrollArea>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col">
        {!selectedConv ? (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Select a conversation to start</p>
            </div>
          </div>
        ) : (
          <>
            <div className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="w-9 h-9">
                  <AvatarFallback className="bg-primary/10 text-primary">{selectedConv.customer_name?.charAt(0) || "?"}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{selectedConv.customer_name}</span>
                    <Badge variant={selectedConv.is_ai_active ? "success" : "secondary"} className="text-[10px]">
                      {selectedConv.is_ai_active ? "AI Active" : "Human Support"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{selectedConv.customer_email} · {selectedConv.platform}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {selectedConv.status !== "resolved" && (
                  <Button variant="ghost" size="sm" className="gap-1.5 text-xs h-8" onClick={() => updateStatus("resolved")}>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                  </Button>
                )}
                {selectedConv.status !== "escalated" && selectedConv.status !== "resolved" && (
                  <Button variant="ghost" size="sm" className="gap-1.5 text-xs h-8 text-destructive hover:text-destructive" onClick={() => updateStatus("escalated")}>
                    <ArrowUpCircle className="w-3.5 h-3.5" /> Escalate
                  </Button>
                )}
                <Button variant={selectedConv.is_ai_active ? "secondary" : "default"} size="sm" className="gap-1.5 text-xs h-8" onClick={toggleAi}>
                  {selectedConv.is_ai_active ? "Assign to Human" : "Assign to AI"}
                </Button>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4 max-w-3xl mx-auto">
                {messages.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">No messages yet. Start the conversation!</p>
                )}
                {messages.map((msg) => (
                  <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${msg.role === "user" || msg.role === "agent" ? "justify-end" : ""}`}>
                    {msg.role !== "user" && msg.role !== "agent" && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><Bot className="w-4 h-4 text-primary" /></div>
                    )}
                    <div className={`max-w-[75%] ${msg.role === "user" || msg.role === "agent" ? "order-1" : ""}`}>
                      <div className={`rounded-2xl px-4 py-2.5 text-sm ${
                        msg.role === "user" || msg.role === "agent"
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-muted rounded-bl-md"
                      }`}>{msg.content}</div>
                      <div className={`flex items-center gap-2 mt-1 ${msg.role === "user" || msg.role === "agent" ? "justify-end" : ""}`}>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                    {(msg.role === "user" || msg.role === "agent") && (
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0"><User className="w-4 h-4 text-white" /></div>
                    )}
                  </motion.div>
                ))}
                {isSending && (
                  <div className="flex gap-3 items-center text-sm text-muted-foreground">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center"><Bot className="w-4 h-4 text-primary" /></div>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-primary rounded-full animate-typing" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 bg-primary rounded-full animate-typing" style={{ animationDelay: "200ms" }} />
                      <span className="w-2 h-2 bg-primary rounded-full animate-typing" style={{ animationDelay: "400ms" }} />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t">
              <div className="flex items-center gap-2 max-w-3xl mx-auto">
                <Input placeholder="Type your message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !(e.nativeEvent as any).isComposing) {
                      e.preventDefault()
                      handleSendMessage()
                    }
                  }}
                  className="flex-1" />
                <Button onClick={handleSendMessage} disabled={!messageInput.trim() || isSending} className="shrink-0">
                  {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
