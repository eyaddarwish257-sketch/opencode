"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { useSupabase } from "@/providers/supabase-provider"
import {
  MessageSquare,
  Users,
  Bot,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Sparkles,
  BookOpen,
  Settings,
} from "lucide-react"
import Link from "next/link"

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
}

const statCards = [
  {
    title: "Total Conversations",
    value: "1,284",
    change: "+12.5%",
    trend: "up",
    icon: MessageSquare,
    color: "from-blue-500 to-cyan-500",
  },
  {
    title: "Active Customers",
    value: "573",
    change: "+8.2%",
    trend: "up",
    icon: Users,
    color: "from-purple-500 to-pink-500",
  },
  {
    title: "AI Responses",
    value: "8,421",
    change: "+23.1%",
    trend: "up",
    icon: Bot,
    color: "from-emerald-500 to-teal-500",
  },
  {
    title: "Avg. Response Time",
    value: "1.2s",
    change: "-15.3%",
    trend: "down",
    icon: Clock,
    color: "from-orange-500 to-red-500",
  },
]

const recentConversations = [
  { id: "1", customer: "Sarah Johnson", message: "I need help with my order #1234", status: "active", time: "2m ago", platform: "web" },
  { id: "2", customer: "Mike Chen", message: "Can you tell me about your pricing?", status: "waiting", time: "5m ago", platform: "whatsapp" },
  { id: "3", customer: "Emily Davis", message: "The API integration is not working", status: "escalated", time: "12m ago", platform: "telegram" },
  { id: "4", customer: "Alex Kim", message: "Thanks for the quick help!", status: "resolved", time: "1h ago", platform: "web" },
]

export default function DashboardPage() {
  const { team } = useSupabase()

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div variants={fadeInUp} initial="initial" animate="animate" className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back{team?.name ? `, ${team.name}` : ""} — here&apos;s your overview.
          </p>
        </div>
        <Link href="/dashboard/conversations">
          <Button className="gradient-primary text-white gap-2">
            <MessageSquare className="w-4 h-4" />
            New Conversation
          </Button>
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            variants={fadeInUp}
            initial="initial"
            animate="animate"
            transition={{ delay: i * 0.1 }}
          >
            <Card className="relative overflow-hidden group hover:shadow-md transition-all">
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
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.4 }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Conversations</CardTitle>
              <Link href="/dashboard/conversations" className="text-sm text-primary hover:underline">View all</Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentConversations.map((conv) => (
                  <Link
                    key={conv.id}
                    href={`/dashboard/conversations/${conv.id}`}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-all group"
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      {conv.customer.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{conv.customer}</span>
                        <Badge variant={
                          conv.status === "active" ? "success" :
                          conv.status === "escalated" ? "destructive" :
                          conv.status === "resolved" ? "secondary" : "warning"
                        } className="text-[10px] px-1.5 py-0">
                          {conv.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate mt-0.5">{conv.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{conv.time}</span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Performance */}
        <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.5 }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">AI Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  { label: "Resolution Rate", value: 87, color: "bg-emerald-500" },
                  { label: "Customer Satisfaction", value: 94, color: "bg-blue-500" },
                  { label: "Accuracy Score", value: 92, color: "bg-purple-500" },
                  { label: "Auto-Response Rate", value: 78, color: "bg-amber-500" },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span>{metric.label}</span>
                      <span className="font-semibold">{metric.value}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className={`h-full rounded-full ${metric.color} transition-all`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div variants={fadeInUp} initial="initial" animate="animate" transition={{ delay: 0.6 }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Bot, label: "Train AI", href: "/dashboard/knowledge" },
                { icon: BookOpen, label: "Add FAQ", href: "/dashboard/knowledge" },
                { icon: Users, label: "Invite Team", href: "/dashboard/team" },
                { icon: Settings, label: "AI Settings", href: "/dashboard/settings" },
              ].map((action) => (
                <Link key={action.label} href={action.href}>
                  <div className="flex flex-col items-center gap-2 p-4 rounded-xl border hover:bg-muted/50 hover:border-primary/50 transition-all cursor-pointer group">
                    <action.icon className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    <span className="text-sm font-medium">{action.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
