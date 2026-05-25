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
  comments: number;
  voiceComments: number;
  archived: boolean;
};

const storyUsers = ['You', 'Alex', 'Mila', 'John', 'Sara', 'Nora', 'Kai', 'Ava', 'Leo', 'Zane'];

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

  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const [isRecordingPost, setIsRecordingPost] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const profileInputRef = useRef<HTMLInputElement | null>(null);
  const storiesRef = useRef<HTMLDivElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const displayName = useMemo(() => {
    return user?.firstName || user?.username || 'EVRY User';
  }, [user]);

  useEffect(() => {
    const savedProfile = localStorage.getItem('evry_profile_photo');
    const savedProfileExpires = localStorage.getItem('evry_profile_photo_expires');

    if (savedProfile && savedProfileExpires && Date.now() < Number(savedProfileExpires)) {
      setProfilePreview(savedProfile);
    } else {
      localStorage.removeItem('evry_profile_photo');
      localStorage.removeItem('evry_profile_photo_expires');
    }
  }, []);

  async function loadPosts() {
    const res = await fetch('/api/posts', { cache: 'no-store' });
    if (!res.ok) return;

    const data = await res.json();
    setPosts(data);
  }

  useEffect(() => {
    loadPosts();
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
    if (!confirm('Delete this post?')) return;

    const res = await fetch('/api/posts/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    });

    if (res.ok) {
      await loadPosts();
    } else {
      alert('Delete API is missing. I need to add app/api/posts/delete/route.ts next.');
    }
  }

  function startEdit(post: Post) {
    setEditingPostId(post.id);
    setEditDraft(post.content || '');
  }

  async function saveEdit(postId: string) {
    const res = await fetch('/api/posts/edit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, content: editDraft }),
    });

    if (res.ok) {
      setEditingPostId(null);
      setEditDraft('');
      await loadPosts();
    } else {
      alert('Edit API is missing. I need to add app/api/posts/edit/route.ts next.');
    }
  }

  function getTimeLeft(expiresAt: string, archived: boolean) {
    if (archived) return 'Saved forever';

    const diff = new Date(expiresAt).getTime() - Date.now();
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

  function Avatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
    const sizeClass =
      size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';

    return (
      <button
        onClick={() => profileInputRef.current?.click()}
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
              <Avatar />
              <div>
                <p className="font-black">{displayName}</p>
                <p className="text-sm text-black/45 dark:text-white/45">
                  profile photo lasts 24h
                </p>
              </div>
              <div className="ml-auto">
                <UserButton afterSignOutUrl="/" />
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
                      <Avatar />
                      <div>
                        <p className="font-black">{post.authorName}</p>
                        <p className="text-sm text-black/50 dark:text-white/50">
                          @{post.authorUsername || 'you'} · {post.visibility || 'EVERYONE'}
                        </p>
                      </div>
                    </div>

                    {editingPostId === post.id ? (
                      <div className="mb-5">
                        <textarea
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="h-24 w-full resize-none rounded-2xl border border-black/10 bg-white/70 p-4 outline-none dark:border-white/10 dark:bg-white/5"
                        />
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => saveEdit(post.id)}
                            className="rounded-full bg-fuchsia-500 px-4 py-2 text-xs font-black text-white"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingPostId(null)}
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
                      <button className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black">
                        ❤️ {post.likes}
                      </button>

                      <button className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black">
                        💬 {post.comments}
                      </button>

                      <button className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black">
                        🎙 Voice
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
                        onClick={() => deletePost(post.id)}
                        className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                      >
                        ✕ Delete
                      </button>

                      <button className="rounded-full border border-black/10 px-3 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black">
                        ↗ Reshare
                      </button>
                    </div>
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
        </aside>
      </section>
    </main>
  );
}