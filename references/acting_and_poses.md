# Acting and poses

Purpose: the measured timing rules for poses, faces, emotions and contact with the world. f = frame at 30 fps; D = head width. If an older rule disagrees, this one wins.

## 1. The character
- A 2D card inside the 3D world; **never a volumetric 3D puppet**. Shapes and proportions: `character_sheet.md`.
- White bean head with plum ink; small black eyes with lids; thick brows that act; minimal mouth; no nose, iris or ears. Who is who comes from hat, hair, moustache or colour.
- **Face always to camera** with both eyes. Back view only for an instant while turning.
- Scale: character 1.5 m tall; door 1.1-1.2 × the character; table 0.45 ×; seat 0.30 ×.
- In wide shots the figure fills 25-50 % of the frame height; head centre at 45 % of the height (40 % in close-up); head width ~21 % of the frame width.

## 2. Poses (the rule that shows most)
- **In over 2-6 f, hold 7-14 f, back over 5-12 f.** No bounce, no overshoot on poses, no squash or stretch, no filler breathing.
- Tool hit: wind-up 3-6 f → hold at the top 7-10 f → down in 2 f → effect on contact ±1 f → ≥ 12 f still.
- Normal hit: 5-7 f of stillness, 2-3 f of action; the object moves before the body.
- The torso pivots 45-70°; the head turns 40-50 % of what the torso turns.
- Never two big gestures at once on one character (≥ 6 f between them). Whoever is not acting moves < 1 px/f.
- Hands always busy (object, hip, chest). Head tilt of 3-6° on the stressed word.
- Front ↔ back turn by substitution in ≤ 2 f, no profile. A 3/4 view is faked by sliding the features 20-25 % of D.
- Fall: the whole card rotates 17-30° per frame. Lying down = a drawn pose with the card still upright.
- **They rarely walk:** 2-4 walks per video, ≤ 36 f each, toward the camera or diagonal; 8-10 f cycle when in a hurry; feet planted (0 px of sliding).
- Every gesture illustrates or reacts to a word of the voice. 0 filler gestures.

## 3. Face and speech
- **The face changes in 1 f on the word** (±1 f of its start), no blending. Lead character: a new face every 12-25 f. Secondary characters: the same face for 60-110 f.
- Passing face: 2 f of closed eyes just before a big change (in half of the changes).
- Loose blink: about one every 15 s of face time, 2-4 f long. No frequent blinking.
- Looking around: the features slide ≤ 0.2 D and the head tilts 10-20°.
- Mouth moves only on quoted lines (0-5 per video): ~12 changes/s, open ≥ 55 % of the time, at 0..+1 f from the audio. Listeners keep the mouth closed.
- Minimum catalogue: ≥ 13 faces; a smug rest face; "O O" eyes 1-3 times; an optional ~10 f wink to camera by the lead.

## 4. Emotions and chain reactions
- 4-7 emotion hits per video (one every 8-12 s); 80 % of them with only face + pose + neighbours, no effect.
- **Chain reaction:** neighbours react +2-3 f after one another and +3-6 f after the one who shouts; a sweat drop at +8 f; one of them does not react (the joke).
- Anger in 3 steps: contempt 40 f → ring eyes 18 f → red mark (appears 3 f before the brows, lasts 35 f) + V brows + head pop of +8 % in 3-4 f. The face stays white.
- **The camera never shakes for emotions** (a push at most).
- Laugh: 3 poses of ~6 f; in a group, in different phases; escalation = one of them falls over.
- Back to normal in ≤ 9 f, or hidden by a cut.
- The world answers with a physical cause at +3..+15 f: something flies, an alarm rings, a hat goes up for 10-18 f and then rolls for ≥ 16 f.

## 5. The big exaggeration (one per video)
- It comes from a word of the script; its peak lands 0-3 f before that word.
- Shape: stillness 6-15 f → ignition 1-2 f → hold 20-54 f with no blink → back in 1 f with an anticlimax. Total 30-60 f.
- The ground reacts at 0-2 f (cracks into plates and sinks) and the sky at +8..+24 f. What breaks stays broken in the following shots.
- Character centred, low camera with a push. It never covers the face or the subtitle band.
- ≥ 4 s between two big exaggerations.

