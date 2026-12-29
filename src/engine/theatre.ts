import {
  TAU,
  PI,
  cos,
  sin,
  pct,
  random,
  type Recipe,
  type Point,
} from "../model";
const rng = random(86);
// Open ridges taper at the bottom. Their vertices become the particles
// that fold toward the heart when the print disintegrates.
const motes = Array.from({ length: 15 * 96 }, (_, i) => {
  const j = i % 15,
    ang = (Math.floor(i / 15) * TAU) / 95,
    r = 0.017 + 0.015 * j;
  const z = ang * (0.94 - 0.011 * j) + 1.7 + 0.035 * j;
  const y = 1.21 * r * sin(z) + 0.036 * r * sin(z * 3) - 0.023 * cos(z);
  const x = r * cos(z) + 0.03 * sin(11 * y + 0.4) + 0.24 * y;
  return { x, y, z: rng() - 0.5, s: rng(), j, ang };
});
type Ctx = CanvasRenderingContext2D;
function radial(c: Ctx, x: number, y: number, r: number, a: string) {
  const fade = c.createRadialGradient(x, y, 0, x, y, r);
  fade.addColorStop(0, a);
  fade.addColorStop(1, "#ff580000");
  c.fillStyle = fade;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function ignition(c: Ctx, w: number, h: number, p: number) {
  const u = Math.min(w, h);
  c.save();
  c.fillStyle = "#050505";
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.globalAlpha = 1 - pct(2.75, 3.54, p);
  const power = sin(p * 7.2) ** 4;
  radial(c, 0, 0, u * (0.097 + 0.065 * power), "#ff580072");
  c.fillStyle = "#ff8533";
  c.beginPath();
  c.arc(0, 0, 2.1 + power * 2.8, 0, TAU);
  c.fill();
  const scatter = pct(1.96, 2.73, p),
    gather = pct(2.56, 3.5, p);
  if (p < 2.24) {
    c.save();
    c.globalAlpha = 1 - pct(1.94, 2.24, p);
    c.strokeStyle = "#ff7e38";
    c.lineWidth = Math.max(1, u * 0.0024);
    c.lineCap = "round";
    for (let j = 0; j < 15; j++) {
      c.beginPath();
      const progress = pct(0.8, 1.95, p) * 1.26 - j / 61;
      for (let i = j; i < motes.length; i += 15) {
        const pt = motes[i];
        if (pt.ang > TAU * progress) break;
        if (
          (j % 3 === 1 && i > 690 && i < 790) ||
          (j % 4 === 2 && i > 260 && i < 330)
        )
          c.moveTo(pt.x * u, pt.y * u);
        else c.lineTo(pt.x * u, pt.y * u);
      }
      c.stroke();
    }
    c.restore();
  }
  c.globalAlpha *= pct(1.8, 2.18, p);
  for (const { x, y, z, s, j, ang } of motes) {
    const f = pct(0.69, 1.99, p) * 1.3 - j / 60;
    if (f < ang / TAU) continue;
    const turn = scatter * (0.6 + z * 0.42) + gather * (0.35 + s);
    const scale = u * (1 + 0.7 * z * scatter) * (1 - gather * 0.85);
    const px = x + scatter * (0.4 * s - 0.2),
      py = y + scatter * z * 0.28;
    const a = (px * cos(turn) - py * sin(turn)) * scale,
      b = (px * sin(turn) + py * cos(turn)) * scale;
    c.fillStyle = s > 0.85 ? "#ffdfb6" : "#ff731e";
    c.fillRect(a, b, 1 + 1.1 * s, 1 + 1.1 * s);
  }
  c.restore();
}
// The same gesture paths are sampled for both the live backdrop and the transitions.
export function field(
  c: Ctx,
  x: number,
  y: number,
  u: number,
  step: number,
  a: Recipe,
  t: number,
  draw: Point[],
  enter: number,
) {
  c.save();
  c.translate(x, y);
  c.lineWidth = 1;
  if (step === 2 || (step === 1 && enter)) {
    c.strokeStyle = "rgba(255,107,39," + (0.13 + enter * 0.66) + ")";
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      for (let k = 0; k < 160; k++) {
        const v = k / 159,
          r = (v - 0.5) * u * 1.15;
        const h =
          u *
          (0.023 + i * 0.008) *
          sin(t * TAU * a.r + v * 18 + i * 0.25) *
          sin(v * PI);
        const z = v * TAU + t * 0.22;
        c.lineTo(
          r * (1 - enter * (step === 2 ? 1 : 0)) +
            cos(z) * u * 0.36 * (step === 2 ? enter : 0),
          h + sin(z) * u * 0.36 * (step === 2 ? enter : 0),
        );
      }
      c.stroke();
    }
  }
  if (step === 3) {
    for (const [i, [px, py]] of a.orb.entries()) {
      c.save();
      c.rotate(t * 0.08 + i * 0.57);
      c.strokeStyle = "#ffa36130";
      c.beginPath();
      c.ellipse(
        0,
        0,
        u * (0.18 + 0.28 * Math.hypot(px, py)),
        u * 0.26 * (1 - enter * 0.94),
        0,
        0,
        TAU,
      );
      c.stroke();
      c.restore();
    }
  }
  if (step === 4 || step === 5) {
    for (let j = 0; j < 9; j++) {
      const ray = (j * TAU) / 9;
      const strength = step === 4 ? enter : 0.38;
      c.strokeStyle = "rgba(255,130,68," + (0.12 + enter * 0.38) + ")";
      c.beginPath();
      for (let i = 0; i < 13; i++) {
        const v = i / 12,
          d = u * (0.22 + 0.61 * v),
          phi =
            ray +
            sin(v * 5) * 0.18 +
            a.p * 0.0008 +
            strength * 0.116 * sin(i * 5 + j);
        c.lineTo(cos(phi) * d, sin(phi) * d);
      }
      c.stroke();
    }
  }
  if (step === 7 && draw.length) {
    const end = draw[draw.length - 1];
    radial(c, end[0] * u * 0.36, end[1] * u * 0.36, u * 0.27, "#ff610042");
  }
  if (enter > 0 && step >= 5) {
    c.fillStyle = "#ff9849";
    c.globalAlpha = sin(enter * PI);
    for (let i = 0; i < 330; i++) {
      const m = motes[i],
        d =
          u *
          (step === 5 ? 0.1 + enter * m.s * 0.53 : 0.55 * (1 - enter) * m.s);
      let xx = cos(m.ang * 23 + enter * 3) * d,
        yy = sin(m.ang * 23 + enter * 3) * d;
      if (step === 6) {
        xx += (m.s - 0.5) * u * enter;
        yy += 0.052 * u * sin(m.s * 10) * enter;
      }
      if (step === 7 && a.s.length) {
        const pt = a.s[i % a.s.length];
        xx += pt[0] * u * 0.38 * (1 - enter);
        yy += pt[1] * u * 0.38 * (1 - enter);
      }
      c.fillRect(xx, yy, 1.7, 1.7);
    }
  }
  c.restore();
}
export function forgeAtmosphere(c: Ctx, w: number, h: number, p: number) {
  c.save();
  const u = Math.min(w, h),
    hot = pct(0.6, 2.6, p) * (1 - pct(4.4, 8.4, p));
  if (hot > 0) {
    c.globalAlpha = hot;
    radial(c, w * 0.5, h * 0.5, u * 0.62, "#ff40004a");
    for (let i = 0; i < 200; i++) {
      const m = motes[i],
        v = (m.s * 2 + p * (0.1 + m.s * 0.17)) % 1;
      c.globalAlpha = hot * sin(v * PI) * 0.56;
      c.fillStyle = i % 3 ? "#ff7127" : "#ffcd83";
      c.fillRect(
        w / 2 + u * (m.x * 1.7 + 0.044 * sin(16 * v + m.ang)),
        h * 0.84 - v * u,
        1 + m.s,
        3 + m.s * 8,
      );
    }
  }
  c.restore();
}
