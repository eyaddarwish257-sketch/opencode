"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"
import { useChatStore } from "@/lib/store"
import type { Conversation, Message } from "@/types"
import {
  Search,
  MessageSquare,
  Filter,
  MoreVertical,
  Send,
  Bot,
  User,
  Phone,
  Globe,
  MessageCircle,
  Instagram,
  Mail,
  Sparkles,
  Inbox,
  CheckCheck,
  AlertCircle,
  Loader2,
} from "lucide-react"

const platformIcons: Record<string, any> = {
  web: Globe,
  whatsapp: MessageCircle,
  telegram: Send,
  instagram: Instagram,
  messenger: MessageCircle,
  email: Mail,
}

const statusColors: Record<string, string> = {
  active: "bg-emerald-500",
  waiting: "bg-amber-500",
  resolved: "bg-blue-500",
  escalated: "bg-red-500",
  closed: "bg-gray-500",
}

const mockConversations: Conversation[] = [
  { id: "1", team_id: "", customer_name: "Sarah Johnson", customer_email: "sarah@example.com", platform: "web", status: "active", priority: "normal", is_ai_active: true, message_count: 12, last_message_at: new Date().toISOString(), created_at: new Date().toISOString(), customer_phone: null, assigned_to: null, metadata: {} },
  { id: "2", team_id: "", customer_name: "Mike Chen", customer_email: "mike@example.com", platform: "whatsapp", status: "waiting", priority: "high", is_ai_active: true, message_count: 5, last_message_at: new Date(Date.now() - 300000).toISOString(), created_at: new Date().toISOString(), customer_phone: null, assigned_to: null, metadata: {} },
  { id: "3", team_id: "", customer_name: "Emily Davis", customer_email: "emily@example.com", platform: "telegram", status: "escalated", priority: "urgent", is_ai_active: false, message_count: 24, last_message_at: new Date(Date.now() - 600000).toISOString(), created_at: new Date().toISOString(), customer_phone: null, assigned_to: null, metadata: {} },
  { id: "4", team_id: "", customer_name: "Alex Kim", customer_email: "alex@example.com", platform: "web", status: "resolved", priority: "low", is_ai_active: true, message_count: 8, last_message_at: new Date(Date.now() - 3600000).toISOString(), created_at: new Date().toISOString(), customer_phone: null, assigned_to: null, metadata: {} },
  { id: "5", team_id: "", customer_name: "Lisa Wang", customer_email: "lisa@example.com", platform: "instagram", status: "active", priority: "normal", is_ai_active: true, message_count: 3, last_message_at: new Date(Date.now() - 120000).toISOString(), created_at: new Date().toISOString(), customer_phone: null, assigned_to: null, metadata: {} },
]

const mockMessages: Record<string, Message[]> = {
  "1": [
    { id: "m1", conversation_id: "1", role: "user", content: "Hi, I need help with my order #1234. It hasn't arrived yet.", sender_name: "Sarah Johnson", created_at: new Date(Date.now() - 600000).toISOString(), content_html: null, sender_avatar: null, platform: "web", metadata: {} },
    { id: "m2", conversation_id: "1", role: "assistant", content: "Hello Sarah! I'm sorry to hear your order hasn't arrived. Let me look into that for you. Could you please confirm your shipping address on file?", sender_name: "AI Assistant", created_at: new Date(Date.now() - 590000).toISOString(), content_html: null, sender_avatar: null, platform: "web", metadata: {} },
    { id: "m3", conversation_id: "1", role: "user", content: "Yes, it's 123 Main St, New York, NY 10001", sender_name: "Sarah Johnson", created_at: new Date(Date.now() - 580000).toISOString(), content_html: null, sender_avatar: null, platform: "web", metadata: {} },
    { id: "m4", conversation_id: "1", role: "assistant", content: "Thank you! I can see your order #1234 was shipped 3 days ago via USPS. The tracking number is 9400 1234 5678 9012. It's currently in transit and expected to arrive tomorrow. Would you like me to send you the tracking link?", sender_name: "AI Assistant", created_at: new Date(Date.now() - 570000).toISOString(), content_html: null, sender_avatar: null, platform: "web", metadata: {} },
  ],
}

