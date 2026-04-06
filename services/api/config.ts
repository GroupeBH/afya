const DEFAULT_API_URL = 'http://localhost:8080/api/v1';
const DEFAULT_TIMEOUT_MS = 10_000;

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '');
}

function parseTimeout(value: string | undefined) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_TIMEOUT_MS;
  }

  return parsed;
}

export const AFYA_API_BASE_URL = trimTrailingSlash(
  process.env.EXPO_PUBLIC_AFYA_API_URL?.trim() || DEFAULT_API_URL
);

export const AFYA_API_TIMEOUT_MS = parseTimeout(process.env.EXPO_PUBLIC_AFYA_API_TIMEOUT_MS);
