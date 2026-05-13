-- ─────────────────────────────────────────────────────
-- AI Customer Support Platform - Complete Database Schema
-- ─────────────────────────────────────────────────────

-- 0. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. USER PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  team_id UUID,
  credits INTEGER DEFAULT 0,
  preferences JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_team ON public.profiles(team_id);

-- 2. TEAMS
CREATE TABLE public.teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'growth', 'enterprise')),
  credits_used INTEGER DEFAULT 0,
  credits_limit INTEGER DEFAULT 1000,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. AI PERSONALITY / SETTINGS
CREATE TABLE public.ai_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  model TEXT DEFAULT 'openai/gpt-4o-mini',
  temperature DECIMAL(3,2) DEFAULT 0.7,
  max_tokens INTEGER DEFAULT 2048,
  system_prompt TEXT DEFAULT 'You are a helpful customer support assistant.',
  personality TEXT DEFAULT 'professional' CHECK (personality IN ('professional', 'friendly', 'casual', 'formal', 'custom')),
  language TEXT DEFAULT 'auto' CHECK (language IN ('auto', 'en', 'ar', 'es', 'fr', 'de')),
  brand_name TEXT,
  brand_color TEXT DEFAULT '#2563eb',
  welcome_message TEXT DEFAULT 'Hello! How can I help you today?',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. CONVERSATIONS
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  customer_email TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  platform TEXT NOT NULL DEFAULT 'web' CHECK (platform IN ('web', 'whatsapp', 'telegram', 'instagram', 'messenger', 'email', 'api')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'waiting', 'resolved', 'escalated', 'closed')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  assigned_to UUID REFERENCES public.profiles(id),
  is_ai_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}'::jsonb,
  message_count INTEGER DEFAULT 0,
  last_message_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_conversations_team ON public.conversations(team_id);
CREATE INDEX idx_conversations_status ON public.conversations(status);
CREATE INDEX idx_conversations_assigned ON public.conversations(assigned_to);
CREATE INDEX idx_conversations_platform ON public.conversations(platform);
CREATE INDEX idx_conversations_last_message ON public.conversations(last_message_at DESC);

-- 5. MESSAGES
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'agent')),
  content TEXT NOT NULL,
  content_html TEXT,
  sender_name TEXT,
  sender_avatar TEXT,
  platform TEXT DEFAULT 'web',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX idx_messages_created ON public.messages(created_at);
CREATE INDEX idx_messages_conversation_created ON public.messages(conversation_id, created_at);

-- 6. AI MEMORY (Long-term context)
CREATE TABLE public.ai_memory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  customer_email TEXT,
  memory_type TEXT NOT NULL CHECK (memory_type IN ('fact', 'preference', 'context', 'history', 'summary')),
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  embedding vector(1536),
  importance INTEGER DEFAULT 1 CHECK (importance BETWEEN 1 AND 5),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_memory_team ON public.ai_memory(team_id);
CREATE INDEX idx_memory_conversation ON public.ai_memory(conversation_id);
CREATE INDEX idx_memory_customer ON public.ai_memory(customer_email);

-- 7. KNOWLEDGE BASE - DOCUMENTS
CREATE TABLE public.knowledge_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'text' CHECK (content_type IN ('text', 'html', 'markdown')),
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'faq', 'product', 'policy', 'guide', 'other')),
  tags TEXT[] DEFAULT '{}',
  embedding vector(1536),
  is_published BOOLEAN DEFAULT true,
  file_url TEXT,
  file_type TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_knowledge_team ON public.knowledge_documents(team_id);
CREATE INDEX idx_knowledge_category ON public.knowledge_documents(category);
CREATE INDEX idx_knowledge_published ON public.knowledge_documents(is_published);

-- 8. FAQS
CREATE TABLE public.faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  tags TEXT[] DEFAULT '{}',
  is_published BOOLEAN DEFAULT true,
  times_used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_faqs_team ON public.faqs(team_id);
CREATE INDEX idx_faqs_category ON public.faqs(category);

-- 9. CUSTOMERS
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT,
  phone TEXT,
  avatar_url TEXT,
  platform TEXT DEFAULT 'web',
  external_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  total_conversations INTEGER DEFAULT 1,
  last_contacted_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(team_id, email)
);

CREATE INDEX idx_customers_team ON public.customers(team_id);
CREATE INDEX idx_customers_email ON public.customers(email);

-- 10. ANALYTICS EVENTS
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_analytics_team ON public.analytics_events(team_id);
CREATE INDEX idx_analytics_type ON public.analytics_events(event_type);
CREATE INDEX idx_analytics_created ON public.analytics_events(created_at);

