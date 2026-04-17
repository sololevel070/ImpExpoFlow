-- Create Trade News Table for Global Intelligence Feed
CREATE TABLE IF NOT EXISTS public.trade_news (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    source_name TEXT,
    url TEXT UNIQUE NOT NULL,
    image_url TEXT,
    published_at TIMESTAMPTZ,
    category TEXT CHECK (category IN ('Policy', 'Restriction', 'Logistics', 'Market', 'General')),
    impact_type TEXT CHECK (impact_type IN ('Positive', 'Negative', 'Operational', 'General')),
    why_it_matters TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.trade_news ENABLE ROW LEVEL SECURITY;

-- Everyone authenticated can view trade news
DROP POLICY IF EXISTS "Anyone can view trade news" ON public.trade_news;
CREATE POLICY "Anyone can view trade news" ON public.trade_news
    FOR SELECT TO authenticated USING (true);

-- Only service role (edge functions) can insert/update/delete
-- (This is handled by standard Supabase/Insforge service role permissions, 
-- but we ensure no public write access here)
DROP POLICY IF EXISTS "Service role managed" ON public.trade_news;
CREATE POLICY "Service role managed" ON public.trade_news
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Update update_bookmarks to allow referencing trade_news if needed
-- Your current schema references trade_updates (Twitter). 
-- This migration ensures the news cards still function correctly.
