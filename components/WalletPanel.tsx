
import React, { useState } from 'react';
import { X, Wallet, ArrowRightLeft, ShieldCheck, ChevronRight, Zap, Trophy, TrendingUp, History } from 'lucide-react';
import { UserState } from '../types';

interface WalletPanelProps {
  user: UserState;
  onClose: () => void;
  onConnect: () => void;
  onWithdraw: (amount: number) => void;
}

const WalletPanel: React.FC<WalletPanelProps> = ({ user, onClose, onConnect, onWithdraw }) => {
  const [withdrawAmount, setWithdrawAmount] = useState<number>(1000);
  
  // 3x4x4 Conversion: 1000 points = 1.0 NEXUS Token (Simulated)
  const tokenEquivalent = (withdrawAmount / 1000).toFixed(4);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-800/50">
          <div className="flex items-center gap-2">
            <Wallet className="text-purple-500" />
            <h2 className="font-bold">Minha Carteira Nexus</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-zinc-700 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Balance Card */}
          <div className="bg-gradient-to-br from-purple-600 to-indigo-700 p-5 rounded-xl shadow-lg relative overflow-hidden">
            <Zap className="absolute -right-4 -top-4 w-24 h-24 text-white/10 rotate-12" />
            <p className="text-purple-100 text-xs font-semibold uppercase tracking-wider mb-1">Saldo Atual</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-black text-white">{user.points.toFixed(0)}</h3>
              <span className="text-purple-200 font-bold">3x4x4</span>
            </div>
            <div className="mt-4 flex items-center gap-2 bg-black/20 backdrop-blur-sm rounded-lg p-2 inline-flex">
              <TrendingUp size={14} className="text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400">Ganhando ~18 pts / min</span>
            </div>
          </div>

          {!user.isWalletConnected ? (
            <div className="space-y-4">
              <div className="bg-zinc-800/50 border border-zinc-700 p-4 rounded-xl text-center">
                <ShieldCheck size={40} className="mx-auto text-zinc-600 mb-2" />
                <h4 className="font-bold text-zinc-300">Conecte sua MetaMask</h4>
                <p className="text-xs text-zinc-500 mt-1">Sincronize sua carteira para sacar seus pontos 3x4x4 em cripto.</p>
              </div>
              <button 
                onClick={onConnect}
                className="w-full bg-white text-black font-black py-3 rounded-xl hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
              >
                Conectar Agora <ArrowRightLeft size={18} />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between text-sm px-1">
                <span className="text-zinc-400">Status da Rede:</span>
                <span className="flex items-center gap-1.5 font-bold text-emerald-500">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  Mainnet
                </span>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-500 uppercase px-1">Sacar para {user.walletAddress?.slice(0,10)}...</label>
                <div className="bg-zinc-800 border border-zinc-700 rounded-xl p-3 flex items-center justify-between">
                  <input 
                    type="number" 
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(Math.max(100, Number(e.target.value)))}
                    className="bg-transparent text-xl font-bold w-full focus:outline-none"
                  />
                  <div className="text-right flex-shrink-0">
                    <p className="text-[10px] font-bold text-zinc-500">MÍN: 100</p>
                    <p className="text-sm font-black text-purple-400">≈ {tokenEquivalent} NEXUS</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {[500, 1000, 5000].map(val => (
                    <button 
                      key={val}
                      onClick={() => setWithdrawAmount(val)}
                      className="flex-1 py-1 px-2 text-[10px] font-bold bg-zinc-800 border border-zinc-700 rounded hover:bg-zinc-700 transition-colors"
                    >
                      {val} PTS
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => onWithdraw(withdrawAmount)}
                disabled={user.points < withdrawAmount}
                className="w-full bg-emerald-600 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-black py-4 rounded-xl shadow-lg shadow-emerald-900/20 hover:bg-emerald-500 transition-all flex items-center justify-center gap-2 group"
              >
                Finalizar Saque em Cripto <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              <div className="flex items-center justify-center gap-4 text-zinc-500 pt-2">
                <button className="flex items-center gap-1 hover:text-zinc-300 transition-colors">
                  <History size={14} /> <span className="text-[10px] font-bold">Histórico</span>
                </button>
                <button className="flex items-center gap-1 hover:text-zinc-300 transition-colors">
                  <Trophy size={14} /> <span className="text-[10px] font-bold">Ranking</span>
                </button>
              </div>
            </div>
          )}
        </div>
        
        <div className="bg-black/40 p-3 text-center">
           <p className="text-[9px] text-zinc-600 font-medium">© 2024 NEXUS 3x4x4 - Protocolo de Remuneração Descentralizada</p>
        </div>
      </div>
    </div>
  );
};

export default WalletPanel;
