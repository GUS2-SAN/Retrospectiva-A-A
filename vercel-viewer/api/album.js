import { open } from 'node:fs/promises';
import { join } from 'node:path';
import { createDecipheriv, scrypt } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
const headers = {
  'Cache-Control': 'private, no-store, max-age=0',
  'CDN-Cache-Control': 'no-store',
  'Vercel-CDN-Cache-Control': 'no-store',
  'Vary': 'Authorization',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer'
};

function challenge() {
  return new Response('Acesso protegido.', {status: 401, headers: {
    ...headers, 'WWW-Authenticate': 'Basic realm="A+A Recap", charset="UTF-8"'
  }});
}

async function serve(request) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, {status: 405, headers: {...headers, Allow: 'GET, HEAD'}});
  }
  const auth = request.headers.get('authorization') || '';
  if (auth.length > 1024 || !/^Basic [a-z0-9+/]+=*$/i.test(auth)) return challenge();
  const credentials = Buffer.from(auth.slice(6), 'base64').toString('utf8');
  if (!credentials.startsWith('amor:') || credentials.length <= 5) return challenge();

  // The authenticated header wraps a random content key. Reject invalid logins
  // before reading the large encrypted album or returning any response bytes.
  const file = await open(join(process.cwd(), 'private', 'album.bin'), 'r');
  try {
    const head = Buffer.alloc(96);
    if ((await file.read(head, 0, head.length, 0)).bytesRead !== head.length ||
        head.toString('ascii', 0, 4) !== 'AAR1') throw Error('Invalid album');
    const key = await derive(credentials.slice(5), head.subarray(4, 20), 32,
      {N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024});
    const unlock = createDecipheriv('aes-256-gcm', key, head.subarray(20, 32));
    unlock.setAuthTag(head.subarray(32, 48));
    const dataKey = unlock.update(head.subarray(48, 80));
    try { unlock.final(); } catch { return challenge(); }
    const responseHeaders = {...headers, 'Content-Type': 'text/html; charset=utf-8'};
    if (request.method === 'HEAD') return new Response(null, {headers: responseHeaders});
    const bytes = await file.readFile();
    const decrypt = createDecipheriv('aes-256-gcm', dataKey, head.subarray(80, 92));
    decrypt.setAuthTag(bytes.subarray(96, 112));
    const html = decrypt.update(bytes.subarray(112));
    decrypt.final();
    let offset = 0;
    const stream = new ReadableStream({
      pull(controller) {
        const chunk = html.subarray(offset, offset + 65536);
        offset += chunk.length;
        controller.enqueue(chunk);
        if (offset === html.length) controller.close();
      }
    });
    return new Response(stream, {headers: responseHeaders});
  } finally { await file.close(); }
}

export default {
  async fetch(request) {
    try { return await serve(request); }
    catch { return new Response('Álbum indisponível.', {status: 503, headers}); }
  }
};
