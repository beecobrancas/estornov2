import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Buscar compras por email
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json(
        { error: 'Email é obrigatório' },
        { status: 400 }
      );
    }

    // Busca todas as compras do email
    const { data, error } = await supabase
      .from('purchases')
      .select('*')
      .eq('customer_email', email)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar compras:', error);
      return NextResponse.json(
        { error: 'Erro ao buscar compras', details: error.message },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { error: 'Nenhuma compra encontrada para este email' },
        { status: 404 }
      );
    }

    // Retorna a compra mais recente
    return NextResponse.json(data[0], { status: 200 });

  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
