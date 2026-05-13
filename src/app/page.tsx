"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useSupabase } from "@/providers/supabase-provider"
import { useTheme } from "next-themes"
import {
  MessageSquare,
  Bot,
  BookOpen,
  BarChart3,
  ArrowRight,
  Check,
  Sparkles,
  Star,
  Shield,
  Zap,
  Globe,
  Users,
  Menu,
  X,
  ChevronDown,
} from "lucide-react"

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
}

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
}

export default function LandingPage() {
  const { user } = useSupabase()
  const { theme } = useTheme()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "About", href: "#about" },
  ]

  const features = [
    {
      icon: Bot,
      title: "AI-Powered Responses",
      description: "Smart AI that understands context, remembers conversations, and delivers human-like support automatically.",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      icon: BookOpen,
      title: "Knowledge Base",
      description: "Upload documents, manage FAQs, and train your AI on your business data for accurate responses.",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      icon: MessageSquare,
      title: "Multi-Platform Ready",
      description: "Seamlessly connect WhatsApp, Telegram, Instagram, Messenger, and your website in one dashboard.",
      gradient: "from-emerald-500 to-teal-500",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Human takeover mode, agent assignment, and team management for when AI needs backup.",
      gradient: "from-orange-500 to-red-500",
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Track conversations, agent performance, customer satisfaction, and AI accuracy metrics.",
      gradient: "from-indigo-500 to-purple-500",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "SOC 2 compliance, data encryption, role-based access, and full audit logging.",
      gradient: "from-slate-500 to-zinc-500",
    },
  ]

  const pricingPlans = [
    {
      name: "Free",
      price: "$0",
      description: "Perfect for getting started",
      features: ["1,000 AI responses/mo", "1 team member", "Knowledge base", "Web chat widget", "Basic analytics"],
      cta: "Get Started",
      popular: false,
    },
    {
      name: "Starter",
      price: "$29",
      description: "For growing businesses",
      features: ["10,000 AI responses/mo", "5 team members", "Multi-platform support", "Advanced analytics", "Priority support"],
      cta: "Start Free Trial",
      popular: true,
    },
    {
      name: "Growth",
      price: "$99",
      description: "For scaling teams",
      features: ["50,000 AI responses/mo", "Unlimited team members", "Custom AI training", "API access", "Dedicated support"],
      cta: "Start Free Trial",
      popular: false,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? "glass border-b" : ""}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl">SupportAI</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <Link href="/dashboard">
                  <Button>Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="ghost">Sign In</Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="gradient-primary text-white">Get Started</Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t bg-background"
            >
              <div className="px-4 py-4 space-y-3">
                {navLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="block py-2 text-sm" onClick={() => setMobileMenuOpen(false)}>
                    {link.label}
                  </Link>
                ))}
                <div className="pt-2 space-y-2">
                  {user ? (
                    <Link href="/dashboard" className="block">
                      <Button className="w-full">Dashboard</Button>
                    </Link>
                  ) : (
                    <>
                      <Link href="/login" className="block">
                        <Button variant="outline" className="w-full">Sign In</Button>
                      </Link>
                      <Link href="/signup" className="block">
                        <Button className="w-full gradient-primary text-white">Get Started</Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

        <motion.div
          initial="initial"
          animate="animate"
          variants={stagger}
          className="max-w-5xl mx-auto text-center relative"
        >
          <motion.div variants={fadeInUp} className="mb-6">
            <Badge variant="info" className="px-4 py-1.5 text-sm">
              <Sparkles className="w-3.5 h-3.5 mr-1 inline" />
              AI-Powered Customer Support Platform
            </Badge>
          </motion.div>

          <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Customer Support
            <br />
            <span className="gradient-text">Supercharged by AI</span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Automate 80% of your customer support with AI that understands your business.
            Handle conversations across every platform from one beautiful dashboard.
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/signup">
              <Button size="xl" className="gradient-primary text-white gap-2 w-full sm:w-auto">
                Start Free Trial <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="xl" variant="outline" className="gap-2 w-full sm:w-auto">
                See Features <ChevronDown className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>

          <motion.div variants={fadeInUp} className="mt-16 flex items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /> 4.9/5 Rating</div>
            <div className="flex items-center gap-2"><Users className="w-4 h-4" /> 10K+ Teams</div>
            <div className="flex items-center gap-2"><Globe className="w-4 h-4" /> 120+ Countries</div>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">Everything you need to scale support</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From AI automation to human handoff, we provide the complete toolkit for modern customer support.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative p-6 rounded-2xl border bg-card hover:shadow-lg transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} p-2.5 mb-4`}>
                  <feature.icon className="w-full h-full text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-muted-foreground">No hidden fees. Start free, scale as you grow.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {pricingPlans.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative p-8 rounded-2xl border ${plan.popular ? "border-primary shadow-xl shadow-primary/10 scale-105" : "bg-card"}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" className="px-4 py-1">Most Popular</Badge>
                  </div>
                )}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">/mo</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button className={`w-full ${plan.popular ? "gradient-primary text-white" : ""}`}>
                  {plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="text-4xl font-bold mb-4">Ready to transform your support?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of businesses using AI to provide instant, 24/7 customer support.
          </p>
          <Link href="/signup">
            <Button size="xl" className="gradient-primary text-white gap-2">
              Get Started Free <Zap className="w-4 h-4" />
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md gradient-primary flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold">SupportAI</span>
          </div>
          <p className="text-sm text-muted-foreground"> 2024 SupportAI. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground">Privacy</Link>
            <Link href="#" className="hover:text-foreground">Terms</Link>
            <Link href="#" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
