// Step photos and videos captured in Unity 6.3 LTS and Unreal Engine 5.9.
// Files live in public/learning/. Each photo has numbered lime highlights;
// `caption` lines are numbered to match them. A step left as null keeps no photo.
// build.mjs merges this map into the generated items by id.
import { wherePicture } from "../art/make-where.mjs";
import blender from "./tutorials-blender.mjs";
import csharp from "./tutorials-csharp.mjs";
import portfolio from "./tutorials-portfolio.mjs";
import publishing from "./tutorials-publishing.mjs";
import pixels from "./tutorials-pixels.mjs";
import speed from "./tutorials-speed.mjs";
import bolt from "./tutorials-bolt.mjs";
import gamemaker from "./tutorials-gamemaker.mjs";
import clickteam from "./tutorials-clickteam.mjs";
import jam from "./tutorials-jam.mjs";
import forest from "./tutorials-forest.mjs";
import snails from "./tutorials-snails.mjs";
import rosa from "./tutorials-rosa.mjs";
import juna from "./tutorials-juna.mjs";
import bao from "./tutorials-bao.mjs";
import pico from "./tutorials-pico.mjs";
import nori from "./tutorials-nori.mjs";
import ulla from "./tutorials-ulla.mjs";
import kuno from "./tutorials-kuno.mjs";
import glow from "./tutorials-glow.mjs";
import fips from "./tutorials-fips.mjs";
import dust from "./tutorials-dust.mjs";
import squirrel from "./tutorials-squirrel.mjs";
import beavers from "./tutorials-beavers.mjs";
import meadow from "./tutorials-meadow.mjs";
import orchard from "./tutorials-orchard.mjs";
import lake from "./tutorials-lake.mjs";
import clocks from "./tutorials-clocks.mjs";
import roofs from "./tutorials-roofs.mjs";
import frogs from "./tutorials-frogs.mjs";
import harbor from "./tutorials-harbor.mjs";
import farm from "./tutorials-farm.mjs";
import owl from "./tutorials-owl.mjs";
import race from "./tutorials-race.mjs";
import islands from "./tutorials-islands.mjs";
import ducks from "./tutorials-ducks.mjs";
import art2d from "./tutorials-art-2d.mjs";
import ownEngine from "./tutorials-engine.mjs";
import { mediaOfVideos } from "./media-videos.mjs";
import vscode from "./tutorials-vscode.mjs";
import gdscript from "./tutorials-gdscript.mjs";
import light2d from "./tutorials-light-2d.mjs";
import light3d from "./tutorials-light-3d.mjs";
import hitboxes from "./tutorials-hitboxes.mjs";
import soundGodot from "./tutorials-sound-godot.mjs";
import optimize from "./tutorials-optimize.mjs";
import worlds from "./tutorials-worlds.mjs";
import cutscenes from "./tutorials-cutscenes.mjs";
import levels from "./tutorials-level.mjs";
import bag from "./tutorials-inventory.mjs";
import design from "./tutorials-design.mjs";
import puzzle from "./tutorials-puzzle.mjs";
import bosses from "./tutorials-boss.mjs";
import shaders from "./tutorials-shaders.mjs";
import tilemaps from "./tutorials-tilemaps.mjs";
import ui from "./tutorials-ui.mjs";
import mobile from "./tutorials-mobile.mjs";
import audio from "./tutorials-audio.mjs";
import geese from "./tutorials-geese.mjs";
import rogue from "./tutorials-roguelike.mjs";
import multiplayer from "./tutorials-multiplayer.mjs";
import physics from "./tutorials-physics.mjs";
import captions from "./tutorials-captions.mjs";
import characters from "./tutorials-characters.mjs";
import animation from "./tutorials-animation.mjs";
import props from "./tutorials-props.mjs";
import audacity from "./tutorials-audacity.mjs";
import planning from "./tutorials-planning.mjs";
import firstGame from "./tutorials-first-game.mjs";
import luau from "./tutorials-luau.mjs";
import roblox from "./tutorials-roblox.mjs";
import { chapterPhotos, wherePhoto } from "./engine-photos.mjs";

const unity = (file) => `/learning/unity/${file}.jpg`;
const unreal = (file) => `/learning/unreal/${file}.jpg`;
const photo = (image, ...caption) => ({ image, caption });
const step = (main, ...more) => ({ ...main, more });

const unityVideo = {
  src: "/learning/video/unity-player-lands.mp4",
  poster: "/learning/video/unity-player-lands.jpg",
  caption:
    "Unity enters Play mode. The Player square drops from Y = 2 and stops on top of the Ground because both have a Box Collider 2D.",
};
const unrealVideo = {
  src: "/learning/video/unreal-crate-blocks.mp4",
  poster: "/learning/video/unreal-crate-blocks.jpg",
  caption:
    "The Third Person character walks straight at BP_Crate, stops at its Box Collision (BlockAll), then jumps against it. Nothing passes through.",
};