## 6. Integration in the world
- **Silhouette cast shadows + grounded contact:** give the 2D character card an alpha-tested `customDepthMaterial` (`alphaTest: 0.4-0.5`, `castShadow: true`) so low sun, headlights, and campfire point lights project the character's **true silhouette** onto the 3D ground and walls, tinted to the place's shadow color (interior spot 0.24-0.48; sun 0.64-0.70). Pair with a soft ground contact blob directly under the boots to lock contact on flat surfaces.
- The set covers the character in 3-6 shots per video (bars, furniture, glass).
- **Grip:** the hand on top of the 3D object, 0 px gap, thumb in front; the object casts a shadow. 4-9 hand-held objects per video.
- What is touched moves within ≤ 2 f. A hit = 1-2 f flash + a mark within ≤ 6 f + **lens-bound debris bursts** (splinters, coins, clods, sparks flying past or toward the camera) that remain physically scattered in the payoff shot.
- Nothing floats or passes through (hands, props, chairs). Seated: bottom on the seat, back on the backrest, feet on the floor. ≥ 0.3 m clearance from furniture.
- Extras: 2-6 per group shot, all facing front, changing every 9-18 f, reacting in 4-8 f; one pass per scene, never reappearing; ≤ 1.3 m/s.
- **Background chaos staging:** during exposition lines, stage a live background beat (climbing/tilting vehicle, drifting truck, smoke plume, or sneaking extra) behind the lead speaker so the world tells the problem visually while they talk.
- Dust only for big events, never on every step.

## 7. Where it goes in the kit
- Character shape, poses, faces and skeleton: `kit/character/`. Anchor every pose and face change to a word of `words_<lang>.json`.
- Before asking for a new face or gesture, search `kit/character/` for an existing one. Anything missing goes in the production sheet as "new" and is explained to the user; the character core is not rewritten.

## 8. Acting review (once, on the test render)
A strip of 8-12 consecutive frames of the key gesture, scaled to ~800 px wide. Look for: jumps, things popping in, linear moves, the whole body moving at once, sliding feet, hands passing through things.


## Grounded Resting Feet & Non-Walking Poses (Critical Fix)
- **NEVER use `stance: 'step_fwd'` when a character is standing still (`step === 0`).** In `toon.js`, `step_fwd` with `step === 0` intentionally lifts the leading foot 22 units off the ground for mid-stride stills—leaving the character frozen awkwardly in mid-air during dialogue or idle holds.
- **Always return to `stance: 'stand'`** immediately when a walk completes (`isWalking === false`).
- Keep `groundMode: 'flat'` on asphalt/grass roads so both boots sit level at `y = localGroundY` (zero vertical foot stagger).
- **Canvas & Pen Contract**: `ToonActor` canvases **MUST** be `600×1000` (`PlaneGeometry(1.56, 2.60)`) and call `new Pen(this.ctx)` (never pass extra `sx, sy` args—`Pen` ignores them and clips legs/boots at `y = 768..1000`).
- **Distance-Synced Walk Cycle**: Drive `step` from actual world displacement (`Math.abs(x - x0) * 0.72 % 1`) instead of raw time `t` so boots never slide across asphalt/grass on `side` → `front` turns.

## Front-Facing Straight Legs & POV Toon Hands (v7–v9)
- **Front-facing legs (`kneeBow: 0`)**: Always pass `kneeBow: 0` when `viewAngle === 'front'` so stick legs stay crisp and straight (no rubber-hose C-curve bow). Use `kneeBow: 0.55` only for side-view walking.
- **Balanced front boots**: When `viewAngle === 'front'` and `!step`, orient boots symmetrically slightly outward (`side * 0.68`) rather than pointing both toward one side.
- **POV Steering / Phone Hands**: Match `toon.js` character style — `#f4f1ea` toon palm card with bold `#14161d` ink outline, knuckle lines, thumb, and uniform sleeve with BackSide ink outline + cuff stripe (never plain un-outlined 3D spheres).
- **Prop Carry & Plant Anticipation**: Keep carried props tightly offset near the hands (`ex + 0.56`), add a brief `0.10s` upward anticipation lift before slamming down with `crouch: 0.34`, dust puff, and wobble settle.

