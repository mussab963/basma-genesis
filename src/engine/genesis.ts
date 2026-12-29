import * as T from "three";
import { PI, TAU, sin, cos, clamp, random, type Recipe } from "../model";
import {
  part,
  group,
  donut,
  ticks,
  texture,
  paintCanvas,
  basic,
} from "./geometry";

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const count = 8;
const panelAngle = TAU / count;
// Each sector follows a swept meridian. All eight are sampled in the
// same rest coordinates so a whorl crosses the seams when assembled.
function surface(i: number, u: number, v: number, r = 1.065) {
  const lat = 0.365 + v * 2.41;
  const phi =
    panelAngle * (i + 0.027 + 0.946 * u) +
    0.61 * sin(1.97 * lat - 0.6) +
    0.22 * lat;
  return V(r * sin(lat) * cos(phi), r * sin(lat) * sin(phi), r * cos(lat));
}
function skin(i: number, r: number, inset: number) {
  const geo = new T.BufferGeometry(),
    vertices: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    normals: number[] = [];
  const cols = 20,
    rows = 76;
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      const u = x / cols,
        v = y / rows,
        edge = Math.min(u, 1 - u, v * 3, (1 - v) * 3);
      const p = surface(
        i,
        u + (0.5 - u) * inset,
        v + (0.5 - v) * inset * 0.3,
        r - 0.01 * Math.max(0, 1 - edge * 24),
      );
      vertices.push(...p.toArray());
      uv.push(u, v);
      normals.push(...p.normalize().toArray());
      let a = y * (cols + 1) + x,
        b = a + cols + 1;
      if (x < cols && y < rows) idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}
