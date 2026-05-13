"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { createClient } from "@/lib/supabase/client"
import { useSupabase } from "@/providers/supabase-provider"
import {
  Users, Plus, Mail, Copy, Check, Shield, UserCog, User, MoreVertical, Trash2, Crown, Loader2,
} from "lucide-react"
import { toast } from "sonner"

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
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const { team } = useSupabase()
  const supabase = createClient()

  useEffect(() => {
    if (!team?.id) return
    supabase.from("profiles").select("*").eq("team_id", team.id).then(({ data }) => {
      if (data) setMembers(data)
      setLoading(false)
    })
  }, [team?.id])

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return
    const { error } = await supabase.from("team_invitations").insert({
      team_id: team!.id, email: inviteEmail, role: "member",
    })
    if (error) { toast.error("Invite failed: " + error.message); return }
    toast.success("Invitation sent to " + inviteEmail)
    setInviteEmail("")
  }

  const handleRemove = async (id: string) => {
    if (!confirm("Remove this member?")) return
    const { error } = await supabase.from("profiles").delete().eq("id", id)
    if (error) { toast.error("Remove failed"); return }
    toast.success("Member removed")
    setMembers(members.filter(m => m.id !== id))
  }

  const copyInviteLink = () => {
    navigator.clipboard.writeText(window.location.origin + "/signup")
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
                <CardDescription>{members.length} members on your team</CardDescription>
              </div>
              <Button size="sm" className="gap-2" onClick={handleInvite}>
                <Plus className="w-4 h-4" />
                Invite
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin" /></div>
              ) : members.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No team members yet</p>
              ) : members.map((member: any, i: number) => {
                const role = member.role as keyof typeof roleIcons
                const RoleIcon = roleIcons[role] || User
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
                          {(member.full_name || member.email || "?").split(" ").map((n: string) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{member.full_name || member.email}</span>
                          <RoleIcon className={`w-3.5 h-3.5 ${roleColors[role] || "text-muted-foreground"}`} />
                        </div>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="success">active</Badge>
                      <Badge variant="secondary" className="capitalize">{role}</Badge>
                      {role !== "owner" && (
                        <Button variant="ghost" size="icon" className="w-8 h-8 opacity-0 group-hover:opacity-100 text-destructive" onClick={() => handleRemove(member.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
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
                  <Button size="icon" onClick={handleInvite}><Plus className="w-4 h-4" /></Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <label className="text-sm font-medium">Or share invite link</label>
                <div className="flex gap-2">
                  <Input value={typeof window !== "undefined" ? window.location.origin + "/signup" : ""} readOnly className="text-xs" />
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
                <Badge variant="info" className="capitalize">{team?.plan || "free"}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Seats used</span>
                <span className="font-semibold">{members.length}/10</span>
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
