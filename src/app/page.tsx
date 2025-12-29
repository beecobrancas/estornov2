'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, CreditCard, Package, Calendar, User, Mail, Loader2 } from 'lucide-react';

interface Purchase {
  transaction_id: string;
  customer_email: string;
  customer_name: string;
  product_name: string;
  product_price: number;
  payment_method: string;
  created_at: string;
}

export default function Home() {
  const [step, setStep] = useState<'search' | 'purchase' | 'refund' | 'success'>('search');
  const [searchEmail, setSearchEmail] = useState('');
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({ email: '', reason: '' });
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSearchPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!searchEmail) {
      setErrors({ ...errors, email: 'Por favor, insira seu e-mail' });
      return;
    }
    
    if (!validateEmail(searchEmail)) {
      setErrors({ ...errors, email: 'Por favor, insira um e-mail válido' });
      return;
    }

    setLoading(true);
    setErrors({ email: '', reason: '' });

    try {
      // Busca compra real da API
      const response = await fetch(`/api/purchases?email=${encodeURIComponent(searchEmail)}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        
        if (response.status === 404) {
          setErrors({ ...errors, email: 'Nenhuma compra encontrada para este e-mail' });
        } else {
          setErrors({ ...errors, email: 'Erro ao buscar compra. Tente novamente.' });
        }
        setLoading(false);
        return;
      }

      const data = await response.json();
      
      setPurchase({
        transaction_id: data.transaction_id,
        customer_email: data.customer_email,
        customer_name: data.customer_name,
        product_name: data.product_name,
        product_price: data.product_price,
        payment_method: data.payment_method,
        created_at: data.created_at,
      });
      
      setStep('purchase');
    } catch (error) {
      console.error('Erro ao buscar compra:', error);
      setErrors({ ...errors, email: 'Erro ao buscar compra. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRequestRefund = () => {
    setStep('refund');
  };

  const handleSubmitRefund = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reason.trim()) {
      setErrors({ ...errors, reason: 'Por favor, informe o motivo do estorno' });
      return;
    }

    // Aqui você enviaria a solicitação de estorno para a API
    setStep('success');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      pix: 'PIX',
      credit_card: 'Cartão de Crédito',
      boleto: 'Boleto',
    };
    return methods[method] || method;
  };

  // Tela de Sucesso
  if (step === 'success') {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-4">
        <img 
          src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/934b3aee-ce96-42ea-a212-7f84024a4617.png" 
          alt="Mercado Pago Logo" 
          className="h-16 md:h-20 w-auto mb-8"
        />
        
        <Card className="w-full max-w-md border-[#06BCFF] shadow-lg">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-[#06BCFF] rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Solicitação Enviada!
            </CardTitle>
            <CardDescription className="text-base text-gray-600">
              Sua solicitação de estorno foi recebida com sucesso.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <div className="bg-blue-50 border border-[#06BCFF] rounded-lg p-4">
              <p className="text-sm text-gray-700">
                O estorno será processado pela CartPanda e o valor será devolvido em até{' '}
                <span className="font-semibold text-[#06BCFF]">7 dias úteis</span>.
              </p>
            </div>
            <p className="text-sm text-gray-500">
              Você receberá uma confirmação no e-mail: <br />
              <span className="font-medium text-gray-700">{searchEmail}</span>
            </p>
            <Button 
              onClick={() => {
                setStep('search');
                setSearchEmail('');
                setPurchase(null);
                setReason('');
              }}
              className="w-full mt-4 bg-gray-800 hover:bg-gray-900"
            >
              Fazer Nova Consulta
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Tela de Formulário de Estorno
  if (step === 'refund' && purchase) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-4">
        <img 
          src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/934b3aee-ce96-42ea-a212-7f84024a4617.png" 
          alt="Mercado Pago Logo" 
          className="h-16 md:h-20 w-auto mb-8"
        />
        
        <Card className="w-full max-w-md border-[#06BCFF] shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Solicitar Estorno
            </CardTitle>
            <CardDescription className="text-gray-600">
              Informe o motivo da sua solicitação de estorno
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitRefund} className="space-y-6">
              {/* Informações da Compra */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Package className="w-4 h-4 text-gray-600" />
                  <span className="font-medium text-gray-700">{purchase.product_name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CreditCard className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-600">{getPaymentMethodLabel(purchase.payment_method)}</span>
                </div>
                <div className="text-lg font-bold text-[#06BCFF]">
                  {formatCurrency(purchase.product_price)}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason" className="text-gray-700 font-medium">
                  Motivo do estorno
                </Label>
                <Textarea
                  id="reason"
                  placeholder="Descreva o motivo da sua solicitação de estorno..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={4}
                  className={`resize-none ${
                    errors.reason 
                      ? 'border-red-500 focus-visible:ring-red-500' 
                      : 'border-gray-300 focus-visible:ring-[#06BCFF]'
                  }`}
                />
                {errors.reason && (
                  <p className="text-sm text-red-500">{errors.reason}</p>
                )}
              </div>

              <div className="bg-blue-50 border border-[#06BCFF] rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">Prazo de estorno:</span> O valor será devolvido em até 7 dias úteis após a aprovação pela CartPanda.
                </p>
              </div>

              <div className="flex gap-3">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setStep('purchase')}
                  className="flex-1"
                >
                  Voltar
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-[#06BCFF] hover:bg-[#05A8E6] text-white font-semibold"
                >
                  Solicitar Estorno
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Tela de Detalhes da Compra
  if (step === 'purchase' && purchase) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-4">
        <img 
          src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/934b3aee-ce96-42ea-a212-7f84024a4617.png" 
          alt="Mercado Pago Logo" 
          className="h-16 md:h-20 w-auto mb-8"
        />
        
        <Card className="w-full max-w-md border-[#06BCFF] shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Detalhes da Compra
            </CardTitle>
            <CardDescription className="text-gray-600">
              Informações da sua compra
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Informações do Cliente */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Nome</p>
                  <p className="font-medium text-gray-900">{purchase.customer_name}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">E-mail</p>
                  <p className="font-medium text-gray-900">{purchase.customer_email}</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex items-start gap-3">
                <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Produto</p>
                  <p className="font-medium text-gray-900">{purchase.product_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-[#06BCFF]">
                    {formatCurrency(purchase.product_price)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Método de Pagamento</p>
                  <p className="font-medium text-gray-900">{getPaymentMethodLabel(purchase.payment_method)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-sm text-gray-500">Data da Compra</p>
                  <p className="font-medium text-gray-900">{formatDate(purchase.created_at)}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 mt-2">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">ID da Transação:</span>
                  <br />
                  <span className="font-mono text-xs">{purchase.transaction_id}</span>
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button 
                variant="outline"
                onClick={() => {
                  setStep('search');
                  setPurchase(null);
                }}
                className="flex-1"
              >
                Nova Consulta
              </Button>
              <Button 
                onClick={handleRequestRefund}
                className="flex-1 bg-[#06BCFF] hover:bg-[#05A8E6] text-white font-semibold"
              >
                Solicitar Estorno
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Tela de Busca (inicial)
  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center p-4">
      <img 
        src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/934b3aee-ce96-42ea-a212-7f84024a4617.png" 
        alt="Mercado Pago Logo" 
        className="h-16 md:h-20 w-auto mb-8"
      />
      
      <Card className="w-full max-w-md border-[#06BCFF] shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-gray-800">
            Consultar Compra
          </CardTitle>
          <CardDescription className="text-gray-600">
            Digite o e-mail usado na compra para consultar suas informações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearchPurchase} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="searchEmail" className="text-gray-700 font-medium">
                E-mail usado na compra
              </Label>
              <Input
                id="searchEmail"
                type="email"
                placeholder="seu@email.com"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className={`${
                  errors.email 
                    ? 'border-red-500 focus-visible:ring-red-500' 
                    : 'border-gray-300 focus-visible:ring-[#06BCFF]'
                }`}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            <div className="bg-blue-50 border border-[#06BCFF] rounded-lg p-4">
              <p className="text-sm text-gray-700">
                Após consultar sua compra, você poderá solicitar o estorno diretamente pelo sistema. O processo será gerenciado pela CartPanda.
              </p>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full bg-[#06BCFF] hover:bg-[#05A8E6] text-white font-semibold py-6 text-base transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Buscando...
                </>
              ) : (
                'Consultar Compra'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
