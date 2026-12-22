# Camera, cuts and transitions

Purpose: the measured lens, framing, camera-move and transition numbers of the target style. px/f at 1080 px width; f = frame at 30 fps.

## 1. Lens and framing
- **Rectilinear wide angle, camera close.** Vertical field of view base **87.7°**; fisheye 100-113° (1-3 shots, camera at 0.6-1.0 m, straight lines must not bend); tight 74°. Never below 70° unless chosen on purpose. In three.js the camera `fov` is already vertical: write it as is.
- **Crisp hero focus, cinematic motion polish:** keep characters and hero objects sharp, with optional **selective shallow depth of field** on extreme foreground/distant background and **directional motion blur** during whip-pans and radial zoom-dives (`look_and_light.md` §3).
- **Base shot:** camera at chest height, 0.6-0.75 × the character's height (≈ 0.9-1.1 m), tilted 0-15° down; ground fills 35-65 % of the frame with a story object in front.
- **Face to camera** at 45 % of the height; no eyes or mouth inside the subtitle band (67-75 % of the height).
- **Three scales per beat:** medium + full ≈ 47 % of the time, close-up 3-12 %, insert or object 25 %. Never 6 s with the same size and angle.
- **Scale jump:** person → object in macro → huge view. The story object measures 2-4 × the character in its shot.
- **Two-layer storytelling (Foreground Acting + Background Chaos):** keep the speaker acting cleanly in the foreground while a secondary vehicle, hazard, or comic mishap plays out physically in the background of the same frame.
- Low angle of 10-30° on whoever is in charge (camera at 0.3-0.5 × the character); high angle of 15-30° on the small one.
- Per 60 s: 1 point-of-view shot alternated with the face, ≥ 2 object macros, 1 top-down or cross-section (on the "You see" or on the mechanism), 1 shot through something (bars, window, magnifier), ≤ 1 Dutch angle.
- Foreground cut by the frame edge in ≥ 7 of every 10 shots (an object 0.3-1 m from the lens, 5-20 % of the frame). The foreground frames; it never sweeps across a face.

## 2. Movement
| Technique | Number | How |
|---|---|---|
| Continuous drift | still ≤ 8 % of the time (2-8 %); already moving on f0 | approach 8-10 % of the distance per second |
| Push | 25-45 per minute; 16-22 f; +13-25 % scale; in over 3-5 f, out over 5-7 f | move the camera, not the fov |
| Reveal pull-back | 1-3 in the first 6 s; scale ×0.55 to ×0.15 in 14-26 f, 10-20 f ease-out | two keys |
| Zoom hit | 1-6 per video; +14-26 % in 2-5 f, within ±1 f of the contact | anchored to the word |
| Shake | only on a physical impact, 1-3 per video, 3-14 f, one axis; **never for emotions** | impact effect |
| Whip pan (motion-blurred) | 1-5 per video, 4-14 f with directional horizontal/vertical blur; usable inside the place OR to bridge two locations across a matching horizon | fast yaw + shutter blur / radial blur |
| Reaction hold | 1-4 per video, 12-31 f of still camera while the character changes every ≤ 8 f | two equal keys |
| Follow the object | 1-3 per video, object in the central third | aim at the object |

Rhythm: median shot 2.5-3.4 s (minimum 0.5 s); 10-18 transitions per minute; 17-30 framing changes per minute; first transition at 0.8-3.1 s.

## 3. Hook (0-3 s)
- f0 = lead character facing camera + object + verb, already moving; never an empty set.
- The hook's action is visible within ≤ 1.3 s, told in several images.
- **Another scale before f40** (the 2nd shot is usually an object macro or a huge view); 2-4 different views in the first 2.7 s.
- A close-up face with a clear emotion in the first second.
- On the start of the 2nd sentence, a pull-back that reveals the world.
- A sound hit on f0.

## 4. Transitions (DEFAULT: True One-Take Continuous 3D Camera — NO Slideshows!)
**By default, NEVER edit same-location scenes like a slideshow** (disconnected jump-cuts, white flash overlays, or sudden prop pop-ins). Chain every shot endpoint-to-endpoint so the camera physically travels through 3D space between subjects, props, Reverse POVs, and cross-sections. Only use a hard cut/occlusion wipe when teleporting between two **genuinely different locations** far apart.

| Transition | Number / Rule |
|---|---|
| **Continuous 3D One-Take (DEFAULT & PRIMARY)** | **All same-set shots!** `Shot N+1` starts at the exact `(cx, cy, cz, lx, ly, lz)` endpoint of `Shot N` (`dCam <= 0.05m`, `dLook <= 0.05m`). Orbit around the perimeter for Reverse POVs (`+Z ↔ -Z`) while keeping character world positions locked (true 180° rule). |
| Smooth Polar Orbit / Whip Pan | 1-5 per video, continuous `smooth()` arc (~`0.9–1.6s`) to swing between front hero and reverse POV without cutting or flashing |
| Smooth World Morphing (props/crops/cutaways) | Ramp crops, stakes, ground cutaways, soil tint, and signs over `0.55–0.85s` with `smooth()` / `easeBack()` — zero pop-on/pop-off |
| Hard cut *(ONLY between separate world locations)* | Only when jumping to a completely different set offset far away (e.g. 200 m apart); never for same-location angle changes |
| Cross-fade (jump in time or light) | Optional; prefer **in-world sky/lighting progression** (`day -> golden -> sunset -> night`) instead |
| Match cut / shape cross-fade | 6 f; matching silhouette position & size |
| Smoke / debris occlusion wipe | 6-14 f; explosion/smoke completely fills the lens and clears into the next location |
| Practical light / headlight flare wipe | 5-10 f; warm light blooms briefly into the next location |
| Map / blueprint-to-world dive | 10-18 f; push onto a parchment plan/map and sweep into live 3D world |
| Act-based time-of-day shift | shift mood/lighting preset per story act across a single short for emotional escalation |

