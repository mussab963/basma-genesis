export type Point = [number, number];
export interface Recipe {
  v: number;
  k: number;
  d: number;
  e: number;
  r: number;
  j: number;
  orb: Point[];
  p: number;
  f: number;
  l: number;
  s: Point[];
  pair?: [Recipe, Recipe];
}
export interface Design {
  a: Recipe;
  n: string;
}
export interface Saved extends Design {
  id: string;
  title: string;
  date: number;
}
export interface Draft extends Design {
  step: number;
  answered: boolean[];
  fix: number;
}
export const artTitle = (a: Recipe) =>
  a.pair ? "ملتقى بصمتين" : TIT[family(a)];
export const PI = Math.PI,
  TAU = 2 * PI,
  { sin, cos, abs, hypot } = Math,
  orange = "#ff620d",
  white = "#f5f5f3";
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(v, b)),
  ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  pct = (a: number, b: number, v: number) => ease((v - a) / (b - a)),
  two = (x: number) => String(x).padStart(2, "0"),
  round = (x: number) => +x.toFixed(3),
  copy = <T>(o: T): T => JSON.parse(JSON.stringify(o));
export function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return h >>> 0;
}
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export const FAM = [
  "النجم المنصهر",
  "النبض",
  "المدار الصامت",
  "التوازن",
  "الشظايا",
  "التدفق",
  "الإعصار",
  "الكسوف",
  "المتاهة",
  "اللانهاية",
  "الفراغ",
  "البلورة",
];
export const TIT = [
  "شرارة البدايات",
  "منصت الموج",
  "رفيق المدار",
  "حارس التوازن",
  "المستكشف الشغوف",
  "عابر التيارات",
  "صانع الريح",
  "ظلّ الشمس",
  "رسّام المسارات",
  "نسيج الذاكرة",
  "معماريّ الفراغ",
  "جامع الضوء",
];
export const EN = [
  "MOLTEN STAR",
  "PULSE",
  "SILENT ORBIT",
  "EQUILIBRIUM",
  "FRAGMENTS",
  "FLOW",
  "VORTEX",
  "ECLIPSE",
  "LABYRINTH",
  "INFINITY",
  "VOID",
  "CRYSTAL",
];
export const qs = [
  "أمامك ثلاثة أبواب، أيّها تختار؟",
  "لو احتفظت بعنصر واحد داخلك، ماذا تختار؟",
  "لكل إنسان إيقاعه الخاص.",
  "كم من المسافة تحتاج لتكون أنت؟",
  "كيف تحبّ أن تصل؟",
  "ماذا تفعل بما تبقّى؟",
  "ماذا ستترك خلفك؟",
  "ارسم خطّاً واحداً يشبهك.",
];
export const pre = [
  "تستيقظ في مكان لم تره من قبل.",
  "اختر العنصر الذي يشبه حركتك.",
  "اضغط ستّ مرات بالإيقاع الذي تشعر به.",
  "في كونٍ مليء بالآخرين…",
  "أمامك طريقان للوصول إلى المكان نفسه.",
  "حتى أكثر الأشياء صلابةً قد تنكسر.",
  "لو اختفى كلّ ما يخصّك، وبإمكانك ترك شيء واحد…",
  "لا تفكّر. دع يدك تختار المسار.",
];
export const topics = [
    "المجهول",
    "العنصر",
    "الإيقاع",
    "المدار",
    "القرار",
    "الشرخ",
    "الأثر",
    "التوقيع",
  ],
  eng = [
    "THE UNKNOWN",
    "ENERGY",
    "RHYTHM",
    "THE ORBIT",
    "THE PATH",
    "THE FRACTURE",
    "LEGACY",
    "SIGNATURE",
  ];
