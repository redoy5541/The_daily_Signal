import { isSupabaseConfigured } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { CommentItem, Post } from '@/types/social';

type SupabasePostPageParams = {
  cursor?: string | null;
  feed: 'EVERYONE' | 'FOLLOWING';
  search?: string;
  limit: number;
};

type SupabasePostInput = {
  content: string;
  imageUrl: string | null;
  type: string;
  visibility: string;
};

type SupabasePostRow = {
  id: string;
  author_id?: string;
  user_id?: string;
  content: string;
  media_url?: string | null;
  image_url?: string | null;
  media_type?: string | null;
  type?: string | null;
  visibility: string;
  expires_at?: string | null;
  created_at: string;
  edited_at?: string | null;
  author?: {
    id: string;
    auth_user_id?: string | null;
    username?: string | null;
    display_name?: string | null;
  } | null;
  likes?: Array<{ id: string; user_id: string }>;
  comments?: SupabaseCommentRow[];
};

type SupabaseCommentRow = {
  id: string;
  post_id: string;
  parent_id: string | null;
  author_id: string;
  content: string | null;
  voice_url: string | null;
  created_at: string;
  author?: {
    id: string;
    auth_user_id?: string | null;
    username?: string | null;
    display_name?: string | null;
  } | null;
};

export async function getSupabasePostContext() {
  const publicEnv = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  };

  if (!isSupabaseConfigured(publicEnv)) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const username = normalizeUsername(
    String(
      user.user_metadata?.username ||
        user.user_metadata?.user_name ||
        user.email?.split('@')[0] ||
        user.id.slice(0, 8)
    )
  );
  const displayName = String(
    user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.user_metadata?.display_name ||
      username
  );
  const avatarUrl = String(user.user_metadata?.avatar_url || user.user_metadata?.picture || '') || null;

  const { data: profile, error: profileError } = await supabase
    .from('users')
    .upsert(
      {
        auth_user_id: user.id,
        email: user.email || null,
        username,
        display_name: displayName,
        avatar_url: avatarUrl,
      },
      {
        onConflict: 'auth_user_id',
      }
    )
    .select('*')
    .single();

  if (profileError || !profile) return null;

  await supabase.from('profiles').upsert(
    {
      user_id: profile.id,
      username,
      display_name: displayName,
      avatar_url: avatarUrl,
    },
    {
      onConflict: 'user_id',
    }
  );

  return {
    supabase,
    authUser: user,
    profile,
  };
}

export async function listSupabasePosts(params: SupabasePostPageParams) {
  const context = await getSupabasePostContext();
  if (!context) return null;

  const { supabase, profile } = context;
  let query = supabase
    .from('posts')
    .select(
      `
        *,
        author:users!posts_author_id_fkey(id, auth_user_id, username, display_name),
        likes(id, user_id),
        comments(
          id,
          post_id,
          parent_id,
          author_id,
          content,
          voice_url,
          created_at,
          author:users!comments_author_id_fkey(id, auth_user_id, username, display_name)
        )
      `
    )
    .order('created_at', { ascending: false })
    .limit(params.limit + 1);

  if (params.cursor) {
    query = query.lt('created_at', params.cursor);
  }

  if (params.search) {
    query = query.ilike('content', `%${params.search}%`);
  }

  if (params.feed === 'FOLLOWING') {
    const { data: follows } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', profile.id);

    const followingIds = [profile.id, ...(follows || []).map((item) => item.following_id)];
    query = query.in('author_id', followingIds);
  } else {
    query = query.or(`visibility.eq.EVERYONE,author_id.eq.${profile.id}`);
  }

  const { data, error } = await query;
  if (error) throw error;

  const rows = (data || []) as unknown as SupabasePostRow[];
  const hasMore = rows.length > params.limit;
  const pageRows = hasMore ? rows.slice(0, params.limit) : rows;

  return {
    posts: pageRows.map(mapSupabasePost),
    nextCursor: hasMore ? pageRows[pageRows.length - 1]?.created_at || null : null,
  };
}

