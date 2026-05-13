"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useSupabase } from "@/providers/supabase-provider"
import {
  Bot, Palette, Bell, Key, Globe, Sliders, Save, Smartphone, Mail,
  MessageSquare, Send, Users, Copy, Check, Loader2,
} from "lucide-react"

const models = [
  { value: "openai/gpt-4o-mini", label: "GPT-4o Mini (Fast)" },
  { value: "openai/gpt-4o", label: "GPT-4o (Best)" },
  { value: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
  { value: "meta-llama/llama-3-70b", label: "Llama 3 70B" },
]

const personalities = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "casual", label: "Casual" },
  { value: "formal", label: "Formal" },
  { value: "custom", label: "Custom" },
]

const platformDefs = [
  { key: "web", icon: Globe, name: "Web Chat Widget", desc: "Embed on your website" },
  { key: "whatsapp", icon: MessageSquare, name: "WhatsApp", desc: "Connect WhatsApp Business API" },
  { key: "telegram", icon: Send, name: "Telegram", desc: "Connect Telegram bot" },
  { key: "instagram", icon: MessageSquare, name: "Instagram", desc: "Connect Instagram messaging" },
  { key: "messenger", icon: MessageSquare, name: "Facebook Messenger", desc: "Connect Messenger" },
  { key: "email", icon: Mail, name: "Email", desc: "Forward support emails" },
]

const languages = [
  { value: "auto", label: "Auto-Detect" },
  { value: "en", label: "English" },
  { value: "ar", label: "Arabic" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
]

export default function SettingsPage() {
  const [model, setModel] = useState("openai/gpt-4o-mini")
  const [personality, setPersonality] = useState("professional")
  const [language, setLanguage] = useState("auto")
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [webhooks, setWebhooks] = useState<any[]>([])
  const [loadingWebhooks, setLoadingWebhooks] = useState(true)
  const [copiedIdx, setCopiedIdx] = useState<string | null>(null)
  const supabase = createClient()
  const { team } = useSupabase()

  useEffect(() => {
    if (!team?.id) return
    supabase.from("webhook_endpoints").select("*").eq("team_id", team.id).then(({ data }) => {
      if (data) setWebhooks(data)
      setLoadingWebhooks(false)
    })
  }, [team?.id])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aiSettings: { model, personality, language } }),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.error)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (e: any) {
      alert("Save failed: " + e.message)
    }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your AI, branding, and account settings.</p>
        </div>
        <Button onClick={handleSave} className="gradient-primary text-white gap-2">
          <Save className="w-4 h-4" />
          {saved ? "Saved!" : "Save Changes"}
        </Button>
      </motion.div>

      <Tabs defaultValue="ai" className="space-y-6">
        <TabsList>
          <TabsTrigger value="ai" className="gap-2"><Bot className="w-4 h-4" /> AI Settings</TabsTrigger>
          <TabsTrigger value="branding" className="gap-2"><Palette className="w-4 h-4" /> Branding</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2"><Bell className="w-4 h-4" /> Notifications</TabsTrigger>
          <TabsTrigger value="integrations" className="gap-2"><Key className="w-4 h-4" /> Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="ai">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>AI Model</CardTitle>
                <CardDescription>Choose the AI model for customer responses</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Model</label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger className="w-full max-w-md">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {models.map((m) => (
                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Temperature ({0.7})</label>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    defaultValue="0.7"
                    className="w-full max-w-md"
                  />
                  <p className="text-xs text-muted-foreground">Lower = more predictable, Higher = more creative</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Tokens</label>
                  <Input type="number" defaultValue={2048} className="max-w-md" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Personality & Language</CardTitle>
                <CardDescription>Customize how your AI communicates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Personality</label>
                    <Select value={personality} onValueChange={setPersonality}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {personalities.map((p) => (
                          <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Language</label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {languages.map((l) => (
                          <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">System Prompt</label>
                  <textarea
                    className="w-full min-h-[120px] rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    defaultValue="You are a helpful customer support assistant. Be polite, professional, and concise. Always aim to resolve the customer's issue in the fewest messages possible."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Welcome Message</label>
                  <Input defaultValue="Hello! How can I help you today?" className="max-w-md" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="branding">
          <Card>
            <CardHeader>
              <CardTitle>Brand Customization</CardTitle>
              <CardDescription>Customize the look and feel of your support widget</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Brand Name</label>
                  <Input placeholder="Your Company" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Brand Color</label>
                  <div className="flex gap-2">
                    <Input type="color" defaultValue="#2563eb" className="w-12 h-10 p-1" />
                    <Input value="#2563eb" className="flex-1" />
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-medium">Chat Widget Preview</h3>
                <div className="border rounded-xl p-6 bg-muted/30 max-w-sm">
                  <div className="bg-background rounded-xl shadow-lg border p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm">AI</div>
                      <div>
                        <p className="text-sm font-medium">SupportAI</p>
                        <p className="text-xs text-muted-foreground">Online</p>
                      </div>
                    </div>
                    <div className="bg-muted rounded-lg p-3 text-sm mb-3">
                      Hello! How can I help you today?
                    </div>
                    <div className="flex gap-2">
                      <Input placeholder="Type a message..." className="text-sm" />
                      <Button size="sm" className="shrink-0 gradient-primary text-white">Send</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Choose what notifications you want to receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { icon: MessageSquare, label: "New Conversations", desc: "When a new conversation starts" },
                { icon: Bot, label: "AI Escalations", desc: "When AI escalates to human support" },
                { icon: Users, label: "Team Activity", desc: "When team members take actions" },
                { icon: Bell, label: "Weekly Reports", desc: "Weekly analytics summary" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
                      <item.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                  </div>
                  <Switch defaultChecked />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle>Platform Integrations</CardTitle>
              <CardDescription>Connect your support channels</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingWebhooks ? (
                <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin" /></div>
              ) : platformDefs.map((platform) => {
                const existing = webhooks.find(w => w.platform === platform.key)
                const connected = !!existing
                return (
                  <div key={platform.name} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <platform.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{platform.name}</p>
                        <p className="text-xs text-muted-foreground">{platform.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {connected && existing?.webhook_url && (
                        <Button variant="ghost" size="sm" className="gap-1.5 text-xs h-8" onClick={() => {
                          navigator.clipboard.writeText(existing.webhook_url)
                          setCopiedIdx(existing.id)
                          setTimeout(() => setCopiedIdx(null), 2000)
                        }}>
                          {copiedIdx === existing.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedIdx === existing.id ? "Copied" : "Copy URL"}
                        </Button>
                      )}
                      <Badge variant={connected ? "success" : "secondary"}>
                        {connected ? "Connected" : "Disconnected"}
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
