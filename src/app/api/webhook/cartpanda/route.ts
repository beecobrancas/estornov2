import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Interface para os dados recebidos do webhook da CartPanda
interface CartPandaWebhookData {
  event: string;
  transaction_id: string;
  customer: {
    email: string;
    name: string;
    phone?: string;
    document?: string;
  };
  product: {
    id: string;
    name: string;
    price: number;
    quantity: number;
  };
  payment: {
    method: 'pix' | 'credit_card' | 'boleto';
    status: 'approved' | 'pending' | 'rejected';
    amount: number;
    currency: string;
  };
  created_at: string;
}

export async function POST(request: NextRequest) {
  try {
    // Recebe os dados do webhook
    const data: CartPandaWebhookData = await request.json();

    console.log('Webhook recebido da CartPanda:', data);

    // Valida se é um evento de compra aprovada
    if (data.event !== 'purchase.approved' && data.payment.status !== 'approved') {
      return NextResponse.json(
        { message: 'Evento ignorado - não é uma compra aprovada' },
        { status: 200 }
      );
    }

    // Salva os dados no Supabase
    const { data: savedPurchase, error } = await supabase
      .from('purchases')
      .insert({
        transaction_id: data.transaction_id,
        customer_email: data.customer.email,
        customer_name: data.customer.name,
        customer_phone: data.customer.phone || '',
        customer_document: data.customer.document || '',
        product_id: data.product.id,
        product_name: data.product.name,
        product_price: data.product.price,
        product_quantity: data.product.quantity,
        payment_method: data.payment.method,
        payment_status: data.payment.status,
        payment_amount: data.payment.amount,
        currency: data.payment.currency,
        refund_status: 'none',
        refund_reason: '',
        created_at: data.created_at,
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao salvar no banco:', error);
      return NextResponse.json(
        { 
          success: false, 
          message: 'Erro ao salvar compra no banco',
          error: error.message
        },
        { status: 500 }
      );
    }

    console.log('Compra salva com sucesso:', savedPurchase);

    return NextResponse.json(
      { 
        success: true, 
        message: 'Webhook processado e compra salva com sucesso',
        transactionId: data.transaction_id 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Erro ao processar webhook:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Erro ao processar webhook',
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    );
  }
}

// Endpoint GET para testar se a rota está funcionando
export async function GET() {
  return NextResponse.json({
    message: 'Webhook endpoint está ativo',
    url: '/api/webhook/cartpanda',
    method: 'POST',
    description: 'Este endpoint recebe notificações de compras da CartPanda'
  });
}
