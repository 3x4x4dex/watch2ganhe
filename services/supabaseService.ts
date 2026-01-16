
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yzbeozcqkynlmcgfxnwt.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6YmVvemNxa3lubG1jZ2Z4bnd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1MDg4NzYsImV4cCI6MjA4NDA4NDg3Nn0.3Zt_AXmYqah8XrDH2WMkXoIFCFrdGnULkg3xpVcnpI8';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const signInWithGoogle = async () => {
  if (!isSupabaseConfigured) return { data: null, error: new Error("Supabase não configurado") };
  return await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin }
  });
};

export const signUpWithEmail = async (email: string, password: string, fullName: string) => {
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`
      }
    }
  });
};

export const signInWithEmail = async (email: string, password: string) => {
  return await supabase.auth.signInWithPassword({
    email,
    password
  });
};

export const getUserProfile = async (userId: string) => {
  return await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
};

export const updateUserPoints = async (userId: string, points: number) => {
  return await supabase
    .from('profiles')
    .update({ points, updated_at: new Date().toISOString() })
    .eq('id', userId);
};

export const addPointsToUser = async (userId: string, pointsToAdd: number) => {
  const { data } = await getUserProfile(userId);
  if (data) {
    const newTotal = (Number(data.points) || 0) + pointsToAdd;
    return await updateUserPoints(userId, newTotal);
  }
  return { error: new Error("Usuário não encontrado") };
};

export const updateUserMultiplier = async (userId: string, multiplier: number) => {
  return await supabase
    .from('profiles')
    .update({ multiplier, updated_at: new Date().toISOString() })
    .eq('id', userId);
};

export const updateUserProfile = async (userId: string, profileData: any) => {
  return await supabase
    .from('profiles')
    .update({
      display_name: profileData.displayName,
      bio: profileData.bio,
      avatar_url: profileData.avatarUrl,
      channel_title: profileData.channelTitle,
      channel_bio: profileData.channelBio,
      stream_link: profileData.streamLink,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId);
};

export const buyBoost = async (userId: string, itemName: string, price: number, multiplier: number) => {
  const { error: purchaseError } = await supabase
    .from('shop_purchases')
    .insert([{ user_id: userId, item_name: itemName, price_paid: price, multiplier_granted: multiplier }]);
    
  if (purchaseError) throw purchaseError;

  const { error: profileError } = await updateUserMultiplier(userId, multiplier);
  if (profileError) throw profileError;
  
  return { success: true };
};

// --- Funções de Live ---

export const toggleUserLive = async (userId: string, isActive: boolean, liveData?: any) => {
  if (!isActive) {
    return await supabase
      .from('live_streams')
      .update({ is_active: false })
      .eq('user_id', userId);
  }

  return await supabase
    .from('live_streams')
    .upsert({
      user_id: userId,
      streamer_name: liveData.displayName,
      avatar_url: liveData.avatarUrl,
      title: liveData.channelTitle,
      stream_url: liveData.streamLink,
      thumbnail_url: `https://picsum.photos/seed/${userId}/800/450`,
      is_active: true,
      updated_at: new Date().toISOString()
    });
};

export const getActiveStreams = async () => {
  return await supabase
    .from('live_streams')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });
};

// --- Chat Real-time ---

export const getChatMessageHistory = async (streamId: string) => {
  // Fazemos um join com a tabela profiles para pegar o nome e avatar do usuário
  return await supabase
    .from('messages')
    .select(`
      *,
      profiles:user_id (
        display_name,
        avatar_url
      )
    `)
    .eq('stream_id', streamId)
    .order('created_at', { ascending: true })
    .limit(50);
};

export const sendChatMessage = async (userId: string, streamId: string, text: string, options?: any) => {
  return await supabase
    .from('messages')
    .insert([{ 
      user_id: userId, 
      stream_id: streamId, 
      text,
      is_donation: options?.isDonation || false,
      donation_amount: options?.donationAmount || 0,
      emoji: options?.emoji || null
    }]);
};

export const createWithdrawRequest = async (userId: string, amount: number, wallet: string, network: string) => {
  return await supabase
    .from('withdrawal_requests')
    .insert([{ 
      user_id: userId, 
      amount, 
      wallet_address: wallet, 
      network, 
      status: 'PENDING' 
    }]);
};

export const subscribeToChat = (streamId: string, callback: (payload: any) => void) => {
  return supabase
    .channel(`chat-${streamId}`)
    .on(
      'postgres_changes',
      { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages', 
        filter: `stream_id=eq.${streamId}` 
      },
      callback
    )
    .subscribe();
};
