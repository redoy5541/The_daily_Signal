export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type RowBase = {
  id: string;
  created_at: string;
  updated_at?: string | null;
};

export type Database = {
  public: {
    Tables: {
      users: {
        Row: RowBase & {
          auth_user_id: string;
          email: string | null;
          username: string;
          display_name: string;
          avatar_url: string | null;
          online: boolean;
          last_seen_at: string | null;
        };
        Insert: Partial<RowBase> & {
          auth_user_id: string;
          email?: string | null;
          username: string;
          display_name: string;
          avatar_url?: string | null;
          online?: boolean;
          last_seen_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
        Relationships: [];
      };
      profiles: {
        Row: RowBase & {
          user_id: string;
          username: string | null;
          display_name: string | null;
          avatar_url: string | null;
          bio: string | null;
          location: string | null;
          website_url: string | null;
          cover_url: string | null;
        };
        Insert: Partial<RowBase> & {
          user_id: string;
          username?: string | null;
          display_name?: string | null;
          avatar_url?: string | null;
          bio?: string | null;
          location?: string | null;
          website_url?: string | null;
          cover_url?: string | null;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      posts: {
        Row: RowBase & {
          author_id: string;
          user_id: string | null;
          content: string;
          media_url: string | null;
          image_url: string | null;
          media_type: string;
          visibility: string;
          expires_at: string | null;
          edited_at: string | null;
        };
        Insert: Partial<RowBase> & {
          author_id: string;
          user_id?: string | null;
          content: string;
          media_url?: string | null;
          image_url?: string | null;
          media_type?: string;
          visibility?: string;
          expires_at?: string | null;
          edited_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['posts']['Insert']>;
        Relationships: [];
      };
      comments: { Row: RowBase & { post_id: string; author_id: string; parent_id: string | null; content: string | null; voice_url: string | null }; Insert: Partial<RowBase> & { post_id: string; author_id: string; parent_id?: string | null; content?: string | null; voice_url?: string | null }; Update: Partial<Database['public']['Tables']['comments']['Insert']>; Relationships: [] };
      likes: { Row: RowBase & { post_id: string; user_id: string }; Insert: Partial<RowBase> & { post_id: string; user_id: string }; Update: Partial<Database['public']['Tables']['likes']['Insert']>; Relationships: [] };
      bookmarks: { Row: RowBase & { post_id: string; user_id: string }; Insert: Partial<RowBase> & { post_id: string; user_id: string }; Update: Partial<Database['public']['Tables']['bookmarks']['Insert']>; Relationships: [] };
      follows: { Row: RowBase & { follower_id: string; following_id: string }; Insert: Partial<RowBase> & { follower_id: string; following_id: string }; Update: Partial<Database['public']['Tables']['follows']['Insert']>; Relationships: [] };
      notifications: { Row: RowBase & { user_id: string; actor_id: string | null; type: string; text: string; post_id: string | null; comment_id: string | null; read_at: string | null }; Insert: Partial<RowBase> & { user_id: string; actor_id?: string | null; type: string; text: string; post_id?: string | null; comment_id?: string | null; read_at?: string | null }; Update: Partial<Database['public']['Tables']['notifications']['Insert']>; Relationships: [] };
      messages: { Row: RowBase & { conversation_id: string; sender_id: string; content: string | null; image_url: string | null; voice_url: string | null; delivered_at: string | null; read_at: string | null }; Insert: Partial<RowBase> & { conversation_id: string; sender_id: string; content?: string | null; image_url?: string | null; voice_url?: string | null; delivered_at?: string | null; read_at?: string | null }; Update: Partial<Database['public']['Tables']['messages']['Insert']>; Relationships: [] };
      stories: { Row: RowBase & { user_id: string; media_url: string; media_type: string; caption: string | null; expires_at: string }; Insert: Partial<RowBase> & { user_id: string; media_url: string; media_type?: string; caption?: string | null; expires_at: string }; Update: Partial<Database['public']['Tables']['stories']['Insert']>; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
