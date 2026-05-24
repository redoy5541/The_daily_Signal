'use client';

import { UserButton, useUser } from '@clerk/nextjs';
import { useMemo, useState } from 'react';

type Post = {
  id: number;
  author: string;
  handle: string;
  title: string;
  text: string;
  image: string;
  likes: number;
  comments: string[];
  voiceComments: number;
  archived: boolean;
  timeLeft: string;
};

const menuItems = [
  { label: 'Home', icon: '⌂' },
  { label: 'Pulse', icon: '◉' },
  { label: 'Stories', icon: '✦' },
  { label: 'Archive', icon: '▣' },
  { label: 'Messages', icon: '✉' },
  { label: 'Profile', icon: '◎' },
];

const starterPosts: Post[] = [
  {
    id: 1,
    author: 'EVRY Network',
    handle: '@evry',
    title: 'A post should feel alive, not static.',
    text: 'EVRY posts live for 24 hours by default. Save the ones that matter into your Archive, reshare them later, and let people respond with text or voice.',
    image:
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1800&auto=format&fit=crop',
    likes: 12840,
    comments: ['This feels different.', 'The archive idea is strong.'],
    voiceComments: 18,
    archived: false,
    timeLeft: '21h',
  },
  {
    id: 2,
    author: 'EVRY Culture',
    handle: '@culture',
    title: 'Stories, status, posts, voice, archive — one flow.',
    text: 'Instead of copying old social apps, EVRY turns everything into a living pulse: share now, save forever, resurface later.',
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1800&auto=format&fit=crop',
    likes: 8420,
    comments: ['This is clean.', 'Voice comments will be powerful.'],
    voiceComments: 11,
    archived: true,
    timeLeft: '13h',
  },
];