-- 11. DAILY STATS (pre-aggregated)
CREATE TABLE public.daily_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  conversations_count INTEGER DEFAULT 0,
  messages_count INTEGER DEFAULT 0,
  ai_messages_count INTEGER DEFAULT 0,
  human_messages_count INTEGER DEFAULT 0,
  resolved_count INTEGER DEFAULT 0,
  escalated_count INTEGER DEFAULT 0,
  new_customers_count INTEGER DEFAULT 0,
  avg_response_time_seconds INTEGER DEFAULT 0,
  satisfaction_score DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(team_id, date)
);

CREATE INDEX idx_stats_team_date ON public.daily_stats(team_id, date);

-- 12. SUBSCRIPTIONS
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  plan TEXT NOT NULL CHECK (plan IN ('free', 'starter', 'growth', 'enterprise')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  credits_limit INTEGER DEFAULT 1000,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 13. WEBHOOK ENDPOINTS
CREATE TABLE public.webhook_endpoints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  events TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  secret TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 14. TEAM INVITATIONS
CREATE TABLE public.team_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  token TEXT UNIQUE NOT NULL DEFAULT uuid_generate_v4()::text,
  expires_at TIMESTAMPTZ DEFAULT now() + interval '7 days',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─────────────────────────────────────────────────────
-- ROW LEVEL SECURITY POLICIES
-- ─────────────────────────────────────────────────────

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_endpoints ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own profile
CREATE POLICY "profiles_own_select" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_own_update" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_team_select" ON public.profiles
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

-- Teams: members can read their team
CREATE POLICY "teams_member_select" ON public.teams
  FOR SELECT USING (
    id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "teams_admin_update" ON public.teams
  FOR UPDATE USING (
    id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid() AND role IN ('owner', 'admin'))
  );

-- Conversations: team members can CRUD
CREATE POLICY "conversations_team_select" ON public.conversations
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "conversations_team_insert" ON public.conversations
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "conversations_team_update" ON public.conversations
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

-- Messages: team members can read, any can insert
CREATE POLICY "messages_team_select" ON public.messages
  FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM public.conversations
      WHERE team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
    )
  );
CREATE POLICY "messages_team_insert" ON public.messages
  FOR INSERT WITH CHECK (
    conversation_id IN (
      SELECT id FROM public.conversations
      WHERE team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
    )
  );

-- Knowledge: team members can CRUD
CREATE POLICY "knowledge_team_select" ON public.knowledge_documents
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "knowledge_team_insert" ON public.knowledge_documents
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "knowledge_team_update" ON public.knowledge_documents
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "knowledge_team_delete" ON public.knowledge_documents
  FOR DELETE USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

-- FAQs: team members can CRUD
CREATE POLICY "faqs_team_select" ON public.faqs
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "faqs_team_insert" ON public.faqs
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "faqs_team_update" ON public.faqs
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "faqs_team_delete" ON public.faqs
  FOR DELETE USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

-- AI Settings: team members can read/update
CREATE POLICY "ai_settings_team_select" ON public.ai_settings
  FOR SELECT USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "ai_settings_team_update" ON public.ai_settings
  FOR UPDATE USING (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );
CREATE POLICY "ai_settings_team_insert" ON public.ai_settings
  FOR INSERT WITH CHECK (
    team_id IN (SELECT team_id FROM public.profiles WHERE id = auth.uid())
  );

-- ─────────────────────────────────────────────────────
-- TRIGGERS & FUNCTIONS
-- ─────────────────────────────────────────────────────

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_team_id UUID;
BEGIN
  -- Create team for new user
  INSERT INTO public.teams (name, slug)
  VALUES (
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'My Team'),
    LOWER(REPLACE(COALESCE(NEW.raw_user_meta_data->>'full_name', 'my-team'), ' ', '-')) || '-' || SUBSTR(NEW.id::text, 1, 8)
  )
  RETURNING id INTO v_team_id;

  -- Create profile
  INSERT INTO public.profiles (id, email, full_name, avatar_url, role, team_id, credits)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url',
    'owner',
    v_team_id,
    1000
  );

  -- Create default AI settings
  INSERT INTO public.ai_settings (team_id) VALUES (v_team_id);

  -- Create default subscription
  INSERT INTO public.subscriptions (team_id, plan, status)
  VALUES (v_team_id, 'free', 'active');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_teams_updated_at
  BEFORE UPDATE ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Update conversation message count and last_message_at
CREATE OR REPLACE FUNCTION public.update_conversation_on_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.conversations
  SET
    message_count = message_count + 1,
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_message_inserted
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.update_conversation_on_message();

-- Log analytics events
CREATE OR REPLACE FUNCTION public.log_message_analytics()
RETURNS TRIGGER AS $$
DECLARE
  v_team_id UUID;
BEGIN
  SELECT team_id INTO v_team_id
  FROM public.conversations WHERE id = NEW.conversation_id;

  INSERT INTO public.analytics_events (team_id, event_type, event_data)
  VALUES (v_team_id, 'message_sent', jsonb_build_object(
    'message_id', NEW.id,
    'role', NEW.role,
    'conversation_id', NEW.conversation_id
  ));

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_message_analytics
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.log_message_analytics();