function cable(g: T.Group, pts: T.Vector3[], w: number, m: T.Material) {
  const curve = new T.CatmullRomCurve3(pts);
  return part(g, new T.TubeGeometry(curve, pts.length * 2, w, 5, false), m);
}
const vertex = `varying vec3 vN,vP,vEye; varying vec2 vUv;
void main(){vP=position;vN=normalMatrix*normal;vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vEye=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const fragment = `varying vec3 vN,vP,vEye; varying vec2 vUv;
uniform float drift,lit,heat,broken,surge;uniform sampler2D finishMap,ink;
float softBox(vec3 r,vec3 c,vec3 s){vec3 d=(r-normalize(c))*s;return exp(-dot(d,d));}
void main(){
 vec3 n=normalize(vN),eye=normalize(vEye);
 vec2 p=vP.xy+vec2(-.09,.075);
 p.y+=.13*sin(3.*p.x+drift*.45)-.056*cos(4.*p.y+2.*p.x);
 p.x+=.09*cos(4.*p.y-1.3*p.x+drift*.25);
 float loop=length(p*vec2(1.,.85))+.022*sin(7.*p.x+cos(6.*p.y)+drift);
 float phase=loop*116.+3.*drift+sin(3.*vP.z);
 float groove=sin(phase);
 vec4 brush=texture2D(finishMap,vUv);
 vec2 edges=min(vUv,1.-vUv)*vec2(1.,3.);
 float edge=min(edges.x,edges.y);
 float bevel=1.-smoothstep(.0,.045,edge);
 float ridge=smoothstep(-.67,-.12,groove);
 vec2 delta=vec2(dFdx(phase),dFdy(phase));
 vec2 bent=normalize(delta+vec2(.0001))*cos(phase)*.065*(1.-smoothstep(1.4,3.,length(delta)));
 vec2 rim=normalize(vec2(dFdx(edge),dFdy(edge))+vec2(.000001))*bevel*.32;
 n=normalize(n+vec3(bent+rim+(brush.r-.5)*.052,0.));
 vec3 r=reflect(-eye,n);
 float fres=pow(1.-max(0.,dot(n,eye)),3.);
 float ao=.36+.64*smoothstep(.0,.095,edge);
 vec3 c=vec3(.071,.075,.084)+vec3(.14,.15,.16)*max(0.,dot(n,normalize(vec3(-.65,.85,.45))));
 c+=vec3(.66,.66,.65)*softBox(r,vec3(-.65,.84,.05),vec3(1.12,3.9,1.85));
 c+=vec3(.82,.85,.9)*softBox(r,vec3(.85,.55,-.2),vec3(6.,1.4,1.45));
 c+=vec3(.25,.26,.29)*softBox(r,vec3(-.7,-.4,.55),vec3(3.,1.3,1.7));
 c+=vec3(.43,.43,.49)*fres;
 c*=.83*ao*(.67+.33*ridge)*(.77+.44*brush.r);
 c+=vec3(.87,.31,.066)*(softBox(r,vec3(.5,-.85,-.2),vec3(1.5,4.,1.5))+.42*fres);
 c+=vec3(.19)*smoothstep(.54,.87,brush.g);
 float pulse=exp(-95.*pow(abs(vUv.y-surge),2.));
 vec3 fire=vec3(1.,.30,.043);
 c+=fire*(lit*.55+pulse*.62)*(.17+.78*(1.-ridge))*smoothstep(.4,.7,cos(phase*.22));
 c+=fire*exp(-42.*edge)*(.43+lit*.55);
 c+=fire*texture2D(ink,vP.xy*.44+.5).r;
 float crack=abs(vUv.x-.5-.087*sin(vUv.y*38.)-.036*sin(vUv.y*97.));
 c+=broken*fire*exp(-crack*90.);
 c=mix(c,fire*(.36+.75*(1.-ridge)+.34*brush.r),heat);
 gl_FragColor=vec4(c,1.);
}`;
const molten = `varying vec3 vP,vN,vEye; uniform float clock;uniform float power;
void main(){
 vec3 p=vP*10.;
 float t=clock*.67;
 for(int i=1;i<5;i++){float f=float(i);p+=.64*sin(p.yzx*f+t)/f+.55*cos(p.zxy+f-t);}
 float vein=abs(sin(p.x*2.2+sin(p.z*3.+t)+p.y*2.));
 float edge=pow(1.-max(0.,dot(normalize(vN),normalize(vEye))),2.);
 vec3 c=mix(vec3(.52,.037,.001),vec3(1.,.22,.004),smoothstep(.01,.46,vein));
 c+=vec3(1.,.62,.24)*(pow(vein,5.)*.73+edge*.86);
 gl_FragColor=vec4(c*(.82+.27*power),1.);
}`;

export function buildGenesis(scene: T.Scene, flareMap: T.Texture) {
  const root = group(scene),
    shell: T.Group[] = [],
    rings: T.Group[] = [],
    pistons: T.Group[] = [],
    fibres: T.Mesh[] = [],
    seeds: number[] = [];
  const rand = random(8421);
  const steel = (color: number, roughness = 0.36) =>
    new T.MeshStandardMaterial({
      color,
      roughness,
      metalness: 0.84,
      side: T.DoubleSide,
    });
  const chrome = steel(0xa19c95, 0.26),
    carbon = steel(0x15161a, 0.46),
    copper = steel(0xbe6226, 0.34),
    dark = steel(0x343337),
    amber = basic(0xff5306),
    coreWhite = basic(0xffd78a);
  const finish = texture(
    paintCanvas(512, 1536, (c, w, h) => {
      const pixels = c.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        let band = rand();
        for (let x = 0; x < w; x++) {
          let j = (y * w + x) * 4;
          pixels.data[j] = 38 + 85 * band + 95 * rand();
          pixels.data[j + 3] = 255;
        }
      }
      c.putImageData(pixels, 0, 0);
      for (let i = 0; i < 140; i++) {
        c.strokeStyle = "rgba(240,240,230,.45)";
        c.lineWidth = 0.6;
        let x = rand() * 500,
          y = rand() * 1500;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + rand() * 55, y + rand() * 12);
        c.stroke();
      }
      c.font = "bold 32px Space Mono";
      c.textAlign = "center";
      c.fillStyle = "white";
      c.fillText("B A S M A   /   0 9", 256, 360);
      c.font = "18px Space Mono";
      c.fillText("G E N E S I S    ·    T i", 256, 393);
      for (let j = 0; j < 43; j++)
        c.fillRect(45 + j * 10, 1215, 2, j % 7 ? 9 : 23);
    }),
  );
  const ink = texture(paintCanvas(512, 512, () => {}));
  const uniforms = Array.from({ length: 8 }, () => ({
    drift: { value: 0 },
    lit: { value: 0 },
    heat: { value: 0 },
    broken: { value: 0 },
    surge: { value: -1 },
    finishMap: { value: finish },
    ink: { value: ink },
  }));
  const heartMat = new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: molten,
    uniforms: { clock: { value: 0 }, power: { value: 1 } },
  });
  const heart = part(root, new T.SphereGeometry(0.315, 48, 36), heartMat);
  function glow(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    scale: number,
    opacity: number,
  ) {
    const o = new T.Sprite(
      new T.SpriteMaterial({
        map: flareMap,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        color: 0xff4803,
        opacity,
      }),
    );
    o.position.set(x, y, z);
    o.scale.setScalar(scale);
    g.add(o);
    return o;
  }
  const bloom = glow(root, 0, 0, 0.33, 1.88, 0.62);
  glow(root, 0, 0, -0.36, 1.56, 0.42);
  for (let i = 0; i < 3; i++) {
    const r = 0.51 + 0.153 * i,
      g = group(root);
    rings.push(g);
    donut(g, r, 0.057, carbon);
    donut(g, r - 0.026, 0.011, amber, 0.049);
    donut(g, r + 0.046, 0.008, chrome, 0.032);
    ticks(g, 54 + i * 24, r, 0.102, 0.023, 0.016, i === 1 ? copper : dark, 3);
  }
  for (let side of [-1, 1]) {
    const mount = group(root);
    mount.rotation.y = side < 0 ? PI : 0;
    donut(mount, 0.381, 0.049, carbon, 0.81);
    donut(mount, 0.395, 0.018, copper, 0.866);
    donut(mount, 0.344, 0.009, amber, 0.849);
    donut(mount, 0.365, 0.008, chrome, 0.865);
    ticks(mount, 104, 0.384, 0.05, 0.009, 0.896, chrome, 4);
  }
  const screw = new T.CylinderGeometry(0.023, 0.023, 0.013, 8);
  const bolt = new T.CylinderGeometry(0.012, 0.012, 0.015, 6);
  for (let i = 0; i < count; i++) {
    const g = group(root);
    g.name = "Plate " + (i + 1);
    shell.push(g);
    const dir = surface(i, 0.5, 0.47, 1).normalize();
    dir.z = 0;
    dir.normalize();
    g.userData.axis = dir;
    const cover = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: uniforms[i],
      extensions: { derivatives: true },
    });
    part(g, skin(i, 1.067, 0.009), cover);
    part(g, skin(i, 1.034, 0), dark);
    part(g, skin(i, 1.002, -0.015), carbon);
    for (const u of [0.006, 0.994]) {
      const rail = (r: number, start: number, end: number) =>
        Array.from({ length: 46 }, (_, j) =>
          surface(i, u, start + ((end - start) * j) / 45, r),
        );
      cable(g, rail(1.046, 0, 1), 0.014, u < 0.5 ? chrome : copper);
      cable(g, rail(1.014, 0, 1), 0.012, amber);
      if (u > 0.5) cable(g, rail(1.059, 0.12, 0.45), 0.005, amber);
    }
    for (const v of [0, 1])
      cable(
        g,
        Array.from({ length: 16 }, (_, j) => surface(i, j / 15, v, 1.05)),
        0.012,
        chrome,
      );
    for (const v of [0.056, 0.91])
      for (const u of [0.16, 0.84]) {
        const pos = surface(i, u, v, 1.067);
        for (const [geo, mat] of [
          [screw, chrome],
          [bolt, carbon],
        ] as const) {
          const pin = part(g, geo, mat);
          pin.position.copy(pos);
          pin.userData.mount = pos;
          pin.quaternion.setFromUnitVectors(
            V(0, 1, 0),
            pos.clone().normalize(),
          );
        }
      }
    const joint = group(root);
    joint.rotation.z = Math.atan2(dir.y, dir.x);
    const piston = group(joint);
    pistons.push(piston);
    const shaft = part(
      piston,
      new T.CylinderGeometry(0.032, 0.032, 0.47, 12),
      chrome,
      0.75,
    );
    shaft.rotation.z = PI / 2;
    const sleeve = part(
      joint,
      new T.CylinderGeometry(0.064, 0.066, 0.24, 14),
      dark,
      0.61,
    );
    sleeve.rotation.z = PI / 2;
    donut(joint, 0.088, 0.023, copper, 0.065).position.x = 0.72;
    const hinge = part(
      joint,
      new T.CylinderGeometry(0.089, 0.089, 0.14, 12),
      carbon,
      0.72,
    );
    hinge.rotation.x = PI / 2;
    const line = Array.from({ length: 26 }, (_, j) =>
      V(
        0.26 + (0.68 * j) / 25,
        0.081 + 0.046 * sin(j * 0.34),
        0.19 + 0.16 * cos(j * 0.14),
      ),
    );
    cable(joint, line, 0.022, carbon);
    const nerve = cable(
      joint,
      line.map((p) => p.clone().add(V(0, 0.018, 0.017))),
      0.009,
      amber,
    );
    fibres.push(nerve);
    const pulse = part(joint, new T.SphereGeometry(0.023, 8, 8), coreWhite);
    nerve.userData.pulse = pulse;
    nerve.userData.line = new T.CatmullRomCurve3(line);
  }
  const orbits = group(root);
  for (let i = 0; i < 2; i++) {
    const g = group(orbits);
    g.rotation.set(0.6 + i * 0.39, i * 0.46 - 0.35, i ? 1.6 : -0.32);
    donut(g, 1.335 + i * 0.07, 0.0018, copper);
    donut(g, 1.335 + i * 0.07, 0.004, amber, 0, i * PI, 0.34);
    ticks(g, 128, 1.339 + i * 0.07, 0.021, 0.002, 0.002, chrome);
  }
  const debris = new T.InstancedMesh(
      new T.OctahedronGeometry(0.014),
      chrome,
      54,
    ),
    dummy = new T.Object3D();
  for (let i = 0; i < 54; i++) {
    const phi = TAU * rand(),
      r = 1.2 + rand() * 0.23;
    dummy.position.set(cos(phi) * r, sin(phi) * r, rand() * 0.92 - 0.46);
    dummy.rotation.set(phi, rand() * 4, rand() * 3);
    dummy.scale.set(0.25 + rand() * 1.45, rand() * 0.63, 0.32);
    dummy.updateMatrix();
    debris.setMatrixAt(i, dummy.matrix);
  }
  orbits.add(debris);
  let last = "",
    shift = 0;
  function personalise(a: Recipe, done: boolean[]) {
    const vals = [
      a.d,
      a.e,
      a.r + a.j,
      a.orb.reduce((n, [x, y], i) => n + (x - y) * (i + 1), 0),
      a.p * 0.06,
      a.f,
      a.l,
      a.s.reduce((n, [x, y]) => n + x + y, 0),
    ];
    shift = (a.k % 101) * 0.008;
    vals.forEach((v, i) => {
      seeds[i] = done[i] ? (v + 1) * 0.23 : 0;
      shift += seeds[i] * 0.3;
    });
    const key = JSON.stringify(a.s);
    if (last === key) return;
    last = key;
    const c = (ink.image as HTMLCanvasElement).getContext("2d")!;
    c.clearRect(0, 0, 512, 512);
    c.lineWidth = 3;
    c.strokeStyle = "white";
    c.beginPath();
    a.s.forEach(([x, y]) => c.lineTo(256 + x * 213, 256 + y * 213));
    c.stroke();
    ink.needsUpdate = true;
  }
  function update(
    t: number,
    open: number,
    energy: number,
    heat: number,
    shatter: number,
    broken: number,
    selected: number,
    impulse: number,
    detail: boolean,
  ) {
    heartMat.uniforms.clock.value = t;
    heartMat.uniforms.power.value = energy;
    heart.scale.setScalar(0.98 + energy * 0.085);
    bloom.material.opacity = 0.36 + energy * 0.26;
    orbits.visible = detail && shatter < 0.15;
    orbits.rotation.z = t * 0.046;
    debris.rotation.z = -t * 0.084;
    rings.forEach((g, i) => {
      g.rotation.set(
        sin(t * 0.27 + i) * 0.47 + 0.34 * i,
        cos(t * 0.19 + i) * 0.56,
        t * (i % 2 ? -0.45 : 0.31),
      );
      g.scale.setScalar(1 + open * 0.23 + shatter * 0.38);
    });
    shell.forEach((g, i) => {
      const u = uniforms[i],
        hit = selected === i;
      u.drift.value += (shift - u.drift.value) * 0.16;
      u.heat.value = heat;
      u.lit.value +=
        ((seeds[i] !== 0 ? 0.45 + 0.35 * sin(i + seeds[i]) : 0) - u.lit.value) *
        0.18;
      u.surge.value = hit ? 1 - impulse * 1.3 : -1;
      u.broken.value = i === 5 ? broken : 0;
      const spread =
        open * (0.36 + 0.09 * sin(i * 7.4)) +
        0.023 +
        shatter * (0.52 + 0.3 * cos(i * 2)) +
        (hit ? 0.044 * impulse : 0);
      g.position.copy(g.userData.axis).multiplyScalar(spread);
      g.position.z = shatter * 0.46 * sin(i * 2.5) + 0.021 * sin(i * 12) * open;
      g.rotation.z = 0.15 * open + shatter * (i % 2 ? -1 : 1) * 1.15;
      g.rotation.x = shatter * sin(i * 2.2) * 1.22;
      g.rotation.y = shatter * cos(i * 2) * 0.88;
      for (const piece of g.children) {
        const mount = piece.userData.mount as T.Vector3 | undefined;
        if (mount)
          piece.position
            .copy(mount)
            .multiplyScalar(1 + shatter * (0.39 + 0.18 * sin(i + mount.x * 3)));
      }
      pistons[i].scale.x = 1 + spread;
      const fibre = fibres[i];
      fibre.scale.x = 1 + spread;
      const dot = fibre.userData.pulse as T.Mesh;
      dot.visible = hit && impulse > 0.04;
      if (dot.visible) {
        dot.position.copy(fibre.userData.line.getPoint(clamp(1 - impulse)));
        dot.position.x *= 1 + spread;
        dot.position.z += 0.034;
      }
    });
  }
  return {
    root,
    update,
    personalise,
    dispose() {
      finish.dispose();
      ink.dispose();
    },
  };
}
