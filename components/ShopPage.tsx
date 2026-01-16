
import React, { useState } from 'react';
import { ShoppingBag, Zap, Flame, Crown, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { UserState } from '../types';

interface ShopPageProps {
  user: UserState;
  onPurchase: (itemName: string, price: number, multiplier: number) => Promise<void>;
}

const ShopPage: React.FC<ShopPageProps> = ({ user, onPurchase }) => {
  const [loadingItem, setLoadingItem] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const boosts = [
    {
      id: 'boost_x2',
      name: 'Ultra Boost x2',
      multiplier: 2.0,
      price: 100000,
      description: 'Dobre seus ganhos de pontos permanentemente em todas as streams.',
      color: 'from-blue-600 to-cyan-500',
      icon: <Zap className="text-white fill-white" size={32} />
    },
    {
      id: 'boost_x3',
      name: 'God Mode x3',
      multiplier: 3.0,
      price: 300000,
      description: 'O nível máximo de ganhos. Triplique cada segundo de sua atenção.',
      color: 'from-purple-600 to-red-500',
      icon: <Flame className="text-white fill-white" size={32} />
    }
  ];

  const handleBuy = async (item: typeof boosts[0]) => {
    if (user.points < item.price) {
      setError(`Saldo insuficiente! Você precisa de mais ${(item.price - user.points).toLocaleString()} pontos.`);
      setTimeout(() => setError(null), 4000);
      return;
    }

    setLoadingItem(item.id);
    try {
      await onPurchase(item.name, item.price, item.multiplier);
    } catch (err) {
      setError("Erro ao processar compra. Tente novamente.");
    } finally {
      setLoadingItem(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0e0e10] p-6 lg:p-12">
      <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter flex items-center gap-4">
              <ShoppingBag className="text-blue-500" size={48} /> W2G <span className="text-blue-500">Store</span>
            </h1>
            <p className="text-zinc-500 font-medium text-lg">Aumente seu poder de mineração com multiplicadores exclusivos.</p>
          </div>
          
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-3xl flex items-center gap-5 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors"></div>
            <div className="text-right z-10">
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">Seu Saldo Disponível</p>
              <p className="text-3xl font-black text-white">{user.points.toLocaleString()} <span className="text-blue-500 text-sm italic">3x4x4</span></p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg z-10 rotate-3">
              <Crown className="text-white" size={28} />
            </div>
          </div>
        </header>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 text-red-400 font-bold animate-in fade-in zoom-in">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {boosts.map((boost) => {
            const isOwned = user.multiplier >= boost.multiplier;
            
            return (
              <div 
                key={boost.id}
                className={`relative group rounded-[2.5rem] p-1 transition-all duration-500 ${isOwned ? 'opacity-70' : 'hover:scale-[1.02]'}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${boost.color} rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity`}></div>
                
                <div className="relative bg-zinc-900 border border-zinc-800 rounded-[2.3rem] overflow-hidden p-8 h-full flex flex-col justify-between space-y-8">
                  <div className="flex justify-between items-start">
                    <div className={`w-16 h-16 bg-gradient-to-br ${boost.color} rounded-2xl flex items-center justify-center shadow-2xl`}>
                      {boost.icon}
                    </div>
                    {isOwned && (
                      <div className="bg-emerald-500/10 text-emerald-500 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2 border border-emerald-500/20">
                        <CheckCircle2 size={14} /> Ativo
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-3xl font-black text-white">{boost.name}</h3>
                    <p className="text-zinc-500 font-medium leading-relaxed">{boost.description}</p>
                  </div>

                  <div className="space-y-6 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-600 font-bold uppercase text-[10px] tracking-[0.2em]">Custo de Ativação</span>
                      <span className="text-2xl font-black text-white">
                        {boost.price.toLocaleString()} <span className="text-blue-500 text-xs uppercase">3x4x4</span>
                      </span>
                    </div>

                    <button
                      onClick={() => handleBuy(boost)}
                      disabled={isOwned || !!loadingItem}
                      className={`w-full py-5 rounded-2xl font-black text-lg transition-all flex items-center justify-center gap-3 shadow-2xl ${
                        isOwned 
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                        : `bg-gradient-to-r ${boost.color} text-white hover:brightness-110 active:scale-95`
                      }`}
                    >
                      {loadingItem === boost.id ? (
                        <Loader2 className="animate-spin" />
                      ) : isOwned ? (
                        'Já Adquirido'
                      ) : (
                        <>Comprar Agora</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <section className="bg-zinc-900/50 border border-zinc-800 rounded-[2.5rem] p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-3 bg-blue-500/10 px-6 py-2 rounded-full border border-blue-500/20 text-blue-400 font-black text-xs uppercase tracking-widest">
            Como Funciona?
          </div>
          <h2 className="text-3xl font-black text-white">Ganhe Mais, Gaste Menos Tempo</h2>
          <p className="text-zinc-500 max-w-2xl mx-auto font-medium text-lg leading-relaxed">
            Os boosts são permanentes. Uma vez adquiridos, cada segundo que você passar assistindo seus streamers favoritos no <span className="text-blue-500 font-bold">watch2ganhe</span> renderá pontos multiplicados automaticamente.
          </p>
        </section>
      </div>
    </div>
  );
};

export default ShopPage;
