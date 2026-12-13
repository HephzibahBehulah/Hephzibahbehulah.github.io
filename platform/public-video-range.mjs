import {publicVideoSizes} from './public-video-sizes.mjs';
const campaignVideo = /^\/assets\/film-campaigns\/[^/]+\.mp4$/;
function matchesCampaign(request) {
  const url = new URL(request.url);
  return ['hephzibahbehulah.com', 'www.hephzibahbehulah.com'].includes(url.hostname) &&
    campaignVideo.test(url.pathname) && !/adigunspice/i.test(url.pathname) && ['GET', 'HEAD'].includes(request.method);
}
export function publicVideoRequest(request) {
  if (!matchesCampaign(request)) return request;
  const headers = new Headers(request.headers);
  headers.set('accept-encoding', 'identity');
  return new Request(request, {headers});
}

// The asset binding may return a complete representation for a Range request.
// Keep video seeking usable without buffering the complete film in the Worker.
export function publicVideoRange(request, response, videoSizes = publicVideoSizes) {
  const url = new URL(request.url);
  if (!matchesCampaign(request) ||
      response.status !== 200 || !/^video\/mp4(?:;|$)/i.test(response.headers.get('content-type') || '') ||
      !/^(?:identity)?$/i.test(response.headers.get('content-encoding') || '')) return response;
  const rawLength = response.headers.get('content-length');
  const total = /^\d+$/.test(rawLength || '') ? Number(rawLength) : videoSizes[url.pathname];
  if (!Number.isSafeInteger(total) || total < 1) return response;
  const headers = new Headers(response.headers);
  headers.set('accept-ranges', 'bytes');
  headers.set('content-length', String(total));
  const full = () => new Response(response.body, {status: response.status, statusText: response.statusText, headers});
  if (request.method !== 'GET' || !request.headers.has('range')) return full();
  const ifRange = request.headers.get('if-range');
  if (ifRange) {
    const etag = response.headers.get('etag');
    const modified = response.headers.get('last-modified');
    const requestedDate = Date.parse(ifRange);
    const modifiedDate = Date.parse(modified || '');
    const matches = ifRange.startsWith('"') ? etag === ifRange && !etag.startsWith('W/') :
      !ifRange.startsWith('W/') && Number.isFinite(requestedDate) && Number.isFinite(modifiedDate) && modifiedDate === requestedDate;
    if (!matches) return full();
  }
  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range').trim());
  // Multipart and malformed ranges may be ignored rather than fabricated.
  if (!match || (!match[1] && !match[2])) return full();
  const first = match[1] ? Number(match[1]) : null;
  const last = match[2] ? Number(match[2]) : null;
  if ((first !== null && !Number.isSafeInteger(first)) || (last !== null && !Number.isSafeInteger(last))) return full();
  let start, end;
  if (first === null) { start = Math.max(0, total - last); end = total - 1; }
  else { start = first; end = last === null ? total - 1 : Math.min(last, total - 1); }
  if (start >= total || start > end || (first === null && last === 0)) {
    response.body?.cancel().catch(() => {});
    headers.set('content-range', `bytes */${total}`);
    headers.set('content-length', '0');
    return new Response(null, {status: 416, headers});
  }
  if (!response.body) return full();
  headers.set('content-range', `bytes ${start}-${end}/${total}`);
  headers.set('content-length', String(end - start + 1));
  headers.delete('content-md5');
  headers.delete('digest');
  const reader = response.body.getReader();
  let offset = 0;
  const body = new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          const {done, value} = await reader.read();
          if (done) { controller.error(new Error('Video asset ended before its declared byte range')); return; }
          const chunkStart = offset; offset += value.byteLength;
          if (offset <= start) continue;
          const slice = value.subarray(Math.max(0, start - chunkStart), Math.min(value.byteLength, end + 1 - chunkStart));
          if (slice.byteLength) controller.enqueue(slice);
          if (offset > end) { await reader.cancel().catch(() => {}); controller.close(); }
          return;
        }
      } catch (error) { controller.error(error); await reader.cancel().catch(() => {}); }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
  return new Response(body, {status: 206, headers});
}
