'use client';

import { SignInButton, SignUpButton } from '@clerk/nextjs';

function EvryLogo() {
  return (
    <div className="relative flex h-32 w-32 items-center justify-center">
      <div className="absolute inset-0 rounded-[44px] bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 blur-2xl opacity-70" />
      <div className="relative h-28 w-28 rounded-[38px] bg-black shadow-2xl dark:bg-white">
        <div className="absolute inset-[6px] rounded-[32px] border border-white/20 dark:border-black/10" />
        <div className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-[10px] border-white dark:border-black" />
        <div className="absolute left-[30px] top-[32px] h-10 w-10 rounded-full bg-gradient-to-br from-pink-500 to-orange-400" />
        <div className="absolute bottom-[24px] right-[24px] h-5 w-5 rounded-full bg-cyan-400" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f7fb] text-black transition-colors duration-500 dark:bg-[#030305] dark:text-white">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(236,72,153,0.32),transparent_34%),radial-gradient(circle_at_80%_20%,rgba(124,58,237,0.28),transparent_36%),radial-gradient(circle_at_50%_90%,rgba(34,211,238,0.25),transparent_38%)]" />
        <div className="absolute inset-0 bg-white/65 dark:bg-black/65" />
      </div>

      <section className="grid min-h-screen w-full items-center gap-10 px-[5%] py-12 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="relative hidden min-h-[800px] xl:block">
          <div className="absolute left-0 top-6">
            <EvryLogo />
          </div>

          <div className="absolute left-6 top-64 max-w-5xl">
            <p className="mb-6 text-xs font-black uppercase tracking-[0.55em] text-fuchsia-500">
              EVRY Social Network
            </p>

            <h1 className="text-[118px] font-black leading-[0.78] tracking-[-0.13em]">
              Connect.
              <br />
              Create.
              <br />
              <span className="bg-gradient-to-r from-fuchsia-500 via-orange-400 to-cyan-400 bg-clip-text text-transparent">
                Become.
              </span>
            </h1>

            <p className="mt-10 max-w-2xl text-xl leading-relaxed opacity-70">
              EVRY is a next-generation social media platform for creators,
              friends, stories, communities, messaging, live culture, and digital identity.
            </p>
          </div>

          <div className="absolute right-10 top-24 h-[470px] w-[340px] rotate-6 rounded-[52px] border border-black/10 bg-white/75 p-4 shadow-2xl backdrop-blur-3xl transition duration-500 hover:-translate-y-5 hover:rotate-2 dark:border-white/10 dark:bg-white/10">
            <img
              src="https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1400&auto=format&fit=crop"
              alt=""
              className="h-64 w-full rounded-[38px] object-cover"
            />

            <div className="p-5">
              <p className="text-xs font-black uppercase tracking-[0.35em] text-fuchsia-500">
                Social Moment
              </p>

              <h3 className="mt-3 text-3xl font-black tracking-[-0.07em]">
                Friends, creators, culture.
              </h3>

              <p className="mt-3 text-sm opacity-60">
                A living social space built for everyday connection.
              </p>
            </div>
          </div>

          <div className="absolute bottom-24 right-48 h-[275px] w-[275px] -rotate-12 rounded-full border border-black/10 bg-white/70 p-6 shadow-2xl backdrop-blur-3xl transition duration-500 hover:-translate-y-5 hover:rotate-0 dark:border-white/10 dark:bg-white/10">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 text-center text-white">
              <p className="text-5xl">✦</p>
              <p className="mt-3 text-2xl font-black">Live</p>
              <p className="text-xs uppercase tracking-[0.35em]">Social Energy</p>
            </div>
          </div>

          <div className="absolute bottom-10 left-28 grid grid-cols-3 gap-4">
            {['Stories', 'Creators', 'Messages'].map((item) => (
              <div
                key={item}
                className="rounded-[30px] border border-black/10 bg-white/75 px-7 py-5 shadow-xl backdrop-blur-2xl transition duration-300 hover:-translate-y-2 dark:border-white/10 dark:bg-white/10"
              >
                <p className="text-sm font-black">{item}</p>
                <p className="mt-1 text-xs opacity-50">EVRY layer</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="mb-8 flex justify-center xl:hidden">
            <EvryLogo />
          </div>

          <div className="rounded-[48px] border border-black/10 bg-white/85 p-9 shadow-2xl backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.07]">
            <div className="mb-10 text-center">
              <h2 className="text-7xl font-black tracking-[-0.14em]">
                EVRY
              </h2>

              <p className="mt-4 text-xs uppercase tracking-[0.48em] opacity-50">
                Enter your social world
              </p>
            </div>

            <div className="space-y-4">
              <SignInButton mode="modal">
                <button className="group relative w-full overflow-hidden rounded-[28px] bg-black px-6 py-5 font-black text-white shadow-xl transition duration-300 hover:-translate-y-1 dark:bg-white dark:text-black">
                  <span className="relative z-10">Continue to login</span>
                  <div className="absolute inset-0 translate-y-full bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 transition duration-300 group-hover:translate-y-0" />
                </button>
              </SignInButton>

              <SignUpButton mode="modal">
                <button className="w-full rounded-[28px] border border-black/10 px-6 py-5 font-black transition duration-300 hover:-translate-y-1 hover:bg-fuchsia-500 hover:text-white dark:border-white/10">
                  Create EVRY account
                </button>
              </SignUpButton>
            </div>

            <div className="mt-8 rounded-[32px] bg-black/5 p-6 dark:bg-white/5">
              <p className="text-sm leading-relaxed opacity-70">
                No fake username/password form here. Login and signup are handled securely
                through Clerk using the methods enabled in your Clerk dashboard.
              </p>
            </div>

            <p className="mt-8 text-center text-xs opacity-40">
              Founder & CEO: Mehedi Redoy
            </p>
          </div>

          <p className="mt-6 text-center text-xs opacity-40">
            Uses system dark/light mode automatically.
          </p>
        </div>
      </section>

      <footer className="relative border-t border-black/10 bg-white/40 px-[5%] py-20 backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.03]">
        <div className="mx-auto grid max-w-[1800px] gap-14 lg:grid-cols-4">
          <div>
            <div className="mb-6 flex items-center gap-5">
              <div className="scale-75 origin-left">
                <EvryLogo />
              </div>

              <div>
                <h2 className="text-5xl font-black tracking-[-0.12em]">
                  EVRY
                </h2>

                <p className="text-xs uppercase tracking-[0.45em] opacity-40">
                  Social Media Platform
                </p>
              </div>
            </div>

            <p className="max-w-md text-sm leading-relaxed opacity-60">
              EVRY is a next-generation social media website and mobile app designed
              for creators, friends, communities, stories, messaging, live culture,
              and digital identity.
            </p>
          </div>

          <div>
            <h3 className="mb-6 text-sm font-black uppercase tracking-[0.35em] text-fuchsia-500">
              Platform
            </h3>

            <div className="space-y-4 text-sm opacity-70">
              <p>Social Feed</p>
              <p>Stories</p>
              <p>Creator Profiles</p>
              <p>Messages</p>
              <p>Live Spaces</p>
            </div>
          </div>

          <div>
            <h3 className="mb-6 text-sm font-black uppercase tracking-[0.35em] text-fuchsia-500">
              EVRY Vision
            </h3>

            <p className="max-w-sm text-sm leading-relaxed opacity-60">
              We are building a social media ecosystem where people can connect,
              share, discover culture, follow creators, build communities, and
              experience the internet in a more human way.
            </p>
          </div>

          <div>
            <h3 className="mb-6 text-sm font-black uppercase tracking-[0.35em] text-fuchsia-500">
              Founder
            </h3>

            <div className="rounded-[32px] border border-black/10 bg-white/60 p-6 backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05]">
              <h4 className="text-2xl font-black tracking-[-0.08em]">
                Mehedi Redoy
              </h4>

              <p className="mt-2 text-xs uppercase tracking-[0.3em] opacity-50">
                Founder & CEO of EVRY
              </p>

              <p className="mt-5 text-sm leading-relaxed opacity-60">
                Building the future of social interaction, creator culture, and
                digital identity through immersive social experiences.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-16 flex max-w-[1800px] flex-col items-center justify-between gap-4 border-t border-black/10 pt-8 text-xs uppercase tracking-[0.25em] opacity-40 dark:border-white/10 lg:flex-row">
          <p>© 2026 EVRY. All rights reserved.</p>
          <p>Designed & Founded by Mehedi Redoy</p>
        </div>
      </footer>
    </main>
  );
}