## Visible In-Car Driver + Roll-Down Window Peek-Out (v16)
- **Why drivers disappear inside 3D cars**: Placing a 2D `ToonActor` at `z = cz + 0.08, y = 0.36` buries them inside opaque door/seat geometry and behind tinted windshield glass.
- **Verified placement**: Set `driver.mesh.renderOrder = 8`, `scale = lerp(0.56, 0.62, peek)`, `y = lerp(0.46, 0.56, peek)`, and `z = cz + lerp(0.76, 1.06, peek)` on the **camera-facing window side** so their head/shoulders read cleanly through and out of the opening.
- **Animated roll-down window**: Attach `openWinDark` (`#0f172a`, opacity `0.72`) and `slideGlass` (`#93c5fd`, opacity `0.42`) to the car's door frame; animate `slideGlass.position.y` down (`1.38 → 0.86`) and `scale.y` down (`1 → 0.08`) as `peekAmt` ramps `0 → 1`. Switch driver `viewAngle` from `'side'` to `'front'` + `L: 'wave'` once `peekAmt > 0.35`.
- **Comedy Reaction Snap**: Hold anger (`'angry'` → `'grit'`) through the full shout line, then snap immediately to `'shock'` / `'pained'` when countered for stronger comedic contrast.


## Car Interior Bucket Seats & Clipped Driver-in-Seat (Verified v20)
- **Never use solid gray cube seats (`BoxGeometry(0.42, 0.44, 1.05)`)**: Solid bench blocks swallow seated drivers from side/3-4 angles. Always build **separate sculpted ergonomic bucket seats**:
  - Angled lower cushion (`rotation.z = -0.09`, charcoal bolster `#1f2630` + woven mesh fabric center insert `#364152`/`#263040` canvas texture).
  - Reclined curved backrest (`rotation.z = -0.29`, ~17° tilt backward) with cylindrical side bolsters.
  - Slim rounded oval/teardrop headrest (`SphereGeometry` scaled `[0.62, 1.05, 1.08]`) mounted on **dual thin chrome posts** (`#cbd5e1`).
  - Center console + padded armrest between the two front seats (`z = 0`).
  - Sculpted rear bench seat with dual slim headrests on chrome posts.
- **Plain White Glass Windshield**: Avoid opaque dark backing plates under windshields — fit a single clean plain white translucent glass pane (`color: '#ffffff'`, `opacity: 0.44`, `roughness: 0.06`, `depthWrite: false`) strictly inside the A-pillars (`rotation.z = 0.88`).
- **Clipped Seated Driver Placement**: Hide the full-body sprite (`driver.setVisible(false)`) whenever seated inside a car so zero legs/boots poke through doors. Mount a bottom-clipped upper-body `romanFront` canvas (`y: 0..504`, ONLY cap + head + shoulders + upper torso) cleanly **in front of the bucket seat backrest** (`x = -0.44`, backrest base `x = -0.08`, steering wheel `x = -0.67`) at `y = 1.04`, `z = 0.39`. Use camera-relative yaw (`sideRatio > 1.8` → `-0.06`, front-3/4 → `-0.22`) while keeping eyes open & focused straight ahead down the road (`viewAngle: 'side'`, `facing: -1`, `expr: 'stern'`).
- **Crash Glass Shards (*Natalsik na Bubog*)**: Pair every crash impact with an `InstancedMesh` burst of ~56 jagged crystalline triangular shards (`#e0f2fe` / `#bae6fd`, `emissiveIntensity: 0.42`, `opacity: 0.86`) using deterministic ballistic gravity + asphalt bounce physics.


## Driver Posture, Reaching Arm & Bevel Floor Rule (Verified v31)
- **Cabin Floor Elevation**: Extruded car bodies with `bevelSize: 0.05` on top of `y = 1.00` protrude to `y = 1.05`. Always place the dark charcoal cabin carpet liner (`#141923`) at **`y = 1.055`** (above the bevel) so no exterior body color ever bleeds into the car floor.
- **Half-Body Cropping**: Crop the `512×512` `romanFront` upper-body canvas at `scale: 0.84`, anchored at `y_toon = 645` (waist/belt) → `y_canvas = 510`, on `PlaneGeometry(0.66, 0.56)` positioned at `y = 1.045`. Never crop at `y_toon = 522` or the driver will appear severed at the neck.
- **Natural Reclined Posture + Hands on Wheel**: Anchor driver at **`x = -0.25`** (backrest `-0.08`, steering wheel `-0.60, y = 1.21, z = 0.39`), tilt **`rotation.z = -0.14`** to rest naturally against the reclined bucket seat backrest, and draw a reaching cartoon arm + gloved hand extending forward from the shoulder directly onto the steering wheel rim.


