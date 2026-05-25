'use client';

import { useClerk, UserButton, useUser } from '@clerk/nextjs';
import { useEffect, useMemo, useRef, useState } from 'react';

type Post = {
  id: string;
  clerkUserId?: string;
  content: string;
  imageUrl?: string | null;
  type: string;
  visibility?: string;
  createdAt: string;
  expiresAt: string;
  authorName: string;
  authorUsername?: string | null;
  likes: number;
  dislikes: number;
  comments: number;
  voiceComments: number;
  archived: boolean;
  reactions?: Reaction[];
  dislikesData?: Reaction[];
  commentsData?: CommentItem[];
};

type Reaction = {
  clerkUserId: string;
};

type CommentItem = {
  id: string;
  postId: string;
  parentId?: string | null;
  clerkUserId: string;
  userName: string;
  type: string;
  content?: string | null;
  voiceUrl?: string | null;
  createdAt: string;
  replies?: CommentItem[];
};

type Friend = {
  name: string;
  username: string;
  status: string;
  avatar: string;
};

type ChatMessage = {
  id: string;
  friendUsername: string;
  text: string;
  mine: boolean;
  createdAt: string;
};

const storyUsers = ['You', 'Alex', 'Mila', 'John', 'Sara', 'Nora', 'Kai', 'Ava', 'Leo', 'Zane'];

const suggestedFriends: Friend[] = [
  { name: 'Alex Carter', username: 'alex', status: 'Creator friend', avatar: 'A' },
  { name: 'Mila Stone', username: 'mila', status: 'Voice-first replies', avatar: 'M' },
  { name: 'Sara Lee', username: 'sara', status: 'Shares daily pulses', avatar: 'S' },
];

function getSavedProfilePhoto() {
  if (typeof window === 'undefined') return null;

  const savedProfile = localStorage.getItem('evry_profile_photo');
  const savedProfileExpires = localStorage.getItem('evry_profile_photo_expires');

  if (savedProfile && savedProfileExpires && Date.now() < Number(savedProfileExpires)) {
    return savedProfile;
  }

  localStorage.removeItem('evry_profile_photo');
  localStorage.removeItem('evry_profile_photo_expires');
  return null;
}

function getSavedFriends() {
  if (typeof window === 'undefined') return [];

  const savedFriends = localStorage.getItem('evry_friends');
  return savedFriends ? JSON.parse(savedFriends) : [];
}

function getSavedMessages() {
  if (typeof window === 'undefined') return [];

  const savedMessages = localStorage.getItem('evry_chat_messages');
  return savedMessages ? JSON.parse(savedMessages) : [];
}

