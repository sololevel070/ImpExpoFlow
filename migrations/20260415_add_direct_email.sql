-- Add columns for direct email and follow-up duration
ALTER TABLE public.emails 
ADD COLUMN IF NOT EXISTS direct_email TEXT,
ADD COLUMN IF NOT EXISTS followup_days INTEGER DEFAULT 0;
