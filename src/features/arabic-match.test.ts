import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import words from "../../content/ai/arabic.json";
import { arabicMatch } from "./arabic-match";
import data from "./learning/device-data.json";
import { indexEntry } from "./learning/structured-content";

const terms = data.glossary.map((term) => ({
  title: term.term,
  text: [term.term, term.definition, indexEntry(term.id)?.search ?? ""].join(
    " ",
  ),
}));
const paths = data.paths.map((path) => ({
  title: path.title,
  text: [path.title, path.description, path.category].join(" "),
}));
function find(list: typeof terms, query: string) {
  const match = arabicMatch(query);
  return list
    .filter((item) => match(item.text))
    .sort((a, b) => match(b.title) - match(a.title))
    .map((item) => item.title);
}

describe("Arabic searches", () => {
  it.each([
    ["المصادم", "Collider"],
    ["ما هو المصادم؟", "Collider"],
    ["الحلقة الأساسية", "Core loop"],
    ["النموذج الأولي", "Prototype"],
    ["الجسم الصلب", "Rigidbody"],
    ["ميكانيكيات", "Mechanic"],
    ["التباين", "Contrast"],
    ["لوحة الألوان", "Palette"],
    ["زمن الإطار", "Frame time"],
    ["المتغيرات", "Variable"],
    ["الدوال", "Method"],
    ["تأخر الشبكة", "Latency"],
    ["أطلس الصور", "Texture atlas"],
    ["منحنى الصعوبة", "Difficulty curve"],
    ["المنطقة الآمنة", "Safe area"],
    ["جيم جام", "Game jam"],
    ["بريفاب", "Prefab"],
    ["الجسيمات", "Particle"],
    ["التغذية الراجعة", "Feedback"],
    ["الشرط", "Condition"],
  ])("finds the glossary term for %s", (query, title) => {
    expect(find(terms, query)[0]).toBe(title);
  });
  it.each([
    ["كورس يونتي", "Unity 2D Starter Path"],
    ["تعلم سي شارب", "C# for Game Developers"],
    ["رسم بكسل", "Intro to Pixel Art"],
    ["ألعاب الجوال", "Mobile Game Development"],
    ["التحكم باللمس", "Mobile Game Development"],
    ["قتال الزعيم", "Boss Battle Design"],
    ["واجهة المستخدم", "UI/UX for Games"],
    ["قائمة الإعدادات", "UI/UX for Games"],
    ["ألعاب متعددة اللاعبين", "Multiplayer Basics"],
    ["تصميم المراحل", "Level Design 101"],
    ["الألغاز", "Puzzle Game Design"],
    ["نشر لعبتي", "Publishing & Monetization"],
    ["ذكاء الأعداء", "Enemy AI & Behavior Trees"],
    ["تحسين الأداء", "Optimization & Performance"],
    ["معرض أعمالي", "Building a Game Dev Portfolio"],
    ["دورة روبلوكس للمبتدئين", "Roblox Studio Starter"],
    ["جيم ميكر", "GameMaker Starter"],
    ["المؤثرات البصرية والشيدر", "Shaders & VFX"],
    ["تايل ماب", "Tilemaps & World Building"],
    ["خرائط البلاط", "Tilemaps & World Building"],
    ["صوت الألعاب", "Game Audio Basics"],
    ["مؤثرات صوتية للعبة", "Game Audio Basics"],
    ["الزنزانات", "Roguelike Dungeons"],
    ["نظام المخزون", "Inventory & Crafting"],
    ["تحريك الشخصيات", "2D Game Art & Animation"],
  ])("finds the course for %s", (query, title) => {
    expect(find(paths, query)).toContain(title);
  });
  it("has an Arabic word for every glossary term and course", () => {
    const matches = words.words.map((word) => ({
      word,
      match: arabicMatch(word.arabic[0]),
    }));
    for (const { id, term } of data.glossary) {
      const { arabic } = JSON.parse(
        readFileSync(`content/learning/glossary/${id}.json`, "utf8"),
      ) as { arabic: string };
      expect(find(terms, arabic), term).toContain(term);
    }
    for (const { title } of paths)
      expect(
        matches.some(
          ({ word, match }) => word.english !== "game" && match(title),
        ),
        title,
      ).toBe(true);
  });
  it.each(["كيف", "طبخ", "وصفة كبسة", "؟", "زعيم طائرة"])(
    "finds nothing for %s",
    (query) => {
      expect(find([...terms, ...paths], query)).toEqual([]);
    },
  );
  it("finds a task about reading an error message", () => {
    const task = "Mistakes and memory · Read an error message";
    expect(arabicMatch("قراءة رسالة خطأ")(task)).toBe(1);
    expect(arabicMatch("اقرأ رسالة الخطأ")(task)).toBe(1);
    expect(arabicMatch("قراءة رسالة خطأ")("Error message")).toBe(0);
  });
  it("needs every word to fit", () => {
    expect(find(paths, "قتال الزعيم")).toEqual(["Boss Battle Design"]);
    expect(find(paths, "قتال الزعيم في غودوت")).toEqual([]);
  });
});
