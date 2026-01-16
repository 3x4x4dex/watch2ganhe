
import React, { useState, useEffect, useRef } from 'react';
import { Stream, UserState, ViewMode, ChatMessage, WithdrawalRequest } from './types';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import VideoPlayer from './components/VideoPlayer';
import ChatSection, { ChatSectionHandle } from './components/ChatSection';
import WithdrawPage from './components/WithdrawPage';
import SettingsPage from './components/SettingsPage';
import DonationModal from './components/DonationModal';
import AdminPanel from './components/AdminPanel';
import ExplorePage from './components/ExplorePage';
import LoginPage from './components/LoginPage';
import ShopPage from './components/ShopPage';
import { supabase, getUserProfile, updateUserPoints, isSupabaseConfigured, createWithdrawRequest, buyBoost, getActiveStreams, addPointsToUser } from './services/supabaseService';

const MOCK_STREAMS: Stream[] = [
  { id: '1', title: 'Aspirando ao Topo no Valorant!', streamer: 'ProGamer_BR', category: 'Valorant', viewers: 1240, thumbnail: 'https://picsum.photos/seed/valorant/800/450', avatar: 'https://picsum.photos/seed/p1/100/100', bio: 'Ex-pro player focado em ensinar.', channelBio: 'Lives todos os dias!', followers: 45200, joinDate: 'Jan 2023' },
  { id: '2', title: 'Explorando Web3 e Cripto Games', streamer: 'CriptoQueen', category: 'Software & Game Dev', viewers: 850, thumbnail: 'https://picsum.photos/seed/web3/800/450', avatar: 'https://picsum.photos/seed/p2/100/100', bio: 'Entusiasta de blockchain.', channelBio: 'Análises Web3.', followers: 12300, joinDate: 'Mar 2022' },
  { id: '3', title: 'Torneio de League of Legends', streamer: 'NexusEvents', category: 'League of Legends', viewers: 5600, thumbnail: 'https://picsum.photos/seed/lol/800/450', avatar: 'https://picsum.photos/seed/p3/100/100', bio: 'Canal de eventos.', channelBio: 'Prêmios em tokens W2G.', followers: 89000, joinDate: 'Nov 2023' },
  { id: '4', title: 'Just Chatting & Chill Vibes', streamer: 'RelaxMaster', category: 'Just Chatting', viewers: 420, thumbnail: 'https://picsum.photos/seed/chill/800/450', avatar: 'https://picsum.photos/seed/p4/100/100', bio: 'Conversas relax.', channelBio: 'Espaço seguro.', followers: 8400, joinDate: 'Dez 2023' },
];