export default function ConversationsPage() {
  const [selectedId, setSelectedId] = useState<string>("1")
  const [searchQuery, setSearchQuery] = useState("")
  const [messageInput, setMessageInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const { conversations, setConversations, messages, setMessages, addMessage } = useChatStore()
  const supabase = createClient()

  useEffect(() => {
    setConversations(mockConversations)
    if (selectedId && mockMessages[selectedId]) {
      setMessages(mockMessages[selectedId])
    }
  }, [])

  useEffect(() => {
    if (selectedId && mockMessages[selectedId]) {
      setMessages(mockMessages[selectedId])
    }
  }, [selectedId])

  const selectedConv = conversations.find((c) => c.id === selectedId)

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedId) return

    const userMsg: Message = {
      id: `m${Date.now()}`,
      conversation_id: selectedId,
      role: "user",
      content: messageInput,
      sender_name: "You",
      created_at: new Date().toISOString(),
      content_html: null,
      sender_avatar: null,
      platform: "web",
      metadata: {},
    }

    addMessage(userMsg)
    setMessageInput("")
    setIsSending(true)

    // Simulate AI response
    setTimeout(() => {
      const aiMsg: Message = {
        id: `m${Date.now()}`,
        conversation_id: selectedId,
        role: "assistant",
        content: "Thank you for your message! I'm looking into this for you and will provide the best possible assistance. Is there anything else you'd like to add?",
        sender_name: "AI Assistant",
        created_at: new Date().toISOString(),
        content_html: null,
        sender_avatar: null,
        platform: "web",
        metadata: {},
      }
      addMessage(aiMsg)
      setIsSending(false)
    }, 1500)
  }

  const filteredConversations = conversations.filter(
    (c) =>
      c.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.customer_email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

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
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {filteredConversations.map((conv) => {
              const PlatformIcon = platformIcons[conv.platform] || MessageSquare
              const isSelected = conv.id === selectedId
              return (
                <button
                  key={conv.id}
                  onClick={() => setSelectedId(conv.id)}
                  className={`w-full text-left p-3 rounded-xl transition-all ${
                    isSelected ? "bg-primary/10 ring-1 ring-primary/20" : "hover:bg-muted"
                  }`}
                >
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
                    {conv.priority === "urgent" && (
                      <AlertCircle className="w-3.5 h-3.5 text-destructive shrink-0" />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </ScrollArea>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col">
        {/* Chat Header */}
        {selectedConv && (
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="w-9 h-9">
                <AvatarFallback className="bg-primary/10 text-primary">
                  {selectedConv.customer_name?.charAt(0) || "?"}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{selectedConv.customer_name}</span>
                  <Badge variant={selectedConv.is_ai_active ? "success" : "secondary"} className="text-[10px]">
                    {selectedConv.is_ai_active ? "AI Active" : "Human Support"}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{selectedConv.customer_email}</span>
                  <span>·</span>
                  <span className="capitalize">{selectedConv.platform}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {!selectedConv.is_ai_active && (
                <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                  <Bot className="w-3.5 h-3.5" />
                  Take Over
                </Button>
              )}
              <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4" /></Button>
            </div>
          </div>
        )}

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4 max-w-3xl mx-auto">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
              >
                {msg.role !== "user" && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}
                <div className={`max-w-[75%] ${msg.role === "user" ? "order-1" : ""}`}>
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-sm ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : msg.role === "assistant"
                        ? "bg-muted rounded-bl-md"
                        : msg.role === "agent"
                        ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 rounded-bl-md"
                        : "bg-muted/50 italic text-muted-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className={`flex items-center gap-2 mt-1 ${msg.role === "user" ? "justify-end" : ""}`}>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                    {msg.role === "user" && <CheckCheck className="w-3 h-3 text-muted-foreground" />}
                  </div>
                </div>
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </motion.div>
            ))}
            {isSending && (
              <div className="flex gap-3 items-center text-sm text-muted-foreground">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 bg-primary rounded-full animate-typing" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-typing" style={{ animationDelay: "200ms" }} />
                  <span className="w-2 h-2 bg-primary rounded-full animate-typing" style={{ animationDelay: "400ms" }} />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Chat Input */}
        <div className="p-4 border-t">
          <div className="flex items-center gap-2 max-w-3xl mx-auto">
            <Input
              placeholder="Type your message..."
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !(e.nativeEvent as any).isComposing) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              className="flex-1"
            />
            <Button onClick={handleSendMessage} disabled={!messageInput.trim() || isSending} className="shrink-0">
              {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
