// The picture of a glossary term, for terms that can be seen: the result of a lesson of
// ours, a photo of an editor, or a diagram from scripts/art/make-terms.mjs. No picture is
// used twice. All other terms do without one.
import { existsSync } from "node:fs";
import { diagrams } from "../art/make-terms.mjs";

const courses = {
  "2d-lighting-in-godot": {
    "2d-light": "1-s2",
    "light-source": "2-s1",
    occluder: "2-s2",
    shadow: "3-s1",
    "normal-map": "4-s1",
    bloom: "5-s2",
    emission: "6-s1",
  },
  "3d-lighting-in-godot": {
    "point-light": "1-s1",
    spotlight: "1-s2",
    "directional-light": "2-s1",
    "ambient-light": "2-s2",
    roughness: "3-s1",
    "area-light": "3-s2",
    "shadow-map": "4-s1",
    "ambient-occlusion": "4-s2",
    "global-illumination": "5-s1",
    "real-time-lighting": "5-s2",
    "light-baking": "6-s1",
    lightmap: "6-s2",
    "reflection-probe": "7-s1",
    "volumetric-light": "7-s2",
    "tone-mapping": "8-s1",
    "color-grading": "8-s2",
    "three-point-lighting": "9-s1",
    skybox: "9-s2",
  },
  "animation-in-blender-and-godot": {
    "idle-animation": "1-s1",
    "walk-cycle": "1-s2",
    "animation-loop": "2-s1",
    anticipation: "2-s2",
    "root-motion": "4-s1",
    "skeletal-animation": "5-s1",
    "animation-clip": "5-s2",
    "animation-state-machine": "6-s1",
    "blend-tree": "6-s2",
    "foot-sliding": "7-s1",
    retargeting: "8-s1",
    npc: "10-s2",
  },
  "blender-for-games": {
    transform: "1-s2",
    face: "2-s1",
    hinge: "3-s1",
    metallic: "4-s2",
  },
  "character-modeling-in-blender": {
    primitive: "1-s1",
    "mirror-modifier": "1-s2",
    extrude: "2-s1",
    "subdivision-surface": "3-s1",
    "smooth-shading": "4-s1",
    sculpting: "4-s2",
    retopology: "5-s1",
    "polygon-count": "5-s2",
    material: "6-s1",
    "uv-unwrapping": "6-s2",
    "texture-painting": "7-s1",
    "texture-baking": "7-s2",
    skeleton: "8-s1",
    skinning: "8-s2",
    "weight-painting": "9-s1",
    pose: "9-s2",
    "blend-shape": "10-s1",
    "facial-animation": "10-s2",
    gltf: "11-s1",
    "character-model": "11-s2",
  },
  "godot-4-fundamentals": {
    "scene-tree": "1-s1",
    "user-interface": "2-s1",
    platformer: "3-s1",
  },
  "hitboxes-in-godot": {
    "character-controller": "1-s1",
    hurtbox: "2-s1",
    hitbox: "2-s2",
    "collision-layer": "3-s1",
    damage: "4-s2",
    projectile: "5-s1",
    "hit-stop": "6-s1",
    "animation-event": "6-s2",
    "collision-detection": "8-s2",
    "lag-compensation": "9-s1",
  },
  "large-worlds-in-godot": {
    "level-streaming": "1-s1",
    terrain: "2-s1",
    "static-body": "2-s2",
    fog: "4-s2",
    "draw-distance": "5-s1",
    "floating-origin": "6-s1",
    "game-ai": "7-s1",
    navmesh: "7-s2",
    memory: "8-s1",
  },
  "model-and-texture-optimization": {
    mesh: "1-s1",
    "low-poly": "2-s2",
    "environment-art": "4-s2",
    "level-of-detail": "5-s1",
    hlod: "5-s2",
    impostor: "6-s2",
    texture: "7-s1",
    prop: "8-s2",
  },
  "optimization-in-godot": {
    "draw-call": "2-s1",
    instancing: "2-s2",
    batching: "3-s1",
    "alpha-clipping": "3-s2",
    "occlusion-culling": "5-s2",
    "texture-compression": "6-s1",
    mipmap: "6-s2",
    "fragment-shader": "7-s2",
    "asynchronous-loading": "8-s1",
    "memory-leak": "8-s2",
    "project-settings": "9-s2",
  },
  "sound-effects-in-audacity": {
    waveform: "1-s1",
    transient: "2-s1",
    fade: "2-s2",
    "pitch-variation": "3-s2",
    ambience: "5-s1",
    "audio-loop": "5-s2",
    "noise-reduction": "6-s1",
    compressor: "7-s1",
    normalization: "7-s2",
    "audio-format": "8-s2",
  },
  "sound-in-godot": {
    "sound-effect": "1-s1",
    "audio-source": "7-s1",
    reverb: "7-s2",
    "spatial-audio": "8-s1",
    "adaptive-music": "9-s1",
    "audio-bus": "6-s1",
  },
  "subtitles-in-godot": {
    subtitles: "1-s1",
    json: "3-s1",
    cutscene: "5-s2",
    accessibility: "6-s1",
    localization: "7-s2",
  },
};
const editors = { "behavior-tree": "unreal/behavior-tree" };

export const termPictures = {
  ...Object.fromEntries(
    Object.keys(diagrams).map((id) => [id, `/learning/terms/${id}.svg`]),
  ),
  ...Object.fromEntries(
    Object.entries(courses).flatMap(([course, terms]) =>
      Object.entries(terms).map(([id, task]) => [
        id,
        `/learning/tasks/${course}-${task}.jpg`,
      ]),
    ),
  ),
  ...Object.fromEntries(
    Object.entries(editors).map(([id, shot]) => [
      id,
      `/learning/photo/${shot}.jpg`,
    ]),
  ),
};
for (const [id, file] of Object.entries(termPictures))
  if (!existsSync("public" + file)) throw Error(`${id}: no picture ${file}`);
if (
  new Set(Object.values(termPictures)).size !== Object.keys(termPictures).length
)
  throw Error("A picture is used for two terms");
