
import React, { useState, useEffect } from 'react';
import { Stream } from '../types';
import { Play, Repeat } from 'lucide-react';

interface VideoPlayerProps {
  stream: Stream;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ stream }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const url = stream.stream_url || '';

  // Reset play state when stream changes
  useEffect(() => {
    setIsPlaying(true);
  }, [stream.id]);

  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|live\/)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  // Fix: Move ytId calculation to component scope so it can be used in the return JSX (line 126)
  const ytId = getYouTubeId(url);

  const renderPlayer = () => {
    if (!url) {
      return (
        <div className="relative w-full h-full bg-zinc-900 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <img 
            src={stream.thumbnail} 
            className="absolute inset-0 w-full h-full object-cover opacity-20 grayscale" 
            alt="" 
          />
          <div className="relative z-10 space-y-4">
             <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto border border-blue-500/30">
                <Play size={40} className="text-blue-500 fill-blue-500 ml-1" />
             </div>
             <p className="text-zinc-400 font-bold">Nenhum sinal de transmissão detectado para este canal.</p>
          </div>
        </div>
      );
    }

    // 1. YouTube
    // Fix: Use the component-scoped ytId
    if (ytId) {
      return (
        <iframe 
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&rel=0&modestbranding=1`}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        ></iframe>
      );
    }

    // 2. Twitch
    if (url.includes('twitch.tv/')) {
      const channel = url.split('twitch.tv/').pop()?.split('?')[0];
      return (
        <iframe
          src={`https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}&autoplay=true&muted=false`}
          className="w-full h-full"
          frameBorder="0"
          allowFullScreen
        ></iframe>
      );
    }

    // 3. Kick.com
    if (url.includes('kick.com/')) {
      const channel = url.split('kick.com/').pop()?.split('?')[0];
      return (
        <iframe
          src={`https://player.kick.com/${channel}`}
          className="w-full h-full"
          frameBorder="0"
          allowFullScreen
        ></iframe>
      );
    }

    // 4. Arquivos de vídeo direto (MP4, WebM, HLS)
    const isDirectVideo = /\.(mp4|webm|ogg|m3u8)$/i.test(url);
    if (isDirectVideo) {
      return (
        <video 
          src={url} 
          className="w-full h-full bg-black" 
          controls 
          autoPlay 
          muted={false}
        />
      );
    }

    // 5. Fallback: Tenta carregar como Iframe Genérico (para outros players)
    return (
      <iframe 
        src={url} 
        className="w-full h-full bg-zinc-900" 
        frameBorder="0" 
        allow="autoplay; fullscreen"
        allowFullScreen
      ></iframe>
    );
  };

  return (
    <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl group border border-zinc-800 ring-1 ring-white/5">
      {renderPlayer()}
      
      {/* Overlay UI */}
      <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none z-20">
        <span className="bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded flex items-center gap-1.5 shadow-xl border border-red-500/50">
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
          AO VIVO
        </span>
        <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded shadow-xl border border-white/5">
          {stream.viewers.toLocaleString()} ASSISTINDO
        </span>
      </div>

      {/* Buffering simulation for non-iframe content */}
      {/* Fix: ytId is now accessible in this scope */}
      {url && !ytId && !url.includes('twitch.tv') && !url.includes('kick.com') && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-20 transition-opacity">
           <Repeat size={48} className="animate-spin text-white opacity-20" />
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
