"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  BookOpen,
  Plus,
  Search,
  FileText,
  HelpCircle,
  Trash2,
  Edit3,
  Globe,
  Upload,
  Sparkles,
  Copy,
  Check,
} from "lucide-react"

const mockDocs = [
  { id: "1", title: "Product Setup Guide", category: "guide", content: "Step-by-step guide for setting up your account...", tags: ["setup", "beginner"], updated: "2h ago" },
  { id: "2", title: "Shipping Policy", category: "policy", content: "Our shipping policy covers domestic and international...", tags: ["shipping", "policy"], updated: "1d ago" },
  { id: "3", title: "API Documentation", category: "guide", content: "Complete API reference for developers...", tags: ["api", "dev"], updated: "3d ago" },
  { id: "4", title: "Return & Refund Policy", category: "policy", content: "Customers can return items within 30 days...", tags: ["returns", "refunds"], updated: "1w ago" },
]

const mockFAQs = [
  { id: "1", question: "How do I reset my password?", answer: "Go to Settings > Security > Reset Password. You'll receive an email with instructions.", category: "account", used: 234 },
  { id: "2", question: "What payment methods do you accept?", answer: "We accept Visa, Mastercard, American Express, PayPal, and Apple Pay.", category: "billing", used: 189 },
  { id: "3", question: "How long does shipping take?", answer: "Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days.", category: "shipping", used: 156 },
  { id: "4", question: "Can I change my subscription plan?", answer: "Yes, you can upgrade or downgrade at any time from your billing settings.", category: "billing", used: 98 },
]

export default function KnowledgeBasePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("documents")

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Knowledge Base</h1>
          <p className="text-muted-foreground mt-1">Train your AI with business knowledge and FAQs.</p>
        </div>
        <Button className="gradient-primary text-white gap-2">
          <Plus className="w-4 h-4" />
          Add Document
        </Button>
      </motion.div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search knowledge base..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 max-w-md"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="documents" className="gap-2">
            <FileText className="w-4 h-4" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="faqs" className="gap-2">
            <HelpCircle className="w-4 h-4" />
            FAQs
          </TabsTrigger>
          <TabsTrigger value="training" className="gap-2">
            <Sparkles className="w-4 h-4" />
            AI Training
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-6">
          <div className="grid gap-4 md:grid-cols-2">
            {mockDocs.map((doc, i) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="group hover:shadow-md transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{doc.title}</h3>
                          <Badge variant="secondary" className="mt-1 capitalize">{doc.category}</Badge>
                        </div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="w-8 h-8"><Edit3 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 text-destructive"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{doc.content}</p>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex gap-1.5">
                        {doc.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">{doc.updated}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="faqs" className="mt-6">
          <div className="space-y-3">
            {mockFAQs.map((faq, i) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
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
                          <span className="text-xs text-muted-foreground">Used {faq.used} times</span>
                        </div>
                      </div>
                      <div className="flex gap-1 ml-4">
                        <Button variant="ghost" size="icon" className="w-8 h-8"><Edit3 className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 text-destructive"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <Button className="mt-4" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add FAQ
          </Button>
        </TabsContent>

        <TabsContent value="training" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Training Center</CardTitle>
              <CardDescription>Upload documents and train your AI to better understand your business.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-2 border-dashed rounded-xl p-12 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium">Drop files here or click to upload</p>
                <p className="text-sm text-muted-foreground mt-1">Supports PDF, DOC, TXT, Markdown (max 10MB)</p>
              </div>

              <div className="space-y-3">
                <h3 className="font-medium">Training Status</h3>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-gradient-to-r from-primary to-primary/60 rounded-full" />
                  </div>
                  <span className="text-sm text-muted-foreground">4 documents processed</span>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4">
                  {[
                    { label: "Documents", value: "4", color: "text-blue-500" },
                    { label: "FAQs", value: "12", color: "text-purple-500" },
                    { label: "AI Accuracy", value: "92%", color: "text-emerald-500" },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center p-4 rounded-lg bg-muted/50">
                      <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
