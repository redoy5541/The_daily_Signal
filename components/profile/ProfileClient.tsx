'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';

import { getProfile, updateFollow } from '@/lib/api/profiles';
import type { Post } from '@/types/social';

type ProfileClientProps = {
  username: string;
};

type ProfileTab = 'POSTS' | 'MEDIA';

function ProfilePostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  return (
    <article className="overflow-hidden rounded-[18px] bg-black/[0.03] dark:bg-white/[0.04]">
      {post.imageUrl && (
        post.type === 'VIDEO' || post.imageUrl.startsWith('data:video') ? (
          <video src={post.imageUrl} controls className={compact ? 'h-64 w-full object-cover' : 'h-56 w-full object-cover'} />
        ) : post.type === 'VOICE' ? (
          <div className="p-4">
            <audio src={post.imageUrl} controls className="w-full" />
          </div>
        ) : (
          <Image
            src={post.imageUrl}
            alt="Profile post"
            width={640}
            height={360}
            unoptimized
            className={compact ? 'h-64 w-full object-cover' : 'h-56 w-full object-cover'}
          />
        )
      )}
      {!compact && (
        <div className="p-4">
          <p className="whitespace-pre-wrap text-sm font-semibold">{post.content}</p>
          <p className="mt-3 text-xs font-black text-fuchsia-500">
            {post.likes} likes · {post.comments} comments
          </p>
        </div>
      )}
    </article>
  );
}

export function ProfileClient({ username }: ProfileClientProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('POSTS');
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ['profile', username],
    queryFn: () => getProfile(username),
  });

  const followMutation = useMutation({
    mutationFn: (action: 'FOLLOW' | 'UNFOLLOW') => updateFollow(username, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', username] });
    },
  });

  const mediaPosts = useMemo(() => {
    return (profileQuery.data?.posts || []).filter((post) => Boolean(post.imageUrl));
  }, [profileQuery.data?.posts]);

  if (profileQuery.isLoading) {
    return (
      <main className="min-h-screen bg-[#f7f7fb] p-6 text-black dark:bg-[#050713] dark:text-white">
        <div className="mx-auto max-w-6xl rounded-[24px] border border-black/10 bg-white/80 p-8 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
          <p className="font-black">Loading profile...</p>
        </div>
      </main>
    );
  }

  if (!profileQuery.data) {
    return (
      <main className="min-h-screen bg-[#f7f7fb] p-6 text-black dark:bg-[#050713] dark:text-white">
        <div className="mx-auto max-w-6xl rounded-[24px] border border-black/10 bg-white/80 p-8 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
          <p className="font-black">Profile not found.</p>
          <Link href="/home" className="mt-4 inline-block rounded-full bg-fuchsia-500 px-5 py-3 text-sm font-black text-white">
            Back to EVRY
          </Link>
        </div>
      </main>
    );
  }

  const { profile, posts, stats, isFollowing, isOwner } = profileQuery.data;

  return (
    <main className="min-h-screen bg-[#f7f7fb] text-black transition-colors duration-500 dark:bg-[#050713] dark:text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.16),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.13),transparent_32%),linear-gradient(135deg,#f7f7fb_0%,#ffffff_45%,#f1f5f9_100%)] dark:bg-[radial-gradient(circle_at_20%_10%,rgba(217,70,239,0.18),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(37,99,235,0.16),transparent_32%),linear-gradient(135deg,#050713_0%,#050713_45%,#070b18_100%)]" />

      <section className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6 md:px-8">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/home" className="rounded-full border border-black/10 px-5 py-3 text-sm font-black dark:border-white/10">
            EVRY
          </Link>
          {isOwner ? (
            <Link
              href="/home"
              className="rounded-full bg-black px-6 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 dark:bg-white dark:text-black"
            >
              Edit profile
            </Link>
          ) : (
            <button
              onClick={() => followMutation.mutate(isFollowing ? 'UNFOLLOW' : 'FOLLOW')}
              disabled={followMutation.isPending}
              className="rounded-full bg-fuchsia-500 px-6 py-3 text-sm font-black text-white disabled:opacity-50"
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>

        <section className="overflow-hidden rounded-[24px] border border-black/10 bg-white/80 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
          <div className="relative h-64 bg-gradient-to-br from-fuchsia-500 via-blue-500 to-black">
            {profile.coverUrl ? (
              <Image
                src={profile.coverUrl}
                alt="Cover"
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 1152px"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.28),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(34,211,238,0.24),transparent_30%)]" />
            )}
          </div>

          <div className="p-6">
            <div className="-mt-20 flex flex-wrap items-end gap-5">
              <div className="relative z-10 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white text-4xl font-black shadow-2xl dark:border-[#0b1020] dark:bg-[#101322]">
                {profile.avatarUrl ? (
                  <Image
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    width={160}
                    height={160}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  profile.displayName[0]?.toUpperCase() || 'E'
                )}
              </div>
              <div className="pb-2">
                <h1 className="text-4xl font-black">{profile.displayName}</h1>
                <p className="text-sm text-black/50 dark:text-white/50">@{profile.username}</p>
              </div>
            </div>

            {profile.bio ? (
              <p className="mt-5 max-w-2xl text-sm font-semibold leading-relaxed text-black/65 dark:text-white/65">
                {profile.bio}
              </p>
            ) : (
              <p className="mt-5 max-w-2xl text-sm font-semibold leading-relaxed text-black/45 dark:text-white/45">
                No bio yet.
              </p>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                ['Posts', stats.posts],
                ['Followers', stats.followers],
                ['Following', stats.following],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[18px] bg-black/[0.03] p-4 dark:bg-white/[0.04]">
                  <p className="text-2xl font-black">{value}</p>
                  <p className="text-xs font-black uppercase tracking-[0.3em] text-fuchsia-500">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-[24px] border border-black/10 bg-white/80 p-6 shadow-2xl dark:border-white/8 dark:bg-[#0b1020]/90">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-black">Profile activity</h2>
            <div className="rounded-full bg-black/[0.04] p-1 dark:bg-white/[0.05]">
              {[
                ['POSTS', 'Posts'],
                ['MEDIA', 'Media grid'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as ProfileTab)}
                  className={`rounded-full px-4 py-2 text-xs font-black transition ${
                    activeTab === key
                      ? 'bg-fuchsia-500 text-white shadow-[0_0_24px_rgba(217,70,239,0.35)]'
                      : 'text-black/55 hover:text-black dark:text-white/55 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'POSTS' && (
            posts.length === 0 ? (
              <p className="mt-5 rounded-[18px] bg-black/[0.03] p-5 text-sm font-black text-black/50 dark:bg-white/[0.04] dark:text-white/50">
                No active posts on this profile.
              </p>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <ProfilePostCard key={post.id} post={post} />
                ))}
              </div>
            )
          )}

          {activeTab === 'MEDIA' && (
            mediaPosts.length === 0 ? (
              <p className="mt-5 rounded-[18px] bg-black/[0.03] p-5 text-sm font-black text-black/50 dark:bg-white/[0.04] dark:text-white/50">
                No media posts yet.
              </p>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {mediaPosts.map((post) => (
                  <ProfilePostCard key={post.id} post={post} compact />
                ))}
              </div>
            )
          )}
        </section>
      </section>
    </main>
  );
}
