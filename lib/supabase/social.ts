import type { SupabaseClient } from '@supabase/supabase-js';

import type { Database } from '@/lib/supabase/database.types';

type Client = SupabaseClient<Database>;

export async function getMyEvryUser(supabase: Client) {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const { data, error: profileError } = await supabase
    .from('users')
    .select('*, profiles(*)')
    .eq('auth_user_id', user.id)
    .single();

  if (profileError) throw profileError;
  return data;
}

export async function createPost(supabase: Client, input: {
  authorId: string;
  content: string;
  mediaUrl?: string | null;
  mediaType?: 'TEXT' | 'IMAGE' | 'VIDEO' | 'VOICE' | 'MOOD';
  visibility?: 'EVERYONE' | 'FRIENDS' | 'ONLY_ME';
}) {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: input.authorId,
      content: input.content.trim(),
      media_url: input.mediaUrl || null,
      media_type: input.mediaType || 'TEXT',
      visibility: input.visibility || 'EVERYONE',
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function updatePost(supabase: Client, postId: string, input: {
  content?: string;
  mediaUrl?: string | null;
  mediaType?: string;
}) {
  const { data, error } = await supabase
    .from('posts')
    .update({
      content: input.content,
      media_url: input.mediaUrl,
      media_type: input.mediaType,
      edited_at: new Date().toISOString(),
    })
    .eq('id', postId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function deletePost(supabase: Client, postId: string) {
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) throw error;
}

export async function toggleLike(supabase: Client, postId: string, userId: string) {
  const { data: existing, error: readError } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .maybeSingle();

  if (readError) throw readError;

  if (existing) {
    const { error } = await supabase.from('likes').delete().eq('id', existing.id);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase.from('likes').insert({ post_id: postId, user_id: userId });
  if (error) throw error;
  return true;
}

export async function toggleBookmark(supabase: Client, postId: string, userId: string) {
  const { data: existing, error: readError } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .maybeSingle();

  if (readError) throw readError;

  if (existing) {
    const { error } = await supabase.from('bookmarks').delete().eq('id', existing.id);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase.from('bookmarks').insert({ post_id: postId, user_id: userId });
  if (error) throw error;
  return true;
}

export async function toggleFollow(supabase: Client, followerId: string, followingId: string) {
  const { data: existing, error: readError } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle();

  if (readError) throw readError;

  if (existing) {
    const { error } = await supabase.from('follows').delete().eq('id', existing.id);
    if (error) throw error;
    return false;
  }

  const { error } = await supabase.from('follows').insert({
    follower_id: followerId,
    following_id: followingId,
  });
  if (error) throw error;
  return true;
}

export async function createComment(supabase: Client, input: {
  postId: string;
  authorId: string;
  content?: string | null;
  voiceUrl?: string | null;
  parentId?: string | null;
}) {
  const { data, error } = await supabase
    .from('comments')
    .insert({
      post_id: input.postId,
      author_id: input.authorId,
      parent_id: input.parentId || null,
      content: input.content || null,
      voice_url: input.voiceUrl || null,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}
