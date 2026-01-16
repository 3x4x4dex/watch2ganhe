
import React, { useState } from 'react';
import { Settings, Video, Zap, HelpCircle, Save, UserCheck, Layout, UserCircle, TrendingUp, Link as LinkIcon, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { UserState } from '../types';
import { toggleUserLive, updateUserProfile } from '../services/supabaseService';

interface SettingsPageProps {
  user: UserState;
  onUpdateUser: (updates: Partial<UserState>) => void;
  userId?: string;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ user, onUpdateUser, userId }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'streamer'>('profile');
  const [loadingLive, setLoadingLive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleToggleLive = async () => {
    if (!userId) return;
    
    if (!user.streamLink.trim() && !user.isStreaming) {
      alert("Por favor, insira um link de transmissão (YouTube, Twitch, Kick ou arquivo .mp4).");
      return;
    }

    setLoadingLive(true);
    try {
      const nextState = !user.isStreaming;
      await toggleUserLive(userId, nextState, user);
      onUpdateUser({ isStreaming: nextState });
    } catch (err) {
      alert("Erro ao sincronizar live com o servidor.");
    } finally {
      setLoadingLive(false);
    }
  };

  const handleSaveAll = async () => {
    if (!userId) return;

    setSaving(true);
    setSaveStatus('idle');
    
    try {
      const { error } = await updateUserProfile(userId, user);
      if (error) throw error;
      
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error("Erro ao salvar perfil:", err);
      setSaveStatus('error');
      alert("Erro ao salvar informações no banco de dados.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0e0e10] p-6 lg:p-12">
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
              <Settings className="text-blue-500" size={36} /> Painel <span className="text-blue-500">watch2ganhe</span>
            </h1>
            <p className="text-zinc-500 mt-2">Personalize seu perfil e seu canal no universo watch2ganhe.</p>
          </div>
          <div className="flex gap-2 bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 shadow-xl">
            <button 
              onClick={() => setActiveTab('profile')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'profile' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <UserCircle size={18} /> Meu Perfil
            </button>
            <button 
              onClick={() => setActiveTab('streamer')}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${activeTab === 'streamer' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              <Video size={18} /> Sou Criador
            </button>
          </div>
        </header>

        <section className="space-y-6">
          {activeTab === 'profile' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-left-4 duration-300">
              <div className="md:col-span-1 space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center space-y-4 shadow-xl">
                  <div className="relative inline-block mx-auto">
                    <img src={user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.displayName}`} className="w-24 h-24 rounded-full border-4 border-blue-600 mx-auto object-cover shadow-lg" alt="Avatar" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{user.displayName}</h3>
                    <p className="text-xs text-zinc-500 uppercase font-black">User watch2ganhe</p>
                  </div>
                </div>
                
                <div className="bg-blue-900/10 border border-blue-500/20 rounded-2xl p-5 shadow-lg">
                   <h4 className="text-xs font-black uppercase text-blue-400 mb-2 flex items-center gap-1"><Zap size={12} /> Benefícios W2G</h4>
                   <p className="text-[11px] text-zinc-400 leading-relaxed">Seu multiplicador atual é <span className="text-white font-bold">x{user.multiplier.toFixed(1)}</span>. Assista mais para aumentar!</p>
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-zinc-800 bg-zinc-800/20">
                    <h2 className="font-bold flex items-center gap-2">
                      <UserCheck size={18} className="text-blue-500" /> Identidade W2G
                    </h2>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Nome na Plataforma</label>
                      <input 
                        type="text" 
                        value={user.displayName}
                        onChange={(e) => onUpdateUser({ displayName: e.target.value })}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 text-sm transition-colors text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Link da Imagem de Perfil (Avatar)</label>
                      <input 
                        type="text" 
                        value={user.avatarUrl}
                        onChange={(e) => onUpdateUser({ avatarUrl: e.target.value })}
                        placeholder="https://suaimagem.com/foto.jpg"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 text-sm transition-colors text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Biografia watch2ganhe</label>
                      <textarea 
                        value={user.bio}
                        onChange={(e) => onUpdateUser({ bio: e.target.value })}
                        placeholder="Conte algo para a comunidade..."
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 text-sm transition-colors text-white h-24 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-right-4 duration-300">
               <div className="md:col-span-1 space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6 shadow-xl">
                  <div className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${user.isStreaming ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-800/20'}`}>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${user.isStreaming ? 'bg-emerald-500 text-white animate-pulse' : 'bg-zinc-700 text-zinc-400'}`}>
                       <Video size={24} />
                    </div>
                    <div className="text-center">
                      <h4 className="font-bold text-sm">{user.isStreaming ? 'AO VIVO' : 'OFFLINE'}</h4>
                      <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mt-1">Status no watch2ganhe</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleToggleLive}
                    disabled={loadingLive}
                    className={`w-full py-4 rounded-xl font-black text-sm transition-all shadow-lg flex items-center justify-center gap-2 ${user.isStreaming ? 'bg-red-600 text-white hover:bg-red-500 shadow-red-900/20' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-blue-900/20'}`}
                  >
                    {loadingLive ? <Loader2 className="animate-spin" size={20} /> : (user.isStreaming ? 'Encerrar Stream' : 'Abrir Minha Live')}
                  </button>
                </div>

                <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-2xl p-5 shadow-lg">
                   <h4 className="text-xs font-black uppercase text-emerald-400 mb-2 flex items-center gap-1"><TrendingUp size={12} /> Monetização W2G</h4>
                   <p className="text-[11px] text-zinc-400 leading-relaxed">Ganhe <span className="text-white font-bold">200 tokens/min</span> enquanto transmite para seus seguidores.</p>
                </div>
              </div>

              <div className="md:col-span-2 space-y-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-zinc-800 bg-zinc-800/20">
                    <h2 className="font-bold flex items-center gap-2">
                      <Layout size={18} className="text-blue-500" /> Painel do Criador
                    </h2>
                  </div>
                  <div className="p-6 space-y-5">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Título da Live</label>
                      <input 
                        type="text" 
                        value={user.channelTitle}
                        onChange={(e) => onUpdateUser({ channelTitle: e.target.value })}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 text-sm transition-colors text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase flex items-center gap-2">
                        <LinkIcon size={14} /> Link da Transmissão (Universal)
                      </label>
                      <input 
                        type="text" 
                        value={user.streamLink}
                        onChange={(e) => onUpdateUser({ streamLink: e.target.value })}
                        placeholder="Link do YouTube, Twitch, Kick ou .mp4 direto"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 text-sm transition-colors text-white"
                      />
                      <p className="text-[10px] text-zinc-500 flex items-center gap-1">
                        <AlertCircle size={10} /> O watch2ganhe suporta YouTube, Twitch, Kick e links de arquivos diretos.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Descrição do Canal watch2ganhe</label>
                      <textarea 
                        value={user.channelBio}
                        onChange={(e) => onUpdateUser({ channelBio: e.target.value })}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-600 text-sm transition-colors text-white h-24 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end items-center gap-4 pt-6">
            {saveStatus === 'success' && (
              <span className="text-emerald-500 text-sm font-bold flex items-center gap-1 animate-in fade-in slide-in-from-right-2">
                <CheckCircle size={16} /> Alterações salvas com sucesso!
              </span>
            )}
            <button 
              onClick={handleSaveAll}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-500 px-10 py-3 rounded-2xl font-black flex items-center gap-2 transition-all shadow-xl shadow-blue-900/30 text-white transform active:scale-95 disabled:bg-zinc-800"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </section>

        <footer className="pt-10 border-t border-zinc-800 flex flex-col md:flex-row justify-between gap-4 text-zinc-600">
          <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest opacity-50">
            <a href="#" className="hover:text-blue-400 transition-colors">Termos watch2ganhe</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Políticas Cripto</a>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold">
            <HelpCircle size={12} /> SUPORTE watch2ganhe ATIVO
          </div>
        </footer>
      </div>
    </div>
  );
};

export default SettingsPage;
