[![BASMA Genesis — a mechanical core with eight ridged plates opening around a molten center](docs/genesis.png)](https://mussab963.github.io/basma-genesis/)

<h1 align="center">BASMA · Genesis</h1>

<p align="center"><strong>What would your rhythm look like in metal?</strong></p>

<p align="center">
  <a href="https://mussab963.github.io/basma-genesis/"><strong>▶ &nbsp; Launch Live Demo</strong></a>
</p>

<p align="center">
  <a href="#the-experience">Experience</a> ·
  <a href="#the-twelve-families">Gallery</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#inside-the-engine">Engine</a> ·
  <a href="#exports">Exports</a>
</p>

**BASMA** (بصمة, Arabic for *imprint*) is an interactive artwork in Arabic. Eight prompts turn a series of personal choices, six taps, and a single drawn line into a rotating 3D sculpture and a matching vector emblem.

The entire experience runs in your browser, from the first pulse of the core to the final video export.

## The experience

Press and hold the **Genesis core** to open its eight plates. Drag to look inside. As you move through the prompts, each answer leaves a trace you can find in the finished piece.

| | Prompt | What changes |
| :-- | :-- | :-- |
| 01 | The Unknown | Choose a door to set the structure’s symmetry. |
| 02 | Energy | Choose fire, water, air, or earth to complete the base form. |
| 03 | Rhythm | Tap six times. The spacing between taps sets the pulse. |
| 04 | The Orbit | Arrange five bodies. Their positions become points on the emblem. |
| 05 | The Path | Move between two routes to tilt the inner structure. |
| 06 | The Fracture | Repair the break, fill it with light, rebuild it, or let the pieces drift. |
| 07 | Legacy | Choose what you would leave behind. Its symbol sits at the center. |
| 08 | Signature | Draw one continuous line. It becomes a ribbon around the sculpture. |

After the final reveal, **scrub the timeline** to see what each answer contributed. Turn the sculpture over to find its reverse seal, or choose two saved works from the archive to see them move together.

## The twelve families

Three doors and four elements give BASMA twelve starting forms. The remaining six answers shape each variation. These emblems come from the same [generator](src/model.ts) that draws the artwork in the browser.

![Twelve sample emblems, from Molten Star and Pulse to Void and Crystal](docs/families.png)

**Try it twice.** Keep the same door and element, then move the five orbit points closer together on your second visit. Compare the two emblems in the archive. You can spot the shared outline and see exactly where the points moved.

## Quick start

Use **Node.js 22.12+** and npm. In the repository root, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. No API keys, database, or environment file are required.

| Command | Purpose |
| --- | --- |
| `npm test` | Check sample IDs, SVG output, sharing, imports, and core geometry. |
| `npm run typecheck` | Check TypeScript without writing build files. |
| `npm run build` | Run the type check and build the production site in `dist/`. |
| `npm run preview` | Serve the production build locally. |

**Static hosting.** Publish the contents of `dist/`, including the license notices. Vite bundles the scripts, styles, and fonts into `index.html`, which also opens offline. Hash-based navigation works on a static host without route rewrites.

## Inside the engine

The interface uses **React, TypeScript, and Vite**. **Three.js** renders the geometry, **GSAP** animates text and transitions, and **Lenis** handles archive scrolling. Tajawal, Sora, and Space Mono ship with the project.

The core’s fingerprint pattern crosses eight independently moving plates. Each plate samples the same surface coordinates, so the ridges line up again when the shell closes. Custom GLSL shaders handle the brushed finish, edge lighting, and heat.

| Source | Responsibility |
| --- | --- |
| [Model](src/model.ts) | Converts answers into a compact recipe, stable artwork ID, and SVG emblem. |
| [Genesis](src/engine/genesis.ts) | Builds the moving plates, rings, and illuminated core. |
| [Sculpture](src/engine/art.ts) | Turns a recipe into a layered 3D object. |
| [Runtime](src/runtime.tsx) | Coordinates the journey, camera, timeline, and exports. |
| [Sound](src/engine/sound.ts) | Synthesizes the optional mechanical sounds and personal pulse with Web Audio. |
| [Storage](src/storage.ts) | Keeps drafts and saved pieces in browser storage. |

## Exports

| Takeaway | Format |
| --- | --- |
| Vector emblem or transparent mark | SVG or PNG |
| Story card and phone wallpaper | PNG · 1080 × 1920 and 1440 × 2560 |
| Desktop wallpaper | PNG · 3840 × 2160 |
| Sculpture portrait and 3D model | PNG · 2048 × 2048 or GLB |
| Turntable and journey film | Silent video · 720 × 1280, browser-dependent format |
| Reopenable design | `.basma` file or share link |

### Privacy and portability

BASMA uses the fingerprint as a visual motif. It collects no biometric fingerprint data. Drafts and saved works stay in the current browser and are specific to the site address. Export a `.basma` file before changing devices, moving to a different host, or clearing site data.

A share link carries the design recipe. The display name is optional and excluded by default. Use a published site address when sharing with someone else, or send the file directly.

### Motion and browser support

- **WebGL** enables the 3D studio, sculpture portraits, GLB files, and video. A 2D emblem view keeps the journey available without WebGL.
- **Reduced motion** skips automatic sequences and disables smooth scrolling. Sound is opt-in.
- **Keyboard controls** let you rotate the core and move orbit points with the arrow keys. Press `Esc` to leave the timeline or free view.

---

<p align="center"><a href="#the-experience">Explore the journey</a> · <a href="public/licenses/">Third-party notices</a></p>