export default function HomeClient() {
  const { user } = useUser();
  const [posts, setPosts] = useState<Post[]>(starterPosts);
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [draft, setDraft] = useState('');
  const [comment, setComment] = useState('');

  const displayName = useMemo(() => {
    return user?.firstName || user?.username || 'EVRY User';
  }, [user]);

  const createPost = () => {
    if (!draft.trim()) return;

    const newPost: Post = {
      id: Date.now(),
      author: displayName,
      handle: '@you',
      title: 'New pulse from you',
      text: draft,
      image:
        'https://images.unsplash.com/photo-1511988617509-a57c8a288659?q=80&w=1800&auto=format&fit=crop',
      likes: 0,
      comments: [],
      voiceComments: 0,
      archived: false,
      timeLeft: '24h',
    };

    setPosts([newPost, ...posts]);
    setDraft('');
  };

  const likePost = (id: number) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p)));
  };

  const archivePost = (id: number) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, archived: !p.archived } : p)));
  };

  const addComment = () => {
    if (!activePost || !comment.trim()) return;

    const updated = posts.map((p) =>
      p.id === activePost.id ? { ...p, comments: [...p.comments, comment] } : p
    );

    setPosts(updated);
    setActivePost(updated.find((p) => p.id === activePost.id) || null);
    setComment('');
  };

  const addVoiceComment = (id: number) => {
    setPosts(posts.map((p) => (p.id === id ? { ...p, voiceComments: p.voiceComments + 1 } : p)));
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f3ff] text-black dark:bg-[#020207] dark:text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgba(217,70,239,0.35),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(34,211,238,0.25),transparent_35%),radial-gradient(circle_at_50%_100%,rgba(249,115,22,0.22),transparent_35%)]" />

      <section className="grid min-h-screen xl:grid-cols-[260px_1fr_360px]">
        <aside className="hidden border-r border-black/10 bg-white/60 p-5 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.04] xl:block">
          <div className="mb-8 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-black text-4xl font-black text-white shadow-2xl dark:bg-white dark:text-black">
              E
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-[-0.12em]">EVRY</h1>
              <p className="text-[10px] uppercase tracking-[0.35em] opacity-40">Social OS</p>
            </div>
          </div>

          <nav className="space-y-3">
            {menuItems.map((item) => (
              <button
                key={item.label}
                className="flex w-full items-center gap-4 rounded-[24px] bg-black/5 px-5 py-4 font-black transition hover:-translate-y-1 hover:bg-black hover:text-white dark:bg-white/5 dark:hover:bg-white dark:hover:text-black"
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <section className="px-4 py-5 md:px-8">
          <header className="mb-6 rounded-[42px] border border-black/10 bg-white/70 p-6 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.05]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.4em] text-fuchsia-500">
                  EVRY Pulse
                </p>
                <h2 className="mt-2 text-5xl font-black tracking-[-0.12em] md:text-7xl">
                  {displayName}&apos;s world
                </h2>
                <p className="mt-4 max-w-2xl opacity-60">
                  Posts live for 24 hours. Archive anything forever. Reshare it later.
                  Add text comments or voice comments.
                </p>
              </div>
              <UserButton afterSignOutUrl="/" />
            </div>
          </header>

          <div className="mb-6 grid gap-4 md:grid-cols-4">
            {['Post', 'Story', 'Status', 'Archive'].map((item) => (
              <button
                key={item}
                className="rounded-[28px] border border-black/10 bg-white/70 p-6 text-left font-black backdrop-blur-3xl transition hover:-translate-y-2 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.05]"
              >
                <span className="text-3xl">{item === 'Post' ? '✍' : item === 'Story' ? '✦' : item === 'Status' ? '◉' : '▣'}</span>
                <p className="mt-4">{item}</p>
              </button>
            ))}
          </div>

          <div className="mb-7 rounded-[44px] border border-black/10 bg-white/75 p-6 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.05]">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Create a pulse..."
              className="h-32 w-full resize-none bg-transparent text-xl outline-none placeholder:opacity-40"
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-3 text-sm font-bold opacity-60">
                <span>📷 Media</span>
                <span>🎙 Voice</span>
                <span>😊 Mood</span>
                <span>▣ Archive option</span>
              </div>

              <button
                onClick={createPost}
                className="rounded-[24px] bg-black px-8 py-4 font-black text-white transition hover:-translate-y-1 dark:bg-white dark:text-black"
              >
                Publish Pulse
              </button>
            </div>
          </div>

          <div className="space-y-7">
            {posts.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-[46px] border border-black/10 bg-white/75 backdrop-blur-3xl transition hover:-translate-y-2 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.05]"
              >
                <div className="relative">
                  <img src={post.image} alt="" className="h-[420px] w-full object-cover" />
                  <div className="absolute left-5 top-5 rounded-full bg-black/70 px-5 py-3 text-xs font-black uppercase tracking-[0.25em] text-white">
                    {post.timeLeft} left
                  </div>
                  {post.archived && (
                    <div className="absolute right-5 top-5 rounded-full bg-white/80 px-5 py-3 text-xs font-black text-black">
                      Archived
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-black text-3xl font-black text-white dark:bg-white dark:text-black">
                        E
                      </div>
                      <div>
                        <h3 className="text-xl font-black">{post.author}</h3>
                        <p className="text-sm opacity-50">{post.handle}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActivePost(post)}
                      className="rounded-full bg-fuchsia-500/15 px-5 py-3 text-xs font-black text-fuchsia-500 transition hover:bg-fuchsia-500 hover:text-white"
                    >
                      Open
                    </button>
                  </div>

                  <h2 className="text-4xl font-black tracking-[-0.08em]">{post.title}</h2>
                  <p className="mt-4 text-lg leading-relaxed opacity-75">{post.text}</p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-5">
                    <button onClick={() => likePost(post.id)} className="rounded-[20px] bg-black/5 px-4 py-4 font-black transition hover:bg-black hover:text-white dark:bg-white/5 dark:hover:bg-white dark:hover:text-black">
                      ❤️ {post.likes}
                    </button>
                    <button onClick={() => setActivePost(post)} className="rounded-[20px] bg-black/5 px-4 py-4 font-black transition hover:bg-black hover:text-white dark:bg-white/5 dark:hover:bg-white dark:hover:text-black">
                      💬 {post.comments.length}
                    </button>
                    <button onClick={() => addVoiceComment(post.id)} className="rounded-[20px] bg-black/5 px-4 py-4 font-black transition hover:bg-black hover:text-white dark:bg-white/5 dark:hover:bg-white dark:hover:text-black">
                      🎙 {post.voiceComments}
                    </button>
                    <button onClick={() => archivePost(post.id)} className="rounded-[20px] bg-black/5 px-4 py-4 font-black transition hover:bg-black hover:text-white dark:bg-white/5 dark:hover:bg-white dark:hover:text-black">
                      ▣ Archive
                    </button>
                    <button className="rounded-[20px] bg-black/5 px-4 py-4 font-black transition hover:bg-black hover:text-white dark:bg-white/5 dark:hover:bg-white dark:hover:text-black">
                      ↗ Reshare
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="hidden border-l border-black/10 bg-white/60 p-6 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.04] xl:block">
          <div className="rounded-[38px] border border-black/10 bg-white/70 p-6 dark:border-white/10 dark:bg-white/[0.05]">
            <h3 className="text-3xl font-black tracking-[-0.08em]">Your EVRY</h3>
            <div className="mt-6 space-y-4">
              {['24h Pulse Feed', 'Saved Archive', 'Voice Comments', 'Reshare Memory', 'Profile Presence'].map((item) => (
                <div key={item} className="rounded-[24px] bg-black/5 p-4 font-black dark:bg-white/5">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {activePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xl">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[44px] bg-white p-6 text-black shadow-2xl dark:bg-[#090910] dark:text-white">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-3xl font-black tracking-[-0.08em]">{activePost.title}</h2>
              <button onClick={() => setActivePost(null)} className="rounded-full bg-black px-4 py-2 font-black text-white dark:bg-white dark:text-black">
                Close
              </button>
            </div>

            <img src={activePost.image} alt="" className="mb-5 h-72 w-full rounded-[30px] object-cover" />
            <p className="text-lg opacity-75">{activePost.text}</p>

            <div className="mt-6 rounded-[28px] bg-black/5 p-5 dark:bg-white/5">
              <h3 className="mb-4 font-black">Comments</h3>
              <div className="space-y-3">
                {activePost.comments.map((c, i) => (
                  <p key={i} className="rounded-[18px] bg-white p-3 dark:bg-black/40">
                    {c}
                  </p>
                ))}
              </div>

              <div className="mt-4 flex gap-3">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-[18px] bg-white px-4 py-3 outline-none dark:bg-black/40"
                />
                <button onClick={addComment} className="rounded-[18px] bg-black px-5 py-3 font-black text-white dark:bg-white dark:text-black">
                  Send
                </button>
              </div>

              <button
                onClick={() => addVoiceComment(activePost.id)}
                className="mt-4 w-full rounded-[18px] bg-fuchsia-500 px-5 py-3 font-black text-white"
              >
                🎙 Add Voice Comment Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}