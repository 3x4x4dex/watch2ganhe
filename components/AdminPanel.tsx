
import React, { useState } from 'react';
import { ShieldCheck, Users, Zap, Landmark, CheckCircle, XCircle, Clock, Search, Filter, Download, Copy, Check } from 'lucide-react';
import { WithdrawalRequest } from '../types';

interface AdminPanelProps {
  requests: WithdrawalRequest[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button 
      onClick={handleCopy}
      className={`p-1.5 rounded-lg transition-all ${copied ? 'bg-emerald-500/20 text-emerald-500' : 'bg-zinc-800 text-zinc-500 hover:text-[#00B2FF] hover:bg-zinc-700'}`}
      title="Copiar Carteira"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
};

const AdminPanel: React.FC<AdminPanelProps> = ({ requests, onApprove, onReject }) => {
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRequests = requests.filter(req => {
    const matchesFilter = filter === 'ALL' || req.status === filter;
    const matchesSearch = req.userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         req.walletAddress.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    pending: requests.filter(r => r.status === 'PENDING').length,
    totalPaid: requests.filter(r => r.status === 'APPROVED').reduce((acc, r) => acc + r.amount, 0),
    totalUsers: new Set(requests.map(r => r.userId)).size
  };

  return (
    <div className="h-full overflow-y-auto bg-[#0e0e10] p-6 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
              <ShieldCheck className="text-[#FF4D00]" size={36} /> Admin <span className="text-[#00B2FF]">Dashboard</span>
            </h1>
            <p className="text-zinc-500 mt-2">Gestão financeira e operacional da watch2ganhe.</p>
          </div>
          <button className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl border border-zinc-700 transition-all text-sm font-bold">
            <Download size={16} /> Exportar Relatório
          </button>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl space-y-2">
            <div className="flex items-center gap-2 text-zinc-500">
              <Clock size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Saques Pendentes</span>
            </div>
            <p className="text-3xl font-black text-white">{stats.pending}</p>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2">
              <div className="bg-[#FF4D00] h-full rounded-full" style={{ width: '45%' }}></div>
            </div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl space-y-2">
            <div className="flex items-center gap-2 text-zinc-500">
              <Zap size={16} className="text-yellow-500" />
              <span className="text-xs font-bold uppercase tracking-wider">Tokens Pagos (Total)</span>
            </div>
            <p className="text-3xl font-black text-[#00B2FF]">{stats.totalPaid.toLocaleString()} <span className="text-sm font-normal text-zinc-500 italic">3x4x4</span></p>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2">
              <div className="bg-[#00B2FF] h-full rounded-full" style={{ width: '70%' }}></div>
            </div>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl shadow-xl space-y-2">
            <div className="flex items-center gap-2 text-zinc-500">
              <Users size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Usuários em Saque</span>
            </div>
            <p className="text-3xl font-black text-white">{stats.totalUsers}</p>
            <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-2">
              <div className="bg-emerald-500 h-full rounded-full" style={{ width: '25%' }}></div>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por usuário ou carteira..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#00B2FF] text-white"
            />
          </div>
          <div className="flex gap-2">
            {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${filter === f ? 'bg-[#00B2FF] border-[#00B2FF] text-white' : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:text-white'}`}
              >
                {f === 'ALL' ? 'Todos' : f === 'PENDING' ? 'Pendentes' : f === 'APPROVED' ? 'Aprovados' : 'Rejeitados'}
              </button>
            ))}
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
          <table className="w-full text-left">
            <thead className="bg-zinc-800/50 border-b border-zinc-800">
              <tr>
                <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 tracking-wider">Usuário</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 tracking-wider">Carteira</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 tracking-wider">Rede</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 tracking-wider">Valor (3x4x4)</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-zinc-500 tracking-wider text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filteredRequests.length > 0 ? filteredRequests.map(req => (
                <tr key={req.id} className="hover:bg-zinc-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-[#00B2FF] font-bold text-xs uppercase">
                        {req.userName.slice(0, 2)}
                      </div>
                      <span className="font-bold text-white text-sm">{req.userName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <code className="text-xs text-zinc-500 font-mono bg-black/30 px-2 py-1 rounded select-all hover:text-[#00B2FF] transition-colors">
                        {req.walletAddress.slice(0, 10)}...{req.walletAddress.slice(-6)}
                      </code>
                      <CopyButton text={req.walletAddress} />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-black uppercase bg-zinc-800 px-2 py-1 rounded text-zinc-400">
                      {req.network}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-white">
                    {req.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    {req.status === 'PENDING' && (
                      <span className="flex items-center gap-1.5 text-yellow-500 text-[10px] font-black uppercase italic">
                        <Clock size={12} /> Pendente
                      </span>
                    )}
                    {req.status === 'APPROVED' && (
                      <span className="flex items-center gap-1.5 text-emerald-500 text-[10px] font-black uppercase">
                        <CheckCircle size={12} /> Aprovado
                      </span>
                    )}
                    {req.status === 'REJECTED' && (
                      <span className="flex items-center gap-1.5 text-[#FF4D00] text-[10px] font-black uppercase">
                        <XCircle size={12} /> Rejeitado
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {req.status === 'PENDING' ? (
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => onApprove(req.id)}
                          className="p-2 bg-emerald-600/10 text-emerald-500 hover:bg-emerald-600 hover:text-white rounded-lg transition-all"
                          title="Aprovar Saque"
                        >
                          <CheckCircle size={16} />
                        </button>
                        <button 
                          onClick={() => onReject(req.id)}
                          className="p-2 bg-red-600/10 text-[#FF4D00] hover:bg-red-600 hover:text-white rounded-lg transition-all"
                          title="Rejeitar Saque"
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-zinc-600 font-bold uppercase">Processado</span>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-zinc-600 italic">
                    Nenhuma solicitação encontrada para os filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
