"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import {
  Users,
  Plus,
  Mail,
  Copy,
  Check,
  Shield,
  UserCog,
  User,
  MoreVertical,
  Trash2,
  Crown,
} from "lucide-react"

const teamMembers = [
  { id: "1", name: "John Doe", email: "john@company.com", role: "owner" as const, status: "active" },
  { id: "2", name: "Sarah Smith", email: "sarah@company.com", role: "admin" as const, status: "active" },
  { id: "3", name: "Mike Johnson", email: "mike@company.com", role: "member" as const, status: "active" },
  { id: "4", name: "Emily Brown", email: "emily@company.com", role: "member" as const, status: "pending" },
]

const roleIcons = {
  owner: Crown,
  admin: Shield,
  member: User,
}

const roleColors = {
  owner: "text-amber-500",
  admin: "text-blue-500",
  member: "text-muted-foreground",
}

export default function TeamPage() {
  const [inviteEmail, setInviteEmail] = useState("")
  const [copied, setCopied] = useState(false)

  const copyInviteLink = () => {
    navigator.clipboard.writeText("https://app.supportai.com/invite/abc123")
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Team</h1>
          <p className="text-muted-foreground mt-1">Manage your team members and permissions.</p>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Team Members */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Team Members</CardTitle>
                <CardDescription>{teamMembers.length} members on your team</CardDescription>
              </div>
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Invite
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {teamMembers.map((member, i) => {
                const RoleIcon = roleIcons[member.role]
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {member.name.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{member.name}</span>
                          <RoleIcon className={`w-3.5 h-3.5 ${roleColors[member.role]}`} />
                        </div>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={member.status === "active" ? "success" : "warning"}>
                        {member.status}
                      </Badge>
                      <Badge variant="secondary" className="capitalize">{member.role}</Badge>
                      <Button variant="ghost" size="icon" className="w-8 h-8 opacity-0 group-hover:opacity-100">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Invite Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Invite Member</CardTitle>
              <CardDescription>Send an invitation to join your team</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email address</label>
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="colleague@company.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                  <Button size="icon"><Plus className="w-4 h-4" /></Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <label className="text-sm font-medium">Or share invite link</label>
                <div className="flex gap-2">
                  <Input value="https://app.supportai.com/invite/abc123" readOnly className="text-xs" />
                  <Button variant="outline" size="icon" onClick={copyInviteLink}>
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Team Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Current plan</span>
                <Badge variant="info">Growth</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Seats used</span>
                <span className="font-semibold">{teamMembers.length}/10</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-2/5 bg-primary rounded-full" />
              </div>
              <Button variant="outline" className="w-full">Manage Plan</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
