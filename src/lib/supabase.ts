import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Purchase {
  id?: number;
  transaction_id: string;
  customer_email: string;
  customer_name: string;
  customer_phone?: string;
  customer_document?: string;
  product_id: string;
  product_name: string;
  product_price: number;
  product_quantity: number;
  payment_method: string;
  payment_status: string;
  payment_amount: number;
  currency: string;
  refund_status: string;
  refund_reason?: string;
  created_at: string;
}
