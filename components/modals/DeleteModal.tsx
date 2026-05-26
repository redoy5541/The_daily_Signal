'use client';

import { AnimatePresence, motion } from 'framer-motion';
import type { Post } from '@/types/social';

type DeleteModalProps = {
  post: Post | null;
  onCancel: () => void;
  onDelete: (postId: string) => void;
};

export function DeleteModal({ post, onCancel, onDelete }: DeleteModalProps) {
  return (
    <AnimatePresence>
      {post ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="w-full max-w-md overflow-hidden rounded-[30px] border border-white/10 bg-[#081025]/95 p-6 shadow-[0_25px_80px_rgba(8,18,37,0.45)]"
          >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-2xl text-red-500">
            ✕
          </div>
          <div>
            <h2 className="text-2xl font-black">Delete this pulse?</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 ">
              This removes the post, its reactions, and its comments permanently.
            </p>
          </div>
        </div>

        {post.content && (
          <p className="mt-5 line-clamp-3 rounded-[18px] bg-white/[0.04] p-4 text-sm text-slate-300 ">
            {post.content}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-black text-white transition hover:bg-[#081022]/10"
          >
            Cancel
          </button>
          <button
            onClick={() => onDelete(post.id)}
            className="rounded-full bg-red-500 px-5 py-3 text-sm font-black text-white shadow-[0_20px_60px_rgba(239,68,68,0.25)] transition hover:-translate-y-0.5"
          >
            Delete pulse
          </button>
        </div>
      </motion.div>
    </motion.div>
  ) : null}
    </AnimatePresence>
  );
}
