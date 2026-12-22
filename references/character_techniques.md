# Character techniques

Purpose: the techniques that make a flat 2D card character sit inside a lit 3D world, with numbers; they apply to the character code in `kit/character/`. Sizes in D = head width (see `character_sheet.md`).

## 1. Face and head: shading that follows the light
| Technique | Number | Rule |
|---|---|---|
| Pure white face | L* 100 by day | by day the face white never drops below L* 97 |
| Shadow on one side | measured: a crescent of 6-7 % of the face area, L* 81-84 (16-19 below the face), almost neutral, slightly blue (b* -2 to -7), width ≤ 6 % of D, hard edge | recommended softer version: crescent opposite the key light, 8-15 % of the area, 12-18 L* below, tinted by the sky, soft edge of 3-5 % of D |
| Thin bright edge on the lit side | 1-2 % of D | optional and subtle; the measured faces show none (`character_sheet.md` §9 wins on faces) |
| The shadow follows the light | moves when the character or the light turns | test: the same character under two light directions must shade differently |
| Clean face at night | "white and clean, never muddy grey" | at night L* ≥ 80, tinted by the colour of the nearest light |
| Ink | 4.1-5.4 % of D on the measured close-ups; sheet: 0.06 D | keep one constant outline |

## 2. Clothes and body: clothes on an invisible cylinder
| Technique | Number | Rule |
|---|---|---|
| Clothes wrapped on an invisible cylinder | stripes, buttons, tie and pockets slide and compress when the body turns; vest bands come out curved | a mark at angle φ on a body of radius R turned by θ: x = R·sin(φ + θ), width × cos(φ + θ), hidden when cos(φ + θ) < 0 |
| Same light as the scene | one side a little lighter, the other darker | tie the gradient to the real key-light direction of the shot |
| Soft highlight, edge light, folds | 2-3 strokes per fold | add the edge light on the lit side only |
| Received shadows | trees and roofs shade the character | the card receives the shadows of the set |
| Ground shadow | silhouette projected on the ground + contact shadow | always both |

## 3. 3D skeleton with planted feet
| Technique | Number | Rule |
|---|---|---|
| 3D skeleton under the drawing | hips, chest, head, knees, elbows, hands, feet | 3D points per joint; two-bone IK for knee and elbow |
| 2D redrawn every frame on the skeleton | — | limbs are drawn from the skeleton points every frame |
| Planted feet | 0 px of foot sliding | measure that the supporting foot does not move while it carries the weight |
| Knees and elbows that bend | walking legs are curved strokes, never straight | bend from the IK, never draw a straight leg |
| Pose catalogue | kneel, sit with bent knees, crouch, pick up, jump, fall, hammer | build poses on the skeleton, reuse them |
| Hands on real 3D objects | the hand reaches the 3D point of the object | solve the arm to the object's grip point, never fake it in 2D |

## 4. Hats, hair and expressions
| Technique | Number | Rule |
|---|---|---|
| Hats and hair follow the head tilt, with their own highlight | gradient, 2-3 white highlight strokes, seams | highlight strokes on the sun side |
| Expressions without a jump (big emotional changes) | several frames: brows first, then mouth; the eye change hidden inside a blink; a small head bob | transition(a, b, f0): brows f0-f3, mouth f2-f6, eyes inside a 4 f blink, head +0.03 D for 6 f |
| Quick change on a word | 1 f, on the word (see `acting_and_poses.md` §3) | use for ordinary beats |
| Mixed emotions | — | blend the brows; eyes and mouth come from the dominant expression |

## 5. Camera, transitions and sound around the character
- The camera follows the voice: when the narration names an object or an action, the camera moves slowly toward it and then comes back; no abrupt jumps.
- Angles that work: at ground level next to the object, top-down, through a window, the character's point of view.
- About 9 hard cuts in a 56 s short; time jumps (night to day) use a ~6-8 f cross-fade.
- Everything in the centre stays sharp; if anything softens, only the far background near the edges.
- Sound: every effect is a real recording placed on its exact frame; music sits under the voice (`audio/sound.py`).
- Plan every voice line before building: camera, angle and what each character does. That is the production sheet (`production_sheet.md`).

## Priority
1. Face shading that follows the light, clothes on the cylinder, edge light on the clothes (§1-§2).
2. The 3D skeleton with bending knees and elbows, planted feet and the pose catalogue (§3).
3. Expression transitions and brow blending (§4), cross-fades on time jumps and the push toward what the voice names (§5).