## Shoulder-Anchored Reaching Arm & Cross-Shot Color Continuity (Verified v33)
- **Anatomical Reaching Arm Coordinates (`512×512` `drvWinCtx`)**: Never start a reaching arm at `sy = 382` (crosses the chin/jaw). Anchor strictly at the **shoulder (`sy = 442`, `sx = 256 + reachDir * 12`)**, dip subtly through the **elbow (`ey = 450`, `ex = 256 + reachDir * 108`)**, and curve upward cleanly onto the **steering wheel rim (`hy = 342`, `hx = 256 + reachDir * 232`)**.
- **Driver Scale**: Use `PlaneGeometry(0.82, 0.70)` at `x = -0.32, y = 1.045, z = 0.39` with reclined backrest tilt (`rotation.z = -0.14`).
- **Cross-Shot Vehicle Color Continuity**: When changing a crashing vehicle's color (e.g., Crash #7 emerald teal `#0f766e` + `mechanic` driver), explicitly maintain that exact color across every subsequent reaction shot showing the wrecked car (Shots 3 & 4) before resetting to the hero vehicle color for the driving demo (Shots 5–8).


## Bukid / Palayan / Bahay Kubo & Crash Polish Rules (v50)
- **Background Magsasaka**: Always use the canonical `romanFront(pen, 'farmer_ani', opts)` character rig (never separate stick-figures) with an aligned woven golden cone `salakot` hat on the crown. Drive animations with the exact math rules: planting bend (`tilt`, `bob`, `L/R: 'lift'`), patrol walk (`step = |x - x0| * 0.72 % 1`, `kneeBow: 0.55`, `stepSpread: 1.32`), and idle wave (`aliveIdle`).
- **Ordered *Palayan* Rows (*Hanay-Hanay*)**: Never use scattered 3D cone pyramids for rice stalks. Paint arching golden *uhay ng palay* grain clumps on a transparent `CanvasTexture` and place them in neat parallel rows (`rows x cols` grid behind the *pilapil* lines) swaying with a traveling wind wave.
- **Authentic `Bahay Kubo`**: Build with 6 bamboo stilts, elevated front veranda porch + horizontal bamboo railings, left-side stairs with handrail, woven *sawali* walls with lattice window, steep two-sided shaggy nipa thatched roof with front awning, crossed `X` bamboo ridge horns at the peak, and a slender bamboo clump beside the corner.
- **Philippine Sunset Sky**: Use dusty slate-blue zenith (`#4b647d`), warm golden-apricot mid-sky (`#d8a359`), glowing amber horizon (`#ffd178`), sunlit cloud highlights (`#ffe9a8`), dark backlit cloud bases (`#5c493f`), and matching warm horizon fog (`#e6bd7c`).
- **Crash Shards, Smoke & Headlight Beams**: Avoid giant polyhedral debris balls or hard-edged milky smoke spheres. Use flat angular crash shards (`BoxGeometry`) with gravity bounce (`y >= 0.05`) and soft radial-gradient camera-facing billboard smoke puffs (`opacity <= 0.50`). Rotate `ConeGeometry` headlight beams by `-Math.PI / 2` so the narrow tip sits flush at the front headlight lens (`-X`), and avoid floating flat scar planes over scaled GLB/procedural tree trunks.


## Reference-Style 3D Camera Transitions (v52)
- Prefer **real 3D camera whip-pans & sky-tilt moves** over opaque 2D overlay shapes (bars, iris circles, solid grid wipes).
- Apply subtle additive yaw/pitch/FOV whip right before `renderer.render(scene, camera)` across cuts (`whip_r`/`whip_l`: `±0.34 rad`, `+6° FOV`, `0.18–0.20s` half-width), `sky_tilt` for time-skips (`+0.42 rad` pitch up toward the sky with soft sunlit haze), and `zoom_red` (`-10° FOV` punch-in) for Target Fixation focus locks.
- Keep overlay streaks semi-transparent and directional so the 3D world remains continuously visible and audio/subtitle timing is untouched.


