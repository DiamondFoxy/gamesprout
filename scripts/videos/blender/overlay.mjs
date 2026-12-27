// Draws the pointer, the clicks and the pressed keys as subtitles with shapes (ASS).
const clock = (seconds) => {
  const all = Math.max(0, Math.round(seconds * 100));
  const two = (value) => String(value).padStart(2, "0");
  return `${Math.floor(all / 360000)}:${two(Math.floor(all / 6000) % 60)}:${two(Math.floor(all / 100) % 60)}.${two(all % 100)}`;
};
const arrow = "m 0 0 l 0 32 8 25 13 37 18 35 13 23 24 23";
const circle = (r) => {
  const k = Math.round(r * 0.55);
  return `m ${-r} 0 b ${-r} ${-k} ${-k} ${-r} 0 ${-r} b ${k} ${-r} ${r} ${-k} ${r} 0 b ${r} ${k} ${k} ${r} 0 ${r} b ${-k} ${r} ${-r} ${k} ${-r} 0`;
};
const round = (value) => Math.round(value * 10) / 10;

/** Keys that follow each other soon are shown side by side. */
export function groups(keys) {
  const all = [];
  for (const [t, name, kind] of keys) {
    const long = kind ? name.length * 0.07 : 0.1;
    const last = all.at(-1);
    if (last && t - last.to < 1.1 && last.names.length < 7) {
      last.names = [...last.names, { t, name }];
      last.to = t + long;
    } else all.push({ from: t, to: t + long, names: [{ t, name }] });
  }
  return all;
}

export function overlay({ moves, clicks, keys, rings, seconds }) {
  const lines = [];
  const add = (layer, from, to, style, text) => {
    if (to > from)
      lines.push(
        `Dialogue: ${layer},${clock(from)},${clock(to)},${style},,0,0,0,,${text}`,
      );
  };
  // The pointer slows down at both ends, so its way is cut into short lines.
  let spot = moves[0]?.[2] ?? [960, 540];
  let time = 0;
  const pointer = "\\p1\\bord2.5\\1c&HFFFFFF&\\3c&H111111&\\an7";
  const at = ([x, y]) => `${round(x)},${round(y)}`;
  for (const [t, long, a, b] of moves) {
    add(5, time, t, "Shape", `{\\pos(${at(spot)})${pointer}}${arrow}`);
    const parts = Math.max(1, Math.round(long / 0.06));
    const on = (part) => {
      const much = (1 - Math.cos(part * Math.PI)) / 2;
      return a.map((value, i) => value + (b[i] - value) * much);
    };
    for (let i = 0; i < parts; i++) {
      const [from, to] = [i, i + 1].map((n) => t + (long * n) / parts);
      const line = `{\\move(${at(on(i / parts))},${at(on((i + 1) / parts))})${pointer}}${arrow}`;
      add(5, from, to, "Shape", line);
    }
    spot = b;
    time = t + long;
  }
  add(5, time, seconds + 1, "Shape", `{\\pos(${at(spot)})${pointer}}${arrow}`);
  for (const [t, x, y, held] of clicks) {
    add(
      4,
      ...[t, t + 0.45, "Shape"],
      `{\\an7\\pos(${round(x)},${round(y)})\\p1\\1a&HFF&\\bord5\\3c&H4AD5FF&\\fscx40\\fscy40\\t(\\fscx110\\fscy110)\\fad(0,200)}${circle(26)}`,
    );
    if (held && held !== "drag") keys = [...keys, [t, `${held} + click`]];
  }
  for (const [t, [x, y, w, h], long = 0.75] of rings)
    add(
      3,
      ...[t, t + long, "Shape"],
      `{\\an7\\pos(${round(x - 5)},${round(y - 5)})\\p1\\1a&HFF&\\bord4\\3c&H4AD5FF&\\fad(80,150)}m 0 0 l ${Math.round(w + 10)} 0 ${Math.round(w + 10)} ${Math.round(h + 10)} 0 ${Math.round(h + 10)}`,
    );
  const all = groups(keys.sort((a, b) => a[0] - b[0]));
  all.forEach(({ to, names }, i) => {
    const end = Math.min(to + 1.3, all[i + 1]?.from ?? Infinity);
    names.forEach(({ t }, n) =>
      add(
        6,
        ...[t, names[n + 1]?.t ?? end, "Keys"],
        names
          .slice(0, n + 1)
          .map(({ name }) => name)
          .join("   ▸   "),
      ),
    );
  });
  return `[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Shape,Segoe UI,20,&H00FFFFFF,&H00FFFFFF,&H00111111,&H00000000,0,0,0,0,100,100,0,0,1,2,0,7,0,0,0,1
Style: Keys,Segoe UI Semibold,44,&H00FFFFFF,&H00FFFFFF,&H30201C1C,&H30201C1C,0,0,0,0,100,100,0,0,3,16,0,1,110,0,190,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lines.join("\n")}
`;
}
