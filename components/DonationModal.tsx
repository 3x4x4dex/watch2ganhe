
import React, { useState } from 'react';
import { X, Heart, Zap, Send, Sparkles } from 'lucide-react';
import { UserState } from '../types';

interface DonationModalProps {
  user: UserState;
  streamerName: string;
  onClose: () => void;
  onDonate: (amount: number, message: string) => boolean;
}

const DonationModal: React.FC<DonationModalProps> = ({ user, streamerName, onClose, onDonate }) => {
  const [amount, setAmount] = useState(100);
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount > user.points) {
      alert("Saldo insuficiente no watch2ganhe!");
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      onDonate(amount, message);
      setIsProcessing(false);
    }, 800);
  };

  const quickAmounts = [50, 100, 500, 1000];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-800/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-xl">
              <Heart className="text-blue-500 fill-blue-500" size={20} />
            </div>
            <div>
              <h2 className="font-bold text-white">Apoiar {streamerName}</h2>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Apoio via watch2ganhe</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X size={20} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-gradient-to-br from-blue-900/20 to-red-900/20 p-4 rounded-2xl border border-blue-500/20 flex justify-between items-center">
            <div>
              <p className="text-xs text-zinc-500 font-bold uppercase">Seu Saldo W2G</p>
              <p className="text-xl font-black text-white">{user.points.toFixed(0)} <span className="text-blue-400 text-sm">3x4x4</span></p>
            </div>
            <Zap className="text-yellow-500 fill-yellow-500 opacity-50" size={32} />
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Valor do Apoio</label>
            <div className="bg-zinc-800 border border-zinc-700 rounded-2xl p-4 flex items-center justify-between">
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="bg-transparent text-3xl font-black w-full focus:outline-none text-white"
                min="1"
              />
              <span className="text-blue-500 font-black text-xl">3x4x4</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map(val => (
                <button 
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all border ${amount === val ? 'bg-blue-600 border-blue-500 text-white shadow-lg' : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Mensagem para o Streamer</label>
            <textarea 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Envie um salve..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 text-sm focus:outline-none focus:border-blue-600 text-white resize-none h-24"
              maxLength={150}
            />
          </div>

          <button 
            type="submit"
            disabled={isProcessing || amount > user.points || amount <= 0}
            className="w-full bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-500 hover:to-red-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-600 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all shadow-xl shadow-blue-900/20 group"
          >
            {isProcessing ? (
              <Sparkles className="animate-spin" />
            ) : (
              <>
                <Send size={20} className="group-hover:translate-x-1 transition-transform" /> 
                Enviar Pontos
              </>
            )}
          </button>
        </form>

        <div className="bg-black/20 p-4 text-center">
          <p className="text-[10px] text-zinc-500">O streamer recebe seus tokens watch2ganhe instantaneamente.</p>
        </div>
      </div>
    </div>
  );
};

export default DonationModal;
