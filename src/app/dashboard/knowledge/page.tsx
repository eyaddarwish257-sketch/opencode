"use client"

import { useState, useEffect, Fragment } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { createClient } from "@/lib/supabase/client"
import { useSupabase } from "@/providers/supabase-provider"
import {
  BookOpen, Plus, Search, FileText, HelpCircle, Trash2, Edit3,
  Upload, Sparkles, Loader2,
} from "lucide-react"
import { toast } from "sonner"

export default function KnowledgeBasePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("documents")
  const [docs, setDocs] = useState<any[]>([])
  const [faqs, setFaqs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState<{ table: string; id: string } | null>(null)
  const { team } = useSupabase()
  const supabase = createClient()

  const loadData = async () => {
    if (!team?.id) return
    setLoading(true)

    const { data: documents } = await supabase
      .from("knowledge_documents").select("*").eq("team_id", team.id).order("created_at", { ascending: false })
    if (documents) setDocs(documents)

    const { data: faqList } = await supabase
      .from("faqs").select("*").eq("team_id", team.id).order("times_used", { ascending: false })
    if (faqList) setFaqs(faqList)

    setLoading(false)
  }

  useEffect(() => { loadData() }, [team?.id])

  const executeDelete = async () => {
    if (!confirmDelete) return
    const { error } = await supabase.from(confirmDelete.table).delete().eq("id", confirmDelete.id)
    setConfirmDelete(null)
    if (error) { toast.error("Delete failed"); return }
    toast.success("Deleted successfully")
    loadData()
  }

  const handleAdd = async () => {
    const title = prompt("Document title:")
    if (!title) return
    const content = prompt("Document content:")
    if (!content) return
    const { error } = await supabase.from("knowledge_documents").insert({
      team_id: team!.id, title, content, category: "general", content_type: "text",
    })
    if (error) { toast.error("Failed to add"); return }
    toast.success("Document added")
    loadData()
  }

  const handleAddFAQ = async () => {
    const question = prompt("Question:")
    if (!question) return
    const answer = prompt("Answer:")
    if (!answer) return
    const { error } = await supabase.from("faqs").insert({
      team_id: team!.id, question, answer, category: "general",
    })
    if (error) { toast.error("Failed to add"); return }
    toast.success("FAQ added")
    loadData()
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Knowledge Base</h1>
          <p className="text-muted-foreground mt-1">Train your AI with business knowledge and FAQs.</p>
        </div>
        <Button className="gradient-primary text-white gap-2" onClick={activeTab === "faqs" ? handleAddFAQ : handleAdd}>
          <Plus className="w-4 h-4" />
          Add {activeTab === "faqs" ? "FAQ" : "Document"}
        </Button>
      </motion.div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search knowledge base..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 max-w-md" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="documents" className="gap-2"><FileText className="w-4 h-4" />Documents</TabsTrigger>
          <TabsTrigger value="faqs" className="gap-2"><HelpCircle className="w-4 h-4" />FAQs</TabsTrigger>
          <TabsTrigger value="training" className="gap-2"><Sparkles className="w-4 h-4" />AI Training</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-6">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {docs.filter(d => d.title.toLowerCase().includes(searchQuery.toLowerCase())).map((doc, i) => (
                <motion.div key={doc.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <Card className="group hover:shadow-md transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><FileText className="w-5 h-5 text-primary" /></div>
                          <div>
                            <h3 className="font-semibold">{doc.title}</h3>
                            <Badge variant="secondary" className="mt-1 capitalize">{doc.category}</Badge>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="w-8 h-8 text-destructive" onClick={() => setConfirmDelete({ table: "knowledge_documents", id: doc.id })}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{doc.content}</p>
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex gap-1.5">
                          {(doc.tags || []).map((tag: string) => (
                            <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(doc.created_at).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
              {docs.length === 0 && <p className="text-muted-foreground col-span-2 text-center py-8">No documents yet. Click "Add Document" to start.</p>}
            </div>
          )}
        </TabsContent>

        <TabsContent value="faqs" className="mt-6">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>
          ) : (
            <div className="space-y-3">
              {faqs.filter(f => f.question.toLowerCase().includes(searchQuery.toLowerCase())).map((faq, i) => (
                <motion.div key={faq.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Card className="hover:shadow-md transition-all">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <HelpCircle className="w-4 h-4 text-primary" />
                            <h3 className="font-medium">{faq.question}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground ml-6">{faq.answer}</p>
                          <div className="flex items-center gap-3 mt-3 ml-6">
                            <Badge variant="secondary" className="capitalize">{faq.category}</Badge>
                            <span className="text-xs text-muted-foreground">Used {faq.times_used} times</span>
                          </div>
                        </div>
                        <div className="flex gap-1 ml-4">
                          <Button variant="ghost" size="icon" className="w-8 h-8 text-destructive" onClick={() => setConfirmDelete({ table: "faqs", id: faq.id })}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
              {faqs.length === 0 && <p className="text-muted-foreground text-center py-8">No FAQs yet. Click "Add FAQ" to start.</p>}
            </div>
          )}
          <Button className="mt-4" variant="outline" onClick={handleAddFAQ}>
            <Plus className="w-4 h-4 mr-2" />Add FAQ
          </Button>
        </TabsContent>

        <TabsContent value="training" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Training Center</CardTitle>
              <CardDescription>Upload documents to train your AI. Currently {docs.length} documents and {faqs.length} FAQs loaded.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed rounded-xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer" onClick={handleAdd}>
                <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium">Drop files here or click to upload</p>
                <p className="text-sm text-muted-foreground mt-1">Supports PDF, DOC, TXT, Markdown</p>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4">
                {[
                  { label: "Documents", value: docs.length.toString(), color: "text-blue-500" },
                  { label: "FAQs", value: faqs.length.toString(), color: "text-purple-500" },
                  { label: "Knowledge Items", value: (docs.length + faqs.length).toString(), color: "text-emerald-500" },
                ].map((stat) => (
                  <div key={stat.label} className="text-center p-4 rounded-lg bg-muted/50">
                    <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setConfirmDelete(null)}>
          <div className="bg-background rounded-xl p-6 shadow-lg max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-2">Confirm Delete</h3>
            <p className="text-sm text-muted-foreground mb-6">Are you sure you want to delete this item? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button variant="destructive" onClick={executeDelete}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
