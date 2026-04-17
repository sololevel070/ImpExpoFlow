-- Multi-Source Trade Updates Feed Schema

-- Twitter Sources Table
CREATE TABLE IF NOT EXISTS public.twitter_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    twitter_id TEXT, -- To be fetched via API
    category TEXT NOT NULL CHECK (category IN ('government', 'news', 'logistics')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Trade Updates Table
CREATE TABLE IF NOT EXISTS public.trade_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tweet_id TEXT NOT NULL UNIQUE,
    text TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Policy', 'Restriction', 'Logistics', 'Market', 'General')),
    source_id UUID REFERENCES public.twitter_sources(id) ON DELETE CASCADE,
    source_name TEXT NOT NULL,
    tweet_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    created_in_app TIMESTAMPTZ DEFAULT now()
);

-- User Bookmarks Table
CREATE TABLE IF NOT EXISTS public.update_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    update_id UUID NOT NULL REFERENCES public.trade_updates(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, update_id)
);

-- RLS Policies
ALTER TABLE public.twitter_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trade_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.update_bookmarks ENABLE ROW LEVEL SECURITY;

-- Everyone can view active sources
CREATE POLICY "Public profiles are viewable by everyone" ON public.twitter_sources
    FOR SELECT TO authenticated USING (is_active = true);

-- Everyone can view trade updates
CREATE POLICY "Trade updates are viewable by everyone" ON public.trade_updates
    FOR SELECT TO authenticated USING (true);

-- Users can manage their own bookmarks
CREATE POLICY "Users can manage their bookmarks" ON public.update_bookmarks
    FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Admin Management (Placeholder for now, keeping it open for development)
CREATE POLICY "Admins can manage sources" ON public.twitter_sources
    FOR ALL TO authenticated USING (true);