export async function createSupabasePost(input: SupabasePostInput) {
  const context = await getSupabasePostContext();
  if (!context) return null;

  const { supabase, profile } = context;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: profile.id,
      user_id: profile.id,
      content: input.content,
      media_url: input.imageUrl,
      image_url: input.imageUrl,
      media_type: input.type,
      visibility: input.visibility,
      expires_at: expiresAt,
    })
    .select(
      `
        *,
        author:users!posts_author_id_fkey(id, auth_user_id, username, display_name),
        likes(id, user_id),
        comments(id, post_id, parent_id, author_id, content, voice_url, created_at)
      `
    )
    .single();

  if (error) throw error;
  return mapSupabasePost(data as unknown as SupabasePostRow);
}

export async function toggleSupabaseLike(postId: string) {
  const context = await getSupabasePostContext();
  if (!context) return null;

  const { supabase, profile } = context;
  const { data: existing, error: readError } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', profile.id)
    .maybeSingle();

  if (readError) throw readError;

  if (existing) {
    const { error } = await supabase.from('likes').delete().eq('id', existing.id);
    if (error) throw error;
    return { liked: false };
  }

  const { error } = await supabase.from('likes').insert({
    post_id: postId,
    user_id: profile.id,
  });
  if (error) throw error;
  return { liked: true };
}

export async function createSupabaseComment(input: {
  postId: string;
  parentId?: string | null;
  content?: string | null;
  voiceUrl?: string | null;
}) {
  const context = await getSupabasePostContext();
  if (!context) return null;

  const { supabase, profile } = context;
  const { data, error } = await supabase
    .from('comments')
    .insert({
      post_id: input.postId,
      parent_id: input.parentId || null,
      author_id: profile.id,
      content: input.content || null,
      voice_url: input.voiceUrl || null,
    })
    .select(
      `
        id,
        post_id,
        parent_id,
        author_id,
        content,
        voice_url,
        created_at,
        author:users!comments_author_id_fkey(id, auth_user_id, username, display_name)
      `
    )
    .single();

  if (error) throw error;
  return mapSupabaseComment(data as unknown as SupabaseCommentRow);
}

function mapSupabasePost(row: SupabasePostRow): Post {
  const comments = row.comments || [];
  const topLevel = comments.filter((comment) => !comment.parent_id);
  const replies = comments.filter((comment) => comment.parent_id);
  const commentsData = topLevel.map((comment) => ({
    ...mapSupabaseComment(comment),
    replies: replies
      .filter((reply) => reply.parent_id === comment.id)
      .map(mapSupabaseComment),
  }));

  return {
    id: row.id,
    clerkUserId: row.author?.auth_user_id || row.author_id || row.user_id || undefined,
    content: row.content || '',
    imageUrl: row.image_url || row.media_url || null,
    type: row.type || row.media_type || 'TEXT',
    visibility: row.visibility,
    createdAt: row.created_at,
    expiresAt: row.expires_at || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    authorName: row.author?.display_name || row.author?.username || 'EVRY User',
    authorUsername: row.author?.username || null,
    likes: row.likes?.length || 0,
    dislikes: 0,
    comments: comments.length,
    voiceComments: comments.filter((comment) => comment.voice_url).length,
    shares: 0,
    watchTime: 0,
    archived: false,
    reactions: (row.likes || []).map((like) => ({ clerkUserId: like.user_id })),
    dislikesData: [],
    commentsData,
  };
}

function mapSupabaseComment(row: SupabaseCommentRow): CommentItem {
  return {
    id: row.id,
    postId: row.post_id,
    parentId: row.parent_id,
    clerkUserId: row.author?.auth_user_id || row.author_id,
    userName: row.author?.display_name || row.author?.username || 'EVRY User',
    type: row.voice_url ? 'VOICE' : 'TEXT',
    content: row.content,
    voiceUrl: row.voice_url,
    createdAt: row.created_at,
    replies: [],
  };
}

function normalizeUsername(value: string) {
  const normalized = value
    .trim()
    .replace(/^@/, '')
    .replace(/[^a-zA-Z0-9_]/g, '_')
    .toLowerCase();

  return normalized.length >= 3 ? normalized.slice(0, 32) : `evry_${normalized}`;
}