## v54 Reference-Style Secondary Motion, Springy Head-Lag & Hat Follow-Through (0 Extra Frames!)
All character sprites rendered via `romanFront()` (`Kapitan`, `Engineer`, `Drivers`, `Magsasaka`) automatically inherit deterministic, zero-extra-frame alive motion modeled after the 3 uploaded reference Shorts:
- **Independent Springy Head Bob & Lag (`web/toon.js`)**:
  - Talk-driven micro-nod: `_talkNod = Math.sin(wv * 13.5 + seed) * Math.min(1, talk) * 2.8`
  - Subtle breathing look-at drift: `_idleBreathYaw = Math.sin(wv * 1.45 + seed * 0.7) * 0.045` (unless `opts.headLookLock` is true)
  - Collar lag offset: `_headLagX = clamp((effTilt + headTilt) * 0.24 * u, -7*u, 7*u)` and `_headLagY` proportional to `Math.abs(bob)` and `talk`
- **Secondary Hat / Cap / Hard-Hat / Salakot Follow-Through**:
  - Peaked caps & hard hats (`O.cap`) rotate by `Ah + _hatLagDeg` with delayed phase (`wv * 5.8 - 0.55 + seed`) and extra vertical lift (`-_headLagY * 1.45`).
  - `drawHatAsset()` also receives `+_hatLagDeg * 0.75`.
  - Woven *salakot* hats on `createMagsasakaSprite()` apply delayed bounce (`wv * 5.2 - 0.55`), counter-tilt (`wv * 4.4 - 0.65`), and 3/4 horizontal shift (`_sShiftX`).
- **Frame Count Guarantee**: Always runs **inside the existing 2,406 frames** (`80.20s @ 30fps`) — zero impact on `SUBS`, `audio.mp3`, or camera timing.


## v56 Dynamic Reference Acting & Expression Beats (3-Video Study)
Updates the earlier stiff "no bounce / no overshoot" baseline with the actual kinetic acting seen in the 3 reference Shorts (Normandy Tank, Mayor Road, Wrong-End Train):
- **Heavy Effort / Tug-of-War Lean** (pulling roots, prying weeds, dragging heavy props): diagonal torso lean `18–26°` away from the load, planted back foot locked at 0 px slide, deeply bent knees, grit-teeth expression, subtle `2–3 px` high-frequency effort tremor during peak strain, then crisp **snap-back recoil** when released.
- **Confrontation Jump & Arm-Chop** (angry authority yelling): brief crouch anticipation (`2–3 f`) -> sharp vertical hop (`+0.08–0.14 D`) -> forward lean (`+10–14°`) pointing or chopping straight toward the listener's face on stressed words, while the listener leans subtly backward (`-5–8°`) with nervous sweat/brows.
- **Progressive Drowsy-to-Shock Eye Morph** (driving/hypnosis beats): transition smoothly over held frames: heavy half-lids -> flat neutral stare -> instant `1 f` pop to giant saucer eyes right before impact.
- **Vehicle Cab Lean-Out & Speed Shake**: lean upper torso/head out past the cab edge along the direction of travel (`±12–16°` tilt) with subtle high-freq rail/road micro-vibration and whistle/honk head-bob.
- **Celebration Bounce vs. Defeated Trudge**: ecstatic beats use wide overhead arms, bent-knee skip bounce, and soft landing squash (`0.93–0.95` vertical squash for `2–3 f`); defeated exits hunch the torso forward (`+8–12°`), droop head (`-10–15°`), and slow the walk stride with smaller arm swing.
- **Two-Character Foreground/Background Contrast**: pair an exaggerated speaker/reactor in the foreground with a calm deadpan or busy prop-carrying extra in the background (hands locked to crate edges) to sell comedy timing in every shot.

- **Hat Follow-Through Restraint**: Keep hats rock-solid seated on the head with **ZERO** idle bounce or tilt when a character is standing still (`bob <= 0.012`). Only apply tiny subtle lag (`<= 1.8 px` bounce, `<= 0.9°` tilt) during actual walking/running.
