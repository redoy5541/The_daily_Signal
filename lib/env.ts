type PublicEnv = {
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
};

type ServerEnv = PublicEnv & {
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_STORAGE_BUCKET: string;
};

function readEnv(name: keyof ServerEnv, fallback = '') {
  return process.env[name] || fallback;
}

function isPlaceholder(value: string) {
  const normalized = value.toLowerCase();

  return (
    normalized.includes('placeholder') ||
    normalized.includes('your_') ||
    normalized.includes('your-project') ||
    normalized.includes('your_project')
  );
}

export const env = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export function getPublicEnv(): PublicEnv {
  return {
    NEXT_PUBLIC_SUPABASE_URL: env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getServerEnv(): ServerEnv {
  const publicEnv = getPublicEnv();

  return {
    ...publicEnv,
    SUPABASE_SERVICE_ROLE_KEY: readEnv('SUPABASE_SERVICE_ROLE_KEY'),
    SUPABASE_STORAGE_BUCKET: readEnv('SUPABASE_STORAGE_BUCKET', 'evry-media'),
  };
}

export function assertSupabaseEnv() {
  const env = getServerEnv();
  const missing = Object.entries(env)
    .filter(([key, value]) => {
      if (key === 'SUPABASE_STORAGE_BUCKET') return !value;
      return !value || isPlaceholder(value);
    })
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing Supabase environment variables: ${missing.join(', ')}`);
  }

  return env;
}

export function isSupabaseConfigured(publicEnv = getPublicEnv()) {
  const hasUrl =
    publicEnv.NEXT_PUBLIC_SUPABASE_URL.startsWith('https://') &&
    !isPlaceholder(publicEnv.NEXT_PUBLIC_SUPABASE_URL);
  const hasAnonKey =
    publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 20 &&
    !isPlaceholder(publicEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  return hasUrl && hasAnonKey;
}

export function warnMissingSupabaseEnv() {
  if (process.env.NODE_ENV !== 'production') {
    console.error(
      'Supabase public environment variables are not configured. Supabase features are disabled until NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local.'
    );
  }
}