const ADMIN_EMAIL = 'criativelias@gmail.com';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewMode>(ViewMode.EXPLORE);
  const [activeStreams, setActiveStreams] = useState<Stream[]>(MOCK_STREAMS);
  const [selectedStream, setSelectedStream] = useState<Stream>(MOCK_STREAMS[0]);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const [externalMessages, setExternalMessages] = useState<ChatMessage[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserState>({
    points: 0,
    isWalletConnected: false,
    walletAddress: null,
    multiplier: 1.0,
    isStreaming: false,
    streamLink: '',
    displayName: 'Usuário',
    bio: '',
    avatarUrl: '',
    followedStreamers: [],
    channelTitle: 'Meu Canal watch2ganhe',
    channelBio: 'Bem-vindos!',
    isAdmin: false
  });
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // Ref para garantir que o valor atualizado seja lido no intervalo de sincronização
  const pointsRef = useRef(0);
  const chatRef = useRef<ChatSectionHandle>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id, session.user.email);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id, session.user.email);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchStreams = async () => {
      const { data } = await getActiveStreams();
      if (data && data.length > 0) {
        const dynamicStreams = data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          title: d.title,
          streamer: d.streamer_name,
          category: d.category || 'Streaming',
          viewers: d.viewers || 0,
          thumbnail: d.thumbnail_url || 'https://picsum.photos/seed/stream/800/450',
          avatar: d.avatar_url || 'https://picsum.photos/seed/user/100/100',
          stream_url: d.stream_url
        }));
        setActiveStreams([...dynamicStreams, ...MOCK_STREAMS]);
      } else {
        setActiveStreams(MOCK_STREAMS);
      }
    };

    fetchStreams();
    const interval = setInterval(fetchStreams, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchProfile = async (userId: string, email?: string) => {
    const { data } = await getUserProfile(userId);
    const isHardcodedAdmin = email === ADMIN_EMAIL;
    
    if (data) {
      const dbPoints = Number(data.points) || 0;
      setUser(prev => ({
        ...prev,
        displayName: data.display_name || prev.displayName,
        points: dbPoints,
        multiplier: Number(data.multiplier || 1.0),
        avatarUrl: data.avatar_url || prev.avatarUrl,
        bio: data.bio || prev.bio,
        channelTitle: data.channel_title || prev.channelTitle,
        channelBio: data.channel_bio || prev.channelBio,
        streamLink: data.stream_link || prev.streamLink,
        isAdmin: data.is_admin || isHardcodedAdmin
      }));
      pointsRef.current = dbPoints;
      fetchWithdrawals();
    } else if (isHardcodedAdmin) {
      setUser(prev => ({ ...prev, isAdmin: true }));
    }
  };

  const fetchWithdrawals = async () => {
    const { data } = await supabase.from('withdrawal_requests').select('*').order('created_at', { ascending: false });
    if (data) {
      const formatted = data.map((d: any) => ({
        id: d.id,
        userId: d.user_id,
        userName: d.user_id === session?.user?.id ? user.displayName : 'Usuário',
        amount: d.amount,
        walletAddress: d.wallet_address,
        network: d.network,
        status: d.status,
        createdAt: new Date(d.created_at)
      }));
      setWithdrawalRequests(formatted);
    }
  };

  // LÓGICA DE SINCRONIZAÇÃO CORRIGIDA:
  // Usa um intervalo estável que não depende do estado 'user.points' para não ser reiniciado
  useEffect(() => {
    if (session && isSupabaseConfigured) {
      const syncInterval = setInterval(async () => {
        const currentPoints = pointsRef.current;
        console.log("Sincronizando pontos com o Banco:", currentPoints);
        await updateUserPoints(session.user.id, currentPoints);
      }, 10000); // Sincroniza a cada 10 segundos
      
      return () => clearInterval(syncInterval);
    }
  }, [session]); // Só depende da sessão

  // Ganhos passivos por segundo (Assistindo ou Transmitindo)
  useEffect(() => {
    if (!session) return;
    const interval = setInterval(() => {
      const gainPerSecond = (user.isStreaming ? 0.33 : 0.16) * user.multiplier;
      setUser(prev => {
        const newTotal = prev.points + gainPerSecond;
        pointsRef.current = newTotal; // Atualiza a ref para a sincronização ler
        return { ...prev, points: newTotal };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [session, user.isStreaming, user.multiplier]);

  // Handler para eventos imediatos (Chat ou Doação)
  const handlePointsEarned = async (pts: number) => {
    const isEvent = Math.abs(pts) >= 1;
    
    setUser(prev => {
      const finalGain = pts > 0 ? (pts * prev.multiplier) : pts;
      const newTotal = prev.points + finalGain;
      pointsRef.current = newTotal; // Atualiza ref
      
      if (isEvent && session && isSupabaseConfigured) {
        // Atualiza DB imediatamente para eventos de interação
        updateUserPoints(session.user.id, newTotal);
      }
      
      return { ...prev, points: newTotal };
    });
  };

  const handleWithdraw = async (amount: number, wallet: string) => {
    if (user.points >= amount && session) {
      const { error } = await createWithdrawRequest(session.user.id, amount, wallet, 'Polygon');
      if (!error) {
        await handlePointsEarned(-amount);
        fetchWithdrawals();
        return true;
      }
    }
    return false;
  };

  const handlePurchaseBoost = async (itemName: string, price: number, multiplier: number) => {
    if (session && user.points >= price) {
      try {
        await buyBoost(session.user.id, itemName, price, multiplier);
        await handlePointsEarned(-price);
        setUser(prev => ({ ...prev, multiplier }));
        alert(`Sucesso! Multiplicador ${itemName} ativado!`);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleAdminApprove = async (id: string) => {
    await supabase.from('withdrawal_requests').update({ status: 'APPROVED' }).eq('id', id);
    fetchWithdrawals();
  };

  const handleAdminReject = async (id: string) => {
    await supabase.from('withdrawal_requests').update({ status: 'REJECTED' }).eq('id', id);
    fetchWithdrawals();
  };

  const handleDonationFromModal = async (amount: number, message: string) => {
    if (!session || user.points < amount) return false;

    await handlePointsEarned(-amount);

    if (selectedStream.userId) {
      await addPointsToUser(selectedStream.userId, amount);
    }

    if (chatRef.current) {
      chatRef.current.addDonationMessage(amount, message);
    }

    setIsDonationModalOpen(false);
    return true;
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#0e0e10] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (currentView) {
      case ViewMode.EXPLORE: return <ExplorePage streams={activeStreams} onSelectStream={(s) => { setSelectedStream(s); setCurrentView(ViewMode.HOME); }} />;
      case ViewMode.SHOP: return <ShopPage user={user} onPurchase={handlePurchaseBoost} />;
      case ViewMode.ADMIN: return <AdminPanel requests={withdrawalRequests} onApprove={handleAdminApprove} onReject={handleAdminReject} />;
      case ViewMode.WITHDRAW: return <WithdrawPage user={user} onWithdraw={handleWithdraw} />;
      case ViewMode.SETTINGS: return <SettingsPage user={user} userId={session.user.id} onUpdateUser={(updates) => setUser(prev => ({ ...prev, ...updates }))} />;
      case ViewMode.HOME:
      default:
        return (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-[#0e0e10]">
              <div className="max-w-6xl mx-auto space-y-6">
                <VideoPlayer stream={selectedStream} />
                <div className="flex flex-col lg:flex-row justify-between items-center gap-4 bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800 shadow-xl">
                  <div className="flex gap-4 items-center flex-1">
                    <img src={selectedStream.avatar} className="w-16 h-16 rounded-full border-2 border-blue-600 p-0.5" alt="" />
                    <div className="min-w-0">
                      <h1 className="text-2xl font-black truncate leading-none mb-2">{selectedStream.title}</h1>
                      <p className="text-blue-400 font-bold text-sm">{selectedStream.streamer}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setIsDonationModalOpen(true)} className="bg-gradient-to-r from-blue-600 to-red-600 text-white font-black px-8 py-3 rounded-xl shadow-lg transform hover:scale-105 transition-all">Apoiar</button>
                  </div>
                </div>
              </div>
            </div>
            <ChatSection 
              ref={chatRef}
              stream={selectedStream} 
              onPointsEarned={handlePointsEarned} 
              externalMessages={externalMessages} 
              session={session} 
            />
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0e0e10] overflow-hidden">
      <Navbar user={user} onViewChange={setCurrentView} currentView={currentView} onSidebarToggle={() => setSidebarOpen(!isSidebarOpen)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} streams={activeStreams} onSelectStream={(s) => { setSelectedStream(s); setCurrentView(ViewMode.HOME); }} activeStreamId={selectedStream.id} />
        <main className="flex-1 overflow-hidden">{renderContent()}</main>
      </div>
      {isDonationModalOpen && <DonationModal user={user} streamerName={selectedStream.streamer} onClose={() => setIsDonationModalOpen(false)} onDonate={handleDonationFromModal} />}
    </div>
  );
};

export default App;
