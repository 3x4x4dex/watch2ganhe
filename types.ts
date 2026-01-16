
export interface Stream {
  id: string;
  userId?: string; // ID do usuário no Supabase
  title: string;
  streamer: string;
  category: string;
  viewers: number;
  thumbnail: string;
  avatar: string;
  displayName?: string;
  bio?: string;
  channelBio?: string;
  followers?: number;
  joinDate?: string;
  stream_url?: string;
}

export interface ChatMessage {
  id: string;
  user: string;
  // Fix: added userId and avatar to ChatMessage interface to match usage in components/ChatSection.tsx
  userId?: string;
  text: string;
  timestamp: Date;
  isAi?: boolean;
  isDonation?: boolean;
  donationAmount?: number;
  emoji?: string;
  avatar?: string;
}

export enum ViewMode {
  HOME = 'HOME',
  EXPLORE = 'EXPLORE',
  WITHDRAW = 'WITHDRAW',
  SETTINGS = 'SETTINGS',
  ADMIN = 'ADMIN',
  SHOP = 'SHOP'
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  walletAddress: string;
  network: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: Date;
}

export interface UserState {
  points: number;
  isWalletConnected: boolean;
  walletAddress: string | null;
  multiplier: number;
  isStreaming: boolean;
  streamLink: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  followedStreamers: string[]; 
  channelTitle: string;
  channelBio: string;
  isAdmin?: boolean;
}

export enum RewardAction {
  WATCH = 'WATCH',
  CHAT = 'CHAT',
  FOLLOW = 'FOLLOW'
}
