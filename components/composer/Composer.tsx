'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { RefObject } from 'react';

import { Avatar } from '@/components/layout/Avatar';
import { RecordingStatus } from '@/components/composer/RecordingStatus';
import { evryTheme } from '@/lib/theme';
import type { ComposerMode, MediaKind, Visibility } from '@/types/social';

type ComposerProps = {
  draft: string;
  mode: ComposerMode;
  visibility: Visibility;
  mediaPreview: string | null;
  mediaKind: MediaKind;
  profilePreview: string | null;
  loading: boolean;
  uploadingMedia: boolean;
  isRecordingPost: boolean;
  recordingSeconds: number;
  fileInputRef: RefObject<HTMLInputElement | null>;
  editFileInputRef: RefObject<HTMLInputElement | null>;
  onDraftChange: (value: string) => void;
  onModeChange: (mode: ComposerMode) => void;
  onVisibilityChange: (visibility: Visibility) => void;
  onFileChange: (file: File | undefined) => void;
  onEditFileChange: (file: File | undefined) => void;
  onOpenCamera: () => void;
  onStartVoice: () => void;
  onStopVoice: () => void;
  onClear: () => void;
  onClearMedia: () => void;
  onPublish: () => void;
  onProfilePhotoClick: () => void;
};

export function Composer({
  draft,
  mode,
  visibility,
  mediaPreview,
  mediaKind,
  profilePreview,
  loading,
  uploadingMedia,
  isRecordingPost,
  recordingSeconds,
  fileInputRef,
  editFileInputRef,
  onDraftChange,
  onModeChange,
  onVisibilityChange,
  onFileChange,
  onEditFileChange,
  onOpenCamera,
  onStartVoice,
  onStopVoice,
  onClear,
  onClearMedia,
  onPublish,
  onProfilePhotoClick,
}: ComposerProps) {
  const [emojiOpen, setEmojiOpen] = useState(false);
  const emojis = ['✨', '🔥', '💙', '🎧', '📸', '🚀', '🌙', '⚡'];

  return (
    <div className="mb-4 rounded-[24px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] p-4 shadow-[var(--evry-glow-soft)] backdrop-blur-xl transition-all duration-200">
      <div className="mb-3 flex items-center gap-3">
        <Avatar
          profilePreview={profilePreview}
          onClick={onProfilePhotoClick}
          size="sm"
        />
        <textarea
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder="What's on your mind?"
          className="h-11 min-w-0 flex-1 resize-none rounded-2xl border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] px-4 py-3 text-sm font-semibold text-[rgb(var(--evry-text))] outline-none placeholder:text-[rgb(var(--evry-muted))]"
        />
        {(draft || mediaPreview) && (
          <button
            onClick={onClear}
            className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
          >
            ✕ Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-white/55">
        {[
          ['MEDIA', 'Media', 'MEDIA'],
          ['GIF', 'GIF', 'MOOD'],
          ['POLL', 'Poll', 'MOOD'],
          ['VIBE', 'Vibe', 'TEXT'],
          ['LIVE', 'Live', 'VOICE'],
        ].map(([key, label, nextMode]) => (
          <button
            key={key}
            onClick={() => onModeChange(nextMode as ComposerMode)}
            className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
              mode === nextMode
                ? 'border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-200 shadow-[0_0_18px_rgba(217,70,239,0.25)]'
                : 'border-white/10 bg-white/[0.03] text-white/60 hover:border-cyan-400/30 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setEmojiOpen((value) => !value)}
          className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-white/60 transition hover:border-cyan-400/30 hover:text-white"
        >
          Emoji
        </button>
      </div>

      {emojiOpen && (
        <div className="mt-3 flex flex-wrap gap-2 rounded-[18px] border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-input))] p-3">
          {emojis.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                onDraftChange(`${draft}${draft ? ' ' : ''}${emoji}`);
                setEmojiOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgb(var(--evry-border))] bg-[rgb(var(--evry-surface))] text-lg transition hover:scale-105"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {uploadingMedia && (
        <div className="mt-3 rounded-full border border-cyan-300/20 bg-cyan-500/5 px-4 py-2 text-sm font-black uppercase tracking-[0.25em] text-cyan-200">
          Uploading media…
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => onFileChange(e.target.files?.[0])}
      />
      <input
        ref={editFileInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => onEditFileChange(e.target.files?.[0])}
      />

      {mode === 'MEDIA' && !mediaPreview && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            onClick={onOpenCamera}
            className={`${evryTheme.neonButton} rounded-[20px] px-5 py-4 text-sm font-black`}
          >
            📷 Open EVRY Camera
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className={`${evryTheme.pill} rounded-[20px] px-5 py-4 text-sm font-black`}
          >
            ▧ Upload from device
          </button>
        </div>
      )}

      {mode === 'VOICE' && (
        <div className="mt-5">
          {!isRecordingPost ? (
            <button
              onClick={onStartVoice}
              className="rounded-full bg-red-500 px-6 py-3 font-black text-white shadow-[0_0_24px_rgb(239_68_68/0.25)]"
            >
              🎙 Start Live Recording
            </button>
          ) : (
            <button
              onClick={onStopVoice}
              className={`${evryTheme.neonButton} px-6 py-3 font-black`}
            >
              ■ Stop Recording
            </button>
          )}
        </div>
      )}

      {isRecordingPost && (
        <RecordingStatus label="Recording Voice..." seconds={recordingSeconds} />
      )}

      {mediaPreview && (
        <div className="relative mt-5 overflow-hidden rounded-[24px] border border-[rgb(var(--evry-border))]">
          <button
            onClick={onClearMedia}
            className="absolute right-3 top-3 z-20 rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
          >
            ✕
          </button>

          {mediaKind === 'VOICE' ? (
            <div className="bg-white/5 p-5">
              <audio src={mediaPreview} controls className="w-full" />
            </div>
          ) : mediaKind === 'VIDEO' ? (
            <video src={mediaPreview} controls className="max-h-[360px] w-full object-cover" />
          ) : (
            <Image
              src={mediaPreview}
              alt="Preview"
              width={960}
              height={540}
              unoptimized
              className="max-h-[360px] w-full object-cover"
            />
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3 text-sm font-bold">
          {[
            ['EVERYONE', '◎ Everyone'],
            ['FRIENDS', '◉ Friends'],
            ['ONLY_ME', '◌ Myself'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => onVisibilityChange(key as Visibility)}
              className={`rounded-full px-4 py-2 transition ${
                visibility === key
                  ? 'bg-gradient-to-r from-cyan-400 to-fuchsia-500 text-white shadow-[0_0_20px_rgb(34_211_238/0.2)]'
                  : 'bg-white/[0.04] text-slate-400 hover:bg-cyan-400/10 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={onPublish}
          disabled={loading || uploadingMedia}
          className="min-w-28 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 font-semibold text-white shadow-[0_0_22px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          {loading ? 'Posting...' : uploadingMedia ? 'Uploading...' : 'Post'}
        </button>
      </div>
    </div>
  );
}
