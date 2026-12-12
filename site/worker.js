// The static asset service can return a full 200 for a Range request. Browsers
// then disable seeking. Only the small demo is routed through this handler.
export default {
  async fetch(request, env) {
    const asset = await env.ASSETS.fetch(request);
    if (new URL(request.url).pathname !== "/demo.mp4" || asset.status !== 200) return asset;

    const headers = new Headers(asset.headers);
    headers.set("Accept-Ranges", "bytes");
    const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range") ?? "");
    const validator = request.headers.get("If-Range");
    if (request.method !== "GET" || !range || (!range[1] && !range[2]) ||
        (validator && validator !== headers.get("ETag"))) {
      return new Response(asset.body, { headers });
    }

    const movie = await asset.arrayBuffer();
    const length = movie.byteLength;
    const start = range[1] ? Number(range[1]) : Math.max(0, length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), length - 1) : length - 1;
    if (start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + length } });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${length}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(movie.slice(start, end + 1), { status: 206, headers });
  },
};
