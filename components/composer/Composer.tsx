'use client';

import type { RefObject } from 'react';

import { RecordingStatus } from '@/components/composer/RecordingStatus';
import type { ComposerMode, MediaKind, Visibility } from '@/types/social';

type ComposerProps = {
  draft: string;
  mode: ComposerMode;
  visibility: Visibility;
  mediaPreview: string | null;
  mediaKind: MediaKind;
  loading: boolean;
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
};

export function Composer({
  draft,
  mode,
  visibility,
  mediaPreview,
  mediaKind,
  loading,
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
}: ComposerProps) {
  return (
    <div className="mb-7 rounded-[24px] border border-black/10 bg-white/80 p-7 shadow-2xl backdrop-blur-3xl dark:border-white/8 dark:bg-[#0b1020]/90">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-black">Create a pulse...</h2>

        {(draft || mediaPreview) && (
          <button
            onClick={onClear}
            className="rounded-full border border-red-500/30 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
          >
            ✕ Clear
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-6 border-b border-black/10 pb-4 dark:border-white/10">
        {[
          ['TEXT', '▣ Text'],
          ['MEDIA', '▧ Media'],
          ['VOICE', '♩ Voice'],
          ['MOOD', '☺ Mood'],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => onModeChange(key as ComposerMode)}
            className={`pb-3 text-sm font-black transition ${
              mode === key
                ? 'border-b-2 border-fuchsia-500 text-fuchsia-500 dark:text-white'
                : 'text-black/55 hover:text-black dark:text-white/55 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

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
            className="rounded-[20px] bg-black px-5 py-4 text-sm font-black text-white transition hover:-translate-y-1 dark:bg-white dark:text-black"
          >
            📷 Open EVRY Camera
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-[20px] border border-black/10 px-5 py-4 text-sm font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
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
              className="rounded-full bg-red-500 px-6 py-3 font-black text-white"
            >
              🎙 Start Live Recording
            </button>
          ) : (
            <button
              onClick={onStopVoice}
              className="rounded-full bg-black px-6 py-3 font-black text-white dark:bg-white dark:text-black"
            >
              ■ Stop Recording
            </button>
          )}
        </div>
      )}

      {isRecordingPost && (
        <RecordingStatus label="Recording Voice..." seconds={recordingSeconds} />
      )}

      <textarea
        value={draft}
        onChange={(e) => onDraftChange(e.target.value)}
        placeholder="What's on your mind?"
        className="mt-6 h-20 w-full resize-none bg-transparent text-lg outline-none placeholder:text-black/40 dark:placeholder:text-white/45"
      />

      {mediaPreview && (
        <div className="relative mt-5 overflow-hidden rounded-[20px] border border-black/10 dark:border-white/10">
          <button
            onClick={onClearMedia}
            className="absolute right-3 top-3 z-20 rounded-full bg-red-500 px-3 py-2 text-xs font-black text-white"
          >
            ✕
          </button>

          {mediaKind === 'VOICE' ? (
            <div className="bg-black/5 p-5 dark:bg-white/5">
              <audio src={mediaPreview} controls className="w-full" />
            </div>
          ) : mediaKind === 'VIDEO' ? (
            <video src={mediaPreview} controls className="max-h-[360px] w-full object-cover" />
          ) : (
            <img src={mediaPreview} alt="Preview" className="max-h-[360px] w-full object-cover" />
          )}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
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
                  ? 'bg-fuchsia-500 text-white'
                  : 'bg-black/5 text-black/60 hover:bg-black/10 dark:bg-white/5 dark:text-white/60 dark:hover:bg-white/10'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={onPublish}
          disabled={loading}
          className="rounded-[20px] bg-gradient-to-r from-fuchsia-500 to-blue-500 px-8 py-4 font-black text-white shadow-[0_0_30px_rgba(217,70,239,0.35)] transition hover:-translate-y-1 disabled:opacity-50"
        >
          {loading ? 'Publishing...' : '⚡ Publish Pulse'}
        </button>
      </div>
    </div>
  );
}
