import type { Post } from '@/types/social';

export function getPostScore(post: Post, now = Date.now()) {
  const ageHours = Math.max(
    1,
    (now - new Date(post.createdAt).getTime()) / (1000 * 60 * 60)
  );
  const engagement =
    post.likes * 3 +
    post.comments * 5 +
    post.voiceComments * 4 -
    (post.dislikes || 0) * 2;

  return engagement / Math.pow(ageHours, 0.65);
}

export function rankPosts(posts: Post[], now = Date.now()) {
  return [...posts].sort((a, b) => getPostScore(b, now) - getPostScore(a, now));
}
