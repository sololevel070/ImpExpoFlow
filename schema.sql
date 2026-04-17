-- 1) Users (public profiles)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY,
  name TEXT,
  email TEXT,
  plan TEXT DEFAULT 'free',
  gemini_api_key TEXT,
  analysis_usage_count INTEGER DEFAULT 0,
  first_usage_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Types
DO $$ BEGIN
  CREATE TYPE lead_status AS ENUM ('Inquiry', 'Quotation', 'Negotiation', 'Order', 'Production', 'Shipment', 'Delivered');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE email_status AS ENUM ('pending', 'replied', 'Sent', 'Replied');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2) Leads
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT,
  company TEXT,
  country TEXT,
  product TEXT,
  status lead_status DEFAULT 'Inquiry',
  last_contact_date DATE,
  next_followup_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3) Emails
CREATE TABLE IF NOT EXISTS public.emails (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
  subject TEXT,
  body TEXT,
  sent_at TIMESTAMPTZ DEFAULT now(),
  reply_status email_status DEFAULT 'pending',
  followup_scheduled BOOLEAN DEFAULT false,
  direct_email TEXT,
  followup_days INTEGER DEFAULT 0
);

-- 4) Workflows
CREATE TABLE IF NOT EXISTS public.workflows (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE NOT NULL,
  stage TEXT,
  deadline DATE,
  status TEXT DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5) Documents
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE NOT NULL,
  type TEXT,
  file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 6) Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT,
  message TEXT,
  read_status BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Row-Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own data" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own data" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own data" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Leads read access" ON public.leads FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Leads insert access" ON public.leads FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Leads update access" ON public.leads FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Leads delete access" ON public.leads FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Emails read access" ON public.emails FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Emails insert access" ON public.emails FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Emails update access" ON public.emails FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Emails delete access" ON public.emails FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Workflows read access" ON public.workflows FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.leads WHERE id = workflows.lead_id AND user_id = auth.uid())
);
CREATE POLICY "Workflows insert access" ON public.workflows FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.leads WHERE id = workflows.lead_id AND user_id = auth.uid())
);
CREATE POLICY "Workflows update access" ON public.workflows FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.leads WHERE id = workflows.lead_id AND user_id = auth.uid())
);
CREATE POLICY "Workflows delete access" ON public.workflows FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.leads WHERE id = workflows.lead_id AND user_id = auth.uid())
);

CREATE POLICY "Documents read access" ON public.documents FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.leads WHERE id = documents.lead_id AND user_id = auth.uid())
);
CREATE POLICY "Documents insert access" ON public.documents FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.leads WHERE id = documents.lead_id AND user_id = auth.uid())
);
CREATE POLICY "Documents update access" ON public.documents FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.leads WHERE id = documents.lead_id AND user_id = auth.uid())
);
CREATE POLICY "Documents delete access" ON public.documents FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.leads WHERE id = documents.lead_id AND user_id = auth.uid())
);

CREATE POLICY "Notifications read access" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Notifications insert access" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Notifications update access" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Notifications delete access" ON public.notifications FOR DELETE USING (auth.uid() = user_id);

-- EMAIL SETTINGS
CREATE TABLE IF NOT EXISTS public.email_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  provider TEXT,
  client_id TEXT,
  client_secret TEXT,
  sender_email TEXT,
  is_configured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.email_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own email settings" ON public.email_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own email settings" ON public.email_settings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own email settings" ON public.email_settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own email settings" ON public.email_settings FOR DELETE USING (auth.uid() = user_id);