## 6. Two-Tier Ink Linework & Inner Clothing Detail (v56 Reference Study)
Measured from the 3 reference Shorts (Normandy Tank, Mayor Road, Wrong-End Train): characters look richly illustrated because they NEVER rely on a single flat outline weight alone.
| Layer | Stroke Weight (in D = head width) | Color & Opacity | Where to Use |
|---|---|---|---|
| **Tier 1: Outer Silhouette Contour** | `0.055–0.060 D` (thick & bold) | `#14161d`, 100% | Outer head, torso, hat, boots, hands, limbs |
| **Tier 2: Inner Detail / Seam Lines** | `0.014–0.022 D` (25–38% of outer width) | `#1f1d24` or `#2c2623`, 60–82% | Button plackets, pocket flaps, belt loops, collar lapels, cuff rings, vest reflective seams, cap stitching |
| **Tier 3: Fabric Tension & Fold Ticks** | `0.010–0.015 D` (short tapered strokes) | `#14161d`, 38–55% | 2–3 short diagonal crease ticks at armpits, waist pinch, bent elbows, knees, and pulled jacket hems |
| **Micro Highlights (Lit Side Only)** | `0.012–0.018 D` (crisp white/tint stroke) | `#ffffff`, 45–65% | Helmet rim, welding goggles, buttons, brass buckles, boot toe glare |

**Rule**: Keep Tier 1 locked at constant weight for clean silhouette readability against busy 3D worlds, while wrapping Tier 2/3 lines around the invisible torso cylinder (`x = R·sin(φ + θ)`) so pockets, seams, and folds slide smoothly whenever the character turns.


## 7. Hat Crown Contrast, Seams & High-Angle Camera Readability (v56.1)
When the camera is elevated (crane, drone, aerial shots like Mayor Road 00:01-00:03 or Train Camp 00:14-00:16), flat 2D card characters look "paper-thin" unless hats and shoulders carry clear top-plane contrast:
| Element | Spec (in D = head width) | Rule |
|---|---|---|
| **Hat Crown Gradient** | Top lit +12-18% brighter, lower rim shaded -20-30% darker | Always paint a vertical/directional gradient across the crown, never a flat solid fill |
| **Thin Inner Crown Seams** | `0.012-0.020 D` (25-35% of outer ink) | Add radial ribs (salakot/hard hat), stitched panel lines + crown button (caps), and a dark headband ring separating crown from brim |
| **Lit-Side Specular Arcs** | 2 crisp tapered white strokes (`#ffffff`, 50-72% opacity) | Placed on the key-light upper curve so the rounded volume reads cleanly from overhead shots |
| **Brim Underside Contrast** | Darker shadow band (`rgba(12,16,24,0.45)`) | Separates the hat brim from the forehead/eyes from both low and high angles |
| **High-Angle Billboard Grounding** | Upright `lookAt(cam.x, actor.y, cam.z)` + strong contact shadow (`0.60-0.70` alpha) + cast silhouette shadow | Never pitch a character card steeply backward toward a high drone camera; let the rounded hat crown + darker shoulders + anchored double shadow sell depth from above |


## 8. 2.5D Turnaround Choreography, Back View & Prop Swaps (v56.2)
Learned from the Normandy Dynamite Engineer and Shovel/Root-Pull Sergeant reference clips: smooth 2.5D turns sell real 3D weight when clothes, props, and hair wrap around the torso instead of hard-cutting between poses.

| Technique | Timing / Ratio | Rule |
|---|---|---|
| **Gradual 2.5D Turnaround** | `1.0–1.6s` smoothstep (`u*u*(3-2*u)`) | Never hard-cut Front -> Side or Side -> Front; interpolate torso silhouette, belt bow, placket, pockets, flag, buckle, and near sleeve horizontally across the cylinder. |
| **Mid-Turn Squash & Cloth Lag** | `scaleX -4%`, `scaleY +3%`, fold lag `±10–14 px` | Drive fold curves and hanging hip cloth/rag with `sin(turn * PI)` inertia so fabric trails behind body rotation and settles gently on stop. |
| **Back View Construction** | Match exact front head/torso outer width | Draw full helmet dome + lower rim band, dark brown vertical-strand hair block tucked beneath the brim, shoulder yoke, center back seam, horizontal back belt with loop, and subtle vertical crease ticks. |
| **Stepped Expression Swaps** | Swap on beat/mid-turn (`strain` -> `shock` -> `grit` -> `smirk`) | Hide big emotion flips mid-turn or inside quick head bobs; match hand shapes (`grip`, `point`, `fist`, `open`) to the prop beat. |
| **Prop Anchor Continuity** | Hands pinned directly to handle/root contact point | Keep shovel shaft or dynamite bundle moving inside the glove grip line so props never float during lean, crouch, or turn transitions. |
| **Slow Walk Readability** | `~1.65s` per full stride (`3.3s` for 2 strides) | Give side-by-side walks relaxed cadence with hip rag follow-through and slight torso lean (`+3° to +7°`) so uniform shading and folds read cleanly. |
