'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSupabaseAuth } from '@/lib/supabase/useAuth';

type HeroMode = 'connect' | 'create' | 'become';

const heroContent = {
  connect: {
    label: 'Connect Moment',
    title: 'Find your people.',
    text: 'Connect with friends, creators, communities, and real conversations. EVRY is built for human connection, private messaging, shared moments, and culture-driven discovery.',
    image:
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop',
  },
  create: {
    label: 'Create Moment',
    title: 'Make your world.',
    text: 'Create posts, stories, status updates, voice reactions, media moments, and creator content. Every pulse can live for 24 hours or be saved forever into your archive.',
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop',
  },
  become: {
    label: 'Become Moment',
    title: 'Build your identity.',
    text: 'Become more than a profile. Build your digital identity, creator space, archived memories, social presence, and living timeline inside one futuristic platform.',
    image:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1200&auto=format&fit=crop',
  },
};

function FeatureCard({
  title,
  text,
  icon,
}: {
  title: string;
  text: string;
  icon: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-[34px] border border-black/10 bg-white/70 p-8 text-black shadow-xl backdrop-blur-3xl transition duration-500 hover:-translate-y-3 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/10 hover:shadow-[0_0_70px_rgba(217,70,239,0.25)] dark:border-white/10 dark:bg-white/[0.04] dark:text-white">
      <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br from-fuchsia-500 to-cyan-400 text-3xl font-black text-white transition duration-500 group-hover:scale-110 group-hover:rotate-6">
        {icon}
      </div>

      <h3 className="text-3xl font-black tracking-[-0.08em]">{title}</h3>

      <p className="mt-5 text-base leading-relaxed text-black/60 dark:text-white/60">
        {text}
      </p>
    </div>
  );
}

