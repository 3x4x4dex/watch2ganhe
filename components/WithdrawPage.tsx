
import React, { useState } from 'react';
import { Zap, Landmark, RefreshCw, ClipboardList, History } from 'lucide-react';
import { UserState } from '../types';

interface WithdrawPageProps {
  user: UserState;
  onWithdraw: (amount: number, wallet: string) => Promise<boolean>;
}

const WithdrawPage: React.FC<WithdrawPageProps> = ({ user, onWithdraw }) => {
  const [amount, setAmount] = useState(1000);
  const [walletAddress, setWalletAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleWithdrawClick = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      alert("Por favor, insira o endereço da sua carteira MetaMask.");
      return;
    }
    
    if (user.points < amount) {
      alert("Saldo de pontos 3x4x4 insuficiente.");
      return;
    }

    setLoading(true);
    try {
      const success = await onWithdraw(amount, walletAddress);
      if (success) {
        alert(`Sucesso! Seu pedido de saque de ${amount} pontos foi enviado para análise na rede Polygon.`);
        setWalletAddress('');
      } else {
        alert("Erro ao processar o saque. Verifique sua conexão.");
      }
    } catch (err) {
      alert("Erro no servidor do Supabase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0e0e10] p-6 lg:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight">Solicitar <span className="text-blue-500">Saque Web3</span></h1>
            <p className="text-zinc-400 mt-2">Converta seus pontos 3x4x4 em tokens na sua carteira MetaMask.</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex items-center gap-4 shadow-xl">
            <div className="text-right">
              <p className="text-xs text-zinc-500 font-bold uppercase tracking-tighter">Seu Saldo</p>
              <p className="text-2xl font-black text-white">{user.points.toFixed(0)} <span className="text-blue-400 text-sm">3x4x4</span></p>
            </div>
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <Zap className="text-white fill-white" />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form onSubmit={handleWithdrawClick} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
              <ClipboardList size={18} /> Formulário de Resgate Web3
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase">Endereço da Carteira (Polygon/BSC/ETH)</label>
                <input 
                  required
                  type="text" 
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  placeholder="0x..."
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:border-blue-600 text-sm text-white outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase">Quantidade de Pontos para Converter</label>
                <div className="bg-zinc-800 border border-zinc-700 p-4 rounded-xl flex items-center justify-between">
                  <input 
                    required
                    type="number" 
                    min="100"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="bg-transparent text-2xl font-black w-full text-white outline-none"
                  />
                  <div className="text-zinc-500 font-bold text-sm">3x4x4</div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading || user.points < amount}
                className="w-full bg-emerald-600 disabled:bg-zinc-800 py-4 rounded-xl font-black text-lg flex items-center justify-center gap-2 hover:bg-emerald-500 transition-all"
              >
                {loading ? <RefreshCw className="animate-spin" /> : <><Landmark size={20} /> Confirmar Saque no Banco</>}
              </button>
            </div>
          </form>

          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl">
              <h3 className="font-bold flex items-center gap-2 mb-4">
                <History size={18} className="text-blue-500" /> Notas de Segurança
              </h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Os pedidos de saque são registrados instantaneamente na tabela <strong>withdrawal_requests</strong> do seu Supabase. Os administradores revisarão o endereço da carteira antes de processar o envio via rede Polygon.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WithdrawPage;
