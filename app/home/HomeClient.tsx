'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import { useMemo, useState } from 'react';

type Post = {
  id: number;
  author: string;
  handle: string;
  time: string;
  text: string;
  image?: string;
  title?: string;
  subtitle?: string;
  likes: number;
  comments: number;
  voice: number;
  archived: boolean;
};

const starterPosts: Post[] = [
  {
    id: 1,
    author: 'tina',
    handle: '@you',
    time: '3s ago',
    text: 'hello',
    likes: 0,
    comments: 0,
    voice: 0,
    archived: false,
  },
  {
    id: 2,
    author: 'tina',
    handle: '@you',
    time: '1m ago',
    text: 'Nature always heals.',
    title: 'Enjoying the moment 🌅',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1800&auto=format&fit=crop',
    likes: 2,
    comments: 1,
    voice: 0,
    archived: false,
  },
];

const stories = [
  { name: 'Your story', img: '' },
  {
    name: 'alex',
    img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop',
  },
  {
    name: 'mila',
    img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop',
  },
  {
    name: 'john',
    img: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=400&auto=format&fit=crop',
  },
  {
    name: 'sara',
    img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop',
  },
];

export default function HomeClient() {
  const { user } = useUser();
  const [posts, setPosts] = useState<Post[]>(starterPosts);
  const [draft, setDraft] = useState('');
  const [mode, setMode] = useState<'Text' | 'Photo' | 'Video' | 'Voice' | 'Mood'>('Text');

  const displayName = useMemo(() => {
    return user?.firstName || user?.username || 'tina';
  }, [user]);

  const createPost = () => {
    if (!draft.trim()) return;

    const newPost: Post = {
      id: Date.now(),
      author: displayName,
      handle: '@you',
      time: 'now',
      text: draft,
      likes: 0,
      comments: 0,
      voice: 0,
      archived: false,
    };

    setPosts([newPost, ...posts]);
    setDraft('');
  };

  const likePost = (id: number) => {
    setPosts(posts.map((post) => (post.id === id ? { ...post, likes: post.likes + 1 } : post)));
  };

  const commentPost = (id: number) => {
    setPosts(posts.map((post) => (post.id === id ? { ...post, comments: post.comments + 1 } : post)));
  };

  const voicePost = (id: number) => {
    setPosts(posts.map((post) => (post.id === id ? { ...post, voice: post.voice + 1 } : post)));
  };

  const archivePost = (id: number) => {
    setPosts(posts.map((post) => (post.id === id ? { ...post, archived: !post.archived } : post)));
  };

  return (
    <main className="min-h-screen bg-[#050713] text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.18),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.16),transparent_32%),linear-gradient(135deg,#050713_0%,#050713_45%,#070b18_100%)]" />

      <section className="grid min-h-screen w-full xl:grid-cols-[255px_1fr_390px]">
        <aside className="hidden border-r border-white/5 bg-[#070914]/80 px-5 py-8 backdrop-blur-3xl xl:flex xl:flex-col">
          <div className="mb-8">
            <h1 className="text-3xl font-black tracking-[0.35em]">EVRY</h1>
            <p className="mt-2 text-xs uppercase tracking-[0.5em] text-white/40">Social Future</p>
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
              ['⚙', 'Settings', 'Customize'],
            ].map(([icon, label, sub], i) => (
              <button
                key={label}
                className={`group flex w-full items-center gap-4 rounded-[18px] px-4 py-3 text-left transition ${
                  i === 0
                    ? 'bg-gradient-to-r from-fuchsia-600/80 to-blue-600/50 shadow-[0_0_35px_rgba(217,70,239,0.35)]'
                    : 'hover:bg-white/8'
                }`}
              >
                <span className="text-2xl">{icon}</span>
                <span>
                  <span className="block font-black">{label}</span>
                  {sub && <span className="block text-xs text-white/45">{sub}</span>}
                </span>
              </button>
            ))}
          </nav>

          <div className="mt-auto">
            <div className="mb-8 rounded-[18px] bg-[radial-gradient(circle_at_75%_25%,rgba(59,130,246,0.85),transparent_28%),radial-gradient(circle_at_80%_20%,rgba(217,70,239,0.8),transparent_35%),#171036] p-6 shadow-2xl">
              <p className="text-xs uppercase tracking-[0.45em] text-white/60">EVRY Pulse</p>
              <h2 className="mt-4 text-3xl font-black">24:00:00</h2>
              <p className="mt-2 text-sm text-white/70">Every post lives for 24 hours</p>
            </div>

            <div className="border-t border-white/10 pt-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-fuchsia-500 bg-[#101322] text-xl font-black">
                  E
                </div>
                <div>
                  <p className="font-black">{displayName}</p>
                  <p className="text-sm text-white/45">@you</p>
                </div>
                <div className="ml-auto">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0 px-5 py-7 md:px-8">
          <div className="mx-auto max-w-[900px]">
            <div className="mb-7 rounded-[24px] border border-white/8 bg-[#0b1020]/90 p-7 shadow-2xl backdrop-blur-3xl">
              <h2 className="text-2xl font-black">Create a pulse...</h2>

              <div className="mt-6 flex flex-wrap gap-8 border-b border-white/10 pb-4">
                {['Text', 'Photo', 'Video', 'Voice', 'Mood'].map((item) => (
                  <button
                    key={item}
                    onClick={() => setMode(item as typeof mode)}
                    className={`pb-3 text-sm font-black transition ${
                      mode === item
                        ? 'border-b-2 border-fuchsia-500 text-white'
                        : 'text-white/55 hover:text-white'
                    }`}
                  >
                    {item === 'Text' && '▣ '}
                    {item === 'Photo' && '▧ '}
                    {item === 'Video' && '▻ '}
                    {item === 'Voice' && '♩ '}
                    {item === 'Mood' && '☺ '}
                    {item}
                  </button>
                ))}
              </div>

              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  mode === 'Photo'
                    ? 'Write a status for your photo...'
                    : mode === 'Voice'
                    ? 'Say something with your voice...'
                    : "What's on your mind?"
                }
                className="mt-6 h-20 w-full resize-none bg-transparent text-lg outline-none placeholder:text-white/45"
              />

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex gap-6 text-sm font-bold text-white/75">
                  <button>◎ Everyone</button>
                  <button>▱ Archive option</button>
                  <button>ⓘ</button>
                </div>

                <button
                  onClick={createPost}
                  className="rounded-[20px] bg-gradient-to-r from-fuchsia-500 to-blue-500 px-8 py-4 font-black shadow-[0_0_30px_rgba(217,70,239,0.35)] transition hover:-translate-y-1"
                >
                  ⚡ Publish Pulse
                </button>
              </div>
            </div>

            <div className="mb-5 flex items-center justify-between">
              <div className="flex gap-8">
                {['For You', 'Following', 'Saved'].map((tab, i) => (
                  <button
                    key={tab}
                    className={`pb-4 font-black ${
                      i === 0 ? 'border-b-2 border-fuchsia-500 text-white' : 'text-white/45'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="text-sm text-white/55">
                Sort by: <span className="font-black text-white">Latest</span>
              </div>
            </div>

            <div className="space-y-5">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-[24px] border border-white/8 bg-[#0b1020]/85 shadow-2xl backdrop-blur-3xl"
                >
                  {post.image && (
                    <div className="relative">
                      <img src={post.image} alt="" className="h-[360px] w-full object-cover" />
                      <div className="absolute right-6 top-6 rounded-full bg-[#0b1020]/85 px-5 py-3 text-sm font-bold">
                        23h 58m left
                      </div>

                      <div className="absolute bottom-7 left-7">
                        <h2 className="text-3xl font-black">{post.title}</h2>
                        <p className="mt-2 text-xl">{post.text}</p>
                      </div>
                    </div>
                  )}

                  <div className="p-6">
                    <div className="mb-5 flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-fuchsia-500 bg-[#101322] text-xl font-black">
                        E
                      </div>

                      <div>
                        <p className="font-black">{post.author}</p>
                        <p className="text-sm text-white/50">
                          {post.handle} · {post.time}
                        </p>
                      </div>

                      {!post.image && (
                        <div className="ml-auto rounded-full bg-[#11172a] px-4 py-2 text-sm text-white/70">
                          23h 59m left
                        </div>
                      )}
                    </div>

                    {!post.image && <p className="mb-5 text-2xl font-black">{post.text}</p>}

                    <div className="grid gap-3 sm:grid-cols-5">
                      <button
                        onClick={() => likePost(post.id)}
                        className="rounded-full border border-white/10 px-5 py-3 font-black transition hover:bg-white hover:text-black"
                      >
                        ❤️ {post.likes}
                      </button>

                      <button
                        onClick={() => commentPost(post.id)}
                        className="rounded-full border border-white/10 px-5 py-3 font-black transition hover:bg-white hover:text-black"
                      >
                        💬 {post.comments}
                      </button>

                      <button
                        onClick={() => voicePost(post.id)}
                        className="rounded-full border border-white/10 px-5 py-3 font-black transition hover:bg-white hover:text-black"
                      >
                        🎙 Voice
                      </button>

                      <button
                        onClick={() => archivePost(post.id)}
                        className="rounded-full border border-white/10 px-5 py-3 font-black transition hover:bg-white hover:text-black"
                      >
                        ▱ {post.archived ? 'Saved' : 'Archive'}
                      </button>

                      <button className="rounded-full border border-white/10 px-5 py-3 font-black transition hover:bg-white hover:text-black">
                        ↗ Reshare
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <aside className="hidden border-l border-white/5 bg-[#070914]/80 px-5 py-8 backdrop-blur-3xl xl:block">
          <div className="mb-6 flex justify-end gap-6 text-2xl">
            <button>⌕</button>
            <button>✧</button>
            <button>＋</button>
            <button>☵</button>
            <button>♢</button>
          </div>

          <div className="mb-6 rounded-[24px] border border-white/8 bg-[#0b1020]/85 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-2xl font-black">Stories</h3>
              <button className="text-sm font-black text-blue-400">See all</button>
            </div>

            <div className="flex gap-4 overflow-hidden">
              {stories.map((story) => (
                <div key={story.name} className="min-w-[58px] text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-fuchsia-500 bg-[#101322] p-[2px]">
                    {story.img ? (
                      <img src={story.img} alt="" className="h-full w-full rounded-full object-cover" />
                    ) : (
                      <span className="text-2xl font-black">E</span>
                    )}
                  </div>
                  <p className="mt-2 truncate text-xs">{story.name}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-6 rounded-[24px] border border-white/8 bg-[#0b1020]/85 p-6 shadow-2xl">
            <h3 className="text-2xl font-black">EVRY Flow</h3>

            <div className="mt-6 space-y-6">
              {[
                ['▣', 'Post expires in 24h', 'Everything moves. Nothing stays unless you save.'],
                ['▱', 'Save to Archive', 'Keep what matters. Forever.'],
                ['🎙', 'Voice Comments', 'Speak your thoughts. Be real.'],
                ['↗', 'Reshare Anytime', 'Bring back memories. Share again.'],
              ].map(([icon, title, text]) => (
                <div key={title} className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-fuchsia-500/15 text-xl text-fuchsia-400">
                    {icon}
                  </div>
                  <div>
                    <p className="font-black">{title}</p>
                    <p className="text-sm text-white/45">{text}</p>
                  </div>
                  <span className="ml-auto text-white/35">›</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[24px] bg-[radial-gradient(circle_at_80%_90%,rgba(37,99,235,0.8),transparent_34%),radial-gradient(circle_at_20%_80%,rgba(217,70,239,0.6),transparent_35%),#160f34] p-7 shadow-2xl">
            <h3 className="text-xl font-black">Today&apos;s Inspiration</h3>
            <p className="mt-10 text-center text-xl leading-relaxed text-white/80">
              “Life is a collection of moments. Make yours unforgettable.”
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}