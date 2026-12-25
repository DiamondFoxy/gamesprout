import vocabulary from "../../../content/ai/vocabulary.json" with { type: "json" };
import { arabicSubject, normalize } from "./arabic";

/**
 * Decides whether a question belongs in a game development assistant.
 * This runs before any model. It is a filter in front of a general model,
 * not proof that the model itself only knows about games.
 */
export type Scope = "in" | "out" | "unclear";
export const refusal =
  "I specialize in gaming and game development. I can help you with game engines, programming, game design, animation, troubleshooting, and other gaming-related topics.";

const game =
  /\b(games?|gam(?:er|ers|ing|eplay)|unity|unreal|godot|roblox|luau|gamemaker|gdevelop|construct 3|clickteam|rpg ?maker|cryengine|o3de|defold|stride|bevy|cocos|phaser|blueprints?|gdscript|steam(?:works)?|itch\.?io|game ?jolt|nintendo|playstation|xbox|esports?|fps|rpg|mmo|npcs?|boss(?:es)?|enem(?:y|ies)|respawn|power-?ups?|platformer|roguelike|speedrun|minecraft|fortnite|valorant|zelda|quick-?time|level design|hitbox(?:es)?|hurtbox(?:es)?|raycast(?:ing|s)?|rigid ?bod(?:y|ies)|collider?s?|collision|spawn(?:er|ing|s)?|tile ?maps?|sprites?|prefabs?|game ?objects?|cutscenes?|cinemachine|sequencer|netcode|matchmaking|lobby|hud|inventory|double jump|jump(?:ing)?|player|leaderboards?)\b/i;
const craft =
  /\b(code|coding|scripts?|program(?:ming|mer|s)?|functions?|variables?|loops?|arrays?|class(?:es)?|object-oriented|compil\w*|debug\w*|bugs?|exceptions?|errors?|algorithms?|recursion|pathfinding|a\*|state machines?|behaviou?r trees?|c#|c\+\+|c sharp|javascript|typescript|python|lua|rust|kotlin|swift|java|glsl|hlsl|opengl|vulkan|directx|webgpu|sdl[23]?|glfw|shaders?|render(?:er|ing)?|textures?|materials?|normal maps?|uv|retopology|meshes|mesh|polygons?|low-?poly|high-?poly|blender|cascadeur|maya|zbrush|blockbench|krita|aseprite|substance painter|rig(?:ging|s)?|animat\w*|keyframes?|inverse kinematics|lip ?sync|fbx|gltf|glb|obj file|quaternions?|vectors?|matri(?:x|ces)|delta ?time|velocity|gravity|friction|frame ?rate|gpu|cpu|vram|graphics card|controller|gamepad|audacity|sound effects?|soundtrack|git|github|multiplayer|client prediction|lag compensation|dedicated server|peer-to-peer|storyboard|walk(?:ing)?|run cycle|sounds?|blend(?:ing)?|clipping|camera|3d model\w*|2d|3d|pixel art|wishlists?|trailer|press kit)\b/i;
const known = new Set(vocabulary.words);
const phrases = new RegExp(
  "\\b(?:" +
    vocabulary.phrases.map((p) => p.replace(/[- ]/g, "[- ]?")).join("|") +
    ")s?\\b",
  "i",
);
function hasGameWord(text: string) {
  if (phrases.test(text)) return true;
  return (text.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []).some(
    (word) =>
      known.has(word) ||
      known.has(word.replace(/s$/, "")) ||
      known.has(word.replace(/(?:es|ed|ing)$/, "")) ||
      known.has(word.replace(/(?:ed|ing)$/, "e")),
  );
}
const arabicFollowUp =
  /^(?:و?(?:لماذا|ليش|ليه|كيف|شلون|ماذا|ما|هل)|اشرح|وضح|اعطني|عطني|ارني|اكمل|كمل|تابع|استمر|المزيد|مثال|اقصر|ابسط|مره اخري|نعم|لا|طيب|شكرا|لم افهم|ما فهمت)(?=\s|[؟?.!،]|$)/;
const elsewhere =
  /\b(recipes?|cook(?:ing)?|bak(?:e|ing)|weather|forecast|president|prime minister|elections?|politic\w*|capital (?:city )?of|stocks?|invest\w*|crypto\w*|bitcoin|mortgage|taxes|diagnos\w*|symptoms?|medicine|medication|doctor|diet|lose weight|horoscope|relationship|dating|girlfriend|boyfriend|religio\w*|bible|quran|homework essay|translate this letter|cover letter|resume|cv|flights?|hotel|vacation|football score|celebrity|poem|lawsuit|legal advice)\b/i;
const followUp =
  /^(why|how|what|and|but|ok(?:ay)?|yes|no|so|then|can you|could you|please|explain|show|give|make it|shorter|simpler|more|again|thanks|thank you|continue|go on|it |that |this )/i;

export function classify(question: string, inConversation = false): Scope {
  const text = question.trim();
  if (!text) return "unclear";
  const arabic = arabicSubject(text);
  if (game.test(text) || arabic === "game") return "in";
  if (elsewhere.test(text) || arabic === "elsewhere") return "out";
  if (
    arabic === "craft" ||
    hasGameWord(text) ||
    craft.test(text) ||
    /[{};]\s*$|\w+\(.*\)/m.test(text)
  )
    return "in";
  if (
    inConversation &&
    text.length < 90 &&
    (followUp.test(text) || arabicFollowUp.test(normalize(text)))
  )
    return "in";
  return "unclear";
}
