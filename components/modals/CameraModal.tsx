'use client';

import { AnimatePresence, motion } from 'framer-motion';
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
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050816]/80 px-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-full max-w-2xl overflow-hidden rounded-[32px] border border-white/10 bg-[#081025]/95 shadow-[0_35px_120px_rgba(8,18,37,0.45)]"
          >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4 ">
          <div>
            <h2 className="text-xl font-black">EVRY Camera</h2>
            <p className="text-xs text-slate-400 ">
              Take a photo or record a video pulse
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full border border-white/10 px-4 py-2 text-xs font-black transition hover:bg-white/10 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="bg-[#050816]">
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
                className="max-h-[70vh] min-h-[360px] w-full bg-[#050816] object-cover"
              />

              {isRecordingCamera && (
                <div className="absolute left-4 top-4 flex items-center gap-3 rounded-full bg-red-500 px-4 py-2 text-white shadow-2xl">
                  <div className="h-3 w-3 animate-pulse rounded-full bg-[#081022]" />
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
            className="rounded-full border border-white/10 px-4 py-3 text-xs font-black transition hover:bg-white/10 hover:text-white disabled:opacity-40"
          >
            Flip
          </button>

          <button
            onClick={onCapturePhoto}
            disabled={isRecordingCamera || Boolean(cameraError)}
            className="rounded-full bg-[#081022] px-6 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-1 disabled:opacity-40"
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
              className="rounded-full bg-[#050816] px-6 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-1 "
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
      </motion.div>
    </motion.div>
  ) : null}
    </AnimatePresence>
  );
}