export const keys = ["d", "e", "r", "orb", "p", "f", "l", "s"] as const;
export const options = [
  [
    ["باب زجاجي", "ترى كلّ شيء خلفه."],
    ["باب أسود", "لا تعرف ما الذي ينتظرك."],
    ["باب قديم", "يحمل آثار أشخاص سبقوك."],
  ],
  [
    ["النار", "قوّة تتحرّك باستمرار."],
    ["الماء", "قدرة على التكيّف والتشكّل."],
    ["الهواء", "حرية لا تعرف الحدود."],
    ["الأرض", "ثبات يصعب تغييره."],
  ],
  [
    ["هادئ", 0.65, 0.04],
    ["منتظم", 1, 0.01],
    ["متسارع", 2, 0.12],
    ["متغيّر", 1.25, 0.52],
  ],
  [],
  [],
  [
    ["أُعيده كما كان", "بعض الأشياء تستحق أن تعود كما عرفناها."],
    ["أملأ الشقوق بالضوء", "ربما يكون الكسر هو المكان الذي يدخل منه الضوء."],
    ["أصنع منه شيئاً جديداً", "لا شيء يُلزمنا بالعودة إلى ما كنّا عليه."],
    ["أتركه حرّاً", "بعض الأشياء تكتمل حين نسمح لها بالرحيل."],
  ],
  [
    ["فكرة", "تستطيع تغيير شيء في العالم."],
    ["ذكرى", "تبقى في قلب شخص تحبّه."],
    ["إنجاز", "يحمل اسمك لسنوات."],
    ["أثر", "لا يعرف أحد أنك صاحبه."],
  ],
  [],
] as const;
export const presetOrbit = (v = 0): Point[] =>
  Array.from({ length: 5 }, (_, i) => {
    let a = (i * TAU) / 5 - PI / 2,
      d = [0.68, 0.38, 0.87, 0.82][v];
    if (v == 3 && i == 1) d = 0.19;
    return [round(cos(a) * d), round(sin(a) * d)];
  });
export function stroke(v = 0): Point[] {
  return Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    return v === 0
      ? [round(t * 1.6 - 0.8), round(0.52 * sin(t * TAU * 1.45))]
      : v === 1
        ? [round(0.75 * cos(t * TAU)), round(0.44 * sin(t * TAU * 2))]
        : [
            round(0.86 * t * cos(t * TAU * 2)),
            round(0.86 * t * sin(t * TAU * 2)),
          ];
  });
}
export function resample(pts: Point[]): Point[] {
  let dist = [0];
  for (let i = 1; i < pts.length; i++)
    dist.push(
      dist[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  if (dist.at(-1)! < 0.2) return [];
  let j = 1;
  return Array.from({ length: 32 }, (_, i) => {
    const d = (dist.at(-1)! * i) / 31;
    while (j < dist.length - 1 && dist[j] < d) j++;
    let t = (d - dist[j - 1]) / (dist[j] - dist[j - 1] || 1);
    return pts[j].map((v, k) =>
      round(v * t + pts[j - 1][k] * (1 - t)),
    ) as Point;
  });
}
export function measure(taps: number[]) {
  let a = taps.slice(1).map((v, i) => clamp(v - taps[i], 65, 5500)),
    m = a.reduce((s, v) => s + v, 0) / a.length;
  return {
    r: round(clamp(1000 / m, 0.4, 3)),
    j: round(
      clamp(Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length) / m),
    ),
  };
}
export const fresh = (): Recipe => ({
    v: 2,
    k: 0,
    d: 0,
    e: 0,
    r: 1,
    j: 0,
    orb: presetOrbit(),
    p: 50,
    f: 0,
    l: 0,
    s: [],
  }),
  family = (a: Recipe) => a.d * 4 + a.e;
export function example(i: number): Recipe {
  return {
    ...fresh(),
    k: 137 * i + 51,
    d: i >> 2,
    e: i % 4,
    r: round(0.55 + ((i * 73) % 15) / 10),
    j: (i % 3) / 4,
    orb: presetOrbit(i % 4),
    p: 18 + i * 7,
    f: [1, 0, 3, 2, 3, 1, 2, 0, 1, 3, 0, 2][i],
    l: (i * 3) % 4,
    s: stroke(i % 3),
  };
}
export function validate(x: Recipe): Recipe {
  const num = (v: number, min: number, max: number) =>
      Number.isFinite(v) && v >= min && v <= max,
    integer = (v: number, m: number) => Number.isInteger(v) && num(v, 0, m);
  const points = (arr: Point[], n: number) =>
    Array.isArray(arr) &&
    arr.length <= n &&
    arr.every(
      (p) =>
        Array.isArray(p) && p.length === 2 && p.every((x) => num(x, -1, 1)),
    );
  if (
    !x ||
    ![1, 2].includes(x.v) ||
    !integer(x.d, 2) ||
    !integer(x.e, 3) ||
    !integer(x.f, 3) ||
    !integer(x.l, 3) ||
    !integer(x.p, 100) ||
    !num(x.r, 0.4, 3) ||
    !points(x.orb, 5) ||
    x.orb.length !== 5 ||
    !points(x.s, 32) ||
    !integer(x.k ?? 0, 65535) ||
    !num(x.j ?? 0, 0, 1)
  )
    throw Error("invalid recipe");
  return {
    v: 2,
    k: x.k ?? 0,
    d: x.d,
    e: x.e,
    r: x.r,
    j: x.j ?? 0,
    orb: x.orb.map((p) => p.map(round) as Point),
    p: x.p,
    f: x.f,
    l: x.l,
    s: x.s.map((p) => p.map(round) as Point),
  };
}
export const shortName = (s = "") =>
  typeof s === "string"
    ? Array.from(
        s
          .normalize("NFC")
          .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, "")
          .trim(),
      )
        .slice(0, 28)
        .join("")
    : "";
