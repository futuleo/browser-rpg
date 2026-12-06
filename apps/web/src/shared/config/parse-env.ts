export interface WebEnv {
  apiBaseUrl: string;
}

function readValue(
  source: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const value = source[key] === undefined ? fallback : source[key];
  if (typeof value !== 'string' || value.length === 0 || /\s|\\/.test(value)) {
    throw new Error(`Invalid ${key}: expected a nonempty URL without whitespace`);
  }
  return value;
}

function readHttpUrl(value: string, key: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Invalid ${key}: expected an absolute HTTP(S) URL`);
  }
  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(`Invalid ${key}: HTTP(S) URL must not contain credentials, query or fragment`);
  }
  return url;
}

export function readWebEnv(source: Record<string, unknown>): WebEnv {
  const value = readValue(source, 'VITE_API_BASE_URL', '/api');
  if (value.startsWith('/') && !value.startsWith('//')) {
    const path = new URL(value, 'http://localhost').pathname.replace(/\/+$/, '');
    if (!path || value.includes('?') || value.includes('#')) {
      throw new Error('Invalid VITE_API_BASE_URL: expected a non-root path without query or fragment');
    }
    return { apiBaseUrl: path };
  }
  const url = readHttpUrl(value, 'VITE_API_BASE_URL');
  return { apiBaseUrl: url.href.replace(/\/+$/, '') };
}

export function readProxyEnv(source: Record<string, unknown>): {
  apiProxyTarget: string;
} {
  const value = readValue(source, 'API_PROXY_TARGET', 'http://127.0.0.1:3000');
  return { apiProxyTarget: readHttpUrl(value, 'API_PROXY_TARGET').href.replace(/\/+$/, '') };
}