Build each distinct place at its own world offset (e.g. 200 m apart), and inside any single place **always use continuous 3D camera motion (no slideshow cuts)**.

## 5. Loop
The last shot ends with the same subject, centre, size and camera speed as f0. Check it with a strip of the last 12 f + the first 6 (one ~800 px sheet) and the mean per-pixel difference between the last frame and f0.

## 6. Camera rules in code
- `fov` between 74 and 113 (base 87.7).
- Camera at chest height: `y = ground + 0.6..0.75 × height`. Eye height only for POV shots.
- The look target is interpolated as a direction when the subject changes and as a point while it holds.
- The camera never inside a mesh nor less than 8 cm above the ground; nothing shiny (garlands, branches) within 2 m of the lens: it makes huge blotches at the edge.

## 7. Check (once, on the plan, before rendering)
Count on the plan: % of still time (≤ 10 %), pushes per minute (25-45), transitions per minute (10-18), scales per beat (3), another scale before f40.

## Camera-Relative View Angle Switching & Wheel Aliasing (v8–v9)
- **Side-sweep angle switching**: When a camera orbits sideways past a standing 2D character (`|dx| / |dz| > 1.28`), switch `viewAngle` cleanly to `'side'` (`facing: dx > 0 ? 1 : -1`) so the character doesn't look flat. Stay `'front'` when the camera is clearly in front.
- **10-spoke wheel wagon-wheel aliasing**: At `30 fps`, fast wheels can exceed half a spoke gap (`0.314 rad/frame`) and appear to spin backward. Scale visual roll cleanly (e.g. `* 0.48`) so spokes always read forward.


## 8. Default Continuous 3D Camera Choreography (Rule #19)
- **Continuous 3D Pan & Glide:** Physically move a single 3D camera (`easeInOutCubic` or `CatmullRomCurve3`) between characters and props instead of jump cuts on the same set.
- **Action-Follow & Seamless Dives:** Track key action (falling/moving props, vehicles, animals) and dive directly into 3D cross-sections or underwater cutaways for explanation beats ("Ganito kasi 'yan").
- **Zero Dead-Static Frames:** Keep subtle slow push-in or breathing/handheld sway (`sin(t * 1.4) * 0.03`) even on dialogue holds, plus fast `easeOut` punch-ins (`12–18%` over `~0.25s`) on punchlines/reactions.
- **3-Layer Parallax:** Keep foreground elements (grass, fence, table, prop edges) close to the lens, characters in midground, and mountains/trees/clouds in background.
- **Varied Shot Rotation (every 2–4 s):** Alternate between high wide establishing, chest-height medium, side-sweep/OTS, action-follow tracking, tight macro insert, cross-section/top-down, and reaction close-up — never repeat the same framing back-to-back.
- **In-World Time-Skips:** Transition via sky/lighting progression (`day -> sunset -> night -> rain`) or 3D cue props (calendar, water gauge, clock) instead of fade-to-black.

## 9. No-Slideshow Continuity Audit & 180° Rule (Rule #32)
Before delivering any animation, run a math continuity check across every shot boundary and internal phase (`step = 0.005`):
- **Boundary continuity:** `dCam <= 0.05m` and `dLook <= 0.05m` between `Shot N (u = 1)` and `Shot N+1 (u = 0)` (target `0.000m` via exact endpoint chaining).
- **Zero internal jumps:** Never leave disconnected `if (u < X)` branches inside a single shot; each sub-phase starts at the previous sub-phase's exact end position/look target.
- **Locked world positions (180° rule):** Characters stay anchored in world space (`-X,+Z` vs `+X,-Z`). Reverse POV orbits the camera behind the other character so screen sides swap naturally (**RIGHT -> LEFT foreground**, **LEFT -> RIGHT background**) while `flip` keeps tools/gestures aimed straight at the target/mound.
- **Smooth world morphing:** Ramp crops, stakes, ground cutaways, soil color (`Color.lerp`), and signs over `0.55–0.85s` (`smooth()` / `easeBack()`); zero pop-on/pop-off, zero white flash overlays.
- **Clean sky & 3D-projected FX:** Zero top pill labels (`NO BALAG`, `UBOS SUSTANSYA`, etc.); project reaction icons (`?`, sweat drop, motion arcs) directly from the character's 3D head position via `Vector3.project(camera)`.
