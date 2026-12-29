import { interfaceMotion } from "./engine/interface";
import { field, ignition, forgeAtmosphere } from "./engine/theatre";
import { soundEffect } from "./engine/sound";
import { openStorage, type CacheData } from "./storage";
import { blobFor, download, pngOf, svgImage } from "./engine/files";
import * as T from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { webmTrack } from "./engine/motion";
import {
  createArt,
  basic,
  donut,
  ticks,
  part,
  texture,
  paintCanvas,
  clearObject,
  group,
  type Solid,
} from "./engine/art";
import { Fragment, type ReactNode } from "react";
import { Action, Button, Tool, mark } from "./components/Controls";
import {
  type Design,
  type Draft,
  type Saved,
  type Recipe,
  type Point,
  PI,
  TAU,
  sin,
  cos,
  hypot,
  orange,
  white,
  clamp,
  ease,
  pct,
  round,
  copy,
  hash,
  random,
  FAM,
  topics,
  keys,
  options,
  presetOrbit,
  stroke,
  measure,
  fresh,
  family,
  example,
  validate,
  shortName,
  fusion,
  canonical,
  idOf,
  encode,
  decode,
  explain,
  reading,
  sigil,
  trace,
  emblem,
  artTitle,
} from "./model";
export interface View {
  timeline: boolean;
  phase: number;
  remember: boolean;
  panel: ReactNode;
  film: { kind: string; page: number; paused: boolean; caption: string } | null;
  a: Recipe;
  nick: string;
  step: number;
  answered: boolean[];
  draft: boolean;
  archive: Saved[];
  invitation: Design | null;
  fix: number;
  taps: number;
  variable: boolean;
  revision: number;
  flat: boolean;
  webgl: boolean;
  sound: boolean;
  listed: boolean;
  freeze: boolean;
  wire: boolean;
  split: boolean;
  color: string;
}
type Film = {
  kind: string;
  start: number;
  duration: number;
  end?: (() => void) | null;
  page: number;
  box: DOMRect;
  paused?: number;
  firstFrame?: boolean;
};
type Format =
  | "story"
  | "desktop"
  | "phone"
  | "object"
  | "svg"
  | "png"
  | "spin"
  | "film"
  | "glb";
