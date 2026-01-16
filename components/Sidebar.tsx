
import React from 'react';
import { Stream } from '../types';
import { Heart, Video, User } from 'lucide-react';

interface ExtendedStream extends Stream {
  isFollowed?: boolean;
}

interface SidebarProps {
  isOpen: boolean;
  streams: ExtendedStream[];
  onSelectStream: (s: Stream) => void;
  activeStreamId: string;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, streams, onSelectStream, activeStreamId }) => {
  const followedStreams = streams.filter(s => s.isFollowed);
  const recommendedStreams = streams.filter(s => !s.isFollowed);

  return (
    <aside className={`bg-[#1f1f23] transition-all duration-300 border-r border-zinc-800 flex flex-col ${isOpen ? 'w-64' : 'w-16'}`}>
      <div className="p-4 flex items-center justify-between">
        {isOpen && <h2 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">Seguindo</h2>}
        <Heart size={16} className={`text-zinc-400 ${isOpen ? '' : 'mx-auto'}`} />
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {followedStreams.length > 0 ? (
          followedStreams.map(s => (
            <button
              key={s.id}
              onClick={() => onSelectStream(s)}
              className={`w-full flex items-center gap-3 p-3 transition-colors hover:bg-zinc-800 ${activeStreamId === s.id ? 'bg-zinc-800 border-l-2 border-blue-500 shadow-inner' : ''}`}
            >
              <div className="relative flex-shrink-0">
                <img src={s.avatar} className="w-8 h-8 rounded-full border border-blue-500/50" alt="" />
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-red-600 border-2 border-[#1f1f23] rounded-full"></div>
              </div>
              {isOpen && (
                <div className="flex-1 text-left overflow-hidden">
                  <p className="text-sm font-semibold truncate text-zinc-200">{s.streamer}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{s.category}</p>
                </div>
              )}
            </button>
          ))
        ) : (
          isOpen && <p className="px-4 py-2 text-[10px] text-zinc-600 italic">Canais favoritos aqui.</p>
        )}
        
        <div className="p-4 flex items-center justify-between mt-4">
           {isOpen && <h2 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">Canais W2G</h2>}
           <Video size={16} className={`text-zinc-400 ${isOpen ? '' : 'mx-auto'}`} />
        </div>

        {recommendedStreams.map(s => (
          <button
            key={`rec-${s.id}`}
            onClick={() => onSelectStream(s)}
            className={`w-full flex items-center gap-3 p-3 transition-colors hover:bg-zinc-800 ${activeStreamId === s.id ? 'bg-zinc-800' : ''}`}
          >
            <div className="relative flex-shrink-0">
              <img src={s.avatar} className="w-8 h-8 rounded-full grayscale opacity-70" alt="" />
            </div>
            {isOpen && (
              <div className="flex-1 text-left overflow-hidden">
                <p className="text-sm font-semibold truncate text-zinc-400">{s.streamer}</p>
                <p className="text-[10px] text-zinc-600 truncate">{s.category}</p>
              </div>
            )}
          </button>
        ))}
      </div>
      
      <div className="p-2 mt-auto border-t border-zinc-800 bg-zinc-900/50">
        <div className={`flex items-center gap-2 p-2 rounded-lg hover:bg-zinc-800 cursor-pointer transition-colors ${isOpen ? '' : 'justify-center'}`}>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-900/40">
             <User size={16} className="text-white" />
          </div>
          {isOpen && (
            <div className="min-w-0">
              <p className="text-xs font-bold truncate text-zinc-200">watch2ganhe Account</p>
              <p className="text-[9px] text-blue-400 font-bold uppercase">Online</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