export function fusion(a: Recipe, b: Recipe): Recipe {
  const u = validate(a),
    v = validate(b),
    c = validate(u);
  c.k = hash(JSON.stringify([u, v])) % 65536;
  c.d = (u.d + v.d + 1) % 3;
  c.e = (u.e + v.e + 1) % 4;
  c.p = Math.round((u.p + v.p) / 2);
  c.r = round((u.r + v.r) / 2);
  c.j = round((u.j + v.j) / 2);
  c.l = (u.l + v.l) % 4;
  c.f = 2;
  c.orb = u.orb.map((p, i) => (i % 2 ? v.orb[i] : p));
  c.pair = [u, v];
  return c;
}
export function canonical(a: Recipe) {
  return Array.isArray(a?.pair) && a.pair.length === 2
    ? fusion(...a.pair)
    : validate(a);
}
export const idOf = (a: Recipe) =>
  "BSM-" +
  hash(JSON.stringify(canonical(a)))
    .toString(16)
    .padStart(8, "0")
    .toUpperCase();
export const compact = (a: Recipe) => [
  a.k,
  a.d,
  a.e,
  a.r,
  a.j,
  a.p,
  a.f,
  a.l,
  ...a.orb
    .concat(a.s)
    .flat()
    .map((v) => Math.round(v * 1000)),
];
export function unpack(t: number[]) {
  if (!Array.isArray(t) || t.length < 18 || t.length > 82 || t.length % 2)
    throw Error();
  const [k, d, e, r, j, p, f, l] = t,
    pts: Point[] = [];
  for (let i = 8; i < t.length; i += 2) {
    if (!Number.isInteger(t[i]) || !Number.isInteger(t[i + 1])) throw Error();
    pts.push([t[i] / 1000, t[i + 1] / 1000]);
  }
  return validate({
    v: 2,
    k,
    d,
    e,
    r,
    j,
    p,
    f,
    l,
    orb: pts.slice(0, 5),
    s: pts.slice(5),
  });
}
export function encode(a: Recipe, n = "") {
  let o = [2, (a.pair || [a]).map(compact), shortName(n)];
  return btoa(
    String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))),
  )
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}
export function decode(t: string): Design {
  if (!t || t.length > 5000) throw Error();
  let x = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(t.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
        c.charCodeAt(0),
      ),
    ),
  );
  if (x.v === 1) return { a: validate(x), n: "" };
  if (x[0] !== 2 || !Array.isArray(x[1]) || ![1, 2].includes(x[1].length))
    throw Error();
  const arr = x[1].map(unpack);
  return {
    a: arr.length === 2 ? fusion(arr[0], arr[1]) : arr[0],
    n: shortName(x[2]),
  };
}
export function spatial(a: Recipe) {
  let radii = a.orb.map((p) => hypot(...p)),
    mean = radii.reduce((s, r) => s + r, 0) / 5,
    ang = a.orb.map(([x, y]) => Math.atan2(y, x)).sort((a, b) => a - b),
    gaps = ang.map((z, i) => (i == 4 ? ang[0] + TAU : ang[i + 1]) - z),
    variety = gaps.reduce((s, g) => s + abs(g - TAU / 5), 0) / TAU;
  let dist = 0;
  a.orb.forEach(([x, y], i) =>
    a.orb.slice(i + 1).forEach(([u, v]) => (dist += hypot(x - u, y - v))),
  );
  return {
    mean,
    near: radii.filter((r) => r < 0.45).length,
    variety,
    spread: dist / 10,
  };
}
export function explain(a: Recipe) {
  let q = spatial(a);
  return [
    [
      "بدايتك بالزجاج أعطت البناء تناظراً واضحاً.",
      "خلف الباب الأسود بدأت خطوطك تخرج عن التناظر.",
      "من الباب القديم استعارت بصمتك طبقاتها المتداخلة.",
    ][a.d],
    [
      "أشعلت النار حوافّ المجسّم.",
      "تركت المياه انحناءات ناعمة في المعدن.",
      "فتح الهواء مسافات بين الطبقات.",
      "أعطت الأرض المعدن وزناً وملمساً خشناً.",
    ][a.e],
    "تتحرّك الحلقات وفق إيقاعك " +
      (a.j > 0.18 ? "المتغيّر" : "المنتظم") +
      "، بمعدّل " +
      round(a.r) +
      " نبضة في الثانية.",
    "تحوّلت مواقع الأجرام الخمسة إلى نقاط في الشعار. " +
      (q.near === 1
        ? "جرم واحد قريب يرسم مداراً داخلياً."
        : q.mean > 0.68
          ? "تركت بينها فراغاً واسعاً."
          : "اقتربت مداراتها من المركز."),
    "موضعك على الطريق، " + a.p + " من ١٠٠، يحدّد مقدار الانحراف في البنية.",
    [
      "أعدت القطع إلى مكانها، فاتصل محيط الشعار.",
      "حين انشقّ المعدن ملأت شقوقه بالضوء.",
      "من الشظايا بنيت طبقات تتشابك من جديد.",
      "تركت القطع حرّة، فصار الفراغ جزءاً من الشكل.",
    ][a.f],
    "نُقش رمز " +
      ["الفكرة", "الذكرى", "الإنجاز", "الأثر"][a.l] +
      " في قلب البصمة.",
    "المنحنى الذي يلتفّ حول النواة هو مسارك نفسه بعد تحويله إلى شريط مجسّم.",
  ];
}
export function reading(a: Recipe) {
  if (a.pair)
    return (
      "يلتقي تكوين «" +
      FAM[family(a.pair[0])] +
      "» مع «" +
      FAM[family(a.pair[1])] +
      "». بقي لكلّ منهما خطّه، وصارا يدوران بإيقاع مشترك."
    );
  let z = explain(a);
  return [z[0], z[5], z[a.k % 2 ? 1 : 6]].join(" ");
}
export const sigil = [
  "M-11 8L0 -10L11 8M0 -10V14M-14 -5L0 4L14 -5",
  "M0 -14A14 14 0 1 0 0 14A10 10 0 1 0 0 -6A6 6 0 1 0 0 6",
  "M-14 10L0 -14L14 10ZM-6 9L0 -2L6 9",
  "M-13 12V-2A13 13 0 0 1 13 -2V9M-5 5V-2A5 5 0 0 1 5 -2V14",
];
export function trace(s: Point[], m = 48) {
  return s.length
    ? "M" + s.map(([x, y]) => round(x * m) + " " + round(y * m)).join("L")
    : "";
}
export function emblem(a: Recipe, color = orange) {
  let f = family(a),
    seed = a.k / 65535,
    t = seed * 0.36,
    shapes: string[] = [],
    p = a.p / 100;
  const xy = (r: number, z: number) =>
    [round(r * cos(z)), round(r * sin(z))].join(" ");
  const path = (d: string, w = 5, ext = "") =>
    shapes.push(`<path stroke-width="${w}" d="${d}" ${ext}/>`);
  const arc = (n: number, r: number, j = 0, rot = 0, ratio = 1) =>
    "M" +
    Array.from({ length: n }, (_, i) =>
      xy(r * (i % 2 ? ratio : 1) + j * sin(i * 3), (i * TAU) / n + rot),
    ).join("L") +
    "Z";
  let dash = [
    "",
    'stroke-dasharray="45 3"',
    'stroke-dasharray="26 6"',
    'stroke-dasharray="26 15"',
  ][a.f];
  let edge = sin(t) * 4 + 3 * p,
    rad = 77 + edge * 0.48;
  if ([0, 3, 4, 10, 11].includes(f)) {
    let n = { 0: 20, 3: 4, 4: 18, 10: 6, 11: 8 }[f]!;
    path(
      arc(
        n,
        rad,
        f === 4 ? 11 : edge,
        -PI / 2 + t,
        [0, 4].includes(f) ? 0.62 : 1,
      ),
      6,
      dash,
    );
    if (f === 11 || f === 10) path(arc(n, 62, edge, t), 3);
    if (f === 3) path(arc(4, 63, edge, t), 4);
  }
  if ([1, 2, 5, 7, 8].includes(f))
    for (let i = 0; i < (f === 7 ? 2 : 3); i++) {
      let w = [1, 2, 5, 7, 8].indexOf(f),
        rx = round([70 + i * 8, 84, 70, 80 - i * 19, 80 - i * 9][w]),
        ry = round(
          [50 + i * 13, 36, 46 + i * 7, 80 - i * 19, 80 - i * 9][w] + a.j * 4,
        );
      path(
        `M${-rx} 0A${rx} ${ry} 0 1 0 ${rx} 0A${rx} ${ry} 0 1 0 ${-rx} 0`,
        i ? 3 : 6,
        `transform="rotate(${i * [7, 60, 33, 0, 0][w] + t * 90}) translate(${f === 7 ? i * 14 : 0} ${(a.r - 1) * i * 3})" ${f === 8 ? 'stroke-dasharray="90 20 42 12"' : dash}`,
      );
    }
  if (f === 6)
    for (let i = 0; i < 6; i++)
      path(
        "M0 -84Q80 -35 0 -23",
        6,
        `transform="rotate(${i * 60 + t * 90})" ${dash}`,
      );
  if (f === 9)
    path("M0 0C-107 -155 -107 155 0 0C107 -155 107 155 0 0Z", 7, dash);
  path(trace(a.orb, 48 + p * 5) + "Z", 2.8);
  a.orb.forEach(([x, y]) =>
    shapes.push(
      `<circle cx="${x * (48 + p * 5)}" cy="${y * (48 + p * 5)}" r="${3 + a.j + a.r * 0.35}" fill="${color}"/>`,
    ),
  );
  if (a.f === 1) path("M-61 -45L-39 -39L-34 -19L-18 -13M-39 -39L-28 -54", 3);
  if (a.f === 2) path(arc(6, 54, 4, t + 0.7), 3);
  for (let u of a.pair || [a]) if (u.s.length) path(trace(u.s, 56), 4.5);
  path(sigil[a.l], 5);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-100 -100 200 200" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(${round((a.r - 1) * 5)})">${shapes.join("")}</g></svg>`;
}
