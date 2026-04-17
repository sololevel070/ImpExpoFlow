-- Add quote_data JSONB column to quotes table for storing extended commercial invoice fields
ALTER TABLE public.quotes ADD COLUMN IF NOT EXISTS quote_data JSONB DEFAULT '{}';