// Reused photos.
const colliderAdded = photo(
  unity("u3b-collider-added"),
  "The Box Collider 2D appears in the Inspector; its size matches the sprite.",
  "Leave Is Trigger unchecked so the ground is solid.",
);
const unityPlay = photo(
  unity("u5-play"),
  "The Player fell from Y = 2 and now rests on the ground.",
  "Ground's collider stopped it. Press Play again to leave Play mode.",
);
const addCollider = photo(
  unity("u3-add-collider"),
  "With the object selected, click Add Component and type Box Collider 2D. Press Enter.",
);
const crateAsset = photo(
  unreal("r1c-bp-crate"),
  "BP_Crate in the Content Browser. Double-click it to open the Blueprint editor.",
);
const addBox = photo(
  unreal("r3-add-box-collision"),
  "+ Add ▸ Box Collision. Set Box Extent to 52 on each axis to wrap the 100 cm cube.",
);
const blockAll = photo(
  unreal("r3b-blockall"),
  "Type Collision in the Details search to find the settings fast.",
  "Open Collision Presets and choose BlockAll.",
);
const compiled = photo(
  unreal("r4-compiled"),
  "Click Compile. A green check means Good to go. Press Ctrl+S to save.",
  "The orange box lines show the collision wrapping the cube.",
);
const unrealPlay = photo(
  unreal("r5-play-blocked"),
  "Walk into the crate with W. The character stops at its surface.",
);

export const media = {
  ...mediaOfVideos("unity", { ...bolt, ...islands }),
  ...mediaOfVideos("gamemaker", gamemaker),
  ...mediaOfVideos("clickteam", clickteam),
  ...mediaOfVideos("vscode", {
    ...vscode,
    ...ownEngine,
    ...csharp,
    ...portfolio,
    ...publishing,
    ...pixels,
    ...speed,
    ...ducks,
  }),
  ...mediaOfVideos("audacity", audacity),
  ...mediaOfVideos("planner", planning),
  ...mediaOfVideos("godot", {
    ...firstGame,
    ...art2d,
    ...gdscript,
    ...light2d,
    ...light3d,
    ...hitboxes,
    ...soundGodot,
    ...optimize,
    ...worlds,
    ...cutscenes,
    ...multiplayer,
    ...design,
    ...levels,
    ...bag,
    ...rogue,
    ...puzzle,
    ...bosses,
    ...shaders,
    ...tilemaps,
    ...ui,
    ...mobile,
    ...jam,
    ...forest,
    ...snails,
    ...rosa,
    ...juna,
    ...bao,
    ...pico,
    ...nori,
    ...ulla,
    ...kuno,
    ...glow,
    ...fips,
    ...dust,
    ...squirrel,
    ...beavers,
    ...meadow,
    ...orchard,
    ...lake,
    ...clocks,
    ...roofs,
    ...frogs,
    ...harbor,
    ...farm,
    ...owl,
    ...race,
    ...audio,
    ...geese,
    ...physics,
    ...captions,
    ...blender,
    ...characters,
    ...animation,
    ...props,
  }),
  ...mediaOfVideos("roblox", { ...luau, ...roblox }),
  ...mediaOfVideos("blender", {
    ...blender,
    ...characters,
    ...animation,
    ...props,
  }),
  "unreal-engine-5-blueprints-1-s1": {
    what: unreal("r5-play-blocked"),
    where: { unreal: unreal("r1c-bp-crate") },
    how: {
      unreal: {
        steps: [
          step(
            photo(
              unreal("r1-add-blueprint-class"),
              "Click + Add in the Content Browser.",
              "Choose Blueprint Class.",
            ),
            photo(
              unreal("r1b-pick-actor"),
              "In Pick Parent Class choose Actor: an object you can place in a level. Then type the name BP_Crate.",
            ),
          ),
          step(
            photo(
              unreal("r2-add-static-mesh"),
              "Double-click BP_Crate to open it, then click + Add in Components.",
              "Search and choose Static Mesh.",
            ),
            photo(
              unreal("r2b-pick-cube"),
              "In Details ▸ Static Mesh open the picker, search Cube and pick SM_Cube.",
            ),
          ),
          step(addBox, blockAll),
          step(
            compiled,
            photo(
              unreal("r4b-crate-in-level"),
              "Drag BP_Crate from the Content Browser into the level.",
              "It shows in the Outliner. Scale 2 makes it easy to see.",
            ),
            unrealPlay,
          ),
        ],
        video: unrealVideo,
      },
    },
  },
  "2d-4": {
    what: unity("u5-play"),
    where: {
      unity: unity("u3b-collider-added"),
      unreal: unreal("r3-add-box-collision"),
    },
    how: {
      unity: {
        steps: [
          addCollider,
          photo(
            unity("u3b-collider-added"),
            "The Box Collider 2D on Ground.",
            "Unchecked = solid. Checked = overlap only, things pass through.",
          ),
          photo(
            unity("u4b-rigidbody-added"),
            "Rigidbody 2D with Body Type Dynamic adds gravity.",
            "The Player also has its own Box Collider 2D above it.",
          ),
          unityPlay,
        ],
        video: unityVideo,
      },
      unreal: {
        steps: [crateAsset, addBox, blockAll, unrealPlay],
        video: unrealVideo,
      },
    },
  },
  collider: {
    what: unity("u3b-collider-added"),
    where: {
      unity: unity("u3b-collider-added"),
      unreal: unreal("r4-compiled"),
    },
    how: {
      unity: {
        steps: [
          photo(
            unity("u2b-ground"),
            "Click the object in the Hierarchy to select it.",
            "Its Transform shows in the Inspector, ready for components.",
          ),
          addCollider,
          colliderAdded,
          unityPlay,
        ],
        video: unityVideo,
      },
      unreal: {
        steps: [crateAsset, addBox, blockAll, unrealPlay],
        video: unrealVideo,
      },
    },
  },
  blueprint: {
    what: unreal("r1c-bp-crate"),
    where: { unreal: unreal("r1c-bp-crate") },
    how: {
      unreal: {
        steps: [
          photo(
            unreal("r1-add-blueprint-class"),
            "Click + Add in the Content Browser.",
            "Choose Blueprint Class.",
          ),
          photo(
            unreal("r1b-pick-actor"),
            "Pick a parent class. Actor is the most common: an object you can place in a level.",
          ),
          null,
          compiled,
        ],
        video: unrealVideo,
      },
    },
  },
};

