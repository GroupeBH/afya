import type { NetworkInterface, ResponseHeaders } from 'redux-query';

import { AFYA_API_BASE_URL, AFYA_API_TIMEOUT_MS } from '@/services/api/config';

function toAbsoluteUrl(url: string) {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${AFYA_API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

function toHeadersObject(headers: Headers): ResponseHeaders {
  const responseHeaders: ResponseHeaders = {};
  headers.forEach((value, key) => {
    responseHeaders[key] = value;
  });

  return responseHeaders;
}

function serializeBody(body: unknown) {
  if (body === undefined || body === null) {
    return undefined;
  }

  return typeof body === 'string' ? body : JSON.stringify(body);
}

function parseResponseBody(text: string) {
  if (!text.trim()) {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const afyaNetworkInterface: NetworkInterface = (url, method, options) => {
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  return {
    abort() {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      controller.abort();
    },
    async execute(callback) {
      timeoutId = setTimeout(() => controller.abort(), AFYA_API_TIMEOUT_MS);

      try {
        const response = await fetch(toAbsoluteUrl(url), {
          method,
          headers: {
            Accept: 'application/json',
            ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
            ...(options.headers ?? {}),
          },
          body: serializeBody(options.body),
          credentials: options.credentials,
          signal: controller.signal,
        });

        const text = await response.text();

        callback(
          null,
          response.status,
          parseResponseBody(text),
          text,
          toHeadersObject(response.headers)
        );
      } catch (error) {
        callback(error, 0, undefined, undefined, undefined);
      } finally {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      }
    },
  };
};
