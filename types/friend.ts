export type Friend = {
  name: string;
  username: string;
  status: string;
  avatar: string;
  avatarUrl?: string | null;
  verified?: boolean;
};

export type StoryUser = {
  id?: string;
  name: string;
  username?: string;
  avatar: string;
  avatarUrl?: string | null;
  mediaUrl?: string;
  type?: string;
};
