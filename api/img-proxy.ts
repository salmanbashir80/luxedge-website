// ============================================================================
// LUXEDGE — Image Proxy (CORS/ORB bypass)
//
// Proxies external product images (CJ Dropshipping CDN) through the worker
// so browsers can load them without CORS/ORB restrictions.
// Usage: /api/img-proxy?url=<encoded-image-url>
// ============================================================================

import type { IncomingMessage, ServerResponse } from 'node:http';
import { normalizeImageWidth } from '../src/lib/product-images';
const ALLOWED_HOSTS = [
  'cf.cjdropshipping.com',
  'oss-cf.cjdropshipping.com',
  'img.ltwebstatic.com',
  'ae01.alicdn.com',
];

const SAFE_IMAGE_MIME = /^image\/(?:jpeg|jpg|png|webp|gif|avif|bmp|apng)(?:\s*;|$)/i;

function isAllowed(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    if (u.port && u.port !== '443' && u.port !== '80') return false;
    return ALLOWED_HOSTS.some(h => u.hostname === h || u.hostname.endsWith('.' + h));
  } catch {
    return false;
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const target = url.searchParams.get('url');

  if (!target || !isAllowed(target)) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Missing or disallowed url parameter');
    return;
  }

  const width = normalizeImageWidth(url.searchParams.get('w'));

  const clientAccept = ((req.headers['accept'] as string) || '').toLowerCase();
  let negotiatedFormat: 'avif' | 'webp' | 'auto' = 'auto';
  if (clientAccept.includes('image/avif')) {
    negotiatedFormat = 'avif';
  } else if (clientAccept.includes('image/webp')) {
    negotiatedFormat = 'webp';
  }

  try {
    let currentUrl = target;
    let upstream: Response | null = null;
    for (let hop = 0; hop < 4; hop++) {
      upstream = await fetch(currentUrl, {
        cf: {
          image: {
            width: width,
            quality: 80,
            format: negotiatedFormat,
            fit: 'scale-down',
          },
        },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': (req.headers['accept'] as string) || 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
        },
        redirect: 'manual',
      } as any);
      if (upstream.status >= 300 && upstream.status < 400) {
        const loc = upstream.headers.get('location');
        if (!loc) break;
        const nextUrl = new URL(loc, currentUrl).toString();
        if (!isAllowed(nextUrl)) {
          res.writeHead(400, { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' });
          res.end('Disallowed redirect target');
          return;
        }
        currentUrl = nextUrl;
        continue;
      }
      break;
    }

    if (!upstream || !upstream.ok) {
      res.writeHead(upstream?.status || 502, { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' });
      res.end(`Upstream returned ${upstream?.status || 502}`);
      return;
    }

    const rawContentType = upstream.headers.get('content-type') || (negotiatedFormat === 'avif' ? 'image/avif' : negotiatedFormat === 'webp' ? 'image/webp' : 'image/jpeg');
    if (!SAFE_IMAGE_MIME.test(rawContentType.trim())) {
      res.writeHead(415, { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' });
      res.end('Unsupported media type');
      return;
    }
    const contentType = rawContentType.split(';')[0].trim();
    const cacheControl = upstream.headers.get('cache-control') || 'public, max-age=86400';
    const cfResized = upstream.headers.get('cf-resized');

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'Access-Control-Allow-Origin': '*',
      'Vary': 'Accept',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    };
    if (cfResized) {
      headers['cf-resized'] = cfResized;
    }

    res.writeHead(200, headers);

    const body = await upstream.arrayBuffer();
    res.end(Buffer.from(body));
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Image proxy error');
  }
}
