'use client';

import type { Post } from '@/types/social';

type DeleteModalProps = {
  post: Post | null;
  onCancel: () => void;
  onDelete: (postId: string) => void;
};

export function DeleteModal({ post, onCancel, onDelete }: DeleteModalProps) {
  if (!post) return null;

  return (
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

        {post.content && (
          <p className="mt-5 line-clamp-3 rounded-[18px] bg-black/[0.04] p-4 text-sm text-black/65 dark:bg-white/[0.05] dark:text-white/65">
            {post.content}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-full border border-black/10 px-5 py-3 text-sm font-black dark:border-white/10"
          >
            Cancel
          </button>
          <button
            onClick={() => onDelete(post.id)}
            className="rounded-full bg-red-500 px-5 py-3 text-sm font-black text-white"
          >
            Delete pulse
          </button>
        </div>
      </div>
    </div>
  );
}
