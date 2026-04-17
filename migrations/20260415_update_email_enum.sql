-- Add capitalized values to the email_status enum to match frontend usage
ALTER TYPE public.email_status ADD VALUE IF NOT EXISTS 'Sent';
ALTER TYPE public.email_status ADD VALUE IF NOT EXISTS 'Replied';
