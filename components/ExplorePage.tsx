
import React from 'react';
import { Stream } from '../types';
import { Play, Users, Zap, TrendingUp, Sparkles } from 'lucide-react';

interface ExplorePageProps {
  streams: Stream[];
  onSelectStream: (stream: Stream) => void;
}

const ExplorePage: React.FC<ExplorePageProps> = ({ streams, onSelectStream }) => {
  const featuredStream = streams[2]; // NexusEvents como destaque

  return (
    <div className="h-full overflow-y-auto bg-[#0e0e10] p-4 lg:p-8 custom-scrollbar">
      <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* Featured Hero Section */}
        <section 
          className="relative h-[300px] md:h-[400px] rounded-3xl overflow-hidden cursor-pointer group shadow-2xl border border-zinc-800"
          onClick={() => onSelectStream(featuredStream)}
        >
          <img 
            src={featuredStream.thumbnail} 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
            alt="Destaque" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
          
          <div className="absolute bottom-0 left-0 p-6 md:p-10 space-y-4 w-full md:w-2/3">
            <div className="flex items-center gap-2">
              <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                EM DESTAQUE
              </span>
              <span className="bg-blue-600/20 text-blue-400 text-[10px] font-black px-2 py-0.5 rounded border border-blue-500/30">
                MULTIPLICADOR X2 ATIVO
              </span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter leading-tight drop-shadow-lg">
              {featuredStream.title}
            </h1>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <img src={featuredStream.avatar} className="w-8 h-8 rounded-full border-2 border-blue-500" alt="" />
                <span className="font-bold text-zinc-200">{featuredStream.streamer}</span>
              </div>
              <div className="flex items-center gap-1.5 text-zinc-400 text-sm font-bold">
                <Users size={16} className="text-blue-500" />
                {featuredStream.viewers.toLocaleString()}
              </div>
            </div>

            <button className="bg-white text-black px-8 py-3 rounded-xl font-black flex items-center gap-2 transition-all transform active:scale-95 group-hover:bg-blue-500 group-hover:text-white shadow-xl shadow-blue-500/10">
              <Play size={20} className="fill-current" /> Assistir Agora
            </button>
          </div>
          
          <div className="absolute top-6 right-6 hidden md:flex flex-col items-end">
             <div className="bg-zinc-900/80 backdrop-blur-md p-4 rounded-2xl border border-zinc-700/50 space-y-2">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Ganhos Estimados</p>
                <div className="flex items-center gap-2 text-xl font-black text-[#00B2FF]">
                   <Zap size={20} className="fill-current text-yellow-500" />
                   450 <span className="text-xs text-zinc-400 font-bold uppercase">3x4x4 / h</span>
                </div>
             </div>
          </div>
        </section>

        {/* Categories / Filters */}
        <section className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
           {['Todos', 'Valorant', 'League of Legends', 'Web3 Games', 'Just Chatting', 'IRL', 'Crypto'].map((cat, i) => (
             <button key={i} className={`whitespace-nowrap px-6 py-2.5 rounded-xl font-bold text-sm border transition-all ${i === 0 ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'}`}>
               {cat}
             </button>
           ))}
        </section>

        {/* Streams Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
             <h2 className="text-xl font-black flex items-center gap-2">
               <TrendingUp className="text-blue-500" /> Canais <span className="text-blue-500">Ao Vivo</span>
             </h2>
             <div className="flex items-center gap-2 text-xs font-bold text-zinc-500">
                ORDENAR POR <span className="text-white cursor-pointer hover:text-blue-500">ESPECTADORES ↓</span>
             </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {streams.map((s) => (
              <div 
                key={s.id} 
                className="group cursor-pointer flex flex-col gap-3 animate-in fade-in duration-500"
                onClick={() => onSelectStream(s)}
              >
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-zinc-800 shadow-lg">
                  <img src={s.thumbnail} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt="" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-lg">LIVE</span>
                    <span className="bg-black/70 backdrop-blur-md text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-lg flex items-center gap-1">
                      <Users size={10} /> {s.viewers > 1000 ? `${(s.viewers/1000).toFixed(1)}k` : s.viewers}
                    </span>
                  </div>
                  
                  {/* Reward indicator on hover */}
                  <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <div className="bg-white text-black px-4 py-2 rounded-xl font-black text-xs flex items-center gap-2 shadow-2xl transform translate-y-4 group-hover:translate-y-0 transition-transform">
                      GANHAR AGORA <Zap size={14} className="fill-yellow-500 text-yellow-500" />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 items-start px-1">
                  <img src={s.avatar} className="w-10 h-10 rounded-full border-2 border-transparent group-hover:border-blue-500 transition-colors shrink-0" alt="" />
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-zinc-200 truncate group-hover:text-blue-400 transition-colors leading-tight mb-1">
                      {s.title}
                    </h3>
                    <p className="text-[11px] text-zinc-500 font-bold truncate mb-0.5">{s.streamer}</p>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] font-black uppercase tracking-widest text-zinc-600 bg-zinc-900 px-1.5 rounded py-0.5">
                         {s.category}
                       </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer Promo */}
        <section className="bg-gradient-to-r from-blue-600/10 to-red-600/10 border border-zinc-800 rounded-3xl p-8 md:p-12 text-center space-y-4 shadow-xl">
           <div className="inline-block p-3 bg-white/5 rounded-2xl mb-4 border border-white/10">
              <Sparkles className="text-blue-400" size={32} />
           </div>
           <h2 className="text-3xl font-black text-white">Pronto para começar a ganhar?</h2>
           <p className="text-zinc-400 max-w-lg mx-auto font-medium">
             O watch2ganhe é a única plataforma onde sua atenção vale dinheiro real. Conecte sua MetaMask e comece a minerar 3x4x4 enquanto assiste.
           </p>
           <div className="pt-4">
             <button className="bg-gradient-to-r from-[#00B2FF] to-[#0057FF] text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-blue-500/20 hover:scale-105 transition-transform active:scale-95">
               CONECTAR CARTEIRA AGORA
             </button>
           </div>
        </section>

        <div className="h-20"></div>
      </div>
    </div>
  );
};

export default ExplorePage;
