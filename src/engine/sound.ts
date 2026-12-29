import { family, random, type Recipe } from "../model";
// Short synthesized mechanical impacts, friction and airflow. No audio leaves the browser.
export function soundEffect(ctx: AudioContext, kind: string, a: Recipe) {
  const start = ctx.currentTime,
    seed = family(a) + a.k + Math.round(a.r * 39),
    rng = random(seed);
  function impact(
    offset: number,
    d: number,
    f: number,
    end: number,
    vol: number,
    type: OscillatorType = "sine",
  ) {
    const t = start + offset,
      osc = ctx.createOscillator(),
      env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + d);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(env).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + d + 0.01);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
  }
  function rush(d: number, f: number, to: number, g: number) {
    const buf = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * d),
        ctx.sampleRate,
      ),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++)
      data[i] = (rng() * 2 - 1) * Math.sin((Math.PI * i) / data.length) ** 0.5;
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = buf;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(f, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + d);
    gain.gain.value = g;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }
  switch (kind) {
    case "break":
      for (let i = 0; i < 10; i++)
        impact(
          0.11 * rng(),
          0.1 + 0.23 * rng(),
          1600 + rng() * 3200,
          700 + rng() * 1300,
          0.011,
        );
      rush(0.15, 4600, 700, 0.09);
      break;
    case "heat":
      rush(1.85, 125, 1350, 0.24);
      impact(0, 1.85, 58, 28, 0.095, "triangle");
      break;
    case "open":
      rush(0.68, 620, 82, 0.23);
      impact(0, 0.84, 109, 32, 0.105);
      for (let i = 0; i < 5; i++)
        impact(i * 0.069, 0.1, 880 + i * 71, 130, 0.024, "triangle");
      break;
    case "signature": {
      const rate = 0.85 + a.r * 0.16;
      for (let i = 0; i < 5; i++)
        impact(
          (i * 0.048) / rate,
          0.38 + 0.5 * rng(),
          145 + family(a) * 23 + rng() * 820,
          76 + rate * 48,
          0.027 / (1 + i * 0.2),
        );
      rush(0.61, 750 + a.p * 6, 95, 0.06);
      break;
    }
    case "beat":
      impact(0, 0.31, 142, 37, 0.14);
      impact(0.083, 0.16, 81, 38, 0.048);
      break;
    default:
      impact(0, 0.098, 1320, 418, 0.021);
      impact(0.007, 0.084, 736, 233, 0.019, "triangle");
  }
}
