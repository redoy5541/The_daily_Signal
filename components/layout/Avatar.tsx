'use client';

import Image from 'next/image';

type AvatarProps = {
  profilePreview: string | null;
  onClick: () => void;
  size?: 'sm' | 'md' | 'lg';
};

export function Avatar({ profilePreview, onClick, size = 'md' }: AvatarProps) {
  const sizeClass =
    size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';

  return (
    <button
      onClick={onClick}
      className={`${sizeClass} evry-story-ring overflow-hidden rounded-full p-[2px] text-xl font-black text-[rgb(var(--evry-text))]`}
    >
      <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--evry-surface-strong))]">
        {profilePreview ? (
          <Image
            src={profilePreview}
            alt="Profile"
            width={96}
            height={96}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : (
          'E'
        )}
      </span>
    </button>
  );
}
