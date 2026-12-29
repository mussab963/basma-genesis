import assert from "node:assert/strict";
import test from "node:test";
import {
  hash,
  example,
  family,
  idOf,
  emblem,
  decode,
  encode,
  fusion,
  explain,
  measure,
  resample,
  validate,
  fresh,
  type Recipe,
} from "../src/model";
test("BASMA model and compatibility", () => {
  const ids = new Set(),
    shapes = new Set();
  for (let i = 0; i < 12; i++) {
    const a = example(i);
    assert.equal(family(a), i);
    ids.add(idOf(a));
    shapes.add(emblem(a));
    const t = decode(encode(a));
    assert.equal(idOf(t.a), idOf(a));
    assert.equal(emblem(t.a), emblem(a));
    assert.equal(t.n, "");
    assert.equal(decode(encode(a, "آدم")).n, "آدم");
    assert(!emblem(a).includes("NaN"));
    const b = fusion(a, example((i + 1) % 12)),
      c = decode(encode(b)).a;
    assert.equal(idOf(b), idOf(c));
    assert.equal(emblem(b), emblem(c));
    assert(encode(b).length < 3200);
    assert.equal(explain(a).length, 8);
  }
  assert.equal(ids.size, 12);
  assert.equal(shapes.size, 12);
  const a = example(2);
  for (const k in a) {
    if (k === "v") continue;
    const b = { ...a, [k]: example(11)[k as keyof Recipe] };
    if (JSON.stringify(a) !== JSON.stringify(b))
      assert.notEqual(idOf(a), idOf(b));
  }
  assert.equal(measure([0, 500, 1000, 1500, 2000, 2500]).r, 2);
  assert.equal(measure([0, 500, 1000, 1500, 2000, 2500]).j, 0);
  assert(measure([0, 500, 1200, 1300, 2100, 2500]).j > 0.15);
  assert.equal(
    resample([
      [0, 0],
      [0.55, 0.1],
      [1, 1],
    ]).length,
    32,
  );
  assert.equal(
    resample([
      [0, 0],
      [0.05, 0.04],
    ]).length,
    0,
  );
  for (const s of ["not-valid", "#", "#/".repeat(5000), "AA", btoa("{}")])
    assert.throws(() => decode(s));
  for (const patch of [
    { orb: [] },
    { p: 110 },
    { j: "0.3" },
    { s: Array(40).fill([0, 0]) },
    { s: [[0, 10]] },
    { k: 600000 },
  ])
    assert.throws(() => validate({ ...a, ...patch } as Recipe));
  const legacy = decode(btoa(JSON.stringify({ ...fresh(), v: 1 }))).a;
  assert.equal(legacy.v, 2);
  console.log(
    "BASMA: 12 families, SVG, ids, fusion, link round trips, rhythm, curves, legacy import & validation passed.",
  );
});
// Reference values recorded from the original JavaScript implementation.
test("All twelve original sample IDs and SVGs remain unchanged", () => {
  const fixtures = [
    ["BSM-F66AF5BD", 1707334769],
    ["BSM-A41966C9", 1351878135],
    ["BSM-C003164B", 2649649928],
    ["BSM-07CF21B2", 2593753829],
    ["BSM-A2961895", 2996358532],
    ["BSM-EC31C58D", 2830451664],
    ["BSM-200CFF4C", 4200388940],
    ["BSM-E386609E", 3531853213],
    ["BSM-75EB9CF0", 2127455670],
    ["BSM-A6C8B982", 4021134947],
    ["BSM-6AE4157A", 1360855517],
    ["BSM-73B0D0E3", 1919134292],
  ];
  fixtures.forEach(([id, fingerprint], i) => {
    const a = example(i);
    assert.equal(idOf(a), id);
    assert.equal(hash(emblem(a)), fingerprint);
  });
});
test("Name is optional and never changes the shared artwork", () => {
  const a = example(8);
  assert.equal(decode(encode(a)).n, "");
  const named = decode(encode(a, "  بصمة  "));
  assert.equal(named.n, "بصمة");
  assert.equal(idOf(named.a), idOf(a));
});

import { buildGenesis } from "../src/engine/genesis";
import * as THREE from "three";
// Headless geometry checks use a drawing stub only for the procedural maps.
test("GENESIS has eight independent titanium plates with finite vertices and reversible travel", () => {
  const env = globalThis as typeof globalThis & { document?: Document };
  const prior = Object.getOwnPropertyDescriptor(env, "document");
  const draw = {
    createImageData: (w: number, h: number) => ({
      data: new Uint8ClampedArray(w * h * 4),
    }),
    putImageData() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    fillText() {},
    fillRect() {},
    clearRect() {},
  };
  Object.defineProperty(env, "document", {
    configurable: true,
    value: { createElement: () => ({ getContext: () => draw }) },
  });
  try {
    const scene = new THREE.Scene();
    const core = buildGenesis(scene, new THREE.Texture());
    const plates = core.root.children.filter((n) =>
      n.name.startsWith("Plate "),
    );
    assert.equal(plates.length, 8);
    core.personalise(example(4), Array(8).fill(true));
    const positions = (v: number) => {
      core.update(0, v, 0.8, 0, 0, 0, 4, 0.65, true);
      return plates.map((g) => g.position.length());
    };
    const before = positions(0),
      open = positions(1);
    assert.ok(open.every((v, i) => v > before[i] + 0.2));
    assert.deepEqual(positions(0), before);
    for (const g of plates) {
      const surface = g.children[0] as THREE.Mesh;
      assert.ok(surface.geometry.getAttribute("position").count > 1500);
      assert.ok(
        Array.from(surface.geometry.getAttribute("position").array).every(
          Number.isFinite,
        ),
      );
    }
    core.dispose();
  } finally {
    if (prior) Object.defineProperty(env, "document", prior);
    else Reflect.deleteProperty(env, "document");
  }
});
