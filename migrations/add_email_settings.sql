CREATE TABLE IF NOT EXISTS public.email_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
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
