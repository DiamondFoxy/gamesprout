// Finds out what kind of game an idea describes, and which systems it names. It works
// without a model. A model can only choose from the same lists, never invent a part.
import { normalize } from "../ai/arabic";
import {
  engineNames,
  styles,
  type EngineId,
  type Style,
  type View,
} from "./games";
import { systems, type SystemId } from "./systems";

export const longestIdea = 1500;
export type Online = "none" | "friends" | "many";
export type Reading = {
  /** Empty when the idea names no known kind of game. */
  style: string;
  /** Whether the words for this kind of game were clear. */
  sure: boolean;
  view: View | "";
  online: Online;
  engine: EngineId | "";
  /** Systems that the idea names, with the word that named them. */
  add: Map<SystemId, string>;
  /** Systems that the idea does not want. */
  remove: Set<SystemId>;
};

/** Words for each system: English first, then Arabic with simple spelling. */
const words: [SystemId, RegExp][] = [
  ["crafting", /craft\w*|recipes?|cook\w*|brew\w*|صناعه|تصنيع|يصنع|طبخ/],
  [
    "building",
    /build(?!\w* up)\w*|base|construct\w*|decorat\w*|بناء|يبني|تبني|نبني/,
  ],
  [
    "inventory",
    /inventory|items?|bag|backpack|equip\w*|loot\w*|collect\w* (?:things|weapons|cards|monsters)|مخزون|حقيبه|معدات/,
  ],
  [
    "daytime",
    /night\w*|day and night|weather|seasons?|day cycle|ليل|طقس|مواسم|فصول/,
  ],
  ["stamina", /hung\w*|thirst\w*|food|starv\w*|warmth|stamina|جوع|عطش|طعام/],
  [
    "enemies",
    /enem\w+|monsters?|zombies?|bandits?|robots? (?:attack|enem)\w*|against (?:robots|the computer|aliens)|aliens?|dragons?|boss\w*|asteroids?|trainers?|creatures?|اعداء|عدو|وحش|وحوش|زومبي|زعيم/,
  ],
  [
    "shooting",
    /shoot\w*|guns?|rifles?|weapons?|bullets?|pistols?|lasers?|cannons? on ships|تصويب|اطلاق النار|سلاح|اسلحه|رصاص/,
  ],
  [
    "melee",
    /sword\w*|melee|fight\w*|battles? (?:with|against) (?:swords|bosses)|knights?|axes?|punch\w*|سيف|سيوف|قتال/,
  ],
  [
    "combos",
    /combos?|box(?:ing|er)\w*|martial|ninjas?|kung ?fu|karate|wrestl\w*|ملاكمه|كومبو/,
  ],
  [
    "abilities",
    /abilit\w+|spells?|magic\w*|powers?|superpower\w*|skills?|tricks?|قدرات|سحر|مهارات/,
  ],
  [
    "secrets",
    /secret\w*|new areas?|open(?:s)? (?:old |new )?doors?|locked|اسرار/,
  ],
  [
    "vehicle",
    /cars?|karts?|driv\w+|vehicles?|trucks?|motor\w*|snowboard\w*|ski\w*|boats?|ships? race|سياره|سيارات|قياده/,
  ],
  ["track", /rac(?:e|es|ing)|laps?|tracks?|سباق|سباقات|مضمار/],
  [
    "stealth",
    /stealth\w*|sneak\w*|hid(?:e|es|ing)|burglar|steal\w*|unseen|يختبئ|اختباء|تسلل/,
  ],
  ["fear", /scar\w+|horror|creepy|haunted|afraid|رعب|مخيف\w*/],
  [
    "crops",
    /farm\w*|crops?|plants?|harvest\w*|animals?|garden\w*|grow\w* (?:plants|food|flowers)|مزرعه|زراعه|حصاد|حيوانات|نباتات/,
  ],
  [
    "npcs",
    /villag\w+|npcs?|townspeople|citizens?|visitors?|guests?|people to (?:meet|talk)|قريه|سكان|زوار/,
  ],
  [
    "dialogue",
    /dialog\w*|talk\w*|conversations?|marr\w+|answers?|choices|حوار|محادثات/,
  ],
  ["story", /stor(?:y|ies)|plot|ending|cutscenes?|detective|قصه|حكايه|نهايه/],
  ["quests", /quests?|missions?|tasks?|deliver\w*|مهمات|مهام|مهمه/],
  [
    "levels",
    /level(?:s|ing|l?ed)? up|leveling|experience|xp|train (?:them|your|my)|stronger|خبره|ترقيه/,
  ],
  [
    "loot",
    /loot\w*|chests?|drops?(?! on)|rewards?|unlock\w* (?:better )?(?:cards|items|weapons)|غنائم|صناديق/,
  ],
  [
    "economy",
    /buy\w*|sell\w*|shops?|money|coins to|prices?|trad(?:e|es|ing)|upgrades?|tickets?|business|restaurant|earn\w*|شراء|بيع|متجر|مال|نقود|تجاره/,
  ],
  ["towers", /towers?|cannons?|turrets?|defend\w*|ابراج|برج/],
  ["waves", /waves?|hordes?|موجات|موجه/],
  ["units", /units|soldiers?|arm(?:y|ies)|troops?|command\w*|جنود|جيش|وحدات/],
  [
    "tech",
    /research\w*|tech(?:nology)? tree|discover\w* technolog\w+|ابحاث|بحث علمي/,
  ],
  ["simulation", /simulat\w*|manag\w+|tycoon|محاكاه|اداره/],
  [
    "beat",
    /rhythm|songs?|danc\w+|drums?|guitar|beat (?!the)|in time with|piano game|ايقاع|اغنيه|رقص/,
  ],
  [
    "score",
    /scor\w+|points|high ?scores?|best time|collect\w*|coins?|stars?|\d+ levels|نقاط|يجمع|تجمع|عملات/,
  ],
  ["rounds", /rounds?|match(?:es)?(?! three| 3)|best of|last one|جولات|جوله/],
  [
    "grid",
    /puzzles?|match (?:three|3)|tiles?|sudoku|chess|board game|blocks? puzzle|الغاز|لغز/,
  ],
  ["undo", /undo|take back/],
  ["generator", /random\w*|procedural\w*|generated|different every|عشوائي\w*/],
  ["streaming", /open world|huge world|large world|عالم مفتوح/],
  [
    "zone",
    /battle royale|last (?:one|player|team) (?:alive|standing)|shrinking|باتل رويال/,
  ],
  ["physics", /physics|carry\w*|ragdoll|destr\w+|topple|فيزياء/],
  ["navigation", /pathfinding|chas\w+|يطارد/],
  [
    "movement",
    /jump\w*|run\w*|climb\w*|walk\w*|explor\w+|يقفز|يركض|قفز|استكشاف/,
  ],
  ["map", /levels(?! up)|maps?|islands?|worlds?|dungeons?|خريطه|جزيره|مستويات/],
  ["chat", /chat|guilds?|clans?|دردشه|نقابه/],
  ["accounts", /accounts?|log ?in|sign ?in|حسابات/],
  ["database", /database|saved online|قاعده بيانات/],
  ["matchmaking", /matchmaking|find other players|strangers/],
  ["tutorial", /tutorial|for beginners|teach\w* the player/],
];

