// Writes projects for GameMaker: the start project of the course GameMaker Starter, and the
// ones that test its scripts.   node scripts/learning-content/gamemaker/project.mjs
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import { resolve } from "node:path";

const here = import.meta.dirname;
const id = (text) =>
  createHash("md5")
    .update("pip " + text)
    .digest("hex")
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
/** Width, height, pictures, the origin, and the part that touches others */
const sprites = {
  spr_apple: [40, 44, 1, [20, 22], [4, 8, 36, 40]],
  spr_grass: [128, 128, 1, [0, 0], [0, 0, 127, 127]],
  spr_hedge: [64, 192, 1, [32, 96], [3, 3, 61, 189]],
  spr_home: [144, 128, 1, [72, 64], [40, 60, 104, 124]],
  spr_light: [480, 480, 1, [240, 240], [0, 0, 479, 479]],
  spr_mower: [96, 72, 1, [48, 36], [6, 10, 90, 66]],
  spr_pip: [80, 64, 4, [40, 32], [14, 24, 68, 58]],
  spr_tree: [160, 208, 1, [80, 104], [64, 166, 96, 200]],
};
const kinds = { Create: 0, Alarm: 2, Step: 3, Collision: 4, Draw: 8 };
const yy = (value) => JSON.stringify(value, null, 2);

