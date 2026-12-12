import { expect, test } from "bun:test";
import worker from "./worker.js";

function fetchDemo(headers) {
  return worker.fetch(new Request("https://openright.ma2.dev/demo.mp4", { headers }), {
    ASSETS: { fetch: () => new Response("0123456789", { headers: { "Content-Type": "video/mp4" } }) },
  });
}

test("video range requests return precise partial responses", async () => {
  for (const [range, contentRange, body] of [
    ["0-1", "0-1", "01"], ["2-", "2-9", "23456789"], ["-3", "7-9", "789"], ["8-99", "8-9", "89"],
  ]) {
    const res = await fetchDemo({ Range: "bytes=" + range });
    expect(res.status).toBe(206);
    expect(res.headers.get("Content-Range")).toBe("bytes " + contentRange + "/10");
    expect(res.headers.get("Content-Type")).toBe("video/mp4");
    expect(res.headers.get("Content-Length")).toBe(String(body.length));
    expect(await res.text()).toBe(body);
  }
});

test("unsatisfiable ranges report the full length", async () => {
  const res = await fetchDemo({ Range: "bytes=10-" });
  expect(res.status).toBe(416);
  expect(res.headers.get("Content-Range")).toBe("bytes */10");
});

test("full and stale requests get the whole recording", async () => {
  for (const headers of [{}, { Range: "bytes=0-1", "If-Range": '"stale"' }]) {
    const res = await fetchDemo(headers);
    expect(res.status).toBe(200);
    expect(res.headers.get("Accept-Ranges")).toBe("bytes");
    expect(await res.text()).toBe("0123456789");
  }
});