/** Words for each kind of game. The number says how clearly they mean it. */
const kinds: [string, number, RegExp][] = [
  [
    "battle-royale",
    9,
    /battle royale|last (?:one|player|team) (?:alive|standing)|باتل رويال/,
  ],
  [
    "mmorpg",
    9,
    /mmo\w*|thousands of players|massive\w* (?:online|multiplayer)/,
  ],
  [
    "metroidvania",
    9,
    /metroidvania|abilit\w+ that open|open(?:s)? doors in areas/,
  ],
  [
    "tower-defense",
    9,
    /tower defen[cs]e|دفاع (?:عن )?الابراج|defend\w* .{0,40}(?:path|wave|cannon|tower)|plac\w+ (?:towers|cannons|turrets)/,
  ],
  ["rhythm", 9, /rhythm|in time with|danc\w+ game|guitar|drums|لعبه ايقاع/],
  [
    "roguelike",
    8,
    /rogue\w*|dungeon crawler|start over when|permadeath|random (?:levels|dungeons)/,
  ],
  ["fps", 9, /first[- ]person shoot\w*|fps|تصويب.{0,25}(?:الشخص )?الاول/],
  ["tps", 9, /third[- ]person shoot\w*|tps|تصويب.{0,25}(?:الشخص )?الثالث/],
  [
    "topdown",
    8,
    /top[- ]?down|twin[- ]stick|from above|bird'?s[- ]eye|من الاعلي|منظور علوي/,
  ],
  ["survival", 8, /surviv\w+|بقاء/],
  ["platformer", 8, /platform\w*|jump and run|منصات/],
  [
    "fighting",
    8,
    /fighting game|box(?:ing|er)|martial arts|wrestl\w*|combos|لعبه قتال|ملاكمه/,
  ],
  ["horror", 8, /horror|scar\w+|haunted|creepy|رعب/],
  ["farming", 8, /farm\w*|harvest\w*|مزرعه|زراعه/],
  ["racing", 8, /rac(?:e|es|ing|er)|karts?|سباق|سباقات/],
  ["racing", 5, /driv\w+|snowboard\w*|ski(?:ing)?|cars?|laps?|سيارات/],
  ["puzzle", 8, /puzzles?|match (?:three|3)|escape room|sudoku|الغاز|لغز/],
  [
    "simulation",
    8,
    /simulat\w*|tycoon|theme park|restaurant|manag\w+ (?:a|your)|run (?:a|your) (?:shop|hotel|zoo|city)|city build\w*|محاكاه/,
  ],
  [
    "strategy",
    8,
    /strategy|soldiers|arm(?:y|ies)|troops|command\w* .{0,20}(?:units|soldiers|army)|chess|rts|استراتيجيه/,
  ],
  [
    "coop",
    7,
    /co-?op\w*|work together|cooperat\w*|together with friends|تعاوني\w*/,
  ],
  [
    "sandbox",
    7,
    /sandbox|creat\w+ anything|block building|build anything|blocks? world|عالم حر/,
  ],
  ["open-world", 7, /open[- ]world|open map|عالم مفتوح/],
  ["rpg", 7, /rpg|role[- ]play\w*|train (?:them|monsters)|تقمص/],
  ["rpg", 4, /quests?|dragons?|level(?:ing)? up|heroes|kingdom/],
  [
    "adventure",
    6,
    /adventure|detective|visual novel|story[- ]driven|mystery|مغامره/,
  ],
  ["adventure", 3, /stor(?:y|ies)|conversations?|burglar|explor\w+|قصه/],
  ["fps", 4, /shoot\w*|guns?|zombies?|تصويب/],
  ["survival", 3, /craft\w*|hunger|chop\w*/],
  ["strategy", 9, /card (?:battler|game)|deck ?build\w*|بطاقات/],
  ["adventure", 5, /stealth|sneak\w*|تسلل/],
  ["simulation", 5, /fishing game|delivery|صيد السمك|صيد اسماك|توصيل/],
  ["platformer", 3, /jump\w*|side[- ]scroll\w*|يقفز/],
  ["fighting", 2, /fight\w*/],
];
const engineWords: [EngineId, RegExp][] = [
  ["unity", /unity|يونتي|يونيتي/],
  ["unreal", /unreal|انريل/],
  ["godot", /godot|جودوت|غودوت/],
  ["roblox", /roblox|روبلوكس/],
  ["gamemaker", /game ?maker|جيم ميكر/],
];
const not =
  /(?:\bno|\bnot|\bwithout|\bnever|\bdon'?t (?:want|need)|بدون|بلا|من دون|ليس فيها|لا يوجد)\s+(?:(?:any|a|an|the|and|or|اي)\s+)?(?:\S+\s+(?:and|or|و)\s+(?:no\s+)?)?$/;
const many =
  /thousands of|mmo|massive|\b(?:[2-9]\d|\d{3,}) (?:other )?players|battle royale|matchmaking|strangers|باتل رويال/;
const together =
  /multiplayer|online|co-?op|(?:with|against) (?:\d |my |your |other )?(?:friends?|players)|\d friends|friends (?:must|can|chop|play|build)|other players|جماعي|عبر الانترنت|اونلاين|مع اصدقا/;
const alone =
  /single[- ]?player|offline|not online|no multiplayer|same (?:couch|screen|device|computer)|split[- ]?screen|لاعب واحد|بدون انترنت/;
const flat =
  /\b2d\b|pixel|side[- ]?scroll\w*|sprites?|hand[- ]drawn|match (?:three|3)|ثنائيه الابعاد|بكسل/;
const deep =
  /\b3d\b|first[- ]person|third[- ]person|low[- ]?poly|vr\b|ثلاثيه الابعاد|الشخص الاول|الشخص الثالث/;

const clean = (text: string) =>
  " " +
  normalize(text.toLowerCase()).replace(/[’`]/g, "'").replace(/\s+/g, " ") +
  " ";
/** The first place where a word stands alone, and whether the idea wants it. */
function look(text: string, words: RegExp) {
  const all = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:(?:و|ال|وال|بال|لل|ب|ل)(?=[\\u0600-\\u06ff]))?(${words.source})(?![\\p{L}\\p{N}])`,
    "gu",
  );
  let wanted: string | undefined;
  let refused = false;
  for (const found of text.matchAll(all)) {
    if (not.test(text.slice(0, found.index))) refused = true;
    else wanted ??= found[1];
  }
  return { wanted, refused };
}

export function readIdea(idea: string): Reading {
  const text = clean(idea.slice(0, longestIdea));
  const add: Reading["add"] = new Map();
  const remove: Reading["remove"] = new Set();
  for (const [id, pattern] of words) {
    const { wanted, refused } = look(text, pattern);
    if (wanted) add.set(id, wanted);
    else if (refused) remove.add(id);
  }
  const points = new Map<string, number>();
  for (const [id, worth, pattern] of kinds)
    if (look(text, pattern).wanted)
      points.set(id, (points.get(id) ?? 0) + worth);
  // Other systems of a style are a weak sign for it.
  for (const style of styles) {
    const known = [...add.keys()].filter((id) => style.parts.includes(id));
    if (points.has(style.id))
      points.set(style.id, points.get(style.id)! + known.length * 0.4);
  }
  const best = [...points].sort((a, b) => b[1] - a[1])[0];
  const online: Online = alone.test(text)
    ? "none"
    : many.test(text)
      ? "many"
      : together.test(text)
        ? "friends"
        : "none";
  return {
    style: best?.[0] ?? "",
    sure: (best?.[1] ?? 0) >= 5,
    view: flat.test(text) ? "2d" : deep.test(text) ? "3d" : "",
    online,
    engine:
      engineWords.find(([, pattern]) => look(text, pattern).wanted)?.[0] ?? "",
    add,
    remove,
  };
}

export type ModelReading = Pick<Reading, "style" | "view" | "online"> & {
  systems: SystemId[];
  title: string;
};
/**
 * Adds what a model read. In tests the models found the kind of game when the idea had
 * no clear word for it, but they also added parts that nobody asked for. So clear
 * words count more, and the other parts are only suggestions.
 */
export function join(rules: Reading, model: ModelReading): Reading {
  if (rules.sure || !model.style) return rules;
  return {
    ...rules,
    style: model.style,
    sure: false,
    view: rules.view || model.view,
  };
}
export const suggested = (
  rules: Reading,
  model: ModelReading,
  parts: readonly SystemId[],
) =>
  model.systems.filter(
    (id) =>
      !parts.includes(id) &&
      !rules.remove.has(id) &&
      systems[id].group !== "online",
  );

/** What a system cannot work without. */
const needs: Partial<Record<SystemId, SystemId[]>> = {
  crafting: ["inventory"],
  loot: ["inventory"],
  crops: ["inventory", "daytime"],
  towers: ["enemies", "economy", "waves"],
  waves: ["enemies"],
  enemies: ["navigation", "health"],
  shooting: ["health"],
  melee: ["health"],
  combos: ["health", "rounds"],
  stamina: ["health"],
  stealth: ["enemies"],
  secrets: ["abilities"],
  beat: ["audio", "score"],
  grid: ["undo"],
  units: ["navigation", "economy"],
  tech: ["economy"],
  simulation: ["economy"],
  zone: ["rounds", "health"],
  track: ["rounds"],
  streaming: ["map"],
  dialogue: ["npcs"],
  sync: ["server"],
  rollback: ["server"],
  matchmaking: ["server"],
  accounts: ["server", "database"],
  database: ["server"],
  chat: ["server"],
};
const onlineParts = Object.keys(systems).filter(
  (id) => systems[id as SystemId].group === "online",
) as SystemId[];

export type Choice = {
  name: string;
  style: string;
  view: View;
  online: Online;
  engine: EngineId;
  parts: SystemId[];
  /** Why a system is part of the plan. The others belong to the style. */
  because: Partial<Record<SystemId, string>>;
  /** Systems that this game does not get, although its kind often has them. */
  never: SystemId[];
};
export const styleOf = (id: string) =>
  styles.find((style) => style.id === id) as Style;

/** Adds everything that the chosen systems need, in the order of the list. */
export function complete(
  parts: Iterable<SystemId>,
  never: ReadonlySet<SystemId> = new Set(),
) {
  const all = new Set(parts);
  for (const id of all)
    for (const other of needs[id] ?? []) if (!never.has(other)) all.add(other);
  return (Object.keys(systems) as SystemId[]).filter((id) => all.has(id));
}
/** Systems that would stop working without this one. */
export const neededBy = (id: SystemId, parts: readonly SystemId[]) =>
  parts.filter((other) => needs[other]?.includes(id));

/** Makes a full choice from what an idea says. Gives nothing for an unknown kind. */
export function choose(reading: Reading, name = ""): Choice | undefined {
  const style = styles.find(({ id }) => id === reading.style);
  if (!style) return;
  const view =
    reading.view && style.views.includes(reading.view)
      ? reading.view
      : style.views[0];
  const { online, remove } = reading;
  const local = style.parts.filter(
    (id) => !remove.has(id) && !onlineParts.includes(id),
  );
  const extra = [...reading.add.keys()].filter(
    (id) => !remove.has(id) && (online !== "none" || !onlineParts.includes(id)),
  );
  const net: SystemId[] =
    online === "none"
      ? []
      : online === "friends"
        ? ["server", "sync"]
        : ["server", "sync", "matchmaking", "accounts", "database", "chat"];
  // A fight needs an answer within a few frames.
  if (net.length && style.id === "fighting")
    net.splice(net.indexOf("sync"), 1, "rollback");
  const because: Choice["because"] = {};
  for (const [id, word] of reading.add)
    if (extra.includes(id)) because[id] = word;
  const named = style.engines.find(([id]) => id === reading.engine);
  return {
    name: name || style.name,
    style: style.id,
    view,
    online,
    engine: (reading.engine || named?.[0] || style.engines[0][0]) as EngineId,
    parts: complete([...local, ...extra, ...net], remove),
    because,
    never: [...remove],
  };
}
/** Makes the plan again after a change, and keeps what was named or taken out. */
export function again(
  choice: Choice,
  next: Partial<Pick<Choice, "style" | "view" | "online" | "engine">> & {
    add?: SystemId;
    remove?: SystemId;
  },
): Choice {
  const add = new Map(Object.entries(choice.because) as [SystemId, string][]);
  const remove = new Set(choice.never);
  if (next.add) {
    add.set(next.add, "");
    // What it needs comes with it.
    for (const id of complete([next.add])) remove.delete(id);
  }
  if (next.remove) {
    add.delete(next.remove);
    remove.add(next.remove);
  }
  const old = styleOf(choice.style);
  const made = choose(
    {
      style: next.style ?? choice.style,
      sure: true,
      view: next.view ?? choice.view,
      online: next.online ?? choice.online,
      // Another kind of game may fit another engine better.
      engine:
        next.engine ??
        (next.style && choice.engine === old.engines[0][0]
          ? ""
          : choice.engine),
      add,
      remove,
    },
    choice.name === old.name ? "" : choice.name,
  );
  return made ?? choice;
}

/** An idea and its plan, as they are saved. */
export type SavedIdea = { text: string; choice: Choice | null };
const isId = (id: unknown): id is SystemId =>
  typeof id === "string" && Object.hasOwn(systems, id);
/** Checks a saved plan. Nothing comes back when it is broken. */
export function readSaved(data: unknown): SavedIdea | undefined {
  const { text, choice } = (data ?? {}) as Partial<SavedIdea>;
  if (typeof text !== "string" || text.length > longestIdea) return;
  if (choice === null) return { text, choice };
  if (typeof choice !== "object") return;
  const { name, style, view, online, engine, parts, because, never } = choice;
  if (
    typeof name !== "string" ||
    name.length > 60 ||
    !styles.some(({ id, views }) => id === style && views.includes(view)) ||
    !["none", "friends", "many"].includes(online) ||
    !Object.hasOwn(engineNames, engine) ||
    !Array.isArray(parts) ||
    !parts.every(isId) ||
    !Array.isArray(never) ||
    !never.every(isId) ||
    !because ||
    typeof because !== "object" ||
    !Object.entries(because).every(
      ([id, word]) => isId(id) && typeof word === "string" && word.length < 200,
    )
  )
    return;
  return {
    text,
    choice: {
      ...{ name, style, view, online, engine, because },
      parts: [...new Set(parts)],
      never: [...new Set(never)],
    },
  };
}
