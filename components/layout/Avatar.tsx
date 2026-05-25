'use client';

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
      className={`${sizeClass} overflow-hidden rounded-full border border-fuchsia-500 bg-white text-xl font-black text-black dark:bg-[#101322] dark:text-white`}
    >
      {profilePreview ? (
        <img src={profilePreview} alt="Profile" className="h-full w-full object-cover" />
      ) : (
        'E'
      )}
    </button>
  );
}
