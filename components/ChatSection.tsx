
import React, { useState, useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { Stream, ChatMessage } from '../types';
import { Send, Info, Sparkles, Gift, Gem, Rocket, Crown, Heart, User, ShieldCheck, BadgeCheck } from 'lucide-react';
import { getAiResponse } from '../services/geminiService';
import { subscribeToChat, sendChatMessage, supabase, isSupabaseConfigured, addPointsToUser, getChatMessageHistory, getUserProfile } from '../services/supabaseService';

interface ChatSectionProps {
  stream: Stream;
  onPointsEarned: (pts: number) => void;
  externalMessages?: ChatMessage[];
  session?: any;
}

export interface ChatSectionHandle {
  addDonationMessage: (amount: number, message: string, emoji?: string) => void;
}

const PREMIUM_GIFTS = [
  { id: 'heart', emoji: '❤️', label: 'Love', price: 100, color: 'from-pink-500 via-red-500 to-pink-600' },
  { id: 'gem', emoji: '💎', label: 'Diamond', price: 500, color: 'from-blue-400 via-indigo-500 to-purple-600' },
  { id: 'rocket', emoji: '🚀', label: 'Rocket', price: 1000, color: 'from-orange-500 via-red-600 to-yellow-500' },
  { id: 'crown', emoji: '👑', label: 'Crown', price: 5000, color: 'from-yellow-400 via-orange-500 to-yellow-600' },
];

// Helper para cores de nomes baseadas no ID (estilo Twitch)
const getUserColor = (userId: string) => {
  const colors = [
    'text-red-400', 'text-blue-400', 'text-green-400', 
    'text-yellow-400', 'text-purple-400', 'text-pink-400', 
    'text-orange-400', 'text-cyan-400', 'text-emerald-400'
  ];
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const ChatSection = forwardRef<ChatSectionHandle, ChatSectionProps>(({ stream, onPointsEarned, session }, ref) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showGifts, setShowGifts] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    addDonationMessage: (amount: number, message: string, emoji: string = '⭐') => {
      processDonation(amount, message, emoji);
    }
  }));

  // Carregar histórico com nomes reais
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const fetchHistory = async () => {
      try {
        const { data } = await getChatMessageHistory(stream.id);
        if (data) {
          const formatted = data.map((m: any) => ({
            id: m.id,
            user: m.profiles?.display_name || 'Usuário',
            userId: m.user_id,
            text: m.text,
            timestamp: new Date(m.created_at),
            isDonation: m.is_donation,
            donationAmount: m.donation_amount,
            emoji: m.emoji,
            avatar: m.profiles?.avatar_url
          }));
          setMessages(formatted);
        }
      } catch (e) {
        console.error("Erro ao carregar histórico:", e);
      }
    };

    fetchHistory();

    // Inscrição em Tempo Real
    const subscription = subscribeToChat(stream.id, async (payload) => {
      const newMessage = payload.new;
      
      // Para mensagens de outros usuários, buscamos o perfil para mostrar o nome real
      if (newMessage.user_id !== session?.user?.id) {
        const { data: profile } = await getUserProfile(newMessage.user_id);
        
        setMessages(prev => [...prev, {
          id: newMessage.id,
          user: profile?.display_name || 'Usuário',
          userId: newMessage.user_id,
          text: newMessage.text,
          timestamp: new Date(newMessage.created_at),
          isDonation: newMessage.is_donation,
          donationAmount: newMessage.donation_amount,
          emoji: newMessage.emoji,
          avatar: profile?.avatar_url
        }]);
      }
    });

    return () => {
      if (subscription && typeof subscription.unsubscribe === 'function') {
        supabase.removeChannel(subscription);
      }
    };
  }, [stream.id, session]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const processDonation = async (amount: number, text: string, emoji: string) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      user: session?.user?.user_metadata?.full_name || 'Você',
      text: text || `Apoiou o streamer com ${amount} pontos!`,
      timestamp: new Date(),
      isDonation: true,
      donationAmount: amount,
      emoji: emoji
    };

    setMessages(prev => [...prev, userMsg]);

    if (session && isSupabaseConfigured) {
      await sendChatMessage(session.user.id, stream.id, userMsg.text, {
        isDonation: true,
        donationAmount: amount,
        emoji: emoji
      });
    }

    if (stream.userId) {
       await addPointsToUser(stream.userId, amount);
    }

    setIsTyping(true);
    const aiResponseText = await getAiResponse(`O usuário doou ${amount} pontos!`, stream.title);
    setIsTyping(false);
    
    setMessages(prev => [...prev, {
      id: `ai-${Date.now()}`,
      user: 'W2GBot',
      text: aiResponseText,
      timestamp: new Date(),
      isAi: true
    }]);
  };

  const handleSendMessage = async (e?: React.FormEvent, giftOverride?: typeof PREMIUM_GIFTS[0]) => {
    if (e) e.preventDefault();
    
    if (giftOverride) {
      await onPointsEarned(-giftOverride.price);
      await processDonation(giftOverride.price, `Enviou um presente: ${giftOverride.label}!`, giftOverride.emoji);
      setShowGifts(false);
      return;
    }

    if (!inputValue.trim()) return;

    const text = inputValue;
    setInputValue('');
    await onPointsEarned(5); // Ganhos por chat

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      user: session?.user?.user_metadata?.full_name || 'Você',
      userId: session?.user?.id,
      text: text,
      timestamp: new Date(),
      isDonation: false
    };

    setMessages(prev => [...prev, userMsg]);

    if (session && isSupabaseConfigured) {
      await sendChatMessage(session.user.id, stream.id, text);
    }

    if (text.toLowerCase().includes('ajuda') || text.toLowerCase().includes('bot')) {
      setIsTyping(true);
      const aiResponseText = await getAiResponse(text, stream.title);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: `ai-${Date.now()}`,
        user: 'W2GBot',
        text: aiResponseText,
        timestamp: new Date(),
        isAi: true
      }]);
    }
  };

  return (
    <div className="w-full md:w-80 lg:w-[340px] bg-[#18181b] border-l border-zinc-800 flex flex-col h-full shrink-0">
      <div className="p-3 border-b border-zinc-800 flex items-center justify-between bg-[#1f1f23]">
        <h2 className="text-[10px] font-black uppercase text-zinc-400 tracking-widest flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
          Chat ao Vivo
        </h2>
        <Info size={14} className="text-zinc-500 cursor-pointer hover:text-white transition-colors" />
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar bg-[#0e0e10]/30">
        {messages.map(m => {
          const isStreamer = m.userId === stream.userId;
          
          if (m.isDonation) {
            const giftType = PREMIUM_GIFTS.find(g => g.emoji === m.emoji) || { color: 'from-blue-600 to-emerald-500', emoji: '⭐' };
            return (
              <div key={m.id} className="relative animate-in zoom-in-95 duration-300 donation-highlight rounded-xl overflow-hidden shadow-lg border border-white/10">
                <div className={`relative p-3 bg-gradient-to-br ${giftType.color}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{m.emoji}</span>
                    <span className="text-[9px] font-black text-white bg-black/30 px-2 py-0.5 rounded-full">APOIO W2G</span>
                  </div>
                  <div className="text-white">
                    <p className="text-sm font-black italic gold-text leading-tight">"{m.text}"</p>
                    <div className="flex justify-between items-end mt-2">
                      <span className="text-[10px] font-bold opacity-80">Por {m.user}</span>
                      <span className="text-xs font-black bg-white/20 px-2 py-0.5 rounded-lg">{m.donationAmount} pts</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={m.id} className="group animate-in fade-in slide-in-from-left-2 duration-200">
              <div className="flex items-start gap-2.5">
                {m.isAi ? (
                  <div className="w-6 h-6 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                    <ShieldCheck size={12} className="text-blue-400" />
                  </div>
                ) : (
                  <img src={m.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${m.userId}`} className="w-6 h-6 rounded-lg shrink-0 border border-zinc-800" alt="" />
                )}
                
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isStreamer && (
                      <span className="bg-red-600 text-[8px] font-black text-white px-1 py-0.5 rounded uppercase flex items-center gap-0.5">
                         <BadgeCheck size={8} /> Streamer
                      </span>
                    )}
                    {m.isAi && (
                      <span className="bg-blue-600 text-[8px] font-black text-white px-1 py-0.5 rounded uppercase">W2G Bot</span>
                    )}
                    <span className={`text-xs font-black truncate ${m.isAi ? 'text-blue-400' : (m.userId ? getUserColor(m.userId) : 'text-zinc-500')}`}>
                      {m.user}
                    </span>
                    <span className="text-[9px] text-zinc-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed break-words mt-0.5 ${m.isAi ? 'text-blue-200/80 italic' : (isStreamer ? 'text-white font-semibold' : 'text-zinc-300')}`}>
                    {m.text}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        {isTyping && (
          <div className="flex items-center gap-2 text-zinc-600 text-[10px] font-bold italic animate-pulse">
            <Sparkles size={10} className="text-blue-500" />
            W2GBot está processando...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="p-3 bg-[#1f1f23] border-t border-zinc-800 space-y-3">
        {showGifts && (
          <div className="grid grid-cols-2 gap-2 p-2 bg-zinc-900 rounded-xl border border-zinc-800 animate-in slide-in-from-bottom-2">
            {PREMIUM_GIFTS.map(gift => (
              <button 
                key={gift.id}
                onClick={() => handleSendMessage(undefined, gift)}
                className={`flex items-center justify-between p-2 rounded-lg border border-zinc-800 hover:border-zinc-600 bg-gradient-to-br transition-all active:scale-95 ${gift.color} text-white shadow-lg`}
              >
                <span className="text-lg">{gift.emoji}</span>
                <span className="text-[9px] font-black bg-black/20 px-1.5 py-0.5 rounded">{gift.price}</span>
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <button 
            type="button"
            onClick={() => setShowGifts(!showGifts)}
            className={`p-2 rounded-xl transition-all ${showGifts ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'bg-zinc-800 text-zinc-400 hover:text-white'}`}
          >
            <Gift size={18} />
          </button>
          
          <div className="relative flex-1">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Envie uma mensagem..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2 px-3 text-xs text-zinc-200 focus:outline-none focus:border-blue-600 transition-all placeholder:text-zinc-600"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-blue-500 disabled:text-zinc-700 hover:scale-110 active:scale-90 transition-all"
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

export default ChatSection;