export default function LandingPage() {
  const { isSignedIn } = useSupabaseAuth();
  const [activeHero, setActiveHero] = useState<HeroMode>('connect');
  const active = heroContent[activeHero];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f7f7fb] text-black transition-colors duration-500 dark:bg-black dark:text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(217,70,239,0.18),transparent_35%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(34,211,238,0.12),transparent_35%)]" />

      <div className="relative z-10">
        <section className="px-[5%] pt-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-5xl font-black tracking-[0.55em]">EVRY</h1>
              <p className="mt-3 text-xs tracking-[0.45em] text-black/50 dark:text-white/50">
                SOCIAL FUTURE
              </p>
            </div>

            <div className="flex items-center gap-4">
              {isSignedIn ? (
                <>
                  <Link
                    href="/home"
                    className="rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-7 py-3 text-sm font-black text-white transition hover:scale-105 hover:shadow-[0_0_40px_rgba(217,70,239,0.35)]"
                  >
                    Enter EVRY
                  </Link>
                  <Link
                    href="/home"
                    className="rounded-full border border-black/10 bg-white/70 px-7 py-3 text-sm font-black text-black transition hover:scale-105 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/10 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                  >
                    Profile
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-7 py-3 text-sm font-black text-white transition hover:scale-105 hover:shadow-[0_0_40px_rgba(217,70,239,0.35)]"
                  >
                    Login
                  </Link>

                  <Link
                    href="/auth/signup"
                    className="rounded-full border border-black/10 bg-white/70 px-7 py-3 text-sm font-black text-black transition hover:scale-105 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/10 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section className="grid min-h-[88vh] items-center gap-20 px-[5%] lg:grid-cols-[1fr_0.95fr]">
          <div>
            <div className="inline-flex rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-6 py-2 text-xs font-black uppercase tracking-[0.45em] text-fuchsia-500 backdrop-blur-xl">
              EVRY SOCIAL NETWORK
            </div>

            <h2 className="mt-10 text-[88px] font-black leading-[0.9] tracking-[-0.12em]">
              <span
                onMouseEnter={() => setActiveHero('connect')}
                className="block cursor-pointer transition duration-500 hover:translate-x-3 hover:text-fuchsia-500"
              >
                Connect
              </span>

              <span
                onMouseEnter={() => setActiveHero('create')}
                className="block cursor-pointer transition duration-500 hover:translate-x-6 hover:text-cyan-500"
              >
                Create
              </span>

              <span
                onMouseEnter={() => setActiveHero('become')}
                className="block cursor-pointer bg-gradient-to-r from-fuchsia-500 via-pink-400 to-cyan-400 bg-clip-text text-transparent transition duration-500 hover:translate-x-10"
              >
                Become
              </span>
            </h2>

            <p className="mt-10 max-w-2xl text-xl leading-relaxed text-black/65 dark:text-white/65">
              EVRY is a futuristic social platform where posts disappear in 24
              hours unless archived forever. Stories, voice comments, resharing,
              creators, messaging, identity, and live moments — designed for the
              next generation.
            </p>

            <div className="mt-12 grid max-w-3xl gap-5 sm:grid-cols-2">
              {[
                {
                  title: 'Stories',
                  desc: 'Share quick visual moments, daily highlights, creator updates, emotional memories, behind-the-scenes clips, and temporary life moments that feel alive.',
                },
                {
                  title: 'Messaging',
                  desc: 'Send private messages, creator replies, community chats, voice notes, media reactions, and direct social conversations in one connected space.',
                },
                {
                  title: 'Posting',
                  desc: 'Create 24-hour pulses with text, photos, videos, mood, voice, reactions, and live social energy. Save only what matters.',
                },
                {
                  title: 'Archived',
                  desc: 'Keep your important posts forever, build your personal memory vault, reshare old moments, and bring meaningful posts back in the future.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group cursor-pointer rounded-[30px] border border-black/10 bg-white/70 p-7 text-black shadow-xl backdrop-blur-3xl transition duration-500 hover:-translate-y-3 hover:border-fuchsia-500/50 hover:bg-fuchsia-500/10 hover:shadow-[0_0_50px_rgba(217,70,239,0.24)] dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
                >
                  <p className="text-2xl font-black">{item.title}</p>
                  <p className="mt-4 text-sm leading-relaxed text-black/55 dark:text-white/55">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative hidden min-h-[650px] items-center justify-center xl:flex">
            <div className="relative z-20 rotate-[8deg] rounded-[38px] border border-white/10 bg-[#0b0b12] p-5 shadow-[0_0_120px_rgba(168,85,247,0.18)] transition-all duration-500 hover:rotate-[4deg] hover:scale-[1.03]">
              <div className="overflow-hidden rounded-[28px]">
                <Image
                  src={active.image}
                  alt={active.label}
                  width={300}
                  height={340}
                  priority
                  className="h-[340px] w-[300px] object-cover transition duration-700"
                />
              </div>

              <div className="mt-5">
                <p className="mb-3 text-[12px] uppercase tracking-[0.45em] text-fuchsia-400">
                  {active.label}
                </p>

                <h3 className="max-w-[270px] text-5xl font-black leading-[0.88] tracking-[-0.06em] text-white">
                  {active.title}
                </h3>

                <p className="mt-4 max-w-[270px] text-sm leading-7 text-zinc-400">
                  {active.text}
                </p>
              </div>
            </div>

            <div className="absolute bottom-[10px] left-[40px] z-30">
              <div className="absolute inset-0 rounded-full bg-fuchsia-600/40 blur-[90px]" />

              <div className="relative flex h-[220px] w-[220px] items-center justify-center rounded-full border border-fuchsia-400/70 bg-gradient-to-br from-fuchsia-600 via-violet-500 to-cyan-400 shadow-[0_0_80px_rgba(217,70,239,0.45)] transition-all duration-500 hover:scale-110">
                <div className="flex h-[180px] w-[180px] flex-col items-center justify-center rounded-full border border-white/20 bg-black/30 backdrop-blur-2xl">
                  <div className="mb-5 text-4xl text-white">✦</div>

                  <div className="text-center">
                    <p className="text-4xl font-black text-white">Live</p>
                    <p className="mt-2 text-[12px] uppercase tracking-[0.4em] text-white/80">
                      Social Energy
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative border-t border-black/10 px-[5%] py-28 dark:border-white/10">
          <div className="mb-20">
            <p className="text-xs font-black uppercase tracking-[0.55em] text-fuchsia-500">
              ABOUT EVRY
            </p>

            <h2 className="text-6xl font-black leading-[1.08] tracking-[-0.06em] md:text-7xl">
              <span className="mb-3 block">Built for the next</span>
              <span className="block">social generation.</span>
            </h2>

            <p className="mt-10 max-w-5xl text-xl leading-relaxed text-black/60 dark:text-white/60">
              EVRY is a future social media website and mobile app built around
              temporary moments, saved memories, voice interaction, creator
              identity, private messaging, and community culture. Every user has
              a living profile, a pulse feed, stories, archive, comments, likes,
              voice replies, and resharing tools.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <FeatureCard
              icon="24"
              title="Living Posts"
              text="Posts live for 24 hours by default. Users can share fast thoughts, daily moments, social updates, photos, videos, and creator content without everything becoming permanent unless they choose to archive it."
            />

            <FeatureCard
              icon="🎙"
              title="Voice Reactions"
              text="EVRY adds voice comments so people can respond with real tone, emotion, humor, and presence. This makes conversations feel more human than only text replies."
            />

            <FeatureCard
              icon="◎"
              title="Digital Identity"
              text="Profiles become living spaces for photos, stories, archived memories, creator presence, community updates, personal highlights, and social identity."
            />
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <FeatureCard
              icon="✦"
              title="Stories & Status"
              text="Users can share quick updates, daily moments, moods, visual status posts, creator previews, and temporary social memories that disappear naturally."
            />

            <FeatureCard
              icon="↗"
              title="Archive & Reshare"
              text="Nothing important has to disappear. Saved posts can return later as memories, reposts, creator highlights, or personal timeline moments."
            />
          </div>

          <footer className="mt-24 border-t border-black/10 px-[5%] py-20 dark:border-white/10">
            <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr_1.1fr_1fr]">
              <div>
                <div className="mb-8 flex items-center gap-5">
                  <div className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-white text-5xl font-black text-black shadow-[0_0_60px_rgba(217,70,239,0.35)]">
                    E
                  </div>

                  <div>
                    <h2 className="text-4xl font-black tracking-[-0.1em]">
                      EVRY
                    </h2>
                    <p className="mt-2 text-xs uppercase tracking-[0.45em] text-black/40 dark:text-white/40">
                      Social Media Platform
                    </p>
                  </div>
                </div>

                <p className="max-w-sm text-base leading-relaxed text-black/60 dark:text-white/60">
                  EVRY is a next-generation social media website and mobile app
                  designed for creators, friends, communities, stories,
                  messaging, culture, and digital identity.
                </p>
              </div>

              <div>
                <p className="mb-8 text-xs font-black uppercase tracking-[0.5em] text-fuchsia-500">
                  Platform
                </p>

                <div className="space-y-4 text-black/60 dark:text-white/60">
                  <p>Social Feed</p>
                  <p>Stories</p>
                  <p>Creator Profiles</p>
                  <p>Messages</p>
                  <p>Communities</p>
                </div>
              </div>

              <div>
                <p className="mb-8 text-xs font-black uppercase tracking-[0.5em] text-fuchsia-500">
                  EVRY Vision
                </p>

                <p className="max-w-md text-base leading-relaxed text-black/60 dark:text-white/60">
                  We are building a social media ecosystem where people can
                  connect, share, discover culture, follow creators, build
                  communities, and experience the internet in a more human way.
                </p>
              </div>

              <div>
                <p className="mb-8 text-xs font-black uppercase tracking-[0.5em] text-fuchsia-500">
                  Founder
                </p>

                <div className="rounded-[34px] border border-black/10 bg-white/70 p-7 text-black shadow-xl backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.06] dark:text-white">
                  <h3 className="text-3xl font-black tracking-[-0.08em]">
                    Mehedi Redoy
                  </h3>

                  <p className="mt-3 text-xs uppercase tracking-[0.35em] text-black/40 dark:text-white/40">
                    Founder & CEO of EVRY
                  </p>

                  <p className="mt-6 text-base leading-relaxed text-black/60 dark:text-white/60">
                    Building the future of social interaction, creator culture,
                    and digital identity through immersive social experiences.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-20 flex flex-col justify-between gap-5 border-t border-black/10 pt-8 text-xs uppercase tracking-[0.35em] text-black/40 dark:border-white/10 dark:text-white/40 md:flex-row">
              <p>© 2026 EVRY. All rights reserved.</p>
              <p>Designed & founded by Mehedi Redoy</p>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
