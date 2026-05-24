import { UserButton } from '@clerk/nextjs';
import { auth, currentUser } from '@clerk/nextjs/server';

const navItems = ['Home', 'Explore', 'Stories', 'Messages', 'Profile', 'Settings'];

const officialPosts = [
  {
    author: 'EVRY',
    handle: '@evry',
    title: 'Welcome to your EVRY home',
    text: 'This is the beginning of the EVRY social experience: feed, creators, stories, communities, messages, and culture in one place.',
    image:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1600&auto=format&fit=crop',
    stats: '12.8K reactions',
  },
  {
    author: 'EVRY Creators',
    handle: '@creators',
    title: 'Creator profiles are coming next',
    text: 'EVRY will let creators build profiles, share media, grow communities, and connect with their audience through a premium social experience.',
    image:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1600&auto=format&fit=crop',
    stats: '8.4K reactions',
  },
];

export default async function HomePage() {
  const { isAuthenticated, redirectToSignIn } = await auth();

  if (!isAuthenticated) {
    return redirectToSignIn({
      returnBackUrl: '/home',
    });
  }

  const user = await currentUser();

  return (
    <main className="min-h-screen bg-[#f7f7fb] text-black transition-colors duration-500 dark:bg-[#030305] dark:text-white">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(236,72,153,0.24),transparent_34%),radial-gradient(circle_at_80%_20%,rgba(124,58,237,0.20),transparent_36%),radial-gradient(circle_at_50%_90%,rgba(34,211,238,0.18),transparent_38%)]" />
        <div className="absolute inset-0 bg-white/70 dark:bg-black/70" />
      </div>

      <section className="grid min-h-screen w-full lg:grid-cols-[290px_1fr_360px]">
        <aside className="hidden border-r border-black/10 bg-white/60 p-6 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.04] lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="mb-10 flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-black text-4xl font-black text-white shadow-2xl dark:bg-white dark:text-black">
                E
              </div>

              <div>
                <h1 className="text-4xl font-black tracking-[-0.12em]">EVRY</h1>
                <p className="text-[10px] uppercase tracking-[0.35em] opacity-40">
                  Social Home
                </p>
              </div>
            </div>

            <nav className="space-y-3">
              {navItems.map((item) => (
                <button
                  key={item}
                  className={`w-full rounded-[22px] px-5 py-4 text-left font-black transition hover:translate-x-1 ${
                    item === 'Home'
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10'
                  }`}
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>

          <div className="rounded-[28px] border border-black/10 bg-white/70 p-5 backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05]">
            <p className="text-xs uppercase tracking-[0.35em] opacity-40">
              Signed in as
            </p>
            <p className="mt-2 truncate font-black">
              {user?.firstName ||
                user?.username ||
                user?.emailAddresses?.[0]?.emailAddress ||
                'EVRY User'}
            </p>
          </div>
        </aside>

        <section className="min-w-0 px-5 py-6 lg:px-8">
          <header className="mb-6 flex items-center justify-between rounded-[32px] border border-black/10 bg-white/70 p-5 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.05]">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
                Welcome back
              </p>
              <h2 className="mt-2 text-4xl font-black tracking-[-0.1em]">
                {user?.firstName ? `${user.firstName}'s EVRY` : 'Your EVRY'}
              </h2>
            </div>

            <UserButton afterSignOutUrl="/" />
          </header>

          <div className="mb-6 flex gap-4 overflow-x-auto pb-2">
            {['EVRY', 'Creators', 'Culture', 'Friends', 'Communities'].map((item) => (
              <div key={item} className="min-w-[110px] text-center">
                <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 text-2xl font-black text-white shadow-xl transition hover:scale-110">
                  {item[0]}
                </div>
                <p className="text-sm font-bold opacity-60">{item}</p>
              </div>
            ))}
          </div>

          <div className="mb-6 rounded-[34px] border border-black/10 bg-white/75 p-6 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.05]">
            <p className="mb-4 text-sm font-black opacity-70">
              Create your first EVRY post
            </p>

            <textarea
              placeholder="What do you want to share?"
              className="h-28 w-full resize-none bg-transparent text-lg outline-none placeholder:opacity-40"
            />

            <div className="flex items-center justify-between">
              <div className="flex gap-4 text-sm opacity-50">
                <span>📷 Photo</span>
                <span>🎥 Video</span>
                <span>😊 Feeling</span>
              </div>

              <button className="rounded-[20px] bg-black px-7 py-3 font-black text-white transition hover:-translate-y-1 dark:bg-white dark:text-black">
                Post
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {officialPosts.map((post) => (
              <article
                key={post.handle}
                className="overflow-hidden rounded-[38px] border border-black/10 bg-white/75 backdrop-blur-3xl transition hover:-translate-y-2 dark:border-white/10 dark:bg-white/[0.05]"
              >
                <img src={post.image} alt="" className="h-[360px] w-full object-cover" />

                <div className="p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-black text-3xl font-black text-white dark:bg-white dark:text-black">
                        E
                      </div>

                      <div>
                        <h3 className="text-xl font-black tracking-[-0.04em]">
                          {post.author}
                        </h3>
                        <p className="text-sm opacity-50">{post.handle}</p>
                      </div>
                    </div>

                    <span className="rounded-full bg-fuchsia-500/15 px-4 py-2 text-xs font-black text-fuchsia-500">
                      Official
                    </span>
                  </div>

                  <h4 className="text-3xl font-black tracking-[-0.07em]">
                    {post.title}
                  </h4>

                  <p className="mt-4 text-lg leading-relaxed opacity-75">
                    {post.text}
                  </p>

                  <div className="mt-6 flex gap-6 text-sm font-bold opacity-60">
                    <button className="transition hover:scale-110">❤️ {post.stats}</button>
                    <button className="transition hover:scale-110">💬 Comment</button>
                    <button className="transition hover:scale-110">↗ Share</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="hidden border-l border-black/10 bg-white/60 p-6 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.04] lg:block">
          <div className="mb-6 rounded-[32px] border border-black/10 bg-white/70 p-6 dark:border-white/10 dark:bg-white/[0.05]">
            <h3 className="text-2xl font-black tracking-[-0.07em]">
              Trending on EVRY
            </h3>

            <div className="mt-5 space-y-5">
              {['Creator Profiles', 'Social Feed', 'Stories', 'Communities', 'Messages'].map(
                (trend) => (
                  <div
                    key={trend}
                    className="border-b border-black/10 pb-4 last:border-0 dark:border-white/10"
                  >
                    <p className="font-black">{trend}</p>
                    <p className="text-sm opacity-50">Building now</p>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="rounded-[32px] border border-black/10 bg-gradient-to-br from-fuchsia-500/20 via-violet-500/20 to-cyan-400/20 p-6 dark:border-white/10">
            <h3 className="text-2xl font-black tracking-[-0.07em]">
              Founder Note
            </h3>

            <p className="mt-4 text-sm leading-relaxed opacity-70">
              EVRY is founded by Mehedi Redoy to build a modern social media
              platform for creators, friends, communities, stories, messaging,
              culture, and digital identity.
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}