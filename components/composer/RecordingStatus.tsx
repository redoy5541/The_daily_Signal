import { formatRecordingTime } from '@/lib/recording';

type RecordingStatusProps = {
  label: string;
  seconds: number;
};

export function RecordingStatus({ label, seconds }: RecordingStatusProps) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-500">
      <div className="h-4 w-4 animate-pulse rounded-full bg-red-500" />
      <p className="font-black">{label}</p>
      <p className="ml-auto font-black">{formatRecordingTime(seconds)}</p>
    </div>
  );
}
