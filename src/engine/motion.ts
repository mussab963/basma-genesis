// Encode independent VP8 frames at fixed timestamps. Rendering may take longer
// than real time on software WebGL, but playback speed remains constant.
export function webmTrack(w: number, h: number, fps: number, total: number) {
  const str = (t: string) => new TextEncoder().encode(t);
  function uint(n: number) {
    let arr = [];
    do {
      arr.unshift(n % 256);
      n = Math.floor(n / 256);
    } while (n);
    return Uint8Array.from(arr);
  }
  function field(id: number, v: string | number | Blob | Uint8Array) {
    let body =
      typeof v === "string" ? str(v) : typeof v === "number" ? uint(v) : v;
    let n = body instanceof Blob ? body.size : body.length,
      bytes = 1;
    while (n >= 2 ** (bytes * 7) - 1) bytes++;
    return new Blob([uint(id), uint(n + 2 ** (7 * bytes)), body]);
  }
  const seq = (id: number, ...parts: Blob[]) => field(id, new Blob(parts));
  let header = seq(
    0x1a45dfa3,
    field(0x4286, 1),
    field(0x42f7, 1),
    field(0x42f2, 4),
    field(0x42f3, 8),
    field(0x4282, "webm"),
    field(0x4287, 2),
    field(0x4285, 2),
  );
  const length = new DataView(new ArrayBuffer(8));
  length.setFloat64(0, (1000 * total) / fps);
  let info = seq(
    0x1549a966,
    field(0x2ad7b1, 1000000),
    field(0x4d80, "BASMA"),
    field(0x5741, "BASMA"),
    field(0x4489, new Uint8Array(length.buffer)),
  );
  let tracks = seq(
    0x1654ae6b,
    seq(
      0xae,
      field(0xd7, 1),
      field(0x73c5, 1),
      field(0x83, 1),
      field(0x86, "V_VP8"),
      field(0x23e383, Math.round(1e9 / fps)),
      seq(0xe0, field(0xb0, w), field(0xba, h)),
    ),
  );
  let blocks: Blob[] = [],
    cluster: Blob[] = [],
    base = 0;
  function flush() {
    if (cluster.length)
      blocks.push(seq(0x1f43b675, field(0xe7, base), ...cluster));
    cluster = [];
  }
  return {
    async add(canvas: HTMLCanvasElement, i: number) {
      let b = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, "image/webp", 0.91),
      );
      if (!b) throw Error("Encoding failed");
      let arr = new Uint8Array(await b.arrayBuffer()),
        v = new DataView(arr.buffer);
      let j = 12;
      while (j + 8 < arr.length && v.getUint32(j) !== 0x56503820) {
        j += 8 + v.getUint32(j + 4, true);
        j += j % 2;
      }
      if (j + 8 >= arr.length) throw Error("VP8 frame unavailable");
      let now = Math.round((1000 * i) / fps);
      if (now - base >= 2000) {
        flush();
        base = now;
      }
      let x = now - base;
      cluster.push(
        field(
          0xa3,
          new Blob([
            Uint8Array.of(129, x >> 8, x & 255, 128),
            arr.subarray(j + 8, j + 8 + v.getUint32(j + 4, true)),
          ]),
        ),
      );
    },
    finish() {
      flush();
      return new Blob([header, seq(0x18538067, info, tracks, ...blocks)], {
        type: "video/webm",
      });
    },
  };
}