export type Actions = ReturnType<typeof start>;
export function start(publish: (view: View) => void) {
  const controller = new AbortController(),
    { signal } = controller;
  let frameId = 0,
    revision = 0;
  const motion = interfaceMotion(signal);
  const observer = new ResizeObserver(adjust);
  const $ = <E extends HTMLElement = HTMLElement>(selector: string) =>
    document.querySelector<E>(selector)!;
  const $$ = (selector: string) =>
    Array.from(document.querySelectorAll<HTMLElement>(selector));
  const $stage = $("#stage"),
    $copy = $("#copy"),
    $panel = $<HTMLDialogElement>("#panel");
  const world = $<HTMLCanvasElement>("#world");
  let art: ReturnType<typeof createArt>,
    R: T.WebGLRenderer | null = null,
    model: T.Group | null = null,
    choice: T.Group | null = null,
    ghost: T.Group | null = null,
    picking: T.Group[] = [];
  function init3() {
    try {
      art = createArt(world);
      R = art.R;
      world.addEventListener(
        "webglcontextlost",
        (e) => {
          e.preventDefault();
          fallback3();
        },
        { signal },
      );
      world.addEventListener("webglcontextrestored", () => location.reload(), {
        signal,
      });
    } catch (e) {
      console.warn(e);
      fallback3();
    }
  }
  function fallback3() {
    R = null;
    world.hidden = true;
    document.body.classList.add("simple");
    if (playback) filmEnd();
    sync();
  }
  let listed = false,
    hover = 0,
    opening = 0,
    hold = false,
    held = 0,
    vx = 0,
    vy = 0,
    lastDrag = 0,
    holdTimer: ReturnType<typeof setTimeout> | undefined;
  let timeline = false,
    phase = 8,
    selected = -1,
    autoTurn = 0,
    lastAction = performance.now(),
    arrived = 0;

  // React handles page content. The renderer keeps its own clock and never re-renders React per frame.
  function sync() {
    invalidateBounds();
    if (signal.aborted) return;
    if (R) art.genesis.personalise(A, answered);
    publish({
      panel,
      timeline,
      phase,
      remember,
      film: playback
        ? {
            kind: playback.kind,
            page: playback.page,
            paused: !!playback.paused,
            caption,
          }
        : null,
      a: { ...A },
      nick,
      step,
      answered: [...answered],
      draft: !!draft,
      archive,
      invitation,
      fix,
      taps: taps.length,
      variable: taps.length === 6,
      revision,
      flat: !R || (step === 99 && mode === "logo"),
      webgl: !!R,
      sound,
      listed,
      freeze,
      wire,
      split,
      color,
    });
  }
  let wire = false,
    split = false,
    freeze = false,
    zoom = 1,
    rotX = 0.08,
    rotY = 0,
    shine = 0,
    mouse = { x: 0, y: 0 };
  let panel: ReactNode = null,
    panelKey = 0,
    caption = "";
  const { store, cache, close: closeStorage } = openStorage();
  let noteTimer: ReturnType<typeof setTimeout>,
    saveTimer: ReturnType<typeof setTimeout>,
    shownWarn = false,
    archive: Saved[] = [],
    draft: Draft | null = null,
    invitation: Design | null = null;
  function note(msg: string) {
    let el = $panel.open ? $("#modalMessage") : $("#message");
    $("#message").classList.remove("on");
    $("#modalMessage").classList.remove("on");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => el.classList.remove("on"), 3500);
  }
  function saveDb<K extends keyof CacheData>(
    key: K,
    data: CacheData[K] | null,
  ) {
    const local = store.set(key, data);
    cache(key, data).then((done) => {
      if (!done && !local && !shownWarn) {
        shownWarn = true;
        note("التخزين غير متاح. نزّل ملف التصميم قبل إغلاق الصفحة.");
      }
    });
  }
  function saveDraft() {
    if (shared || step < -1 || step > 8 || A.pair) return;
    draft = {
      a: copy(A),
      n: nick,
      step: Math.min(step, 7),
      answered: [...answered],
      fix,
    };
    saveDb("draft", draft);
  }
  function saveArt() {
    let id = idOf(A),
      old = archive.find((t) => t.id === id);
    archive = [
      {
        id,
        a: copy(A),
        n: nick,
        title: old?.title || artTitle(A),
        date: Date.now(),
      },
      ...archive.filter((t) => t.id !== id),
    ];
    saveDb("archive", archive);
    note("حُفظت بصمتك على هذا الجهاز");
  }
  let A = fresh(),
    nick = "",
    step = -2,
    shared = false,
    answered: boolean[] = [],
    fix = 0,
    mode = "3d",
    color = orange,
    taps: number[] = [],
    inspect = -1;
  let prefs = store.get("prefs", {}) ?? {},
    lowMotion = !!(
      prefs.lowMotion ?? matchMedia("(prefers-reduced-motion: reduce)").matches
    ),
    quality = prefs.quality || "auto";
  let cursor = prefs.cursor ?? true,
    remember = prefs.remember ?? false,
    draw: Point[] = [],
    journeyTime = 0;
  function fx(kind: string) {
    if (sound && audio && !document.hidden) soundEffect(audio, kind, A);
  }
  let sound = false,
    audio: AudioContext | null = null,
    beat = 0;
  function pulse(k = 1) {
    if (!sound || !audio || document.hidden) return;
    let t = audio.currentTime,
      b = audio.createOscillator(),
      g = audio.createGain(),
      hz = [128, 216, 320, 90][A.e] * (1 + A.d * 0.18);
    b.type = ["triangle", "sine", "sine", "triangle"][A.e] as OscillatorType;
    b.frequency.setValueAtTime(hz * k, t);
    b.frequency.exponentialRampToValueAtTime(38 + family(A) * 2, t + 0.19);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.068, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.29);
    b.connect(g);
    g.connect(audio.destination);
    b.start(t);
    b.stop(t + 0.31);
    b.onended = () => {
      b.disconnect();
      g.disconnect();
    };
  }
  async function toggleAudio() {
    try {
      audio ??= new AudioContext();
      sound = !sound;
      if (sound) {
        await audio.resume();
        fx(step === 99 ? "signature" : "open");
      } else await audio.suspend();
      sync();
    } catch {
      sound = false;
      note("الصوت غير مدعوم في هذا المتصفح");
    }
  }
  document.addEventListener(
    "visibilitychange",
    () => {
      if (audio && sound) {
        if (document.hidden) audio.suspend();
        else audio.resume();
      }
    },
    { signal },
  );
  function forceReset() {
    A = fresh();
    nick = "";
    shared = false;
    answered = [];
    fix = 0;
    draft = null;
    invitation = null;
    saveDb("draft", null);
    store.set("invite", null);
    try {
      sessionStorage.removeItem("bs.last");
      localStorage.removeItem("basma");
    } catch {}
  }
  let sceneW = 1,
    sceneH = 1,
    frames = 0,
    slow = 0,
    qualityScale = 1,
    trail: { x: number; y: number; t: number; strength?: number }[] = [],
    sparks: number[][] = [],
    bgCache: HTMLCanvasElement,
    patternKey = "",
    wall = $<HTMLCanvasElement>("#atmo"),
    bg = wall.getContext("2d")!,
    kick = 0,
    playback: Film | null = null,
    animTime = 0,
    previous = 0,
    moving = false,
    screenActive = true;
  // Fingerprint contours, particles and interactive trail.
  function fingerprint(
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    a: Recipe,
    t = 0,
    exporting = false,
  ) {
    const u = Math.min(w, h),
      frequency = step < 0 ? 1 : [1.14, 0.97, 0.86, 1.33][a.e],
      curl = 0.83 + a.p / 230,
      phase = (a.k % 201) * 0.02 + t,
      hue = (a.k % 11) * 0.02;
    c.fillStyle = "#080808";
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 2; k++) {
      c.save();
      c.translate(k ? w * 1.02 : -0.03 * w, k ? h * 0.92 : h * 0.03);
      c.rotate(k ? -0.68 : 0.61);
      c.scale(k ? 1 : -1, 1);
      const halo = c.createRadialGradient(0, 0, 0, 0, 0, u * 0.85);
      halo.addColorStop(0, "#8a35101f");
      halo.addColorStop(1, "#0f090500");
      c.fillStyle = halo;
      c.fillRect(-u, -u, u * 2, u * 2);
      c.lineWidth = 0.78;
      for (let i = 0; i < 51; i++) {
        let r = ((i + 1) * u * 0.0138) / frequency;
        c.beginPath();
        for (let j = 0; j <= 134; j++) {
          let z = (j / 134) * TAU;
          let d =
            r *
            (1 +
              0.115 * cos(z * 3 + (r / u) * 4 + hue) +
              0.055 * sin(z * 5 + 0.4 * phase) +
              0.19 * sin(2 * z + phase * 0.28) * curl);
          let x = d * cos(z) * 1.45 + u * 0.05 * sin((d / u) * 6 + z),
            y = d * sin(z) * 0.96;
          if (a.f === 1) y += u * 0.009 * sin(z * 12 + phase);
          if (a.l) x += a.l * u * 0.017 * sin(z * 4);
          if (a.s.length)
            x += u * 0.038 * a.s[Math.floor((j / 134) * (a.s.length - 1))][0];
          c.lineTo(x, y);
        }
        c.closePath();
        c.strokeStyle = `rgba(${i % 11 == 4 ? "241,103,37" : "196,161,135"},${(0.13 - (0.11 * i) / 51) * (exporting ? 1.6 : 1)})`;
        c.stroke();
      }
      c.restore();
    }
    let grain = random(41);
    for (let i = 0; i < w * h * 0.024; i++) {
      c.fillStyle = grain() > 0.45 ? "#ffffff09" : "#00000020";
      c.fillRect(grain() * w, grain() * h, 1, 1);
    }
  }
  function atmosphere(t: number) {
    let w = wall.width,
      h = wall.height,
      s = world.getBoundingClientRect(),
      x = s.x + s.width / 2,
      y = s.y + s.height / 2,
      u = Math.min(s.width, s.height) || h * 0.55;
    if (playback?.kind === "intro" && journeyTime < 3.26) {
      ignition(bg, w, h, journeyTime);
      return;
    }
    let id = [
      w,
      h,
      A.k,
      A.d,
      A.e,
      A.f,
      A.l,
      step === 3 ? 0 : A.orb[0][0],
      Math.floor(A.p / 12),
      step === 99 ? idOf(A) : "",
      step,
    ].join(":");
    if (patternKey !== id) {
      bgCache = paintCanvas(w, h, (c) => fingerprint(c, w, h, A, A.d));
      let r = random(56);
      sparks = Array.from({ length: 145 }, () => [r(), r(), r(), r()]);
      patternKey = id;
    }
    bg.fillStyle = "#080808";
    bg.fillRect(0, 0, w, h);
    bg.globalAlpha = step === 7 ? 0.18 : step === 5 ? 0.4 : 1;
    bg.drawImage(
      bgCache,
      -12 + 8 * sin(t * 0.17),
      -10 + 5 * cos(t * 0.22),
      w + 24,
      h + 20,
    );
    bg.globalAlpha = 1;
    const crossing = playback?.kind === "enter" ? pct(0, 0.85, journeyTime) : 0;
    if (step >= 0 && step <= 7)
      field(bg, x, y, u, step, A, t, draw.length ? draw : A.s, crossing);
    if (playback?.kind === "forge") forgeAtmosphere(bg, w, h, journeyTime);
    if (step === 3) {
      for (let [dx, dy] of A.orb) {
        bg.beginPath();
        bg.strokeStyle = "#ff681930";
        bg.moveTo(x, y);
        bg.quadraticCurveTo(
          x + dx * u * 0.3,
          y + dy * u * 0.08,
          x + dx * u * 0.4,
          y + dy * u * 0.4,
        );
        bg.stroke();
      }
    }
    if (step === 8) {
      bg.save();
      bg.strokeStyle = "#ff80301f";
      bg.lineWidth = 1;
      bg.beginPath();
      for (let j = 0; j < w + h; j += 56) {
        bg.moveTo(j, 0);
        bg.lineTo(j, h);
        bg.moveTo(0, j);
        bg.lineTo(w, j);
      }
      bg.stroke();
      bg.restore();
    }
    let k =
      playback?.kind === "forge"
        ? 1.6
        : step === 2
          ? 1 + 0.37 * sin(t * TAU * A.r)
          : 1;
    let l = bg.createRadialGradient(x, y, 0, x, y, u * 0.75);
    l.addColorStop(0, `rgba(255,90,4,${(0.22 + kick * 0.17) * k})`);
    l.addColorStop(0.54, "#d04e0410");
    l.addColorStop(1, "#bf430000");
    bg.fillStyle = l;
    bg.fillRect(0, 0, w, h);
    if (step !== 7)
      for (let [a, b, r, j] of sparks) {
        let dx = a * w + 14 * sin(t * 0.28 + j * 8) + mouse.x * j * 9,
          dy = (b * h + h - ((t * 3 * r) % h)) % h,
          alpha =
            (0.22 + 0.3 * sin(j * 7 + t * 0.85) ** 2) * (0.34 + r * r * 0.72);
        bg.fillStyle = `rgba(255,${r > 0.6 ? 122 : 190},${r > 0.6 ? 39 : 153},${alpha})`;
        bg.beginPath();
        bg.arc(dx, dy, 0.35 + r * r * 1.05, 0, TAU);
        bg.fill();
      }
    if (!lowMotion && step !== 7) {
      trail = trail.filter((p) => performance.now() - p.t < 620);
      for (let p of trail) {
        let k = (p.strength ?? 1) * (1 - (performance.now() - p.t) / 620),
          g = bg.createRadialGradient(p.x, p.y, 0, p.x, p.y, 72);
        g.addColorStop(0, `rgba(255,83,0,${k * 0.014})`);
        g.addColorStop(1, "#ff590000");
        bg.fillStyle = g;
        bg.fillRect(p.x - 122, p.y - 122, 244, 244);
        bg.save();
        bg.beginPath();
        bg.arc(p.x, p.y, k * 52, 0, TAU);
        bg.clip();
        bg.globalCompositeOperation = "lighter";
        bg.globalAlpha = k * 0.09;
        bg.drawImage(
          bgCache,
          -12 + 8 * sin(t * 0.17),
          -10 + 5 * cos(t * 0.22),
          w + 24,
          h + 20,
        );
        bg.restore();
      }
    }
    if (kick > 0.05 && step !== -2) {
      bg.beginPath();
      bg.arc(x, y, (1 - kick) * u * 0.64, 0, TAU);
      bg.strokeStyle = "rgba(255,103,24," + kick * 0.45 + ")";
      bg.stroke();
    }
  }
  function adjust() {
    invalidateBounds();
    wall.width = innerWidth;
    wall.height = innerHeight;
    patternKey = "";
    if (!R) return;
    let w = world.clientWidth,
      h = world.clientHeight;
    if (!w || !h) return;
    sceneW = w;
    sceneH = h;
    art.cam.aspect = w / h;
    art.cam.updateProjectionMatrix();
    R.setPixelRatio(
      quality === "high"
        ? Math.min(devicePixelRatio, 2)
        : quality === "low"
          ? 0.78
          : Math.min(devicePixelRatio, 1.6) * qualityScale,
    );
    R.setSize(w, h, false);
  }
  // Live 3D scene and camera.
  function showChoices() {
    choice = group(art.scene);
    picking = [];
    let n = step === 0 ? 3 : 4;
    for (let i = 0; i < n; i++) {
      let g = group(choice),
        u = step === 0 ? (i - 1) * 1.21 : i % 2 ? -0.84 : 0.84,
        v = step === 0 ? 0 : i < 2 ? 0.84 : -0.84;
      g.position.set(-u * (step === 0 ? 1 : -1), v, 0);
      g.userData.i = i;
      picking.push(g);
      if (step === 0) {
        // A physical opening lets the camera cross the threshold.
        for (const sign of [-1, 1]) {
          part(g, new T.BoxGeometry(0.061, 2.02, 0.17), art.metal, sign * 0.49);
          part(g, new T.BoxGeometry(0.022, 1.95, 0.19), art.hot, sign * 0.465);
          part(
            g,
            new T.BoxGeometry(0.96, 0.065, 0.17),
            art.metal,
            0,
            sign * 0.979,
          );
          part(
            g,
            new T.BoxGeometry(0.943, 0.017, 0.19),
            art.hot,
            0,
            sign * 0.952,
          );
        }
        const portal = part(
          g,
          new T.PlaneGeometry(0.94, 1.91),
          new T.MeshBasicMaterial({
            color: 0xff650d,
            transparent: true,
            opacity: 0.54,
          }),
          0,
          0,
          -0.012,
        );
        g.userData.portal = portal;
        let door = group(g);
        door.position.set(-0.46, 0, 0.13);
        part(
          door,
          new T.BoxGeometry(0.917, 1.88, 0.072),
          [art.steel(0x989ca2, 0.12), art.dark, art.steel(0x835337, 0.63)][i],
          0.46,
        );
        part(
          door,
          new T.BoxGeometry(0.03, 0.23, 0.078),
          art.ember,
          0.818,
          -0.04,
          0.08,
        );
        if (i !== 1)
          for (let j = 0; j < 7; j++)
            part(
              door,
              new T.BoxGeometry(
                i === 0 ? 0.008 : 0.78,
                i === 0 ? 1.72 : 0.02,
                0.015,
              ),
              i === 0 ? art.silver : art.metal,
              i === 0 ? 0.15 + j * 0.1 : 0.46,
              i === 0 ? 0 : -0.77 + 0.245 * j,
              0.047,
            );
        if (i === 2)
          donut(door, 0.26, 0.028, art.silver, 0.08).position.x = 0.46;
        g.userData.door = door;
      } else if (step === 1) {
        art.familyMesh(g, { ...example(i), p: 45 });
        g.scale.setScalar(0.45);
        art.flare(g, 1.24, 0, 0, 0, 0.45);
      } else {
        part(
          g,
          new T.CylinderGeometry(0.59, 0.59, 0.14, 48),
          art.metal,
        ).rotation.x = PI / 2;
        donut(g, 0.54, 0.022, art.silver, 0.09);
        ticks(g, 44, 0.475, 0.05, 0.01, 0.09, art.hot);
        let tex = texture(
          paintCanvas(128, 128, (c) => {
            c.translate(64, 64);
            c.scale(3, 3);
            c.strokeStyle = orange;
            c.lineWidth = 2;
            c.stroke(new Path2D(sigil[i]));
          }),
        );
        tex.encoding = T.sRGBEncoding;
        part(
          g,
          new T.PlaneGeometry(0.79, 0.79),
          new T.MeshBasicMaterial({ map: tex, transparent: true }),
          0,
          0,
          0.105,
        );
      }
    }
  }
  function newScene() {
    if (!R) {
      return;
    }
    clearObject(choice);
    clearObject(model);
    clearObject(ghost);
    choice = model = ghost = null;
    picking = [];
    if ([0, 1, 6].includes(step)) showChoices();
    else if ([8, 9, 99].includes(step)) {
      model = art.sculpture(A, step >= 7 ? 8 : step + 1, nick);
      art.scene.add(model);
    }

    if (playback?.kind === "fusion") {
      ghost = art.sculpture(A.pair![0]);
      ghost.add(new T.PointLight(0xff9139, 2.8, 3));
      art.scene.add(ghost);
      clearObject(model);
      model = art.sculpture(A.pair![1]);
      model.add(new T.PointLight(0x779fff, 3.8, 3));
      art.scene.add(model);
    }
    setMaterials();
  }
  function setMaterials() {
    if (!model) return;
    model.traverse((node) => {
      const o = node as Solid;
      if (!o.isMesh || o.material.map) return;
      if (!o.userData.origin) o.userData.origin = o.material;
      if (wire && !o.material.wireframe) {
        let m = basic(0xff731b);
        m.wireframe = true;
        o.material = m;
      }
      if (!wire && o.material !== o.userData.origin) {
        o.material.dispose();
        o.material = o.userData.origin;
      }
    });
  }
  function resetView() {
    vy = vx = held = 0;
    hold = false;
    clearTimeout(holdTimer);
    zoom = 1;
    rotX = 0.08;
    rotY = 0;
    shine = 0;
    wire = split = freeze = false;
    inspect = -1;
    mode = "3d";
    color = orange;
  }
  function cameraFrame(t: number, film: string, p: number) {
    let home = step < 0,
      fov = 35,
      aspect = art.cam.aspect;
    let unit = (1 / Math.tan((PI * fov) / 360)) * Math.max(1, 1 / aspect);
    let dist =
      (unit * (home ? (step === -1 ? 1.39 : 1.58) : step === 5 ? 1.98 : 2.19)) /
      zoom;
    if (film === "intro") dist = unit * (2.5 - 0.92 * pct(3.2, 6.85, p));
    if (film === "enter" && step < 0)
      dist *= 1 - (step === -1 ? 0.56 : 0.19) * pct(0, 0.79, p);
    if (step === 99 && !film) dist *= 0.956;
    if ([2, 3, 4, 7].includes(step)) dist *= 0.8;
    if (film === "movie") dist = unit * (1.91 + 0.32 * cos(p * 0.48));
    if (film === "forge")
      dist *= 0.91 + 0.22 * sin(0.83 * p) + 0.13 * pct(8.4, 10, p);
    art.cam.position.set(0, 0, dist);
    art.cam.lookAt(0, 0, 0);
    art.cam.updateProjectionMatrix();
    art.sun.position.set(-3 + shine * 6 + 1.5 * sin(0.4 * t), 4, 2);
  }
  function drawWorld(t: number, film = "", p = 0) {
    if (!R || !sceneW) return;
    cameraFrame(t, film, p);
    const intro = film === "intro",
      forge = film === "forge",
      mix = film === "fusion" && p < 3.6,
      replay = film === "replay";
    let home = step < 0,
      fracture = step === 5;
    const enter = film === "enter" ? pct(0, 0.86, p) : 0;
    const idle = pct(3, 9, (performance.now() - lastAction) / 1000);
    const energy =
      0.44 +
      0.42 * Math.pow(0.5 + 0.5 * sin(t * TAU * (step >= 2 ? A.r : 0.36)), 3) +
      kick * 0.36;
    const forged = forge ? p : 0;
    const assembly = intro ? pct(2.56, 3.86, p) : 1;
    const shatter = forge ? pct(0.36, 2.22, p) : intro ? 1 - assembly : 0;
    const journey = [2, 3, 4, 5, 7].includes(step);
    const glimpse = [0, 1, 6].includes(step) && film === "enter";
    const passed = lowMotion
      ? 1
      : pct(0, 0.62, (performance.now() - arrived) / 1000);
    const focus = step === 0 ? enter : pct(0.1, 1, enter);
    const growing = answered.filter(Boolean).length;
    const reveal = timeline ? 1 - pct(0, 1.7, phase) : 0;
    art.mechanism.visible =
      (home ||
        journey ||
        glimpse ||
        (forge && p < 3.67) ||
        (replay && p < 1.4) ||
        reveal > 0) &&
      (!intro || p >= 2.55);
    if (art.mechanism.visible) {
      const breathe = (0.026 + 0.064 * idle) * sin(t * 1.49);
      const aperture = fracture
        ? 0.64 * (1 - fix) + (A.f === 3 ? 0.46 * fix : 0)
        : journey
          ? 0.075 + growing * 0.045 + (step === 4 ? A.p * 0.002 : 0)
          : 0.055;
      const swell =
        aperture +
        opening * 0.21 +
        held * 0.97 +
        energy * 0.048 +
        breathe +
        (step === -1 ? 0.37 * enter : 0);
      const open = forge
        ? 0.46 + 0.64 * pct(0, 1.1, p)
        : intro
          ? 0.12 + 0.51 * (pct(3.8, 4.52, p) - pct(4.56, 5.8, p))
          : swell;
      const heat = forge ? pct(0.8, 2.28, p) : 0;
      const sc = glimpse
        ? (step === 0 ? 0.44 : 0.24) * focus
        : forge
          ? 1 - pct(1.65, 3.67, p)
          : intro
            ? 0.27 + 0.73 * pct(2.54, 3.56, p)
            : step === 3
              ? 0.59
              : step === 7
                ? 0.78
                : reveal || 1;
      const progress =
        step === 7
          ? 1 - enter * 0.78
          : step === -1 && enter
            ? 1 - 0.82 * pct(0.62, 1, enter)
            : 1;
      art.mechanism.position.z = glimpse ? -0.74 : 0;
      art.mechanism.scale.setScalar(
        sc * progress * (1 + kick * 0.023) * (1 - 0.13 * held),
      );
      art.mechanism.rotation.set(
        rotX + 0.04 + mouse.y * 0.12 + 0.04 * sin(t * 0.42),
        rotY -
          0.16 +
          mouse.x * 0.18 +
          0.12 * sin(t * 0.24) +
          (intro ? -TAU * (1 - assembly) : 0),
        -0.2 + autoTurn + (forge ? p * 0.16 : 0),
      );
      art.genesis.update(
        t,
        open,
        energy,
        heat,
        shatter,
        fracture ? 1 - fix : 0,
        selected,
        kick,
        quality !== "low" && step !== 3,
      );
    }
    art.torches.intensity =
      0.66 + energy * 0.86 + kick * 2 + (fracture && A.f === 1 ? fix * 8 : 0);
    R.toneMappingExposure = forge
      ? 0.78 + 0.62 * pct(1.3, 3.5, forged) - 0.61 * pct(6.1, 8.6, forged)
      : 0.79;
    if (choice) choice.scale.setScalar(0.75 + 0.25 * passed);
    if (step === 5 && film === "enter")
      art.mechanism.scale.multiplyScalar(1 - enter * 0.92);
    if (choice)
      for (let o of picking) {
        let sel = answered[step] && o.userData.i === A[keys[step]],
          i = o.userData.i;
        let enter = film === "enter" && sel ? pct(0, 0.84, p) : 0;
        o.position.z =
          (sel ? 0.4 : 0) + enter * (step === 0 ? art.cam.position.z : 1.84);
        if (step === 0)
          o.userData.portal.material.opacity =
            0.64 * (1 - pct(0.12, 0.61, enter));
        if (film === "enter" && !sel)
          o.scale.setScalar((step === 1 ? 0.45 : 1) * (1 - focus * 0.92));
        if (film === "enter") {
          if (!o.userData.start) o.userData.start = o.position.clone();
          o.position.x = o.userData.start.x * (1 - enter);
          o.position.y = o.userData.start.y * (1 - enter);
        }
        if (step === 0) {
          o.rotation.y = 0.13 * (1 - i) * (1 - enter);
          o.userData.door.rotation.y = -(sel ? 0.38 : 0.06) - enter * 1.24;
        } else {
          o.rotation.y = step === 1 ? t * 0.5 : 0.25 * sin(t + i);
          o.rotation.x = step === 1 ? 0.35 : 0;
          o.scale.setScalar(
            (step === 1 ? 0.45 : 1) * (sel ? 1.12 : 1) * (1 - focus * 0.95),
          );
        }
      }
    if (model) {
      const layers = model.userData.layers as T.Group[];
      let trackIndex = 0;
      for (const child of model.children) {
        if (layers.includes(child as T.Group)) continue;
        if (child.name === "engraving") {
          if (timeline) child.visible = phase > 7.78;
          continue;
        }
        child.visible =
          (!timeline || phase > (trackIndex < 3 ? 7.78 : trackIndex - 3)) &&
          (!forge || p > 5.1 + trackIndex * 0.087) &&
          (!replay || p > 6 + trackIndex * 0.27);
        trackIndex++;
      }
      const etch = model.getObjectByName("engraving");

      if (etch)
        (etch as Solid).material.opacity = forge
          ? pct(6.1, 7.75, p)
          : replay
            ? pct(8, 9, p)
            : 1;
      model.visible = (!forge || p > 3.55) && (!replay || p > 1);
      let q = forge ? pct(3.55, 5.85, p) : 1,
        scl = mix ? 0.52 + 0.35 * pct(2.4, 3.58, p) : 1;
      let rot = rotY + 0.4 * sin(t * 0.31 * A.r) + 0.17 * A.j * sin(t * 2.4);
      model.rotation.set(
        rotX + mouse.y * 0.08 + (film === "movie" ? 0.35 * sin(p * 0.29) : 0),
        film === "movie" ? p * 0.48 : film === "spin" ? p : rot + (1 - q) * 3,
        0,
      );
      model.scale.setScalar(
        (timeline ? pct(0, 1.7, phase) : 1) *
          scl *
          (0.02 + 0.98 * q) *
          (1 + kick * 0.045),
      );
      model.position.x = mix
        ? cos(p * 0.97) * 1.03 * (1 - pct(2.3, 3.6, p))
        : 0;
      model.position.y = mix ? sin(p * 0.97) * 0.6 : 0;
      if (mix && ghost) {
        ghost.position.set(-model.position.x, -model.position.y, 0);
        ghost.scale.setScalar(scl);
        ghost.rotation.y = -rot;
      }
      model.userData.layers.forEach((l: T.Group, i: number) => {
        l.visible =
          (!replay || p > i * 0.91 + 1.15) && (!forge || p > 3.55 + i * 0.31);
        l.position.z =
          held * (i - 3.5) * 0.33 +
          (split ? (i - 3.5) * 0.4 : inspect === i ? 0.48 : 0);
        l.position.x = split ? (i - 3.5) * 0.16 : 0;
        const part = timeline
          ? pct(i, i + 1, phase)
          : forge
            ? pct(3.55 + i * 0.31, 4.13 + i * 0.31, p)
            : 1;
        l.visible = l.visible && part > 0;
        l.scale.setScalar(
          part *
            (inspect !== -1 && inspect !== i ? 0.58 : 1) *
            (A.pair && i === 0 ? 0.65 : 1),
        );
        if (timeline) {
          l.rotation.y = (1 - part) * 0.7;
          l.position.z += (1 - part) * 0.7;
        }
        if (i === 7) {
          const back = l.getObjectByName("reverse");
          if (back) back.visible = Math.cos(model!.rotation.y) < -0.32;
        }
        if (i === 2) l.rotation.z = t * A.r * 0.61 + sin(t * 2) * A.j;
        if (i === 3) l.rotation.z = step === 3 ? 0 : t * 0.18;
        if (i === 7) {
          const progress = forge ? pct(5.8, 7.54, p) : 1;
          l.rotation.y = TAU * (1 - progress);
          if (forge) l.scale.z = 0.04 + 0.96 * progress;
          for (const ribbon of l.children as Solid[]) {
            const count = ribbon.geometry?.index?.count;
            if (count)
              ribbon.geometry.setDrawRange(
                0,
                3 * Math.floor((count * progress) / 3),
              );
          }
        }
      });
    }
    art.blast.visible = forge || mix || (replay && p > 8 && p < 10);
    if (art.blast.visible) {
      art.blast.rotation.z = t * 1.8;
      art.blast.scale.setScalar(
        forge
          ? 0.06 + 1.05 * (1 - pct(1.5, 4.8, p)) + 0.45 * pct(5, 6, p)
          : 0.7,
      );
      art.blast.material.opacity = forge ? 1 - pct(5.45, 7, p) : 0.84;
    }
    art.plasma.visible = forge && p > 1 && p < 4.55;
    if (art.plasma.visible) {
      art.plasma.material.uniforms.t.value = p * 2;
      art.plasma.scale.setScalar(1.04 * (pct(1, 2, p) - pct(3, 4.55, p)));
    }
    art.scanLight.visible = forge && p > 5.86 && p < 7.87;
    if (art.scanLight.visible)
      art.scanLight.position.y = 1.55 - 3.1 * pct(5.86, 7.87, p);
    R.render(art.scene, art.cam);
  }
  // Intro, forging, fusion, replay and cinematic view.
  function filmStart(kind: string, duration: number, end?: () => void) {
    if (playback) return;
    if (
      (!R || lowMotion) &&
      ["intro", "enter", "forge", "fusion"].includes(kind)
    ) {
      end?.();
      return;
    }
    let box = $stage.getBoundingClientRect();
    playback = { kind, duration, end, start: performance.now(), page: -1, box };
    if (kind === "intro") {
      playback.firstFrame = true;
      $stage.style.setProperty(
        "--tx",
        box.x + box.width / 2 - innerWidth / 2 + "px",
      );
      $stage.style.setProperty(
        "--ty",
        box.y + box.height / 2 - innerHeight / 2 + "px",
      );
      $stage.style.setProperty(
        "--scaleTo",
        String(
          Math.min(box.width, box.height) / Math.min(innerWidth, innerHeight),
        ),
      );
    }
    if (kind === "enter") {
      document.body.classList.add("enter");
      $copy.inert = true;
      const meter = $copy.querySelector<SVGElement>(".meter");
      if (step === 7 && meter) {
        const m = meter.getBoundingClientRect();
        meter.animate(
          [
            { transform: "none" },
            {
              transform:
                "translate(" +
                (box.x + box.width / 2 - m.x - m.width / 2) +
                "px," +
                (box.y + box.height / 2 - m.y - m.height / 2) +
                "px) scale(.28)",
            },
          ],
          { duration: 820, easing: "ease-in", fill: "forwards" },
        );
      }
    } else {
      document.body.classList.add("watching", kind);
      if (kind === "gallery") note("اضغط مرتين للخروج أو استخدم Esc");
      if (kind === "forge" || kind === "intro") fx("open");
    }
    journeyTime = 0;
    if (kind === "fusion") newScene();
    if (
      kind === "gallery" ||
      kind === "movie" ||
      kind === "replay" ||
      kind === "forge"
    )
      window.scrollTo({ top: 0, behavior: "instant" });
    caption = "";
    sync();
    if (kind !== "enter" && kind !== "gallery")
      $("#film button")?.focus({ preventScroll: true });
    adjust();
  }
  function filmEnd() {
    if (!playback) return;
    previous = 0;
    const { kind, end } = playback;
    playback = null;
    document.body.classList.remove("watching", kind);
    $copy.inert = false;
    journeyTime = 0;
    $("#eclipse").style.opacity = "0";
    if (kind === "intro" && !lowMotion) motion.reveal();

    caption = "";
    sync();
    if (kind === "replay") mode = "3d";
    end?.();
    adjust();
    $copy.querySelector("h1")?.focus({ preventScroll: true });
  }
  function updateFilm(p: number) {
    if (!playback) return;
    let { kind: k, duration: d } = playback;
    if (p >= d) {
      filmEnd();
      return;
    }
    if (k === "forge") {
      const fade = pct(8.16, 8.76, p) - pct(8.98, 9.76, p);
      $("#eclipse").style.opacity = String(fade);
    }
    if (k === "fusion" && p >= 3.6 && ghost) {
      clearObject(ghost);
      ghost = null;
      clearObject(model);
      model = art.sculpture(A);
      art.scene.add(model);
      kick = 1;
    }
    const page =
      k === "forge"
        ? [1.76, 3.78, 5.92, 7.84, 8.98, 12].findIndex((x) => p < x)
        : k === "replay"
          ? Math.floor(p)
          : k === "intro"
            ? p < 4.87
              ? 0
              : p < 6.02
                ? 1
                : 2
            : k === "fusion"
              ? p < 3.6
                ? 0
                : 1
              : 0;
    if (playback.page === page) return;
    playback.page = page;
    caption =
      k === "forge"
        ? [
            "تفكيك النواة",
            "صهر العناصر",
            "تشكيل البنية",
            "نقش الهوية",
            "التبريد",
            "لم يكن هذا الشكل موجوداً قبل أن تختار.",
          ][page]
        : k === "intro"
          ? page === 1
            ? "G E N E S I S"
            : ""
          : k === "replay"
            ? [
                "من نقطة ضوء",
                ...topics,
                "تشكيل البنية",
                "نقش الهوية",
                "هكذا تشكّلت بصمتي",
                "وأنت، كيف تبدو بصمتك؟",
                "بَصمة  |  BASMA",
              ][page]
            : k === "fusion"
              ? ["مداران يقتربان", "بصمة واحدة"][page]
              : "";
    sync();
    if (k === "forge")
      fx(["open", "heat", "open", "click", "heat", "signature"][page]);
    else if (!["movie", "gallery"].includes(k)) pulse(0.66 + page * 0.1);
  }
  function tick(ts: number) {
    if (signal.aborted) return;
    frameId = requestAnimationFrame(tick);
    if (document.hidden || !screenActive) return;
    let dt = Math.min(0.1, (ts - previous) / 1000);
    if (dt < 1 / (quality === "low" ? 30 : 65)) return;
    previous = ts;
    if (!freeze && !lowMotion && !playback?.paused) {
      animTime += dt;
      autoTurn += dt * (step < 0 ? 0.075 : 0.037);
      if (!moving && !playback) {
        rotX = clamp(rotX + vx * dt, -1.45, 1.45);
        rotY += vy * dt;
        vx *= Math.exp(-5 * dt);
        vy *= Math.exp(-5 * dt);
      }
    }
    opening += (hover - opening) * (lowMotion ? 1 : 1 - Math.exp(-dt * 5));
    held += ((hold ? 1 : 0) - held) * (lowMotion ? 1 : 1 - Math.exp(-dt * 7));
    if (dt > 0.052 && quality === "auto" && qualityScale > 0.6 && ++slow > 28) {
      qualityScale *= 0.79;
      slow = 0;
      adjust();
    }
    kick *= Math.exp(-dt * 3.7);
    if (kick < 0.003) kick = 0;
    if (playback?.firstFrame) {
      playback.firstFrame = false;
      playback.start = ts;
      $stage
        .getAnimations()
        .filter(
          (a) => a instanceof CSSAnimation && a.animationName === "arrive",
        )
        .forEach((a) => (a.currentTime = 0));
    }
    let p = playback
      ? Math.max(0, ((playback.paused || ts) - playback.start) / 1000)
      : 0;
    journeyTime = p;
    const currentFilm = playback;
    if (playback) updateFilm(p);
    if (playback !== currentFilm) p = 0;
    let k = playback?.kind || "";
    if (playback?.paused) return;
    if ((!lowMotion && !freeze) || k || kick || moving || frames % 10 === 0) {
      if (frames % 2 === 0 || lowMotion || k) atmosphere(animTime);
      if ((mode === "3d" || k) && step !== 10) drawWorld(animTime, k, p);
      if (
        !k &&
        (step === 99 || (step === 2 && answered[2])) &&
        sound &&
        !freeze &&
        ts > beat
      ) {
        if (step === 2) fx("beat");
        else pulse();
        beat = ts + (1000 / A.r) * (1 + 0.45 * A.j * sin(ts * 0.01));
      }
    }
    frames++;
  }

  const thumbs = new Map<string, string>();
  function galleryArt() {
    if (!R || listed) return;
    const cards = $$("figure[data-render]");
    function loadNext() {
      let fig = cards.shift();
      if (signal.aborted || !R || step !== 10 || !fig?.isConnected || listed)
        return;
      let key = fig.dataset.render!,
        design = key.startsWith("BSM-")
          ? archive.find((r) => r.id === key)?.a
          : example(+key);
      if (!design) return;
      try {
        if (!thumbs.has(key)) {
          const target = new T.Scene(),
            eyes = new T.PerspectiveCamera(35, 1, 0.05, 42);
          eyes.position.z = 6.9;
          target.environment = art.scene.environment;
          for (let node of art.scene.children)
            if (node instanceof T.Light) target.add(node.clone());
          let g = art.sculpture(design);
          target.add(g);
          g.rotation.set(0.28, 0.35, 0.05);
          let r = R.getPixelRatio(),
            v = R.getSize(new T.Vector2());
          try {
            R.setPixelRatio(1);
            R.setSize(350, 350, false);
            R.render(target, eyes);
            thumbs.set(key, world.toDataURL("image/png"));
          } finally {
            clearObject(g);
            R.setPixelRatio(r);
            R.setSize(v.x, v.y, false);
          }
        }
        let img = new Image();
        img.alt = "";
        img.src = thumbs.get(key)!;
        if (!fig.querySelector("img")) fig.prepend(img);
      } catch (e) {
        console.warn(e);
      }
      if (cards.length) setTimeout(loadNext, 75);
    }
    setTimeout(loadNext, 30);
  }
  function pageClass() {
    return step === -2
      ? "home"
      : step === -1
        ? "name"
        : step === 99
          ? "studio"
          : step === 10
            ? "archive"
            : step === 9
              ? "join"
              : "question";
  }

  function present(focus = true) {
    document.body.dataset.page = pageClass();
    document.body.dataset.step = String(step);
    if (step === 9 && invitation) {
      A = copy(invitation.a);
      nick = invitation.n;
    }
    revision++;
    sync();
    if (focus) {
      arrived = performance.now();
      motion.setup(cursor, lowMotion, step);
      if (!lowMotion) motion.reveal();
      if (step === 99) fx("signature");
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: lowMotion ? "instant" : "smooth",
      });
      $copy.querySelector("h1")?.focus({ preventScroll: true });
      if (!lowMotion && step !== 8)
        $stage.animate([{ opacity: 0.72 }, { opacity: 1 }], {
          duration: 380,
          easing: "ease-out",
        });
    }
    newScene();
    if (step === 10) galleryArt();
    adjust();
    if (step >= -1 && step < 8) saveDraft();
  }
  // React dialog contents share the action dispatcher with the current page.
  function dialog(t: string, content: ReactNode, kind = "") {
    motion.hide();
    $panel.className = kind;
    panel = (
      <Fragment key={++panelKey}>
        <div className="panelTitle">
          <h2 id="panelTitle">{t}</h2>
          <Tool go="close" icon="close" label="إغلاق" />
        </div>
        {content}
      </Fragment>
    );
    sync();
    if (!$panel.open) $panel.showModal();
    $panel.scrollTop = 0;
  }
  function menu() {
    dialog(
      "بَصمة",
      <nav>
        {[
          ["home", "الرئيسية"],
          [draft ? "resume" : "start", draft ? "تابع رحلتك" : "ابدأ رحلتك"],
          ["archive", "بصماتي"],
          ["fusion", "دمج البصمات"],
          ["import", "فتح رمز تصميم"],
          ["intro", "شاهد المقدّمة"],
          ["settings", "الإعدادات"],
          ["about", "عن بَصمة"],
          ["privacy", "الخصوصية"],
        ].map(([id, t]) => (
          <Button key={id} go={id}>
            {t}
          </Button>
        ))}
      </nav>,
      "menuPanel",
    );
  }
  function settings() {
    dialog(
      "إعدادات العرض",
      <>
        <p>جودة الرسم</p>
        <div className="row">
          {[
            ["auto", "تلقائية"],
            ["high", "عالية"],
            ["low", "اقتصادية"],
          ].map(([v, t]) => (
            <Button
              key={v}
              go={"quality:" + v}
              className={v === quality ? "on" : ""}
            >
              {t}
            </Button>
          ))}
        </div>
        <label className="check">
          <input
            type="checkbox"
            id="motion"
            defaultChecked={lowMotion}
            onChange={(e) => {
              lowMotion = e.target.checked;
              savePrefs();
            }}
          />
          تقليل الحركة
        </label>
        <label className="check">
          <input
            type="checkbox"
            id="useCursor"
            defaultChecked={cursor}
            onChange={(e) => {
              cursor = e.target.checked;
              savePrefs();
            }}
          />
          مؤشّر بصمة للماوس
        </label>
        <label className="check">
          <input
            type="checkbox"
            id="remember"
            defaultChecked={remember}
            onChange={(e) => {
              remember = e.target.checked;
              savePrefs();
              sync();
            }}
          />
          عرض آخر بصمة محفوظة على الرئيسية
        </label>
        <p>
          يمكنك تدوير المجسّم بالسحب أو بالأسهم، والتقريب بعلامة + والإبعاد
          بعلامة −.
        </p>
      </>,
    );
  }
  function savePrefs() {
    store.set("prefs", { quality, lowMotion, cursor, remember });
    motion.setup(cursor, lowMotion, step);
    if (lowMotion) {
      mouse = { x: 0, y: 0 };
      hover = opening = vx = vy = 0;
      trail = [];
    }
    document.body.classList.toggle("calm", lowMotion);
    qualityScale = 1;
    adjust();
  }
  function how(i = 0) {
    if (A.pair) {
      dialog(
        "كيف اندمجتا؟",
        <>
          <p>{reading(A)}</p>
          <div className="mini">
            {A.pair.map((a, j) => (
              <div key={j}>
                <span
                  style={{ display: "contents" }}
                  dangerouslySetInnerHTML={mark(a)}
                />
                {FAM[family(a)]}
              </div>
            ))}
          </div>
          <p>
            جمعنا مسارَي الرسم وبدّلنا بين مواقع الأجرام، وأخذنا متوسّط
            الإيقاعين.
          </p>
        </>,
      );
      return;
    }
    inspect = i;
    split = true;
    mode = "3d";
    dialog(
      "كيف صُنعت؟",
      <>
        <div className="row">
          {topics.map((x, j) => (
            <Button key={x} go={"layer:" + j} className={j === i ? "on" : ""}>
              {x}
            </Button>
          ))}
        </div>
        <p>{explain(A)[i]}</p>
        {i === 7 && (
          <svg
            viewBox="-65 -65 130 130"
            width="100"
            height="100"
            stroke="#ff6300"
            fill="none"
            strokeWidth="3"
          >
            <path d={trace(A.s)} />
          </svg>
        )}
        {!shared && (
          <Button go={"edit:" + i} className="ghost" icon="edit">
            تعديل هذا الاختيار
          </Button>
        )}
      </>,
      "explain",
    );
  }
  function confirmBox(t: string, fn: () => void) {
    dialog(
      "تأكيد",
      <>
        <p>{t}</p>
        <div className="row">
          <button
            className="primary"
            id="yes"
            onClick={() => {
              $panel.close();
              fn();
            }}
          >
            تأكيد
          </button>
          <Button go="close" className="ghost">
            إلغاء
          </Button>
        </div>
      </>,
    );
  }
  let exportsBusy = false,
    shareKind = "view",
    shareInput = "view",
    exportType: Format = "story",
    exportName = false,
    includeBG = true,
    showWords = true;
  function sharing(invite = false) {
    shareKind = invite ? "fusion" : "view";
    dialog(
      invite ? "دعوة لدمج بصمتين" : "مشاركة بصمتك",
      <>
        <p>
          يتضمّن التصميم الشكل والمسار المبسّط، ويمكن لمن يستلم الرمز إعادة
          تكوين العمل. لن نضيف اسمك إلا إذا اخترت ذلك.
        </p>
        {nick && (
          <label className="check">
            <input type="checkbox" id="allowName" onChange={update} />
            إظهار الاسم
          </label>
        )}
        <textarea
          id="shareText"
          dir="ltr"
          aria-label="رابط أو رمز التصميم"
          readOnly
        />
        <div className="row">
          <Button go="copy" className="primary">
            نسخ
          </Button>
          <Button go="recipe" className="ghost" icon="down">
            تنزيل ملف التصميم
          </Button>
          {typeof navigator.share === "function" && (
            <Button go="native" className="ghost" icon="share">
              مشاركة
            </Button>
          )}
        </div>
        <p>
          {location.protocol.startsWith("http")
            ? "يفتح الرابط البصمة عند كلّ من يملك صلاحية الدخول إلى الموقع."
            : "هذه نسخة محلية. أرسل الرمز أو الملف مع نسخة الموقع، ثم اختر «فتح رمز تصميم» على الجهاز الآخر."}
        </p>
      </>,
    );
    function update() {
      let str = encode(
        A,
        $<HTMLInputElement>("#allowName")?.checked ? nick : "",
      );
      let local = "BASMA:" + shareKind + ":" + str;
      $<HTMLInputElement>("#shareText").value = location.protocol.startsWith(
        "http",
      )
        ? location.href.split("#")[0] + "#/" + shareKind + "/" + str
        : local;
    }
    update();
  }
  async function doShare(what: string) {
    let box = $<HTMLInputElement>("#shareText"),
      v = box.value;
    if (what === "recipe")
      download(
        blobFor(
          JSON.stringify({
            basma: shareKind,
            code: encode(
              A,
              $<HTMLInputElement>("#allowName")?.checked ? nick : "",
            ),
          }),
        ),
        idOf(A) + ".basma",
      );
    if (what === "copy") {
      try {
        await navigator.clipboard.writeText(v);
        note("تم النسخ");
      } catch {
        box.focus();
        box.select();
        if (!document.execCommand("copy")) note("حدّد الرمز وانسخه من الحقل");
        else note("تم النسخ");
      }
    }
    if (what === "native")
      try {
        await navigator.share({
          title: "بَصمة",
          ...(v.startsWith("http") ? { url: v } : { text: v }),
        });
      } catch (e) {
        if ((e as Error).name !== "AbortError")
          note("تعذّرت المشاركة، جرّب نسخ الرمز.");
      }
  }
  function importer(kind = "view") {
    shareInput = kind;
    dialog(
      "فتح تصميم",
      <>
        <p>ألصق رمز البصمة أو رابطها، أو افتح ملف تصميم محفوظاً.</p>
        <textarea
          dir="ltr"
          id="incoming"
          aria-label="رمز التصميم"
          maxLength={5800}
        />
        <div className="row">
          <Button go="read" className="primary">
            فتح
          </Button>
          <Button go="browse" className="ghost">
            اختر ملفاً
          </Button>
        </div>
      </>,
    );
  }
  function ingest(v: string, kind = "view") {
    try {
      let s = v.trim();
      if (s.length > 5800) throw Error();
      if (s.startsWith("{")) {
        let j = JSON.parse(s);
        s = "BASMA:" + j.basma + ":" + j.code;
      }
      const m = s.match(/(?:BASMA:|#\/)(view|fusion)[:/]([A-Za-z0-9_-]+)$/);
      let r = decode(m ? m[2] : s);
      $panel.close();
      if (kind === "mix") {
        combine(A, r.a, nick, r.n);
        return true;
      }
      if (m?.[1] === "fusion") {
        invitation = r;
        store.set("invite", r);
        move(9, false);
      } else openArt(r.a, r.n, true);
      return true;
    } catch {
      note("رمز التصميم غير صالح. تأكّد من نسخه كاملاً.");
      return false;
    }
  }
  function exportMenu() {
    exportName = false;
    includeBG = true;
    showWords = true;
    exportType = mode === "logo" ? "svg" : "story";
    dialog(
      "تنزيل البصمة",
      <>
        <div id="preview" />
        <div className="formats">
          {[
            ["story", A.pair ? "بطاقة مشتركة" : "بطاقة القصة"],
            ["phone", "خلفية هاتف"],
            ["desktop", "خلفية 4K"],
            ["object", "صورة المجسّم"],
            ["svg", "شعار SVG"],
            ["png", "شعار PNG"],
            ["glb", "مجسّم GLB"],
            ["spin", "فيديو دوران"],
            ["film", "فيديو الرحلة"],
          ]
            .filter(
              ([t]) => R || !["glb", "spin", "film", "object"].includes(t),
            )
            .map(([k, t]) => (
              <Button key={k} go={"format:" + k}>
                {t}
              </Button>
            ))}
        </div>
        <div id="toggles">
          <label className="check">
            <input
              id="withName"
              type="checkbox"
              onChange={(e) => {
                exportName = e.target.checked;
                refreshPreview();
              }}
            />
            إظهار الاسم
          </label>
          <label className="check">
            <input
              id="withText"
              type="checkbox"
              defaultChecked
              onChange={(e) => {
                showWords = e.target.checked;
                refreshPreview();
              }}
            />
            النصوص
          </label>
          <label className="check">
            <input
              id="withBg"
              type="checkbox"
              defaultChecked
              onChange={(e) => {
                includeBG = e.target.checked;
                refreshPreview();
              }}
            />
            الخلفية
          </label>
        </div>
        <small id="exportHelp" />
        <Button go="download" className="primary" icon="down">
          <span id="downloadText">تنزيل الملف</span>
        </Button>
      </>,
      "exportPanel",
    );
    refreshPreview();
  }
  let previewNo = 0;
  // Temporarily render at export resolution, then restore the live view.
  function exportFrame(size: number, film = "", p = 0, withName = false) {
    if (!R) return null;
    const dims = [sceneW, sceneH],
      oldRatio = R.getPixelRatio(),
      oldRes = R.getSize(new T.Vector2()),
      oldN = nick;
    const engraving = model?.getObjectByName("engraving");
    let anon;
    try {
      if (engraving && !withName && nick) {
        engraving.visible = false;
        anon = art.engrave(model!, idOf(A));
      }
      sceneW = size;
      sceneH = size;
      art.cam.aspect = 1;
      R.setPixelRatio(1);
      R.setSize(size, size, false);
      drawWorld(animTime, film, p);
      return paintCanvas(size, size, (c) => c.drawImage(world, 0, 0));
    } finally {
      if (anon) {
        clearObject(anon);
        engraving!.visible = true;
      }
      nick = oldN;
      [sceneW, sceneH] = dims;
      art.cam.aspect = sceneW / sceneH;
      R.setPixelRatio(oldRatio);
      R.setSize(oldRes.x, oldRes.y, false);
      drawWorld(animTime);
    }
  }
  function card(
    c: CanvasRenderingContext2D,
    w: number,
    h: number,
    im: CanvasImageSource | null,
    mark: HTMLImageElement,
    opts: {
      words?: boolean;
      name?: string;
      back?: boolean;
      story?: boolean;
      caption?: string;
      wallpaper?: boolean;
      cache?: HTMLCanvasElement;
    } = {},
  ) {
    let {
      words = true,
      name = "",
      back = true,
      story = false,
      caption = "",
      wallpaper = false,
    } = opts;
    let d = Math.min(w, h),
      portrait = h > w;
    c.save();
    c.clearRect(0, 0, w, h);
    if (back) {
      if (opts.cache) c.drawImage(opts.cache, 0, 0);
      else fingerprint(c, w, h, A, 0, true);
      let g = c.createRadialGradient(
        w / 2,
        h * 0.46,
        0,
        w / 2,
        h * 0.46,
        d * 0.61,
      );
      g.addColorStop(0, "#ff64123b");
      g.addColorStop(1, "#ff770000");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    let size = d * (portrait ? 1 : 0.89),
      cy = story ? h * 0.416 : h * 0.5;
    c.drawImage(im || mark, (w - size) / 2, cy - size / 2, size, size);
    const write = (
      s: string,
      y: number,
      px: number,
      col = white,
      font = "Tajawal",
      bold = 900,
    ) => {
      c.font = bold + " " + px + 'px "' + font + '"';
      c.fillStyle = col;
      c.textAlign = "center";
      c.direction = font === "Tajawal" ? "rtl" : "ltr";
      c.fillText(s, w / 2, y, w * 0.9);
    };
    if (words) {
      write(
        "B A S M A",
        portrait ? h * 0.103 : h * 0.071,
        d * 0.032,
        orange,
        "Sora",
        600,
      );
      if (story) {
        let a = d * 0.155;
        c.drawImage(mark, (w - a) / 2, h * 0.675, a, a);
        write(name || artTitle(A), h * 0.813, d * 0.073);
        write(
          (name ? artTitle(A) + "  ·  " : "") +
            FAM[family(A)] +
            "  /  " +
            options[1][A.e][0],
          h * 0.855,
          d * 0.035,
          "#cbcac9",
          "Tajawal",
          500,
        );
        write(idOf(A), h * 0.913, d * 0.027, orange, "Space Mono", 400);
      } else if (wallpaper)
        write(
          name || idOf(A),
          h * 0.918,
          d * 0.035,
          white,
          name ? "Tajawal" : "Space Mono",
          name ? 900 : 400,
        );
    }
    if (caption) write(caption, h * 0.79, d * 0.053);
    c.restore();
  }
  const videoKind = (k: string) => ["film", "spin"].includes(k);
  async function renderFile(preview = false) {
    const logo = exportType === "svg" || exportType === "png",
      mark = await svgImage(A, logo ? color : orange);
    const [w, h] = {
        desktop: [3840, 2160],
        story: [1080, 1920],
        phone: [1440, 2560],
        object: [2048, 2048],
        svg: [1024, 1024],
        png: [2048, 2048],
        glb: [800, 800],
        film: [720, 1280],
        spin: [720, 1280],
      }[exportType],
      s = preview ? 450 / Math.max(w, h) : 1;
    const useName =
      exportName && showWords && !videoKind(exportType) && exportType !== "glb";
    const im = logo
      ? null
      : exportFrame(preview ? 410 : Math.min(2160, w, h), "", 0, useName);
    return paintCanvas(Math.round(w * s), Math.round(h * s), (c, x, y) => {
      if (logo) c.drawImage(mark, 0, 0, x, y);
      else
        card(c, x, y, im, mark, {
          name: useName ? nick : "",
          words: showWords && exportType !== "object",
          back: includeBG,
          story: exportType === "story",
          wallpaper: ["phone", "desktop"].includes(exportType),
        });
    });
  }
  async function refreshPreview() {
    let t = ++previewNo;
    const k = exportType,
      logo = ["png", "svg"].includes(k),
      video = ["film", "spin"].includes(k),
      obj = k === "glb";
    $$(".formats button").forEach((b) =>
      b.classList.toggle("on", b.dataset.go === "format:" + k),
    );
    $<HTMLInputElement>("#withName").parentElement!.hidden =
      !nick || logo || !showWords || obj || video;
    $<HTMLInputElement>("#withText").parentElement!.hidden =
      logo || obj || video || k === "object";
    $<HTMLInputElement>("#withBg").parentElement!.hidden = logo || obj || video;
    $("#exportHelp").textContent = obj
      ? "هندسة وخامات ثابتة، دون تأثيرات الضوء والجزيئات أو الاسم."
      : video
        ? "فيديو صامت. قد يستغرق تجهيز الإطارات بضع دقائق. أبقِ النافذة مفتوحة."
        : logo
          ? "اللون من تبويب «الشعار». الخلفية شفافة."
          : "";
    try {
      let frame = await renderFile(true);
      if (t === previewNo && $("#preview")) {
        $("#preview").replaceChildren(frame);
        $("#preview").classList.toggle("paper", logo && color === "#111111");
      }
    } catch {
      note("تعذّرت المعاينة بهذا المقاس.");
    }
  }
  function exportModel() {
    let g = art.sculpture(A);
    let clean = new T.Group();
    g.updateMatrixWorld(true);
    g.traverse((node) => {
      const o = node as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
      if (
        !o.isMesh ||
        node instanceof T.InstancedMesh ||
        o.name === "engraving"
      )
        return;
      let m = o.material,
        material = new T.MeshStandardMaterial({
          color: m.color || 0xff6200,
          metalness: m.metalness || 0,
          roughness: m.roughness || 0.4,
          side: T.DoubleSide,
          map: m.map || null,
          transparent: m.transparent,
        });
      let n = new T.Mesh(o.geometry.clone(), material);
      n.applyMatrix4(o.matrixWorld);
      clean.add(n);
    });
    return new Promise<Blob>((resolve, reject) => {
      let stop = setTimeout(() => reject(Error("timeout")), 20000);
      new GLTFExporter().parse(
        clean,
        (b) => {
          clearTimeout(stop);
          resolve(blobFor(b as ArrayBuffer, "model/gltf-binary"));
          clearObject(clean);
          clearObject(g);
        },
        { binary: true, onlyVisible: true },
      );
    });
  }
  async function video(kind: string): Promise<[Blob, string]> {
    if (!R || !model) throw Error("3D unavailable");
    let out = paintCanvas(720, 1280, () => {}),
      ctx = out.getContext("2d")!;
    const fixed = out.toDataURL("image/webp").startsWith("data:image/webp");
    if (!fixed && (!out.captureStream || !window.MediaRecorder)) throw Error();
    let type = fixed
      ? "video/webm"
      : ["video/webm;codecs=vp8", "video/webm", "video/mp4"].find((t) =>
          MediaRecorder.isTypeSupported(t),
        );
    if (!type) throw Error();
    let mark = await svgImage(A, orange),
      duration = kind === "film" ? 14 : 6,
      chunks: Blob[] = [],
      stream = fixed ? null : out.captureStream(25);
    let rec = fixed
      ? null
      : new MediaRecorder(stream!, {
          mimeType: type,
          videoBitsPerSecond: 4400000,
        });
    const done = fixed
      ? null
      : new Promise<Blob>((resolve, reject) => {
          rec!.ondataavailable = (e) => {
            if (e.data.size) chunks.push(e.data);
          };
          rec!.onstop = () => resolve(new Blob(chunks, { type }));
          rec!.onerror = reject;
        });
    const original = model,
      oldZoom = zoom,
      oldRot = rotX;
    const w = sceneW,
      h = sceneH,
      r = R.getPixelRatio(),
      orig = R.getSize(new T.Vector2());
    screenActive = false;
    try {
      original.visible = false;
      model = art.sculpture(A);
      art.scene.add(model);
      zoom = 1;
      rotX = 0.07;
      sceneW = sceneH = 720;
      art.cam.aspect = 1;
      R.setPixelRatio(1);
      R.setSize(720, 720, false);
      const fps = 24,
        total = duration * fps,
        writer = fixed ? webmTrack(720, 1280, fps, total) : null,
        cache = paintCanvas(720, 1280, (c, w, h) =>
          fingerprint(c, w, h, A, 0, true),
        );
      rec?.start();
      let start = performance.now(),
        i = 0;
      do {
        let p = fixed ? i / fps : (performance.now() - start) / 1000;
        let replay = kind === "film",
          caption = replay
            ? [
                "من نقطة ضوء",
                ...topics,
                "صهر العناصر",
                "تشكيل البنية",
                "هكذا تشكّلت بصمتي",
                "وأنت، كيف تبدو بصمتك؟",
                "بَصمة  |  BASMA",
              ][Math.min(13, Math.floor(p))]
            : "";
        drawWorld(
          replay ? p : 0,
          replay ? "replay" : "spin",
          replay ? p : (p / duration) * TAU,
        );
        card(ctx, 720, 1280, replay && p >= 12 ? mark : world, mark, {
          words: true,
          caption,
          cache,
        });
        if ($("#exportHelp"))
          $("#exportHelp").textContent =
            "جارٍ التسجيل… " + Math.round(clamp(p / duration) * 100) + "٪";
        if (fixed) {
          await writer!.add(out, i++);
        } else await new Promise((r) => setTimeout(r, 35));
      } while (fixed ? i < total : performance.now() - start < duration * 1000);
      if (fixed) return [writer!.finish(), "webm"];
      rec!.stop();
      return [await done!, type.includes("mp4") ? "mp4" : "webm"];
    } finally {
      stream?.getTracks().forEach((t) => t.stop());
      clearObject(model);
      model = original;
      model.visible = true;
      rotX = oldRot;
      zoom = oldZoom;
      sceneW = w;
      sceneH = h;
      R.setPixelRatio(r);
      R.setSize(orig.x, orig.y, false);
      screenActive = true;
      adjust();
      drawWorld(animTime);
    }
  }
  async function saveExport() {
    if (exportsBusy) return;
    exportsBusy = true;
    let k = exportType;
    let el = $("#downloadText");
    el.textContent = "جارٍ التجهيز…";
    $panel
      .querySelectorAll<HTMLButtonElement | HTMLInputElement>("button,input")
      .forEach((b) => (b.disabled = true));
    try {
      await document.fonts.ready;
      let ext = "png",
        blob;
      if (k === "svg") {
        blob = blobFor(emblem(A, color), "image/svg+xml");
        ext = "svg";
      } else if (k === "glb") {
        blob = await exportModel();
        ext = "glb";
      } else if (["spin", "film"].includes(k)) {
        [blob, ext] = await video(k);
      } else {
        try {
          blob = await pngOf(await renderFile());
        } catch (e) {
          if (k !== "desktop") throw e;
          let small = paintCanvas(1920, 1080, () => {});
          card(
            small.getContext("2d")!,
            1920,
            1080,
            exportFrame(1080),
            await svgImage(A, orange),
            { wallpaper: true },
          );
          blob = await pngOf(small);
          note("تم تقليل الدقة إلى 1080p");
        }
      }
      download(blob, idOf(A) + "-" + k + "." + ext);
      $("#exportHelp").textContent = "تم تجهيز الملف · " + ext.toUpperCase();
    } catch (e) {
      console.warn(e);
      $("#exportHelp").textContent =
        "تعذّر هذا التنسيق على جهازك. جرّب تنزيل صورة أو شعار SVG.";
    } finally {
      exportsBusy = false;
      el.textContent = "تنزيل الملف";
      $panel
        .querySelectorAll<HTMLButtonElement | HTMLInputElement>("button,input")
        .forEach((b) => (b.disabled = false));
    }
  }
  // Journey navigation, history and user actions.
  let returnArt: (Design & { shared: boolean }) | null = null;
  function routeFor(n: number) {
    return n === -2
      ? "#/"
      : n === 10
        ? "#/archive"
        : n === 9
          ? "#/fusion"
          : n === 99
            ? "#/studio"
            : "#/journey/" + (n + 1);
  }
  function route(n: number, replace = false) {
    try {
      history[replace ? "replaceState" : "pushState"](
        { step: n },
        "",
        routeFor(n),
      );
    } catch {}
  }
  function move(n: number, update = true) {
    clearTimeout(saveTimer);
    step = n;
    timeline = false;
    phase = 8;
    selected = step;
    hover = 0;
    draw = [];
    if (update) route(n);
    if (n === 99 && !shared)
      try {
        sessionStorage.setItem("bs.last", JSON.stringify({ a: A, n: nick }));
      } catch {}
    resetView();
    taps = [];
    kick = 0.75;
    present();
  }
  function openArt(a: Recipe, n: string, isShared: boolean, update = false) {
    A = copy(a);
    nick = n;
    shared = isShared;
    answered = Array(8).fill(true);
    fix = 1;
    move(99, update);
  }
  function home(update = true) {
    A = fresh();
    nick = "";
    shared = false;
    answered = [];
    fix = 0;
    move(-2, update);
  }
  function resume(n?: number) {
    if (!draft) return home();
    A = copy(draft.a);
    nick = draft.n;
    shared = false;
    answered = [...draft.answered];
    fix = draft.fix || 0;
    move(n === undefined ? draft.step : n, n === undefined);
  }
  function goNew(keep = false) {
    let v = keep ? invitation : null;
    function start() {
      forceReset();
      if (v) {
        invitation = v;
        store.set("invite", v);
      }
      move(-1);
    }
    if (draft)
      confirmBox(
        "تريد بدء رحلة جديدة وحذف المسوّدة؟ لن تتأثر بصماتك المحفوظة.",
        start,
      );
    else start();
  }
  function combine(a: Recipe, b: Recipe, n: string, n2: string) {
    let mixed = fusion(a, b);
    nick = shortName([n, n2].filter(Boolean).join(" × "));
    A = mixed;
    shared = false;
    invitation = null;
    store.set("invite", null);
    move(99);
    filmStart("fusion", 5.4, () => {
      newScene();
      kick = 1;
    });
  }
  function finish() {
    const done = () => {
      if (!shared) {
        draft = null;
        saveDb("draft", null);
      }
      if (invitation) {
        combine(invitation.a, A, invitation.n, nick);
        return;
      }
      move(99);
      kick = 1;
    };
    move(8);
    filmStart("forge", 11, done);
  }
  function next() {
    if (step < 0 || step > 7) return;
    if (step === 5 && fix < 1 && answered[5])
      return note("أكمل التشكيل بالسحب أو اختر «إتمام تلقائي».");
    if (!answered[step] && ![3, 4].includes(step))
      return note(
        step === 7
          ? "ارسم خطّاً أو اختر شكلاً جاهزاً."
          : step === 2
            ? "أكمل النقرات أو اختر إيقاعاً جاهزاً."
            : "اختر ما يشبهك أولاً.",
      );
    answered[step] = true;
    saveDraft();
    const current = step;
    sync();
    if (step === 4) fx("break");
    filmStart("enter", 0.89, () =>
      current === 7 ? finish() : move(current + 1),
    );
  }
  function pick(i: number) {
    if (![0, 1, 5, 6].includes(step) || !options[step][i]) return;
    A[keys[step] as "d" | "e" | "f" | "l"] = i;
    answered[step] = true;
    if (step === 5) fix = 0;
    kick = 0.9;
    present(false);
    $('[data-go="pick:' + i + '"]')?.focus({ preventScroll: true });
  }
  function tap() {
    if (taps.length >= 6) taps = [];
    taps.push(performance.now());
    kick = 1;
    if (taps.length === 1) answered[2] = false;
    if (taps.length === 6) {
      Object.assign(A, measure(taps));
      answered[2] = true;

      saveDraft();
    }
    sync();
  }
  function setMode(nextMode: string) {
    mode = nextMode;
    sync();
    if (nextMode === "3d") drawWorld(animTime);
  }
  function handle(a: string) {
    if (exportsBusy) return;
    lastAction = performance.now();
    const [id, k] = a.split(":"),
      i = Number(k);
    if (playback) {
      if (id === "stop") filmEnd();
      if (id === "filmPause") {
        if (playback.paused) {
          playback.start += performance.now() - playback.paused;
          playback.paused = 0;
        } else playback.paused = performance.now();
        sync();
      }
      return;
    }
    if (id === "phase") {
      if (timeline) {
        phase = clamp(i, 0, 8);
        kick = 0.055;
        sync();
        drawWorld(animTime);
      }
      return;
    }
    if (id === "timeline") {
      timeline = !timeline;
      phase = 8;
      mode = "3d";
      split = wire = false;
      freeze = false;
      resetView();
      sync();
      newScene();
      adjust();
      drawWorld(animTime);
      if (innerWidth < 850)
        window.scrollTo({ top: 0, behavior: lowMotion ? "instant" : "smooth" });
      return;
    }
    if (id === "gallery") {
      setMode("3d");
      filmStart("gallery", 1e9, () => present(false));
      return;
    }
    if (id !== "audio")
      fx(
        id === "tap" ? "beat" : id === "pick" && step === 5 ? "break" : "click",
      );
    if (
      timeline &&
      ["export", "fusion", "share", "how", "movie", "replay"].includes(id)
    ) {
      timeline = false;
      phase = 8;
      newScene();
      sync();
    }

    if (
      ![
        "layer",
        "format",
        "download",
        "share",
        "recipe",
        "copy",
        "native",
        "browse",
        "read",
        "quality",
        "close",
      ].includes(id) &&
      $panel.open
    )
      $panel.close();
    switch (id) {
      case "close":
        $panel.close();
        break;
      case "home":
        home();
        break;
      case "start":
        if (step === -2 && !draft) filmStart("enter", 0.72, () => goNew());
        else goNew();
        break;
      case "resume":
        resume();
        break;
      case "accept":
        goNew(true);
        break;
      case "intro":
        home();
        if (!R || lowMotion)
          note("فعّل الحركة والعرض الثلاثي الأبعاد لتشغيل المقدّمة.");
        else filmStart("intro", 7);
        break;
      case "audio":
        toggleAudio();
        break;
      case "menu":
        menu();
        break;
      case "archive":
        move(10);
        break;
      case "about":
        dialog(
          "عن بَصمة",
          <>
            <p>
              أنت تشارك في صناعة هذا العمل. باب تختاره، وإيقاع تنقره، ومسار
              ترسمه بيدك. تتحوّل هذه الاختيارات إلى منحوتة رقمية وشعار يمكنك
              الاحتفاظ بهما.
            </p>
            <p>
              بَصمة تجربة فنيّة، ولا تجمع بصمات الأصابع أو تقدّم تشخيصاً نفسياً.
            </p>
          </>,
        );
        break;
      case "privacy":
        dialog(
          "خصوصيّتك",
          <>
            <p>
              تُحفظ مسوّدتك وأعمالك على هذا المتصفّح فقط. لن يُرفع اسمك أو رسمك
              إلى خادم. حذف بيانات المتصفّح قد يزيل أعمالك المحفوظة.
            </p>
            <p>
              مشاركة العمل اختياريّة. الرابط يتضمّن قيماً تصف الشكل ومساراً
              مبسّطاً للرسم، ويمكن لأي شخص معه الرمز قراءتها. لا ترسم توقيعك
              القانوني.
            </p>
            <Button go="clear" className="ghost" icon="trash">
              حذف بياناتي من هذا الجهاز
            </Button>
          </>,
        );
        break;
      case "clear":
        confirmBox(
          "سيتم حذف كلّ البصمات والمسوّدات والتفضيلات المحليّة.",
          () => {
            forceReset();
            returnArt = null;
            thumbs.clear();
            archive = [];
            saveDb("archive", null);
            store.set("prefs", null);
            lowMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
            quality = "auto";
            remember = false;
            cursor = true;
            savePrefs();
            home();
            note("حُذفت بياناتك المحلّية");
          },
        );
        break;
      case "settings":
        settings();
        break;
      case "quality":
        quality = k;
        savePrefs();
        settings();
        break;
      case "prev":
        move(step - 1);
        break;
      case "next":
        next();
        break;
      case "pick":
        pick(i);
        break;
      case "tap":
        tap();
        break;
      case "retry":
        taps = [];
        answered[2] = false;
        present(false);
        break;
      case "rhythm":
        A.r = options[2][i][1];
        A.j = options[2][i][2];
        answered[2] = true;
        taps = [];
        kick = 1;
        present(false);
        break;
      case "arrange":
        A.orb = presetOrbit(i);
        answered[3] = true;
        kick = 0.98;
        present(false);
        break;
      case "repair":
        fix = 1;
        present(false);
        kick = 0.9;
        break;
      case "stroke":
        A.s = stroke(i);
        kick = 1;
        answered[7] = true;
        present(false);
        break;
      case "erase":
        A.s = [];
        draw = [];
        answered[7] = false;
        present(false);
        break;
      case "three":
        setMode("3d");
        break;
      case "logo":
        setMode("logo");
        break;
      case "color":
        color = [orange, white, "#111111"][i];
        sync();
        break;
      case "zin":
        zoom = clamp(zoom + 0.15, 0.65, 1.95);
        break;
      case "zout":
        zoom = clamp(zoom - 0.15, 0.65, 1.95);
        break;
      case "lamp":
        shine = (shine + 0.33) % 1.34;
        break;
      case "wire":
        wire = !wire;
        setMaterials();
        sync();
        break;
      case "split":
        split = !split;
        sync();
        break;
      case "freeze":
        freeze = !freeze;
        sync();
        break;
      case "reset":
        resetView();
        present(false);
        break;
      case "movie":
        filmStart("movie", 1e9, () => present(false));
        break;
      case "replay":
        if (!R || lowMotion) {
          dialog(
            "رحلة تكوينك",
            topics.map((n, i) => (
              <p key={n}>
                {n} · {explain(A)[i]}
              </p>
            )),
          );
          break;
        }
        mode = "3d";
        sync();
        filmStart("replay", 14, () => present(false));
        break;
      case "how":
        if (!R)
          dialog(
            "كيف صُنعت؟",
            explain(A).map((p, i) => (
              <p key={i}>
                <strong>{topics[i]}</strong> · {p}
              </p>
            )),
          );
        else how();
        break;
      case "layer":
        how(i);
        break;
      case "edit": {
        let old = copy(A),
          owner = nick;
        const act = () => {
          A = old;
          nick = owner;
          shared = false;
          answered = Array(8).fill(true);
          fix = 1;
          invitation = null;
          store.set("invite", null);
          move(i);
        };
        if (draft)
          confirmBox("استبدال المسوّدة الحالية لتعديل هذا العمل؟", act);
        else act();
        break;
      }
      case "list":
        listed = !listed;
        present(false);
        break;
      case "open": {
        let r = archive.find((r) => r.id === k);
        openArt(r ? r.a : example(i), r?.n || "", false, true);
        break;
      }
      case "save":
        saveArt();
        break;
      case "rename": {
        let r = archive.find((r) => r.id === k);
        if (!r) return;
        dialog(
          "تعديل عنوان العمل",
          <>
            <input
              id="newTitle"
              aria-label="اسم العمل"
              maxLength={28}
              defaultValue={r.title}
            />
            <button
              className="primary"
              id="saveTitle"
              onClick={() => {
                r.title =
                  shortName($<HTMLInputElement>("#newTitle").value) || r.title;
                saveDb("archive", archive);
                $panel.close();
                present(false);
              }}
            >
              حفظ
            </button>
          </>,
        );
        break;
      }
      case "remove":
        confirmBox("حذف هذه البصمة من الأرشيف؟", () => {
          archive = archive.filter((x) => x.id !== k);
          saveDb("archive", archive);
          present(false);
        });
        break;
      case "export":
        exportMenu();
        break;
      case "format":
        exportType = k as Format;
        refreshPreview();
        break;
      case "download":
        saveExport();
        break;
      case "share":
        sharing();
        break;
      case "invite":
        sharing(true);
        break;
      case "native":
      case "recipe":
      case "copy":
        doShare(id);
        break;
      case "import":
        importer();
        break;
      case "importMix":
        importer("mix");
        break;
      case "browse":
        $<HTMLInputElement>("#import").click();
        break;
      case "read":
        ingest($<HTMLInputElement>("#incoming").value, shareInput);
        break;
      case "fusion":
        if (step !== 99) {
          if (!archive.length)
            return dialog(
              "دمج البصمات",
              <>
                <p>أنشئ أول بصمة أو افتح رمز صديقك لتبدأ الدمج.</p>
                <Action go="start" label="ابدأ رحلتك" />
                <Button go="import" className="ghost">
                  فتح رمز تصميم
                </Button>
              </>,
            );
          A = copy(archive[0].a);
          nick = archive[0].n;
        }
        invitation = null;
        store.set("invite", null);
        returnArt = { a: A, n: nick, shared };
        move(9);
        break;
      case "combine": {
        let r = archive.find((x) => x.id === k);
        if (r) combine(A, r.a, nick, r.n);
        break;
      }
      case "demoMix":
        combine(A, example(3), nick, "");
        break;
      case "cancelMix":
        invitation = null;
        store.set("invite", null);
        if (returnArt)
          openArt(returnArt.a, returnArt.n, returnArt.shared, true);
        else home();
        break;
    }
  }

  function name(value: string) {
    selected = nick.length % 8;
    kick = 1;
    nick = shortName(value);
    A.k = hash(nick) % 65536;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 220);
  }
  function path(value: number) {
    A.p = value;
    answered[4] = true;
    kick = 0.53;
    sync();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (step === 4) {
        newScene();
        saveDraft();
      }
    }, 135);
  }
  function enter() {
    nick = shortName($<HTMLInputElement>("#name").value);
    if (!nick) return note("اكتب اسماً أو لقباً للبدء.");
    A.k = hash(nick.normalize("NFC")) % 65536;
    if (!playback) {
      fx("open");
      filmStart("enter", 0.9, () => move(0));
    }
  }
  $<HTMLInputElement>("#import").onchange = async (e) => {
    let f = (e.target as HTMLInputElement).files?.[0];
    if (f) {
      if (f.size > 7200) note("ملف كبير أو غير صالح");
      else ingest(await f.text(), shareInput);
    }
    (e.target as HTMLInputElement).value = "";
  };
  $panel.addEventListener(
    "cancel",
    (e) => {
      if (exportsBusy) e.preventDefault();
    },
    { signal },
  );
  $panel.addEventListener(
    "close",
    () => {
      if ($panel.open) return;
      panel = null;
      previewNo++;
      if (inspect !== -1) {
        inspect = -1;
        split = false;
      }
      sync();
    },
    { signal },
  );
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && playback) filmEnd();
      else if (e.key === "Escape" && timeline && !$panel.open)
        handle("timeline");
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      lastAction = performance.now();
      if (lowMotion) return;
      mouse = {
        x: (2 * e.clientX) / innerWidth - 1,
        y: (2 * e.clientY) / innerHeight - 1,
      };
      if (
        !lowMotion &&
        !moving &&
        e.pointerType !== "touch" &&
        !(e.target as Element).closest("button,input,dialog,textarea,#draw")
      ) {
        // Let the glow fade out before reaching controls, even on transparent buttons.
        const d = controlDistance(e.clientX, e.clientY);
        if (d < 18) return;
        trail.push({
          x: e.clientX,
          y: e.clientY,
          t: performance.now(),
          strength: ease((d - 18) / 82),
        });
        if (trail.length > 10) trail.shift();
      }
    },
    { signal },
  );
  let pointerStart: number[] | null = null;
  let lastTouch = 0;
  world.onpointerdown = (e) => {
    if (playback?.kind === "gallery") {
      if (lastTouch && performance.now() - lastTouch < 340) {
        lastTouch = 0;
        filmEnd();
        return;
      }
      lastTouch = performance.now();
    } else if (playback) return;
    world.setPointerCapture(e.pointerId);
    moving = true;
    vx = vy = 0;
    lastDrag = performance.now();
    if (step < 0 || step === 99)
      holdTimer = setTimeout(() => {
        if (moving) {
          hold = true;
          kick = 0.27;
        }
      }, 460);

    pointerStart = [e.clientX, e.clientY, rotX, rotY];
    if (!lowMotion)
      trail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  };
  world.onpointermove = (e) => {
    if (!moving || !pointerStart) return;
    const dt = Math.max(0.008, (performance.now() - lastDrag) / 1000);
    lastDrag = performance.now();
    if (hypot(e.clientX - pointerStart[0], e.clientY - pointerStart[1]) > 7) {
      clearTimeout(holdTimer);
      hold = false;
    }
    let oldX = rotX,
      oldY = rotY;
    rotY = pointerStart[3] + (e.clientX - pointerStart[0]) * 0.012;
    rotX = clamp(
      pointerStart[2] + (e.clientY - pointerStart[1]) * 0.01,
      -1.45,
      1.45,
    );
    vy = clamp((rotY - oldY) / dt, -4, 4);
    vx = clamp((rotX - oldX) / dt, -1.5, 1.5);
  };
  world.onpointerenter = () => {
    if (!lowMotion) hover = 1;
  };
  world.onpointerleave = () => {
    hover = 0;
  };
  world.onpointercancel = () => {
    moving = false;
    clearTimeout(holdTimer);
    hold = false;
    if (performance.now() - lastDrag > 90) vx = vy = 0;
    pointerStart = null;
  };
  world.onpointerup = (e) => {
    moving = false;
    clearTimeout(holdTimer);
    hold = false;
    if (performance.now() - lastDrag > 90) vx = vy = 0;
    if (
      pointerStart &&
      picking.length &&
      R &&
      hypot(e.clientX - pointerStart[0], e.clientY - pointerStart[1]) < 12
    ) {
      let rec = world.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          (2 * (e.clientX - rec.x)) / rec.width - 1,
          1 - (2 * (e.clientY - rec.y)) / rec.height,
        ),
        art.cam,
      );
      let o = ray
        .intersectObjects(picking, true)
        .find((h) => !(h.object instanceof T.Sprite))?.object;
      while (o && o.parent !== choice) o = o.parent ?? undefined;
      if (o && !playback) pick(o.userData.i);
    }
    pointerStart = null;
  };
  world.onkeydown = (e) => {
    if (
      [
        "ArrowRight",
        "ArrowLeft",
        "ArrowDown",
        "ArrowUp",
        "+",
        "-",
        "=",
      ].includes(e.key)
    ) {
      e.preventDefault();
      rotY += e.key === "ArrowRight" ? 0.18 : e.key === "ArrowLeft" ? -0.18 : 0;
      rotX += e.key === "ArrowDown" ? 0.18 : e.key === "ArrowUp" ? -0.18 : 0;
      if (["+", "=", "-"].includes(e.key))
        handle(e.key === "-" ? "zout" : "zin");
    }
  };
  world.onwheel = (e) => {
    if (
      step === 99 &&
      (e.ctrlKey || document.body.scrollHeight <= innerHeight)
    ) {
      e.preventDefault();
      zoom = clamp(zoom - e.deltaY * 0.001, 0.6, 2);
    }
  };
  function fromRoute() {
    if (exportsBusy) return;
    if ($panel.open) $panel.close();
    if (playback) {
      playback.end = null;
      filmEnd();
    }
    let hash = location.hash;
    if (/^#\/(view|fusion)\//.test(hash)) {
      if (!ingest(hash)) home(false);
      return;
    }
    if (hash === "#/archive") {
      move(10, false);
      return;
    }
    if (hash.startsWith("#/journey/") && draft) {
      resume(clamp(Number(hash.split("/")[2]) || 0, 0, draft.step + 1) - 1);
      return;
    }
    if (hash === "#/studio") {
      let result;
      try {
        result = JSON.parse(sessionStorage.getItem("bs.last") ?? "null");
      } catch {}
      if (result)
        try {
          openArt(canonical(result.a), shortName(result.n), !!result.shared);
          return;
        } catch {}
      if (archive.length) {
        openArt(archive[0].a, archive[0].n, false);
        return;
      }
    }
    if (hash === "#/fusion" && invitation) {
      move(9, false);
      return;
    }
    home(false);
  }
  window.addEventListener("popstate", fromRoute, { signal });
  async function boot() {
    try {
      archive = (
        store.get("archive", null) ||
        ((await cache("archive")) as Saved[] | undefined) ||
        []
      ).map((r) => ({
        ...r,
        id: idOf(r.a),
        n: shortName(r.n),
        a: canonical(r.a),
      }));
      let v = store.get("invite", null);
      if (v) invitation = { a: canonical(v.a), n: shortName(v.n) };
      let d =
        store.get("draft", null) ||
        ((await cache("draft")) as Draft | undefined);
      if (d && d.step >= -1 && d.step < 8)
        draft = { ...d, a: validate(d.a), n: shortName(d.n) };
      else if (!d)
        try {
          let z = JSON.parse(localStorage.basma);
          if (z?.A && z.step >= -1) {
            draft = {
              a: validate(z.A),
              n: shortName(z.name),
              step: Math.min(z.step, 7),
              answered: topics.map((_, i) => i < z.step),
              fix: z.step > 5 ? 1 : 0,
            };
            saveDb("draft", draft);
            localStorage.removeItem("basma");
          }
        } catch {}
    } catch {
      note("تعذّر استرجاع بعض البيانات المحليّة.");
    }
    await document.fonts.ready;
    await Promise.allSettled(
      [
        "900 30px Tajawal",
        "500 16px Tajawal",
        '14px "Space Mono"',
        "600 15px Sora",
      ].map((f) => document.fonts.load(f)),
    );
    if (signal.aborted) return;
    init3();
    if (R) {
      try {
        art.R.compile(art.scene, art.cam);
      } catch {
        fallback3();
      }
    }
    savePrefs();
    fromRoute();
    observer.observe($stage);
    window.addEventListener("resize", adjust, { signal });
    let first = true;
    try {
      first = !sessionStorage.getItem("bs.intro");
      sessionStorage.setItem("bs.intro", "1");
    } catch {}
    if (first && step === -2 && !draft && !location.hash && R)
      filmStart("intro", 7);
    frameId = requestAnimationFrame(tick);
  }

  let bounds: DOMRect[] | null = null;
  function invalidateBounds() {
    bounds = null;
  }
  window.addEventListener("scroll", invalidateBounds, {
    signal,
    passive: true,
  });
  function controlDistance(x: number, y: number) {
    bounds ??= $$("button,input,textarea")
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0);
    let min = 115;
    for (const r of bounds)
      min = Math.min(
        min,
        Math.hypot(
          Math.max(r.left - x, 0, x - r.right),
          Math.max(r.top - y, 0, y - r.bottom),
        ),
      );
    return min;
  }
  function commit() {
    newScene();
    kick = 0.96;
    saveDraft();
  }
  void boot();
  return {
    handle,
    drawing(points: Point[]) {
      draw = points;
      kick = 0.29;
    },
    name,
    enter,
    path,
    commit,
    orbit(i: number, x: number, y: number, done: boolean) {
      answered[3] = true;
      A.orb = [...A.orb];
      A.orb[i] = [round(clamp(x, -1, 1)), round(clamp(y, -1, 1))];
      sync();
      if (done) commit();
    },
    fix(value: number) {
      fix = value;
      sync();
    },
    repaired() {
      kick = 0.78;
      pulse();
      saveDraft();
    },
    stroke(points: Point[]) {
      if (!points.length) return note("ارسم خطّاً أطول قليلاً.");
      A.s = points;
      answered[7] = true;
      kick = 0.92;
      commit();
      sync();
    },
    dispose() {
      clearTimeout(holdTimer);
      controller.abort();
      world.onpointerenter = world.onpointerleave = null;
      observer.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(noteTimer);
      clearTimeout(saveTimer);
      closeStorage();
      void audio?.close();
      art?.dispose();
      world.onpointerdown =
        world.onpointerup =
        world.onpointermove =
        world.onpointercancel =
          null;
      world.onwheel = world.onkeydown = null;
      $("#import").onchange = null;
    },
  };
}
