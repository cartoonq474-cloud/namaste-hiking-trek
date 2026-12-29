import { next } from '@vercel/functions';

const API_ORIGIN = (process.env.NHT_API_ORIGIN || 'https://api.namastehikingtrek.com').replace(/\/+$/, '');

const STATIC_PREFIX_RE = /^\/(?:css|js|images|video|data|partials|Trek(?:\s|%20)Images|team(?:\s|%20)images)\//i;
const STATIC_EXT_RE = /\.(?:css|js|mjs|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|eot|mp4|webm|pdf|json|xml|txt|webmanifest)$/i;

export default async function proxy(request: Request): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return next();
  }

  const url = new URL(request.url);
  const { pathname } = url;

  if (STATIC_PREFIX_RE.test(pathname) || STATIC_EXT_RE.test(pathname)) {
    return next();
  }

  // Allow bypassing live CMS cache/SSR for debugging with ?static=1
  if (url.searchParams.get('static') === '1') {
    return next();
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const upstream = await fetch(
        `${API_ORIGIN}/live-html?path=${encodeURIComponent(pathname)}`,
        {
          method: 'GET',
          headers: { Accept: 'text/html' },
          signal: controller.signal,
        }
      );

      if (upstream.ok) {
        const html = await upstream.text();
        const entityHeader = upstream.headers.get('x-nht-cms-entity') || 'cms';
        return new Response(request.method === 'HEAD' ? null : html, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'public, max-age=0, s-maxage=10, stale-while-revalidate=60',
            'X-CMS-Rendered': 'live',
            'X-NHT-CMS-Entity': entityHeader,
          },
        });
      }
    } finally {
      clearTimeout(timeoutId);
    }
  } catch {
    // Fail open: fall back to static HTML on Vercel CDN if API is slow or unavailable
  }

  return next();
}