export function writeProject(
  folder,
  name,
  {
    objects = {},
    instances = [],
    width = 1366,
    height = 768,
    grass,
    view,
  } = {},
) {
  const put = (path, data) => {
    const file = `${folder}/${path}`;
    fs.mkdirSync(resolve(file, ".."), { recursive: true });
    fs.writeFileSync(file, data);
  };
  const parent = { name, path: name + ".yyp" };
  const at = (kind, item) =>
    item ? { name: item, path: `${kind}/${item}/${item}.yy` } : null;
  const resources = [at("rooms", "Room1"), at("sounds", "snd_crunch")];
  for (const [sprite, [w, h, count, [ox, oy], box]] of Object.entries(
    sprites,
  )) {
    const layer = id(sprite + " layer");
    const frames = Array.from({ length: count }, (_, i) =>
      id(`${sprite} ${i}`),
    );
    frames.forEach((frame, i) => {
      const picture = fs.readFileSync(`${here}/pictures/${sprite}-${i}.png`);
      put(`sprites/${sprite}/${frame}.png`, picture);
      put(`sprites/${sprite}/layers/${frame}/${layer}.png`, picture);
    });
    const made = (type, more) => ({
      ...more,
      resourceType: type,
      resourceVersion: "2.0",
    });
    const keys = (type, list) => ({
      [`$KeyframeStore<${type}>`]: "",
      Keyframes: list,
      resourceType: `KeyframeStore<${type}>`,
      resourceVersion: "2.0",
    });
    put(
      `sprites/${sprite}/${sprite}.yy`,
      yy({
        $GMSprite: "v2",
        "%Name": sprite,
        bboxMode: 2,
        bbox_bottom: box[3],
        bbox_left: box[0],
        bbox_right: box[2],
        bbox_top: box[1],
        collisionKind: 1,
        collisionTolerance: 0,
        DynamicTexturePage: false,
        edgeFiltering: false,
        For3D: false,
        frames: frames.map((frame) =>
          made("GMSpriteFrame", {
            $GMSpriteFrame: "v1",
            "%Name": frame,
            name: frame,
          }),
        ),
        gridX: 0,
        gridY: 0,
        height: h,
        HTile: false,
        layers: [
          made("GMImageLayer", {
            $GMImageLayer: "",
            "%Name": layer,
            blendMode: 0,
            displayName: "default",
            isLocked: false,
            name: layer,
            opacity: 100.0,
            visible: true,
          }),
        ],
        name: sprite,
        nineSlice: null,
        origin: ox ? 4 : 0,
        parent,
        preMultiplyAlpha: false,
        resourceType: "GMSprite",
        resourceVersion: "2.0",
        sequence: made("GMSequence", {
          $GMSequence: "v1",
          "%Name": sprite,
          autoRecord: true,
          backdropHeight: 768,
          backdropImageOpacity: 0.5,
          backdropImagePath: "",
          backdropWidth: 1366,
          backdropXOffset: 0.0,
          backdropYOffset: 0.0,
          events: keys("MessageEventKeyframe", []),
          eventStubScript: null,
          eventToFunction: {},
          length: count,
          lockOrigin: false,
          moments: keys("MomentsEventKeyframe", []),
          name: sprite,
          playback: 1,
          playbackSpeed: 10.0,
          playbackSpeedType: 0,
          showBackdrop: true,
          showBackdropImage: false,
          timeUnits: 1,
          tracks: [
            made("GMSpriteFramesTrack", {
              $GMSpriteFramesTrack: "",
              builtinName: 0,
              events: [],
              inheritsTrackColour: true,
              interpolation: 1,
              isCreationTrack: false,
              keyframes: keys(
                "SpriteFrameKeyframe",
                frames.map((frame, i) =>
                  made("Keyframe<SpriteFrameKeyframe>", {
                    "$Keyframe<SpriteFrameKeyframe>": "",
                    Channels: {
                      0: made("SpriteFrameKeyframe", {
                        $SpriteFrameKeyframe: "",
                        Id: {
                          name: frame,
                          path: `sprites/${sprite}/${sprite}.yy`,
                        },
                      }),
                    },
                    Disabled: false,
                    id: id(frame + " key"),
                    IsCreationKey: false,
                    Key: i,
                    Length: 1.0,
                    Stretch: false,
                  }),
                ),
              ),
              modifiers: [],
              name: "frames",
              spriteId: null,
              trackColour: 0,
              tracks: [],
              traits: 0,
            }),
          ],
          visibleRange: null,
          volume: 1.0,
          xorigin: ox,
          yorigin: oy,
        }),
        swatchColours: null,
        swfPrecision: 2.525,
        textureGroupId: { name: "Default", path: "texturegroups/Default" },
        type: 0,
        VTile: false,
        width: w,
      }),
    );
    resources.push(at("sprites", sprite));
  }
  put(
    "sounds/snd_crunch/snd_crunch.wav",
    fs.readFileSync(`${here}/pictures/snd_crunch.wav`),
  );
  put(
    "sounds/snd_crunch/snd_crunch.yy",
    yy({
      $GMSound: "v1",
      "%Name": "snd_crunch",
      audioGroupId: {
        name: "audiogroup_default",
        path: "audiogroups/audiogroup_default",
      },
      bitDepth: 1,
      bitRate: 128,
      compression: 0,
      conversionMode: 0,
      duration: 0.28,
      exportDir: "",
      name: "snd_crunch",
      parent,
      preload: false,
      resourceType: "GMSound",
      resourceVersion: "2.0",
      sampleRate: 22050,
      soundFile: "snd_crunch.wav",
      type: 0,
      volume: 1.0,
    }),
  );
  for (const [object, { sprite, like, events = {} }] of Object.entries(
    objects,
  )) {
    const eventList = Object.entries(events).map(([file, text]) => {
      put(`objects/${object}/${file}.gml`, text);
      const [kind, number] = file.split("_");
      const other = kind === "Collision" ? file.slice(10) : undefined;
      return {
        $GMEvent: "v1",
        "%Name": "",
        collisionObjectId: at("objects", other),
        eventNum: other ? 0 : Number(number),
        eventType: kinds[kind],
        isDnD: false,
        name: "",
        resourceType: "GMEvent",
        resourceVersion: "2.0",
      };
    });
    put(
      `objects/${object}/${object}.yy`,
      yy({
        $GMObject: "",
        "%Name": object,
        eventList,
        managed: true,
        name: object,
        overriddenProperties: [],
        parent,
        parentObjectId: at("objects", like),
        persistent: false,
        physicsAngularDamping: 0.1,
        physicsDensity: 0.5,
        physicsFriction: 0.2,
        physicsGroup: 1,
        physicsKinematic: false,
        physicsLinearDamping: 0.1,
        physicsObject: false,
        physicsRestitution: 0.1,
        physicsSensor: false,
        physicsShape: 1,
        physicsShapePoints: [],
        physicsStartAwake: true,
        properties: [],
        resourceType: "GMObject",
        resourceVersion: "2.0",
        solid: false,
        spriteId: at("sprites", sprite),
        spriteMaskId: null,
        visible: true,
      }),
    );
    resources.push(at("objects", object));
  }
  // GameMaker writes a comma after every last entry. JSON knows none.
  const read = (file) =>
    JSON.parse(
      fs
        .readFileSync(`${here}/templates/${file}`, "utf8")
        .replace(/,(\s*[}\]])/g, "$1"),
    );
  const room = read("room.yy");
  const names = instances.map(
    (_, i) => "inst_" + (0x50495000 + i).toString(16).toUpperCase(),
  );
  Object.assign(room, { parent });
  Object.assign(room.roomSettings, { Width: width, Height: height });
  room.instanceCreationOrder = names.map((name) => ({
    name,
    path: "rooms/Room1/Room1.yy",
  }));
  room.layers[0].instances = instances.map(([object, x, y], i) => ({
    $GMRInstance: "v4",
    "%Name": names[i],
    colour: 4294967295,
    frozen: false,
    hasCreationCode: false,
    ignore: false,
    imageIndex: 0,
    imageSpeed: 1.0,
    inheritCode: false,
    inheritedItemId: null,
    inheritItemSettings: false,
    isDnd: false,
    name: names[i],
    objectId: at("objects", object),
    properties: [],
    resourceType: "GMRInstance",
    resourceVersion: "2.0",
    rotation: 0.0,
    scaleX: 1.0,
    scaleY: 1.0,
    x,
    y,
  }));
  const back = room.layers.find((layer) => layer.name === "Background");
  if (grass)
    Object.assign(back, {
      spriteId: at("sprites", "spr_grass"),
      colour: 4294967295,
      htiled: true,
      vtiled: true,
    });
  if (view) {
    Object.assign(room.views[0], {
      visible: true,
      wview: 1280,
      hview: 720,
      wport: 1280,
      hport: 720,
    });
    room.viewSettings.enableViews = true;
  }
  put("rooms/Room1/Room1.yy", yy(room));
  const project = read("project.yyp");
  Object.assign(project, {
    "%Name": name,
    name,
    resources: resources
      .map((item) => ({ id: item }))
      .sort((a, b) => (a.id.name < b.id.name ? -1 : 1)),
  });
  put(name + ".yyp", yy(project));
}

if (process.argv[1] === import.meta.filename) {
  const to = `${here}/gamemaker-starter`;
  fs.rmSync(to, { recursive: true, force: true });
  writeProject(to, "PipsGarden");
}
