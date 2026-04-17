-- Table for storing detailed Preshipment Invoices (Indian Export Format)
CREATE TABLE IF NOT EXISTS public.preshipment_invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  invoice_no TEXT,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  total_amount NUMERIC DEFAULT 0,
  invoice_date DATE,
  invoice_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE public.preshipment_invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preshipment invoices" ON public.preshipment_invoices
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preshipment invoices" ON public.preshipment_invoices
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preshipment invoices" ON public.preshipment_invoices
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own preshipment invoices" ON public.preshipment_invoices
  FOR DELETE USING (auth.uid() = user_id);