function Avatar({
  profilePreview,
  onClick,
  size = 'md',
}: {
  profilePreview: string | null;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';

  return (
    <button
      onClick={onClick}
      className={`${sizeClass} overflow-hidden rounded-full border border-fuchsia-500 bg-white text-xl font-black text-black dark:bg-[#101322] dark:text-white`}
    >
      {profilePreview ? (
        <img src={profilePreview} alt="Profile" className="h-full w-full object-cover" />
      ) : (
        'E'
      )}
    </button>
  );
}

export default function HomeClient() {
  const { user } = useUser();
  const { signOut } = useClerk();

  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<'TEXT' | 'MEDIA' | 'VOICE' | 'MOOD'>('TEXT');
  const [visibility, setVisibility] = useState<'EVERYONE' | 'FRIENDS' | 'ONLY_ME'>('EVERYONE');
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaKind, setMediaKind] = useState<'IMAGE' | 'VIDEO' | 'VOICE' | null>(null);
  const [loading, setLoading] = useState(false);

  const [profilePreview, setProfilePreview] = useState<string | null>(() => getSavedProfilePhoto());
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [editMediaPreview, setEditMediaPreview] = useState<string | null>(null);
  const [editMediaKind, setEditMediaKind] = useState<'IMAGE' | 'VIDEO' | 'VOICE' | null>(null);

  const [isRecordingPost, setIsRecordingPost] = useState(false);
  const [isRecordingEdit, setIsRecordingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentVoiceDrafts, setCommentVoiceDrafts] = useState<Record<string, string>>({});
  const [recordingCommentKey, setRecordingCommentKey] = useState<string | null>(null);
  const [friends, setFriends] = useState<Friend[]>(() => getSavedFriends());
  const [activeChat, setActiveChat] = useState<Friend | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => getSavedMessages());
  const [now, setNow] = useState(() => Date.now());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editFileInputRef = useRef<HTMLInputElement | null>(null);
  const profileInputRef = useRef<HTMLInputElement | null>(null);
  const storiesRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const commentMediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const commentAudioChunksRef = useRef<Blob[]>([]);

  const displayName = useMemo(() => {
    return user?.firstName || user?.username || 'EVRY User';
  }, [user]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  async function loadPosts() {
    const res = await fetch('/api/posts', { cache: 'no-store' });
    if (!res.ok) return;

    const data = await res.json();
    setPosts(data);
  }

  useEffect(() => {
    fetch('/api/posts', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setPosts(data));
  }, []);

  function chooseMode(nextMode: 'TEXT' | 'MEDIA' | 'VOICE' | 'MOOD') {
    setMode(nextMode);

    if (nextMode === 'MEDIA') {
      setTimeout(() => fileInputRef.current?.click(), 50);
    }
  }

  function clearComposer() {
    setDraft('');
    setMediaPreview(null);
    setMediaKind(null);
    setMode('TEXT');
    setVisibility('EVERYONE');
  }

  function handleFile(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setMediaPreview(String(reader.result));
      setMediaKind(file.type.startsWith('video') ? 'VIDEO' : 'IMAGE');
      setMode('MEDIA');
    };

    reader.readAsDataURL(file);
  }

  function handleEditFile(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setEditMediaPreview(String(reader.result));
      setEditMediaKind(file.type.startsWith('video') ? 'VIDEO' : 'IMAGE');
    };

    reader.readAsDataURL(file);
  }

  function handleProfilePhoto(file: File | undefined) {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      const image = String(reader.result);
      const expires = Date.now() + 24 * 60 * 60 * 1000;

      localStorage.setItem('evry_profile_photo', image);
      localStorage.setItem('evry_profile_photo_expires', String(expires));
      setProfilePreview(image);
    };

    reader.readAsDataURL(file);
  }

  async function startVoiceRecordingForPost() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    mediaRecorderRef.current = recorder;
    audioChunksRef.current = [];

    recorder.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const reader = new FileReader();

      reader.onload = () => {
        setMediaPreview(String(reader.result));
        setMediaKind('VOICE');
        setMode('VOICE');
      };

      reader.readAsDataURL(audioBlob);
      stream.getTracks().forEach((track) => track.stop());
    };

    recorder.start();
    setIsRecordingPost(true);
  }

  function stopVoiceRecordingForPost() {
    mediaRecorderRef.current?.stop();
    setIsRecordingPost(false);
  }

  async function startVoiceRecordingForEdit() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    mediaRecorderRef.current = recorder;
    audioChunksRef.current = [];

    recorder.ondataavailable = (event) => {
      audioChunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const reader = new FileReader();

      reader.onload = () => {
        setEditMediaPreview(String(reader.result));
        setEditMediaKind('VOICE');
      };

      reader.readAsDataURL(audioBlob);
      stream.getTracks().forEach((track) => track.stop());
    };

    recorder.start();
    setIsRecordingEdit(true);
  }

  function stopVoiceRecordingForEdit() {
    mediaRecorderRef.current?.stop();
    setIsRecordingEdit(false);
  }

  async function publishPost() {
    if (!draft.trim() && !mediaPreview) return;

    setLoading(true);

    const finalType =
      mode === 'VOICE'
        ? 'VOICE'
        : mode === 'MEDIA' && mediaKind === 'VIDEO'
        ? 'VIDEO'
        : mode === 'MEDIA'
        ? 'IMAGE'
        : mode;

    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: draft,
        imageUrl: mediaPreview,
        type: finalType,
        visibility,
      }),
    });

    if (res.ok) {
      clearComposer();
      await loadPosts();
    }

    setLoading(false);
  }

  async function archivePost(postId: string) {
    const res = await fetch('/api/posts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    });

    if (res.ok) await loadPosts();
  }

  async function deletePost(postId: string) {
    const res = await fetch('/api/posts/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    });

    if (res.ok) {
      setDeleteTarget(null);
      await loadPosts();
    } else {
      alert('Delete API is missing. I need to add app/api/posts/delete/route.ts next.');
    }
  }

  function startEdit(post: Post) {
    setEditingPostId(post.id);
    setEditDraft(post.content || '');
    setEditMediaPreview(post.imageUrl || null);
    setEditMediaKind(
      post.type === 'VOICE'
        ? 'VOICE'
        : post.type === 'VIDEO'
        ? 'VIDEO'
        : post.imageUrl
        ? 'IMAGE'
        : null
    );
  }

  async function saveEdit(postId: string) {
    const nextType = editMediaKind || 'TEXT';
    const res = await fetch('/api/posts/edit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postId,
        content: editDraft,
        imageUrl: editMediaPreview,
        type: nextType,
      }),
    });

    if (res.ok) {
      setEditingPostId(null);
      setEditDraft('');
      setEditMediaPreview(null);
      setEditMediaKind(null);
      await loadPosts();
    } else {
      alert('Edit API is missing. I need to add app/api/posts/edit/route.ts next.');
    }
  }

  function getTimeLeft(expiresAt: string, archived: boolean) {
    if (archived) return 'Saved forever';

    const diff = new Date(expiresAt).getTime() - now;
    if (diff <= 0) return 'Expired';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    return `${hours}h ${minutes}m left`;
  }

  function scrollStories(direction: 'left' | 'right') {
    storiesRef.current?.scrollBy({
      left: direction === 'left' ? -220 : 220,
      behavior: 'smooth',
    });
  }

  async function reactToPost(postId: string, action: 'LIKE' | 'DISLIKE') {
    const res = await fetch('/api/posts/like', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, action }),
    });

    if (res.ok) await loadPosts();
  }

  async function addComment(postId: string, parentId?: string) {
    const key = parentId || postId;
    const content = (commentDrafts[key] || '').trim();
    const voiceUrl = commentVoiceDrafts[key] || null;

    if (!content && !voiceUrl) return;

    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postId,
        parentId,
        content,
        voiceUrl,
        type: voiceUrl ? 'VOICE' : 'TEXT',
      }),
    });

    if (res.ok) {
      setCommentDrafts((current) => ({ ...current, [key]: '' }));
      setCommentVoiceDrafts((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
      await loadPosts();
      setOpenCommentsPostId(postId);
    }
  }

  async function startVoiceComment(key: string) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    commentMediaRecorderRef.current = recorder;
    commentAudioChunksRef.current = [];

    recorder.ondataavailable = (event) => {
      commentAudioChunksRef.current.push(event.data);
    };

    recorder.onstop = () => {
      const audioBlob = new Blob(commentAudioChunksRef.current, { type: 'audio/webm' });
      const reader = new FileReader();

      reader.onload = () => {
        setCommentVoiceDrafts((current) => ({
          ...current,
          [key]: String(reader.result),
        }));
      };

      reader.readAsDataURL(audioBlob);
      stream.getTracks().forEach((track) => track.stop());
    };

    recorder.start();
    setRecordingCommentKey(key);
  }

  function stopVoiceComment() {
  commentMediaRecorderRef.current?.stop();
  setRecordingCommentKey(null);
}

