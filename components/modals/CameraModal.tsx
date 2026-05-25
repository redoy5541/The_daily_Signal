'use client';

import type { RefObject } from 'react';

import { formatRecordingTime } from '@/lib/recording';

type CameraModalProps = {
  open: boolean;
  cameraError: string;
  isRecordingCamera: boolean;
  recordingSeconds: number;
  cameraVideoRef: RefObject<HTMLVideoElement | null>;
  onClose: () => void;
  onSwitchCamera: () => void;
  onCapturePhoto: () => void;
  onStartVideoRecording: () => void;
  onStopVideoRecording: () => void;
  onTryAgain: () => void;
};

export function CameraModal({
  open,
  cameraError,
  isRecordingCamera,
  recordingSeconds,
  cameraVideoRef,
  onClose,
  onSwitchCamera,
  onCapturePhoto,
  onStartVideoRecording,
  onStopVideoRecording,
  onTryAgain,
}: CameraModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-[24px] border border-white/10 bg-white shadow-2xl dark:bg-[#0b1020]">
        <div className="flex items-center justify-between gap-3 border-b border-black/10 p-4 dark:border-white/10">
          <div>
            <h2 className="text-xl font-black">EVRY Camera</h2>
            <p className="text-xs text-black/50 dark:text-white/50">
              Take a photo or record a video pulse
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full border border-black/10 px-4 py-2 text-xs font-black transition hover:bg-black hover:text-white dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            Close
          </button>
        </div>

        <div className="bg-black">
          {cameraError ? (
            <div className="flex min-h-[360px] items-center justify-center p-8 text-center text-white">
              <p className="max-w-sm text-sm font-semibold leading-relaxed">
                {cameraError}
              </p>
            </div>
          ) : (
            <div className="relative">
              <video
                ref={cameraVideoRef}
                autoPlay
                muted
                playsInline
                className="max-h-[70vh] min-h-[360px] w-full bg-black object-cover"
              />

              {isRecordingCamera && (
                <div className="absolute left-4 top-4 flex items-center gap-3 rounded-full bg-red-500 px-4 py-2 text-white shadow-2xl">
                  <div className="h-3 w-3 animate-pulse rounded-full bg-white" />
                  <p className="text-sm font-black">
                    REC {formatRecordingTime(recordingSeconds)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 p-4">
          <button
            onClick={onSwitchCamera}
            disabled={isRecordingCamera || Boolean(cameraError)}
            className="rounded-full border border-black/10 px-4 py-3 text-xs font-black transition hover:bg-black hover:text-white disabled:opacity-40 dark:border-white/10 dark:hover:bg-white dark:hover:text-black"
          >
            Flip
          </button>

          <button
            onClick={onCapturePhoto}
            disabled={isRecordingCamera || Boolean(cameraError)}
            className="rounded-full bg-white px-6 py-3 text-sm font-black text-black shadow-lg transition hover:-translate-y-1 disabled:opacity-40"
          >
            Take Photo
          </button>

          {!isRecordingCamera ? (
            <button
              onClick={onStartVideoRecording}
              disabled={Boolean(cameraError)}
              className="rounded-full bg-red-500 px-6 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-1 disabled:opacity-40"
            >
              Record Video
            </button>
          ) : (
            <button
              onClick={onStopVideoRecording}
              className="rounded-full bg-black px-6 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-1 dark:bg-white dark:text-black"
            >
              Stop Video
            </button>
          )}

          {cameraError && (
            <button
              onClick={onTryAgain}
              className="rounded-full bg-fuchsia-500 px-6 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-1"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