// Every chapter section gets an illustration for ① What to do, unless it
// already has a captured photo above (scripts/art/make-art.mjs draws them).
for (const course of ["2d", "3d"])
  for (let step = 1; step <= 8; step++) {
    const id = `${course}-${step}`;
    media[id] ??= {};
    media[id].what ??= chapterPhotos[id] ?? `/learning/art/section-${id}.svg`;
  }

/** Merges the photos and videos above into a generated item. */
export function withMedia(item) {
  const entry = media[item.id];
  if (!entry) return item;
  if (entry.what) item.what.image = entry.what;
  for (const [engine, picture] of Object.entries(entry.where ?? {})) {
    item.where[engine].image = picture.image ?? picture;
    if (picture.highlight) item.where[engine].highlight = picture.highlight;
  }
  for (const [engine, { steps, video }] of Object.entries(entry.how ?? {})) {
    const target = item.how[engine];
    if (steps.length !== target.steps.length)
      throw new Error(
        `${item.id} ${engine}: ${steps.length} photo slots for ${target.steps.length} steps`,
      );
    steps.forEach((shot, index) => {
      if (!shot) return;
      const current = target.steps[index];
      current.image = shot.image;
      if (shot.caption) current.caption = shot.caption;
      if (shot.highlight) current.highlight = shot.highlight;
      if (shot.more?.length) current.more = shot.more;
    });
    if (video) target.video = video;
  }
  return item;
}

/** Every engine tab without a step photo gets a real Unity or Unreal
 * screenshot with the panel highlighted (engine-photos.mjs), or for our editor
 * and Godot its editor map (scripts/art/make-where.mjs). */
export function withWhereMaps(item) {
  for (const [engine, where] of Object.entries(item.where)) {
    if (where.image) continue;
    const real = wherePhoto(engine, where.panel);
    if (real) {
      where.image = real.image;
      if (real.highlight.length) where.highlight = real.highlight;
    } else where.image = wherePicture(engine, where.panel);
  }
  // ③ steps: each Unity, Unreal, Roblox, GameMaker, Clickteam and Blender step shows the real editor with the
  // panel from its location ("Inspector ▸ Add Component") outlined.
  for (const engine of [
    "unity",
    "unreal",
    "roblox",
    "gamemaker",
    "clickteam",
    "blender",
  ]) {
    for (const step of item.how[engine]?.steps ?? []) {
      if (step.image) continue;
      const real = wherePhoto(engine, step.where);
      if (!real) continue;
      step.image = real.image;
      if (real.highlight.length) step.highlight = real.highlight;
    }
  }
  return item;
}
