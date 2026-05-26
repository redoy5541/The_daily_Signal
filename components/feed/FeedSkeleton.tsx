import { motion } from 'framer-motion';
import { evryTheme } from '@/lib/theme';

export function FeedSkeleton() {
  return (
    <div className="space-y-6">
      {[0, 1, 2].map((item) => (
        <motion.div
          key={item}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: item * 0.08 }}
          className={`${evryTheme.card} overflow-hidden rounded-[28px] p-6`}
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-gradient-to-r from-fuchsia-500 via-cyan-400 to-blue-500 animate-pulse" />
            <div className="flex-1 space-y-3">
              <div className="h-4 w-40 rounded-full bg-[rgb(var(--evry-muted)/0.28)]" />
              <div className="h-3 w-28 rounded-full bg-[rgb(var(--evry-muted)/0.22)]" />
            </div>
          </div>
          <div className="mt-6 h-4 w-full rounded-full bg-[rgb(var(--evry-muted)/0.22)]" />
          <div className="mt-3 h-4 w-3/4 rounded-full bg-[rgb(var(--evry-muted)/0.22)]" />
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="h-9 w-20 rounded-full bg-[rgb(var(--evry-muted)/0.18)]" />
            <div className="h-9 w-20 rounded-full bg-[rgb(var(--evry-muted)/0.18)]" />
            <div className="h-9 w-24 rounded-full bg-[rgb(var(--evry-muted)/0.18)]" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
