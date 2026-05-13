"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart3,
  TrendingUp,
  Users,
  MessageSquare,
  Bot,
  Clock,
  Download,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
}

const stats = [
  { label: "Total Conversations", value: "12,847", change: "+12.5%", trend: "up", icon: MessageSquare, color: "from-blue-500 to-cyan-500" },
  { label: "AI Response Rate", value: "87.3%", change: "+5.2%", trend: "up", icon: Bot, color: "from-purple-500 to-pink-500" },
  { label: "Customer Satisfaction", value: "94.2%", change: "+2.1%", trend: "up", icon: TrendingUp, color: "from-emerald-500 to-teal-500" },
  { label: "Avg Response Time", value: "1.2s", change: "-0.3s", trend: "down", icon: Clock, color: "from-orange-500 to-red-500" },
]

const chartData = [
  { name: "Mon", conversations: 240, resolved: 180, ai: 200 },
  { name: "Tue", conversations: 300, resolved: 220, ai: 260 },
  { name: "Wed", conversations: 280, resolved: 210, ai: 240 },
  { name: "Thu", conversations: 350, resolved: 260, ai: 310 },
  { name: "Fri", conversations: 290, resolved: 230, ai: 250 },
  { name: "Sat", conversations: 200, resolved: 160, ai: 180 },
  { name: "Sun", conversations: 180, resolved: 140, ai: 160 },
]

const topFaqs = [
  { question: "How do I reset my password?", count: 345, trend: "+12%" },
  { question: "What payment methods do you accept?", count: 289, trend: "+8%" },
  { question: "How long does shipping take?", count: 234, trend: "+15%" },
  { question: "Can I change my subscription?", count: 187, trend: "+5%" },
  { question: "How do I cancel my account?", count: 145, trend: "-3%" },
]

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <motion.div variants={fadeInUp} initial="initial" animate="animate" className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Analytics</h1>
          <p className="text-muted-foreground mt-1">Track performance, trends, and customer satisfaction.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Calendar className="w-4 h-4" />
            Last 7 days
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: i * 0.1 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} p-2`}>
                    <stat.icon className="w-full h-full text-white" />
                  </div>
                  <Badge variant={stat.trend === "up" ? "success" : "warning"} className="gap-1">
                    {stat.trend === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {stat.change}
                  </Badge>
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Chart */}
      <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.4 }}>
        <Card>
          <CardHeader>
            <CardTitle>Conversations Overview</CardTitle>
            <CardDescription>Daily conversations, resolutions, and AI responses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end gap-2">
              {chartData.map((day) => (
                <div key={day.name} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="w-full flex gap-0.5 items-end h-52">
                    <div
                      className="flex-1 bg-primary/20 rounded-t-sm hover:bg-primary/30 transition-all"
                      style={{ height: `${(day.conversations / 350) * 100}%` }}
                      title={`Conversations: ${day.conversations}`}
                    />
                    <div
                      className="flex-1 bg-emerald-500/20 rounded-t-sm hover:bg-emerald-500/30 transition-all"
                      style={{ height: `${(day.resolved / 350) * 100}%` }}
                      title={`Resolved: ${day.resolved}`}
                    />
                    <div
                      className="flex-1 bg-purple-500/20 rounded-t-sm hover:bg-purple-500/30 transition-all"
                      style={{ height: `${(day.ai / 350) * 100}%` }}
                      title={`AI: ${day.ai}`}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{day.name}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-6 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-primary/20" /> Conversations</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-emerald-500/20" /> Resolved</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-purple-500/20" /> AI Responses</div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top FAQs */}
        <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader>
              <CardTitle>Top FAQs</CardTitle>
              <CardDescription>Most frequently asked questions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topFaqs.map((faq, i) => (
                  <div key={faq.question} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground w-5">{i + 1}.</span>
                      <span className="text-sm">{faq.question}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{faq.count}</span>
                      <Badge variant={faq.trend.startsWith("+") ? "success" : "destructive"} className="text-[10px]">
                        {faq.trend}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Platform Distribution */}
        <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.6 }}>
          <Card>
            <CardHeader>
              <CardTitle>Platform Distribution</CardTitle>
              <CardDescription>Conversations by platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { platform: "Web Chat", percentage: 45, count: 5781, color: "bg-blue-500" },
                  { platform: "WhatsApp", percentage: 25, count: 3212, color: "bg-emerald-500" },
                  { platform: "Telegram", percentage: 15, count: 1927, color: "bg-sky-500" },
                  { platform: "Instagram", percentage: 10, count: 1285, color: "bg-pink-500" },
                  { platform: "Email", percentage: 5, count: 642, color: "bg-amber-500" },
                ].map((item) => (
                  <div key={item.platform}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span>{item.platform}</span>
                      <span className="font-semibold">{item.percentage}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all`}
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
