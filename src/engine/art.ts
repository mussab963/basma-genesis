import { buildGenesis } from "./genesis";
import * as T from "three";
import {
  PI,
  TAU,
  sin,
  cos,
  abs,
  spatial,
  random,
  family,
  idOf,
  sigil,
  type Recipe,
  type Point,
} from "../model";
import {
  vector,
  group,
  ticks,
  donut,
  part,
  texture,
  paintCanvas,
  basic,
  line3,
  clearObject,
  type ArtTexture,
} from "./geometry";
export * from "./geometry";
export function createArt(world: HTMLCanvasElement) {
  let sun: T.DirectionalLight,
    torches: T.PointLight,
    blast: T.Points<T.BufferGeometry, T.PointsMaterial>,
    scanLight: T.Group,
    plasma: T.Mesh<T.BufferGeometry, T.ShaderMaterial>;

  let metal: T.MeshStandardMaterial,
    dark: T.MeshStandardMaterial,
    silver: T.MeshStandardMaterial,
    hot: T.MeshBasicMaterial,
    ember: T.MeshBasicMaterial,
    lava: T.MeshStandardMaterial,
    grooves: ArtTexture,
    flareMap: ArtTexture;
  function steel(c: number, r = 0.33, m = 0.84) {
    return new T.MeshStandardMaterial({
      color: c,
      roughness: r,
      metalness: m,
      side: T.DoubleSide,
      roughnessMap: grooves,
    });
  }
  function flare(
    g: T.Object3D,
    s: number,
    x: number,
    y: number,
    z: number,
    opacity = 0.64,
  ) {
    let o = new T.Sprite(
      new T.SpriteMaterial({
        map: flareMap,
        color: 0xff2300,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        opacity,
        toneMapped: false,
      }),
    );
    o.scale.setScalar(s);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  }
  const R = new T.WebGLRenderer({
    canvas: world,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  R.setClearColor(0, 0);
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 0.79;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(35, 1, 0.03, 80);
  cam.position.z = 6;
  const rng = random(700);
  grooves = texture(
    paintCanvas(512, 512, (c, w, h) => {
      let u = c.createImageData(w, h);
      for (let i = 0; i < w * h; i++) {
        let v = 166 + sin((i >> 9) * 42) * 27 + rng() * 46;
        u.data.set([v, v, v, 255], 4 * i);
      }
      c.putImageData(u, 0, 0);
    }),
  );
  grooves.userData.keep = true;
  flareMap = texture(
    paintCanvas(128, 128, (c) => {
      let k = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      ["#fff", "#fffc", "#fff4", "#fff1", "#fff0"].forEach((v, i) =>
        k.addColorStop([0, 0.075, 0.22, 0.52, 1][i], v),
      );
      c.fillStyle = k;
      c.fillRect(0, 0, 128, 128);
    }),
  );
  const env = new T.Scene();
  for (const [x, y, z, w, h, c] of [
    [-3, 5, 1, 5, 0.48, 0xffffff],
    [0, 2, -6, 7, 1, 0xdfedff],
    [4, 2, 1, 0.8, 6, 0xbec9dd],
    [2, -5, -1, 4, 0.6, 0xff1200],
    [-3, -1, 4, 1, 4, 0x464850],
    [0, 3, 5, 4, 1, 0x45474c],
    [-5, -1, -2, 1.5, 7, 0xff1200],
  ])
    part(env, new T.PlaneGeometry(w, h), basic(c), x, y, z).lookAt(0, 0, 0);
  const gen = new T.PMREMGenerator(R);
  scene.environment = gen.fromScene(env, 0.025).texture;
  gen.dispose();
  clearObject(env);
  metal = steel(0x252529, 0.45);
  dark = steel(0x111215, 0.48, 0.72);
  silver = steel(0xa09d98, 0.3, 0.92);
  hot = basic(0xff2400);
  ember = basic(0xffc28a);
  lava = new T.MeshStandardMaterial({
    color: 0xf84400,
    emissive: 0xff1600,
    emissiveIntensity: 1.1,
    roughness: 0.51,
    flatShading: true,
  });
  const materials = [metal, dark, silver, hot, ember, lava];
  materials.forEach((m) => (m.userData.keep = true));
  function lamp(x: number, y: number, z: number, c: number, i: number) {
    let l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  }
  sun = lamp(-3, 5, 2, 0xfff4e7, 1.52);
  lamp(3, 1, -3, 0xe7ecff, 2.5);
  lamp(-3, -2, -2, 0xff1801, 2.1);
  lamp(1, -4, 2, 0xff1301, 0.48);
  scene.add(new T.AmbientLight(0xfff6ee, 0.14));
  torches = new T.PointLight(0xff1600, 1.55, 3);
  scene.add(torches);
  const genesis = buildGenesis(scene, flareMap);
  makeForge();
  function makeForge() {
    let rng = random(77),
      geo = new T.BufferGeometry(),
      v = [];
    for (let i = 0; i < 1300; i++) {
      let a = rng() * TAU,
        r = 0.3 + rng() * 2.5;
      v.push(cos(a) * r, sin(a) * r, rng() * 2 - 1);
    }
    geo.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    blast = new T.Points(
      geo,
      new T.PointsMaterial({
        color: 0xff8a28,
        size: 0.019,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        map: flareMap,
      }),
    );
    scene.add(blast);
    scanLight = group(scene);
    part(scanLight, new T.BoxGeometry(3.3, 0.008, 0.01), ember);
    flare(scanLight, 1.25, 0, 0, 0);
    scanLight.position.z = 1.48;
    plasma = part(
      scene,
      new T.SphereGeometry(1, 64, 48),
      new T.ShaderMaterial({
        uniforms: { t: { value: 0 } },
        vertexShader: `varying vec3 p;uniform float t;void main(){p=position;float k=sin(p.x*7.+t)*sin(p.y*6.+p.z*3.-t);gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+.105*k+.05*sin(k*5.+t)),1.);}`,
        fragmentShader: `varying vec3 p;uniform float t;void main(){float heat=sin(p.y*24.+t*3.)*.11+cos(p.y*19.+p.z*6.-t)*.16;float h=sin(heat*3.+p.y*11.+t*2.+sin(p.x*8.+p.z*3.-t)*2.);float v=.5+.5*sin((p.x+.18*heat)*13.+h*3.+t+p.z*9.);vec3 c=mix(vec3(.43,.038,.004),vec3(1.,.31,.006),v);c+=vec3(.7,.72,.38)*pow(v,6.);gl_FragColor=vec4(c,1.);}`,
      }),
    );
    blast.visible = scanLight.visible = plasma.visible = false;
  }
  function familyMesh(g: T.Group, a: Recipe) {
    const f = family(a),
      p = a.p / 100,
      rng = random(a.k + 412),
      varn = (a.k % 31) / 31;
    const m = steel(
      [0x514341, 0x687078, 0x777b83, 0x585650][a.e],
      [0.37, 0.18, 0.28, 0.68][a.e],
      0.81,
    );
    const points = (n: number, fn: (t: number, u: number) => T.Vector3) =>
      Array.from({ length: n }, (_, i) => fn((i / n) * TAU, i / n));
    const radial = (
      n: number,
      geo: (i: number) => T.BufferGeometry,
      dist: number,
    ) => {
      for (let i = 0; i < n; i++) {
        let t = (i * TAU) / n,
          y = 1 - (2 * (i + 0.5)) / n,
          z = t * n * 0.38196,
          dir = vector(
            cos(z) * Math.sqrt(1 - y * y),
            y,
            sin(z) * Math.sqrt(1 - y * y),
          ),
          o = part(g, geo(i), i % 7 === 0 ? lava : m);
        o.position.copy(dir).multiplyScalar(dist * (0.88 + p * 0.26 * rng()));
        o.quaternion.setFromUnitVectors(vector(0, 1), dir);
        o.rotateY(varn + i * 0.31);
      }
    };
    switch (f) {
      case 0:
        radial(
          27,
          () => new T.ConeGeometry(0.19, 0.85 + rng() * 0.28, 4),
          0.79,
        );
        break;
      case 1:
        for (let i = 1; i <= 8; i++)
          line3(
            g,
            points(100, (t) => {
              let r = 0.33 + i * 0.13;
              return vector(
                cos(t) * r,
                sin(t) * r,
                0.22 * sin(t * 4 + i * 0.5) + p * 0.12 * cos(t * 8),
              );
            }),
            0.032,
            i % 3 === 0 ? hot : m,
            true,
          );
        break;
      case 2:
        for (let i = 0; i < 7; i++) {
          let o = donut(
            g,
            1.24 - i * 0.06,
            i === 1 ? 0.022 : 0.032,
            i % 3 === 1 ? hot : m,
          );
          o.rotation.set(0.3 + i * 0.23, i * 0.32, p * i);
        }
        break;
      case 3:
        for (let i = -5; i <= 5; i++) {
          let r = 1.76 - abs(i) * 0.22;
          part(
            g,
            new T.BoxGeometry(r, 0.112, r),
            i === 0 ? lava : m,
            0,
            i * 0.18,
          ).rotation.y = i * (0.12 + p * 0.33);
        }
        break;
      case 4:
        radial(43, () => new T.TetrahedronGeometry(0.15 + rng() * 0.26), 1.04);
        break;
      case 5:
        line3(
          g,
          points(180, (t) =>
            vector(
              (0.82 + 0.28 * sin(t * 3)) * cos(2 * t),
              (0.82 + 0.28 * sin(t * 3)) * sin(2 * t),
              0.55 * cos(3 * t),
            ),
          ),
          0.248,
          m,
          true,
        );
        break;
      case 6:
        for (let i = 0; i < 9; i++)
          line3(
            g,
            points(120, (t, u) => {
              let z = t * (1.6 + p) + i * 0.698,
                r = 0.25 + u * 0.85;
              return vector(cos(z) * r, 2.36 * u - 1.18, sin(z) * r);
            }),
            0.03,
            i % 3 ? m : hot,
          );
        break;
      case 7:
        part(g, new T.CylinderGeometry(1, 1, 0.15, 80), dark).rotation.x =
          PI / 2;
        donut(g, 1.04, 0.032, hot);
        for (let i = 0; i < 42; i++) {
          let z = i * 0.11,
            sz = 0.08 + rng() * 0.35;
          part(
            g,
            new T.BoxGeometry(sz, 0.018, 0.04),
            i % 3 ? m : hot,
            cos(z) * (1.09 + sz / 2),
            sin(z) * (1.09 + sz / 2),
          ).rotation.z = z;
        }
        break;
      case 8:
        for (let i = 0; i < 8; i++)
          donut(
            g,
            0.34 + i * 0.129,
            0.049,
            i % 4 ? m : hot,
            (i - 4) * 0.09,
            i * 1.4,
            TAU * (0.72 + p * 0.19),
            6,
          ).rotation.x = i * 0.07;
        break;
      case 9:
        line3(
          g,
          points(180, (t) =>
            vector(1.28 * cos(t), 0.62 * sin(t * 2), 0.47 * sin(t)),
          ),
          0.154,
          m,
          true,
        );
        break;
      case 10:
        for (let x of [
          new T.IcosahedronGeometry(1.3, 1),
          new T.OctahedronGeometry(0.75),
        ]) {
          let edges = new T.EdgesGeometry(x),
            p = edges.attributes.position;
          for (let i = 0; i < p.count; i += 2)
            part(
              g,
              new T.TubeGeometry(
                new T.LineCurve3(
                  vector().fromBufferAttribute(p, i),
                  vector().fromBufferAttribute(p, i + 1),
                ),
                1,
                0.018,
                5,
              ),
              i % 14 ? m : hot,
            );
          edges.dispose();
          x.dispose();
        }
        break;
      case 11:
        part(g, new T.OctahedronGeometry(0.91), m).scale.set(1, 1.61, 1);
        radial(11, () => new T.OctahedronGeometry(0.2 + 0.16 * rng()), 1.15);
        break;
    }
    g.rotation.z = varn * 0.5;
    g.scale.multiply(new T.Vector3(1 + p * 0.07, 1 - p * 0.06, 1 + 0.2 * p));
  }
  function ribbon(g: T.Group, s: Point[], m = hot) {
    if (s.length >= 2)
      line3(
        g,
        s.map(([x, y], i) =>
          vector(
            1.31 * sin(x * 1.6),
            -y * 1.41,
            1.25 * cos(x * 1.6) + 0.12 * sin(i * 0.31),
          ),
        ),
        0.026,
        m,
      );
  }
  function engrave(g: T.Group, title: string) {
    let map = texture(
      paintCanvas(1024, 1024, (c) => {
        c.translate(512, 512);
        c.fillStyle = "#f1d6b8";
        c.textAlign = "center";
        c.direction = "rtl";
        c.font = "500 29px Tajawal";
        c.fillText(title, 0, 474, 390);
        c.font = "22px Space Mono";
        c.fillText("B A S M A", 0, -449);
      }),
    );
    map.encoding = T.sRGBEncoding;
    let m = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    });
    let o = part(g, new T.PlaneGeometry(3.68, 3.68), m, 0, 0, 0.05);
    o.name = "engraving";
    return o;
  }
  function sculpture(a: Recipe, count = 8, owner = "") {
    let node = group(),
      layers = Array.from({ length: 8 }, () => group(node));
    node.userData.layers = layers;
    let base = layers[0],
      s = spatial(a);
    if (!a.pair) familyMesh(base, a);
    if (a.pair) {
      base.scale.setScalar(0.65);
      let outer = group(base);
      familyMesh(outer, a.pair[0]);
      outer.scale.multiplyScalar(1.15);
      let inner = group(base);
      familyMesh(inner, a.pair[1]);
      inner.position.z = 0.32;
      outer.position.z = -0.15;
      inner.rotation.y = 1.2;
      inner.scale.multiplyScalar(0.8);
    }
    part(layers[1], new T.IcosahedronGeometry(0.32, 1), lava);
    flare(layers[1], 1.84, 0, 0, 0.33);
    if (count >= 3) {
      let hoop = layers[2];
      donut(hoop, 1.48, 0.016, metal);
      ticks(
        hoop,
        40 + Math.floor(a.r * 14),
        1.48,
        0.1 + a.j * 0.16,
        0.01,
        0.02,
        silver,
        4,
      );
      donut(hoop, 1.48, 0.014, hot, 0.018, a.k * 0.1, 0.52);
    }
    if (count >= 4)
      a.orb.forEach(([x, y], i) => {
        let p = vector(x * 1.41, -y * 1.41, 0.56 + sin(i * 1.26) * 0.39);
        part(
          layers[3],
          new T.SphereGeometry(0.065, 12, 10),
          silver,
          ...p.toArray(),
        );
        line3(
          layers[3],
          [vector(), vector(x * 0.76, -y * 0.76, 0.68 + s.variety), p],
          0.008,
          hot,
        );
      });
    if (count >= 5) {
      donut(layers[4], 1.22, 0.017, silver).rotation.set(
        a.p * 0.021,
        0.46 + s.spread,
        0.2,
      );
      base.rotation.x = a.p * 0.005;
    }
    if (count >= 6) {
      let b = layers[5];
      if (a.f === 1)
        for (let j = 0; j < 4; j++)
          line3(
            b,
            Array.from({ length: 19 }, (_, i) => {
              let z = j * 1.57 + sin(i * 2.2) * 0.11 + i * 0.05,
                r = 0.2 + i * 0.066;
              return vector(r * cos(z), r * sin(z), 0.83 - 0.2 * r);
            }),
            0.017,
            hot,
          );
      if (a.f === 0) donut(b, 1.18, 0.021, metal).rotation.x = 0.8;
      if (a.f === 2)
        for (let i = 0; i < 3; i++)
          donut(b, 1.2, 0.044, i ? metal : hot).rotation.set(0.8, i * 1.04, 0);
      if (a.f === 3) {
        for (let i = 0; i < 12; i++) {
          let z = (i * PI) / 6;
          part(
            b,
            new T.TetrahedronGeometry(0.09),
            silver,
            1.42 * cos(z),
            1.42 * sin(z),
            0.25 * cos(z * 4),
          );
        }
        base.scale.multiplyScalar(1.05);
      }
    }
    if (count >= 7) {
      let m = texture(
        paintCanvas(128, 128, (c) => {
          c.translate(64, 64);
          c.scale(3, 3);
          c.lineWidth = 3.3;
          c.strokeStyle = "#ff6714";
          c.stroke(new Path2D(sigil[a.l]));
        }),
      );
      m.encoding = T.sRGBEncoding;
      part(
        layers[6],
        new T.PlaneGeometry(0.48, 0.48),
        new T.MeshBasicMaterial({
          map: m,
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
        }),
        0,
        0,
        1.21,
      );
    }
    if (count >= 8) {
      // A recessed rear medallion becomes legible on rotation.
      const reverse = group(layers[7]);
      reverse.name = "reverse";
      reverse.rotation.y = PI;
      reverse.position.z = -1.32;
      const seal = texture(
        paintCanvas(512, 512, (c) => {
          c.translate(256, 256);
          c.strokeStyle = "#ffa064";
          c.lineWidth = 5;
          c.lineCap = "round";
          for (const v of a.pair || [a]) {
            c.beginPath();
            v.s.forEach(([x, y]) => c.lineTo(x * 192, y * 192));
            c.stroke();
          }
          c.fillStyle = "#ded7cd";
          c.textAlign = "center";
          c.font = "16px Space Mono";
          c.fillText(idOf(a), 0, 202);
        }),
      );
      const back = part(
        reverse,
        new T.CircleGeometry(0.47, 64),
        new T.MeshBasicMaterial({
          map: seal,
          transparent: true,
          depthWrite: false,
          side: T.FrontSide,
        }),
      );
      back.name = "reverse-ink";
      donut(reverse, 0.49, 0.012, silver);

      for (let [i, v] of (a.pair || [a]).entries())
        ribbon(layers[7], v.s, i ? ember : hot);
      donut(node, 1.68, 0.057, dark);
      donut(node, 1.73, 0.008, silver);
      ticks(node, 120, 1.746, 0.046, 0.007, 0, silver, 5);
      engrave(node, (owner ? owner + "  ·  " : "") + idOf(a));
    }
    for (let i = 0; i < count; i++)
      donut(
        node,
        1.6,
        0.011,
        hot,
        0,
        PI / 2 - ((i + 1) * PI) / 4 + 0.029,
        PI / 4 - 0.058,
        28,
      );
    return node;
  }

  return {
    familyMesh,
    R,
    scene,
    cam,
    sun,
    genesis,
    mechanism: genesis.root,
    torches,
    blast: blast!,
    scanLight: scanLight!,
    plasma: plasma!,

    metal,
    hot,
    dark,
    silver,
    ember,
    steel,
    flare,
    sculpture,
    engrave,
    dispose() {
      genesis.dispose();
      clearObject(scene);
      scene.environment?.dispose();
      materials.forEach((m) => m.dispose());
      grooves.dispose();
      flareMap.dispose();
      R.dispose();
    },
  };
}
