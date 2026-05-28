import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'audio/webm',
  'audio/mpeg',
]);

export function validateMediaUpload(file: File) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Unsupported media type.');
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Media must be 25MB or smaller.');
  }
}

export async function uploadEvryMedia(file: File, userId: string, bucket = 'evry-media') {
  validateMediaUpload(file);

  const supabase = createSupabaseBrowserClient();
  const extension = file.name.split('.').pop() || 'bin';
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return {
    path,
    url: data.publicUrl,
  };
}