function cancelVoiceComment() {
  setRecordingCommentKey(null);

  commentAudioChunksRef.current = [];

  if (commentMediaRecorderRef.current?.stream) {
    commentMediaRecorderRef.current.stream
      .getTracks()
      .forEach((track) => track.stop());
  }
}

function removeVoiceDraft(key: string) {
  setCommentVoiceDrafts((current) => {
    const next = { ...current };
    delete next[key];
    return next;
  });
}

  function addFriend(friend: Friend) {
    const exists = friends.some((item) => item.username === friend.username);
    if (exists) return;

    const nextFriends = [...friends, friend];
    setFriends(nextFriends);
    localStorage.setItem('evry_friends', JSON.stringify(nextFriends));
  }

  function sendMessage() {
    if (!activeChat || !chatDraft.trim()) return;

    const nextMessages = [
      ...chatMessages,
      {
        id: crypto.randomUUID(),
        friendUsername: activeChat.username,
        text: chatDraft.trim(),
        mine: true,
        createdAt: new Date().toISOString(),
      },
    ];

    setChatMessages(nextMessages);
    localStorage.setItem('evry_chat_messages', JSON.stringify(nextMessages));
    setChatDraft('');
  }

  return (
    <main className="min-h-screen bg-[#f7f7fb] text-black transition-colors duration-500 dark:bg-[#050713] dark:text-white">
      <input
        ref={profileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleProfilePhoto(e.target.files?.[0])}
      />

      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.16),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.13),transparent_32%),linear-gradient(135deg,#f7f7fb_0%,#ffffff_45%,#f1f5f9_100%)] dark:bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.18),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.16),transparent_32%),linear-gradient(135deg,#050713_0%,#050713_45%,#070b18_100%)]" />

      <section className="grid min-h-screen w-full xl:grid-cols-[255px_minmax(0,1fr)_390px]">
        <aside className="hidden border-r border-black/10 bg-white/70 px-5 py-8 backdrop-blur-3xl dark:border-white/5 dark:bg-[#070914]/80 xl:flex xl:flex-col">
          <div className="mb-8">
            <h1 className="text-3xl font-black tracking-[0.35em]">EVRY</h1>
            <p className="mt-2 text-xs uppercase tracking-[0.5em] text-black/40 dark:text-white/40">
              Social Future
            </p>
          </div>

          <nav className="space-y-3">
            {[
              ['🏠', 'Home', ''],
              ['◉', 'Pulse', '24h posts'],
              ['✧', 'Stories', 'Live moments'],
              ['☵', 'Messages', 'Your chats'],
              ['▣', 'Archive', 'Saved forever'],
              ['♙', 'Profile', 'Your space'],
              ['◌', 'Discover', 'Explore more'],
            ].map(([icon, label, sub], i) => (
              <button
                key={label}
                className={`group flex w-full items-center gap-4 rounded-[18px] px-4 py-3 text-left transition ${
                  i === 0
                    ? 'bg-gradient-to-r from-fuchsia-600/80 to-blue-600/50 text-white shadow-[0_0_35px_rgba(217,70,239,0.35)]'
                    : 'bg-black/[0.03] hover:bg-black/10 dark:bg-transparent dark:hover:bg-white/8'
                }`}
              >
                <span className="text-2xl">{icon}</span>
                <span>
                  <span className="block font-black">{label}</span>
                  {sub && (
                    <span className="block text-xs text-black/45 dark:text-white/45">
                      {sub}
                    </span>
                  )}
                </span>
              </button>
            ))}

            <button
              onClick={() => signOut({ redirectUrl: '/' })}
              className="flex w-full items-center gap-4 rounded-[18px] px-4 py-3 text-left font-black text-red-500 transition hover:bg-red-500 hover:text-white"
            >
              <span className="text-2xl">↩</span>
              Logout
            </button>
          </nav>

          <div className="mt-auto border-t border-black/10 pt-5 dark:border-white/10">
            <div className="flex items-center gap-3">
              <Avatar
                profilePreview={profilePreview}
                onClick={() => profileInputRef.current?.click()}
              />
              <div>
                <p className="font-black">{displayName}</p>
                <p className="text-sm text-black/45 dark:text-white/45">
                  profile photo lasts 24h
                </p>
              </div>
              <div className="ml-auto">
                <UserButton />
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0 px-4 py-6 md:px-8">
          <div className="mx-auto w-full max-w-[980px]">
            <div className="mb-7 rounded-[24px] border border-black/10 bg-white/80 p-7 shadow-2xl backdrop-blur-3xl dark:border-white/8 dark:bg-[#0b1020]/90">
              <div className="mb-5 flex items-center justify-between gap-4">
                <h2 className="text-2xl font-black">Create a pulse...</h2>

                {(draft || mediaPreview) && (
                  <button
                    onClick={clearComposer}
                    className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                  >
                    ✕ Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-6 border-b border-black/10 pb-4 dark:border-white/10">
                {[
                  ['TEXT', '▣ Text'],
                  ['MEDIA', '▧ Media'],
                  ['VOICE', '♩ Voice'],
                  ['MOOD', '☺ Mood'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => chooseMode(key as 'TEXT' | 'MEDIA' | 'VOICE' | 'MOOD')}
                    className={`pb-3 text-sm font-black transition ${
                      mode === key
                        ? 'border-b-2 border-fuchsia-500 text-fuchsia-500 dark:text-white'
                        : 'text-black/55 hover:text-black dark:text-white/55 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <input
                ref={editFileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => handleEditFile(e.target.files?.[0])}
              />

              {mode === 'VOICE' && (
                <div className="mt-5">
                  {!isRecordingPost ? (
                    <button
                      onClick={startVoiceRecordingForPost}
                      className="rounded-full bg-red-500 px-6 py-3 font-black text-white"
                    >
                      🎙 Start Live Recording
                    </button>
                  ) : (
                    <button
                      onClick={stopVoiceRecordingForPost}
                      className="rounded-full bg-black px-6 py-3 font-black text-white dark:bg-white dark:text-black"
                    >
                      ■ Stop Recording
                    </button>
                  )}
                </div>
              )}

              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="What's on your mind?"
                className="mt-6 h-20 w-full resize-none bg-transparent text-lg outline-none placeholder:text-black/40 dark:placeholder:text-white/45"
              />

              {mediaPreview && (
                <div className="relative mt-5 overflow-hidden rounded-[20px] border border-black/10 dark:border-white/10">
                  <button
                    onClick={() => {
                      setMediaPreview(null);
                      setMediaKind(null);
                      setMode('TEXT');
                    }}
                    className="absolute right-3 top-3 z-20 rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
                  >
                    ✕
                  </button>

                  {mediaKind === 'VOICE' ? (
                    <div className="bg-black/5 p-5 dark:bg-white/5">
                      <audio src={mediaPreview} controls className="w-full" />
                    </div>
                  ) : mediaKind === 'VIDEO' ? (
                    <video src={mediaPreview} controls className="max-h-[360px] w-full object-cover" />
                  ) : (
                    <img src={mediaPreview} alt="Preview" className="max-h-[360px] w-full object-cover" />
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-3 text-sm font-bold">
                  {[
                    ['EVERYONE', '◎ Everyone'],
                    ['FRIENDS', '◉ Friends'],
                    ['ONLY_ME', '◌ Myself'],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setVisibility(key as 'EVERYONE' | 'FRIENDS' | 'ONLY_ME')}
                      className={`rounded-full px-4 py-2 transition ${
                        visibility === key
                          ? 'bg-fuchsia-500 text-white'
                          : 'bg-black/5 text-black/60 hover:bg-black/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={publishPost}
                  disabled={loading}
                  className="rounded-[20px] bg-gradient-to-r from-fuchsia-500 to-blue-500 px-8 py-4 font-black text-white shadow-[0_0_30px_rgba(217,70,239,0.35)] transition hover:-translate-y-1 disabled:opacity-50"
                >
                  {loading ? 'Publishing...' : '⚡ Publish Pulse'}
                </button>
              </div>
            </div>

            <div className="space-y-5">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-[24px] border border-black/10 bg-white/80 shadow-2xl backdrop-blur-3xl dark:border-white/8 dark:bg-[#0b1020]/85"
                >
                  {post.imageUrl && (
                    <div className="relative">
                      {post.type === 'VOICE' ? (
                        <div className="bg-black/5 p-8 dark:bg-white/5">
                          <audio src={post.imageUrl} controls className="w-full" />
                        </div>
                      ) : post.type === 'VIDEO' || post.imageUrl.startsWith('data:video') ? (
                        <video src={post.imageUrl} controls className="h-[360px] w-full object-cover" />
                      ) : (
                        <img src={post.imageUrl} alt="EVRY post" className="h-[360px] w-full object-cover" />
                      )}

                      <div className="absolute right-6 top-6 rounded-full bg-white/85 px-5 py-3 text-sm font-bold text-black dark:bg-[#0b1020]/85 dark:text-white">
                        {getTimeLeft(post.expiresAt, post.archived)}
                      </div>
                    </div>
                  )}

                  <div className="p-6">
                    <div className="mb-5 flex items-center gap-4">
                      <Avatar
                        profilePreview={profilePreview}
                        onClick={() => profileInputRef.current?.click()}
                      />
                      <div>
                        <p className="font-black">{post.authorName}</p>
                        <p className="text-sm text-black/50 dark:text-white/50">
                          @{post.authorUsername || 'you'} · {post.visibility || 'EVERYONE'}
                        </p>
                      </div>
                    </div>

                    {editingPostId === post.id ? (
                      <div className="mb-5 rounded-[22px] border border-fuchsia-500/20 bg-fuchsia-500/5 p-4">
                        <textarea
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="h-24 w-full resize-none rounded-2xl border border-black/10 bg-white/70 p-4 outline-none dark:border-white/10 dark:bg-white/5"
                        />
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            onClick={() => editFileInputRef.current?.click()}
                            className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
                          >
                            ▧ Change media
                          </button>
                          {!isRecordingEdit ? (
                            <button
                              onClick={startVoiceRecordingForEdit}
                              className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
                            >
                              🎙 Replace voice
                            </button>
                          ) : (
                            <button
                              onClick={stopVoiceRecordingForEdit}
                              className="rounded-full bg-red-500 px-4 py-2 text-xs font-black text-white"
                            >
                              ■ Stop voice
                            </button>
                          )}
                          {editMediaPreview && (
                            <button
                              onClick={() => {
                                setEditMediaPreview(null);
                                setEditMediaKind(null);
                              }}
                              className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-black text-red-500"
                            >
                              Remove media
                            </button>
                          )}
                        </div>

                        {editMediaPreview && (
                          <div className="mt-3 overflow-hidden rounded-[18px] border border-black/10 dark:border-white/10">
                            {editMediaKind === 'VOICE' ? (
                              <div className="bg-black/5 p-4 dark:bg-white/5">
                                <audio src={editMediaPreview} controls className="w-full" />
                              </div>
                            ) : editMediaKind === 'VIDEO' ? (
                              <video src={editMediaPreview} controls className="max-h-[260px] w-full object-cover" />
                            ) : (
                              <img src={editMediaPreview} alt="Edited media" className="max-h-[260px] w-full object-cover" />
                            )}
                          </div>
                        )}

                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => saveEdit(post.id)}
                            className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingPostId(null);
                              setEditMediaPreview(null);
                              setEditMediaKind(null);
                            }}
                            className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      post.content && (
                        <p className="mb-5 whitespace-pre-wrap text-base font-semibold leading-relaxed">
                          {post.content}
                        </p>
                      )
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => reactToPost(post.id, 'LIKE')}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        ❤️ {post.likes}
                      </button>

                      <button
                        onClick={() => reactToPost(post.id, 'DISLIKE')}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        👎 {post.dislikes || 0}
                      </button>

                      <button
                        onClick={() =>
                          setOpenCommentsPostId(openCommentsPostId === post.id ? null : post.id)
                        }
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        💬 {post.comments}
                      </button>

                      <button
                        onClick={() => startVoiceComment(post.id)}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        🎙 {recordingCommentKey === post.id ? 'Recording' : 'Voice'}
                      </button>

                      <button
                        onClick={() => startEdit(post)}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        ✎ Edit
                      </button>

                      <button
                        onClick={() => archivePost(post.id)}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        ▱ {post.archived ? 'Saved' : 'Archive'}
                      </button>

                      <button
                        onClick={() => setDeleteTarget(post)}
                        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                      >
                        ✕ Delete
                      </button>

                      <button
                        onClick={() => {
                          setDraft(`Resharing ${post.authorName}'s pulse:\n\n${post.content}`);
                          setMediaPreview(post.imageUrl || null);
                          setMediaKind(
                            post.type === 'VOICE'
                              ? 'VOICE'
                              : post.type === 'VIDEO'
                              ? 'VIDEO'
                              : post.imageUrl
                              ? 'IMAGE'
                              : null
                          );
                          setMode(post.type === 'VOICE' ? 'VOICE' : post.imageUrl ? 'MEDIA' : 'TEXT');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
                      >
                        ↗ Reshare
                      </button>
                    </div>

                    {openCommentsPostId === post.id && (
                      <div className="mt-5 rounded-[22px] border border-black/10 bg-black/[0.03] p-4 dark:border-white/10 dark:bg-white/[0.04]">
                        <div className="flex gap-3">
                          <input
                            value={commentDrafts[post.id] || ''}
                            onChange={(e) =>
                              setCommentDrafts((current) => ({
                                ...current,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a comment..."
                            className="min-w-0 flex-1 rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
                          />
                         {recordingCommentKey === post.id ? (
  <div className="flex items-center gap-2">
    <button
      onClick={stopVoiceComment}
      className="rounded-full bg-red-500 px-4 py-2 text-xs font-black text-white"
    >
      Stop
    </button>

    <button
      onClick={cancelVoiceComment}
      className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
    >
      Cancel
    </button>
  </div>
) : (
  <button
    onClick={() => startVoiceComment(post.id)}
    className="rounded-full border border-black/10 px-4 py-2 text-xs font-black dark:border-white/10"
  >
    🎙
  </button>
)}
                          <button
                            onClick={() => addComment(post.id)}
                            className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
                          >
                            Post
                          </button>
                        </div>

                        {commentVoiceDrafts[post.id] && (
  <div className="mt-3 rounded-[18px] border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
    <audio
      src={commentVoiceDrafts[post.id]}
      controls
      className="w-full"
    />

    <div className="mt-3 flex justify-end">
      <button
        onClick={() => removeVoiceDraft(post.id)}
        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
      >
        Delete Voice
      </button>
    </div>
  </div>
)}

                        <div className="mt-5 space-y-4">
                          {(post.commentsData || [])
                            .filter((comment) => !comment.parentId)
                            .map((comment) => (
                              <div key={comment.id} className="rounded-[18px] bg-white p-4 dark:bg-[#070914]">
                                <p className="text-sm font-black">{comment.userName}</p>
                                {comment.content && (
                                  <p className="mt-2 text-sm text-black/70 dark:text-white/70">
                                    {comment.content}
                                  </p>
                                )}
                                {comment.voiceUrl && (
                                  <audio src={comment.voiceUrl} controls className="mt-3 w-full" />
                                )}

                                <div className="mt-3 flex gap-2">
                                  <input
                                    value={commentDrafts[comment.id] || ''}
                                    onChange={(e) =>
                                      setCommentDrafts((current) => ({
                                        ...current,
                                        [comment.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Reply..."
                                    className="min-w-0 flex-1 rounded-full border border-black/10 bg-black/[0.03] px-4 py-2 text-xs outline-none dark:border-white/10 dark:bg-white/[0.04]"
                                  />
                                 {recordingCommentKey === comment.id ? (
  <div className="flex items-center gap-2">
    <button
      onClick={stopVoiceComment}
      className="rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
    >
      Stop
    </button>

    <button
      onClick={cancelVoiceComment}
      className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
    >
      Cancel
    </button>
  </div>
) : (
  <button
    onClick={() => startVoiceComment(comment.id)}
    className="rounded-full border border-black/10 px-3 py-2 text-xs font-black dark:border-white/10"
  >
    🎙
  </button>
)}
                                  <button
                                    onClick={() => addComment(post.id, comment.id)}
                                    className="rounded-full bg-black px-3 py-2 text-xs font-black text-white dark:bg-white dark:text-black"
                                  >
                                    Reply
                                  </button>
                                </div>
                                {commentVoiceDrafts[comment.id] && (
  <div className="mt-3 rounded-[18px] border border-black/10 bg-white/60 p-3 dark:border-white/10 dark:bg-white/5">
    <audio
      src={commentVoiceDrafts[comment.id]}
      controls
      className="w-full"
    />

    <div className="mt-3 flex justify-end">
      <button
        onClick={() => removeVoiceDraft(comment.id)}
        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
      >
        Delete Voice
      </button>
    </div>
  </div>
)}

                                {(comment.replies || []).length > 0 && (
                                  <div className="mt-3 space-y-2 border-l border-fuchsia-500/30 pl-3">
                                    {(comment.replies || []).map((reply) => (
                                      <div key={reply.id} className="rounded-2xl bg-black/[0.04] p-3 dark:bg-white/[0.05]">
                                        <p className="text-xs font-black">{reply.userName}</p>
                                        {reply.content && (
                                          <p className="mt-1 text-xs text-black/65 dark:text-white/65">
                                            {reply.content}
                                          </p>
                                        )}
                                        {reply.voiceUrl && (
                                          <audio src={reply.voiceUrl} controls className="mt-2 w-full" />
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <aside className="hidden border-l border-black/10 bg-white/70 px-5 py-8 backdrop-blur-3xl dark:border-white/5 dark:bg-[#070914]/80 xl:block">
          <div
            className="mb-6 rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85"
            onMouseMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              const middle = box.left + box.width / 2;
              scrollStories(e.clientX < middle ? 'left' : 'right');
            }}
          >
            <h3 className="text-2xl font-black">Stories</h3>

            <div ref={storiesRef} className="mt-5 flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none]">
              {storyUsers.map((story) => (
                <div key={story} className="min-w-[64px] text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-fuchsia-500 bg-white text-xl font-black shadow-lg dark:bg-[#101322]">
                    {story[0].toUpperCase()}
                  </div>
                  <p className="mt-2 truncate text-xs">{story}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85">
            <h3 className="text-2xl font-black">Add friends</h3>
            <div className="mt-5 space-y-3">
              {suggestedFriends.map((friend) => {
                const isFriend = friends.some((item) => item.username === friend.username);

                return (
                  <div key={friend.username} className="flex items-center gap-3 rounded-[18px] bg-black/[0.03] p-3 dark:bg-white/[0.04]">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-blue-500 font-black text-white">
                      {friend.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-black">{friend.name}</p>
                      <p className="truncate text-xs text-black/45 dark:text-white/45">
                        {friend.status}
                      </p>
                    </div>
                    <button
                      onClick={() => addFriend(friend)}
                      disabled={isFriend}
                      className="rounded-full bg-black px-3 py-2 text-xs font-black text-white transition disabled:bg-black/10 disabled:text-black/35 dark:bg-white dark:text-black dark:disabled:bg-white/10 dark:disabled:text-white/35"
                    >
                      {isFriend ? 'Added' : 'Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/85">
            <h3 className="text-2xl font-black">Messages</h3>
            <div className="mt-5 flex flex-wrap gap-2">
              {friends.length === 0 && (
                <p className="text-sm text-black/50 dark:text-white/50">
                  Add a friend to start messaging.
                </p>
              )}
              {friends.map((friend) => (
                <button
                  key={friend.username}
                  onClick={() => setActiveChat(friend)}
                  className={`rounded-full px-4 py-2 text-xs font-black transition ${
                    activeChat?.username === friend.username
                      ? 'bg-fuchsia-500 text-white'
                      : 'bg-black/5 text-black/60 hover:bg-black/10 dark:bg-white/5 dark:text-white/60'
                  }`}
                >
                  {friend.name.split(' ')[0]}
                </button>
              ))}
            </div>

            {activeChat && (
              <div className="mt-5 rounded-[20px] border border-black/10 bg-black/[0.03] p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="font-black">{activeChat.name}</p>
                <div className="mt-4 max-h-[220px] space-y-2 overflow-y-auto pr-1">
                  {chatMessages
                    .filter((message) => message.friendUsername === activeChat.username)
                    .map((message) => (
                      <div
                        key={message.id}
                        className={`rounded-2xl px-3 py-2 text-sm ${
                          message.mine
                            ? 'ml-auto bg-fuchsia-500 text-white'
                            : 'mr-auto bg-white dark:bg-[#070914]'
                        } max-w-[85%]`}
                      >
                        {message.text}
                      </div>
                    ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <input
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') sendMessage();
                    }}
                    placeholder="Message..."
                    className="min-w-0 flex-1 rounded-full border border-black/10 bg-white px-4 py-3 text-sm outline-none dark:border-white/10 dark:bg-[#070914]"
                  />
                  <button
                    onClick={sendMessage}
                    className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </section>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[24px] border border-white/10 bg-white p-6 shadow-2xl dark:bg-[#0b1020]">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-2xl text-red-500">
                ✕
              </div>
              <div>
                <h2 className="text-2xl font-black">Delete this pulse?</h2>
                <p className="mt-2 text-sm leading-relaxed text-black/55 dark:text-white/55">
                  This removes the post, its reactions, and its comments permanently.
                </p>
              </div>
            </div>

            {deleteTarget.content && (
              <p className="mt-5 line-clamp-3 rounded-[18px] bg-black/[0.04] p-4 text-sm text-black/65 dark:bg-white/[0.05] dark:text-white/65">
                {deleteTarget.content}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-black/10 px-5 py-3 text-sm font-black dark:border-white/10"
              >
                Cancel
              </button>
              <button
                onClick={() => deletePost(deleteTarget.id)}
                className="rounded-full bg-red-500 px-5 py-3 text-sm font-black text-white"
              >
                Delete pulse
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
