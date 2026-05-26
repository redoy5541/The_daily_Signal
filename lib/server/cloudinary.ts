const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'audio/webm',
  'audio/mpeg',
  'audio/mp4',
]);

export type CloudinaryResourceType = 'image' | 'video' | 'raw';

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    return null;
  }

  return {
    cloudName,
    uploadPreset,
  };
}

export function validateUploadInput(file: Blob | string) {
  if (typeof file === 'string') {
    if (!file.startsWith('data:')) {
      throw new Error('Invalid data URL');
    }

    const [metadata, payload] = file.split(',');
    const mimeType = metadata.match(/data:(.*?);base64/)?.[1] || 'application/octet-stream';
    const size = Math.ceil((file.length * 3) / 4);

    if (!allowedMimeTypes.has(mimeType)) {
      throw new Error('Unsupported upload type');
    }

    if (size > MAX_UPLOAD_BYTES) {
      throw new Error('Upload is too large');
    }

    const bytes = Buffer.from(payload || '', 'base64');
    const blob = new Blob([bytes], { type: mimeType });

    return { blob, mimeType, size };
  }

  const size = file.size;
  const mimeType = file.type || 'application/octet-stream';

  if (!allowedMimeTypes.has(mimeType)) {
    throw new Error('Unsupported upload type');
  }

  if (size > MAX_UPLOAD_BYTES) {
    throw new Error('Upload is too large');
  }

  return { blob: file, mimeType, size };
}

export async function uploadToCloudinary(
  file: Blob | string,
  resourceType: CloudinaryResourceType,
  folder: string
) {
  const config = getCloudinaryConfig();

  if (!config) {
    throw new Error('Cloudinary environment variables are missing');
  }

  const { blob } = validateUploadInput(file);
  const formData = new FormData();
  formData.append('file', blob);
  formData.append('upload_preset', config.uploadPreset);
  formData.append('folder', folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudName}/${resourceType}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const json = await response.json().catch(() => null);
    throw new Error(json?.error?.message || 'Cloudinary upload failed');
  }

  const upload = await response.json();

  if (!upload?.secure_url) {
    throw new Error('Cloudinary upload did not return a secure URL');
  }

  return upload.secure_url as string;
}
