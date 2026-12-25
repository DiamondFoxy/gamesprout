/* global figma, DATA */
// Runs inside Figma. Draws the "Design system" page from the measured values.
// It only adds or replaces things that it made itself (marked with plugin data).
const MARK = "gamesprout-design-system";
const mine = (item) => (item.setPluginData(MARK, "1"), item);
const isMine = (item) => item.getPluginData(MARK) === "1";
const { themes, screens, poster } = DATA;
const names = Object.keys(themes.dark.colours);

const rgb = (hex) => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return { r, g, b };
};
// The same as filter: brightness(1.15) in the app.
const lighter = (hex) => {
  const c = rgb(hex);
  return Object.fromEntries(
    Object.entries(c).map(([k, v]) => [k, Math.min(1, v * 1.15)]),
  );
};
const ARABIC = /[\u0600-\u06ff]/;

async function main() {
  // Clean up what an earlier run made.
  await figma.loadAllPagesAsync();
  let page = figma.root.children.find((p) => p.name === "Design system");
  if (page && !isMine(page))
    throw new Error('There is already a page "Design system" by someone else.');
  if (!page) page = mine(figma.createPage());
  page.name = "Design system";
  await figma.setCurrentPageAsync(page);
  for (const node of [...page.children]) node.remove();
  for (const style of [
    ...(await figma.getLocalPaintStylesAsync()),
    ...(await figma.getLocalTextStylesAsync()),
  ])
    if (isMine(style)) style.remove();
  for (const c of await figma.variables.getLocalVariableCollectionsAsync())
    if (isMine(c)) c.remove();

  // Fonts. Inter and Poppins have no Arabic letters.
  const fonts = await figma.listAvailableFontsAsync();
  const has = (family, style) =>
    fonts.some(
      (f) => f.fontName.family === family && f.fontName.style === style,
    );
  const arabic = has("Segoe UI", "Semibold")
    ? { 400: "Regular", 600: "Semibold", 700: "Bold", family: "Segoe UI" }
    : {
        ...{ 400: "Regular", 600: "SemiBold", 700: "Bold" },
        family: "Noto Sans Arabic",
      };
  const latin = { 400: "Regular", 600: "Semi Bold", 700: "Bold" };

  // Colours: one variable per name, with a mode per theme if the plan allows.
  const collection = mine(
    figma.variables.createVariableCollection("GameSprout colours"),
  );
  collection.renameMode(collection.modes[0].modeId, "Dark");
  const modes = { dark: collection.modes[0].modeId };
  let modeNote = "";
  for (const theme of ["light", "midnight", "studio"])
    try {
      modes[theme] = collection.addMode(
        theme[0].toUpperCase() + theme.slice(1),
      );
    } catch (error) {
      console.log(error.message);
      modeNote =
        "This Figma plan allows one theme for variables, so the components show the Dark theme. The other themes are colour styles.";
      break;
    }
  const variable = {};
  const addColour = (name, value) => {
    const v = figma.variables.createVariable(name, collection, "COLOR");
    for (const [theme, mode] of Object.entries(modes))
      v.setValueForMode(
        mode,
        value(themes[theme].colours, themes[theme].parts),
      );
    variable[name] = v;
  };
  for (const name of names) addColour(name, (c) => rgb(c[name]));
  addColour("accent-hover", (c) => lighter(c.accent));
  addColour("side-hover", (c) => lighter(c.side));
  addColour("badge-text", (_, parts) => {
    const [r, g, b] = parts["free badge"].colour
      .match(/\d+/g)
      .map((n) => n / 255);
    return { r, g, b };
  });
  // A variable has its own opacity, which replaces that of the paint. So a
  // see-through colour gets a variable of its own, such as "accent-22".
  const paint = (name, opacity = 1) => {
    const key = opacity === 1 ? name : `${name}-${Math.round(opacity * 100)}`;
    if (!variable[key])
      addColour(key, (c) => ({ ...rgb(c[name]), a: opacity }));
    return figma.variables.setBoundVariableForPaint(
      { type: "SOLID", color: { r: 0, g: 0, b: 0 } },
      "color",
      variable[key],
    );
  };
  for (const [theme, { colours }] of Object.entries(themes))
    for (const name of names) {
      const style = mine(figma.createPaintStyle());
      style.name = `${theme[0].toUpperCase() + theme.slice(1)}/${name}`;
      style.paints = [{ type: "SOLID", color: rgb(colours[name]) }];
    }

  // Text styles, from the measured sizes.
  const part = themes.dark.parts;
  const text = {};
  const styles = {
    Title: part.title,
    Heading: part.heading,
    Body: part.lead,
    "Body strong": { ...part.lead, weight: "600" },
    Button: part.primary,
    Menu: part["menu item"],
    Small: part["small text"],
    Badge: part["free badge"],
  };
  for (const [name, p] of Object.entries(styles))
    for (const script of ["Latin", "Arabic"]) {
      const fontName =
        script === "Latin"
          ? {
              family: p.font,
              style: p.font === "Poppins" ? "Bold" : latin[p.weight],
            }
          : { family: arabic.family, style: arabic[p.weight] };
      await figma.loadFontAsync(fontName);
      const style = mine(figma.createTextStyle());
      style.name = `${script}/${name}`;
      style.fontName = fontName;
      style.fontSize = p.size;
      style.lineHeight = { unit: "PIXELS", value: parseFloat(p.line) };
      text[script + name] = style;
    }

  // Sizes.
  const sizes = mine(
    figma.variables.createVariableCollection("GameSprout sizes"),
  );
  const radius = {
    ...{ control: 8, "menu item": 9, step: 10, card: 12, badge: 16 },
  };
  const number = {};
  const addNumber = (name, value) => {
    const v = figma.variables.createVariable(name, sizes, "FLOAT");
    v.setValueForMode(sizes.modes[0].modeId, value);
    number[name] = v;
  };
  for (const n of [4, 6, 8, 10, 12, 14, 16]) addNumber("space/" + n, n);
  for (const [name, n] of Object.entries(radius))
    addNumber("radius/" + name, n);

  // Helpers.
  const words = (
    string,
    style,
    colour = "text",
    { width, right, opacity } = {},
  ) => {
    const node = figma.createText();
    const script = ARABIC.test(string) ? "Arabic" : "Latin";
    node.fontName = text[script + style].fontName;
    node.textStyleId = text[script + style].id;
    node.characters = string;
    node.fills = [paint(colour, opacity)];
    if (right) node.textAlignHorizontal = "RIGHT";
    if (width) {
      node.resize(width, node.height);
      node.textAutoResize = "HEIGHT";
    }
    return node;
  };
  const box = (
    kind,
    {
      row = true,
      pad = [0, 0, 0, 0],
      gap = 0,
      align = "CENTER",
      main = "MIN",
      fill,
      stroke,
      round,
      width,
      height,
    } = {},
    children = [],
  ) => {
    const node =
      kind === "component" ? figma.createComponent() : figma.createFrame();
    node.layoutMode = row ? "HORIZONTAL" : "VERTICAL";
    node.primaryAxisSizingMode = "AUTO";
    node.counterAxisSizingMode = "AUTO";
    [node.paddingTop, node.paddingRight, node.paddingBottom, node.paddingLeft] =
      pad;
    node.itemSpacing = gap;
    node.counterAxisAlignItems = align;
    node.primaryAxisAlignItems = main;
    node.fills = fill ? [fill] : [];
    node.clipsContent = false;
    node.strokesIncludedInLayout = true;
    if (stroke) {
      node.strokes = [stroke];
      node.strokeWeight = 1;
      node.strokeAlign = "INSIDE";
    }
    if (round) {
      if (number["radius/" + round])
        for (const corner of [
          "topLeft",
          "topRight",
          "bottomLeft",
          "bottomRight",
        ])
          node.setBoundVariable(corner + "Radius", number["radius/" + round]);
      else node.cornerRadius = round;
    }
    for (const child of children) node.appendChild(child);
    if (width) {
      node.resize(width, node.height);
      node[row ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = "FIXED";
    }
    if (height) {
      node.resize(node.width, height);
      node[row ? "counterAxisSizingMode" : "primaryAxisSizingMode"] = "FIXED";
    }
    return node;
  };
  const order = (rtl, list) => (rtl ? list.reverse() : list);
  const ring = (node, corner) => {
    const outline = figma.createRectangle();
    outline.name = "Focus ring";
    node.appendChild(outline);
    outline.layoutPositioning = "ABSOLUTE";
    outline.resize(node.width + 12, node.height + 12);
    outline.x = outline.y = -6;
    outline.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
    outline.cornerRadius = corner + 6;
    outline.fills = [];
    outline.strokes = [paint("free")];
    outline.strokeWeight = 2;
    outline.strokeAlign = "INSIDE";
  };

  // The page is one column of sections.
  let bottom = 0;
  const section = (title, about, children, width = 1560) => {
    const frame = box(
      "frame",
      {
        ...{ row: false, pad: [48, 60, 48, 60], gap: 24, align: "MIN", width },
        fill: paint("bg"),
      },
      [
        words(title, "Title"),
        words(about, "Body", "muted", { width: 1100 }),
        ...children,
      ],
    );
    frame.name = title;
    page.appendChild(frame);
    frame.y = bottom;
    bottom += frame.height + 60;
    return frame;
  };
  const group = (title, children, options = {}) =>
    box("frame", { row: false, gap: 12, align: "MIN", ...options }, [
      words(title, "Heading"),
      ...children,
    ]);

  const set = (name, variants, properties = {}) => {
    const node = figma.combineAsVariants(variants, page);
    node.name = name;
    node.layoutMode = "HORIZONTAL";
    node.layoutWrap = "WRAP";
    node.primaryAxisSizingMode = "FIXED";
    node.counterAxisSizingMode = "AUTO";
    node.itemSpacing = node.counterAxisSpacing = 28;
    node.paddingTop =
      node.paddingBottom =
      node.paddingLeft =
      node.paddingRight =
        24;
    node.resize(1440, node.height);
    node.counterAxisSizingMode = "AUTO";
    node.fills = [paint("bg")];
    node.strokes = [paint("border")];
    node.cornerRadius = 12;
    const keys = {};
    for (const [property, [layer, value]] of Object.entries(properties)) {
      const key = node.addComponentProperty(property, "TEXT", value);
      keys[property] = key;
      for (const variant of node.children) {
        const target = variant.findOne((n) => n.name === layer);
        if (target) target.componentPropertyReferences = { characters: key };
      }
    }
    return node;
  };
  const label = (node, name = "Label") => ((node.name = name), node);

  // Icons.
  const icons = {};
  const addIcon = (name, svg, colour) => {
    const drawing = figma.createNodeFromSvg(
      svg.replaceAll("currentColor", "#ffffff"),
    );
    const icon = figma.createComponent();
    icon.name = "Icon/" + name.replace("lucide-", "");
    icon.resize(drawing.width, drawing.height);
    icon.fills = [];
    for (const child of [...drawing.children]) icon.appendChild(child);
    drawing.remove();
    for (const shape of icon.findAll((n) => "strokes" in n && n.strokes.length))
      shape.strokes = [paint(colour)];
    icons[name] = icon;
  };
  for (const item of screens.en)
    if (item.svg && !icons[item.icon])
      addIcon(
        item.icon,
        item.svg,
        item.icon === "lucide-circle-play" ? "text" : "muted",
      );
  const line = (path, size, colour = "muted") => [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`,
    colour,
  ];
  addIcon("more", ...line("m9 18 6-6-6-6", 14));
  addIcon("more-rtl", ...line("m15 18-6-6 6-6", 14));
  addIcon("down", ...line("m6 9 6 6 6-6", 14, "text"));
  addIcon("tick", ...line("M20 6 9 17l-5-5", 13, "on-accent"));
  const triangle = (points) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10"><path d="${points}" fill="#fff" stroke="currentColor" stroke-width="0.5"/></svg>`;
  addIcon("closed", triangle("M1 0 9 5 1 10Z"), "text");
  addIcon("closed-rtl", triangle("M9 0 1 5 9 10Z"), "text");
  addIcon("open", triangle("M0 1 10 1 5 9Z"), "text");

  // Buttons and chips.
  const button = (string, { fill, stroke, colour = "text" }) =>
    box(
      "component",
      {
        ...{ pad: [8, 13, 8, 13], gap: 7, height: 39, main: "CENTER" },
        ...{ round: "control", fill, stroke },
      },
      [label(words(string, "Button", colour))],
    );
  const buttons = [];
  for (const type of ["Primary", "Secondary", "Quiet"])
    for (const state of ["Default", "Hover", "Focus", "Disabled"]) {
      const hover = state === "Hover" ? "-hover" : "";
      const node = button("Button", {
        fill:
          type === "Primary"
            ? paint("accent" + hover)
            : type === "Secondary"
              ? paint("side" + hover)
              : undefined,
        // Transparent borders in the app still take one pixel.
        stroke: type === "Secondary" ? paint("border") : paint("border", 0),
        colour: type === "Primary" ? "on-accent" : "text",
      });
      if (state === "Focus") ring(node, 8);
      if (state === "Disabled") node.opacity = 0.65;
      node.name = `Type=${type}, State=${state}`;
      buttons.push(node);
    }
  const Button = set("Button", buttons, { Label: ["Label", "Button"] });
  const Chip = set(
    "Chip",
    ["No", "Yes"].flatMap((chosen) =>
      ["Default", "Focus"].map((state) => {
        const node = button("Chip", {
          fill: paint(chosen === "Yes" ? "accent" : "side"),
          stroke: paint("border"),
          colour: chosen === "Yes" ? "on-accent" : "text",
        });
        if (state === "Focus") ring(node, 8);
        node.name = `Chosen=${chosen}, State=${state}`;
        return node;
      }),
    ),
    { Label: ["Label", "Chip"] },
  );
  const Badge = set(
    "Badge",
    [
      ["Free", "FREE", "free"],
      ["Plus", "Plus", "pro"],
    ].map(([name, string, colour]) => {
      const node = box(
        "component",
        { pad: [3, 7, 3, 7], round: "badge", fill: paint(colour) },
        [label(words(string, "Badge", "badge-text"))],
      );
      node.name = "Plan=" + name;
      return node;
    }),
  );

  // Form fields.
  const fields = [];
  for (const direction of ["Left to right", "Right to left"])
    for (const kind of ["Text", "Select", "Text area"])
      for (const state of ["Default", "Focus"]) {
        const rtl = direction === "Right to left";
        const value = label(
          words(
            rtl ? "القيمة" : "Value",
            "Body",
            kind === "Select" ? "text" : "muted",
            {
              width: 200,
              right: rtl,
            },
          ),
          "Value",
        );
        const inside =
          kind === "Select" ? [value, icons.down.createInstance()] : [value];
        const control = box(
          "frame",
          {
            ...{ pad: [9, 12, 9, 12], gap: 8, round: "control" },
            ...{ fill: paint("side"), stroke: paint("border"), width: 286 },
            height: kind === "Text area" ? 92 : kind === "Select" ? 42 : 44,
            align: kind === "Text area" ? "MIN" : "CENTER",
          },
          order(rtl, inside),
        );
        control.name = "Control";
        value.layoutSizingHorizontal = "FILL";
        if (state === "Focus") ring(control, 8);
        const top = label(
          words(rtl ? "التسمية" : "Label", "Body", "text", {
            width: 286,
            right: rtl,
          }),
        );
        const node = box(
          "component",
          { row: false, gap: 5.6, align: "MIN", width: 286 },
          [top, control],
        );
        top.layoutSizingHorizontal = "FILL";
        control.layoutSizingHorizontal = "FILL";
        node.name = `Kind=${kind}, State=${state}, Direction=${direction}`;
        fields.push(node);
      }
  const Field = set("Field", fields);

  // Card: the surface that everything else is placed on.
  const Card = set(
    "Card",
    ["Default", "Hover"].map((state) => {
      const node = box("component", {
        ...{ row: false, round: "card", fill: paint("card") },
        ...{ stroke: paint(state === "Hover" ? "accent" : "border") },
        ...{ width: 320, height: 160 },
      });
      node.name = "State=" + state;
      return node;
    }),
  );

  // Menu item.
  const items = [];
  for (const direction of ["Left to right", "Right to left"])
    for (const current of ["No", "Yes"]) {
      const rtl = direction === "Right to left";
      const string = label(
        words(
          rtl ? "الرئيسية" : "Menu item",
          "Menu",
          current === "Yes" ? "on-accent" : "text",
          { width: 90, right: rtl },
        ),
      );
      const icon = icons["lucide-house"].createInstance();
      icon.name = "Icon";
      const more = icons[rtl ? "more-rtl" : "more"].createInstance();
      more.name = "More";
      const node = box(
        "component",
        {
          ...{ pad: [9, 12, 9, 12], gap: 12, round: "menu item", width: 167 },
          fill: current === "Yes" ? paint("accent") : undefined,
        },
        order(rtl, [icon, string, more]),
      );
      string.layoutSizingHorizontal = "FILL";
      node.name = `Current=${current}, Direction=${direction}`;
      items.push(node);
    }
  const MenuItem = set("Menu item", items);
  const swap = MenuItem.addComponentProperty(
    "Icon",
    "INSTANCE_SWAP",
    icons["lucide-house"].id,
  );
  const arrow = MenuItem.addComponentProperty("Has sub-pages", "BOOLEAN", true);
  for (const variant of MenuItem.children) {
    variant.findOne((n) => n.name === "Icon").componentPropertyReferences = {
      mainComponent: swap,
    };
    variant.findOne((n) => n.name === "More").componentPropertyReferences = {
      visible: arrow,
    };
  }

  // Progress bar.
  const Progress = set(
    "Progress",
    [0, 50, 100].map((value) => {
      const node = figma.createComponent();
      node.name = `Value=${value}`;
      node.resize(202, 8);
      node.cornerRadius = 10;
      node.clipsContent = true;
      node.fills = [paint("side")];
      if (value) {
        const bar = figma.createRectangle();
        bar.name = "Bar";
        bar.resize((202 * value) / 100, 8);
        bar.fills = [paint("accent")];
        bar.constraints = { horizontal: "SCALE", vertical: "STRETCH" };
        node.appendChild(bar);
      }
      return node;
    }),
  );

  // Status message.
  const Status = set(
    "Status message",
    [
      ["Information", "Your progress is saved.", "muted"],
      ["Error", "This name is already used.", "danger"],
    ].map(([kind, string, colour]) => {
      const node = box(
        "component",
        {
          pad: [9, 12, 9, 12],
          round: "control",
          stroke: paint("border"),
          width: 320,
        },
        [label(words(string, "Body", colour))],
      );
      node.name = "Kind=" + kind;
      return node;
    }),
  );

  // Lesson step.
  const Step = set(
    "Lesson step",
    ["No", "Yes"].map((done) => {
      const tick = box("frame", {
        ...{ width: 17, height: 17, round: 3, main: "CENTER" },
        fill: done === "Yes" ? paint("accent") : paint("text"),
      });
      if (done === "Yes") tick.appendChild(icons.tick.createInstance());
      tick.name = "Tick box";
      const digit = box(
        "frame",
        {
          width: 24,
          height: 24,
          round: 12,
          main: "CENTER",
          fill: paint("accent", 0.22),
        },
        [label(words("1", "Menu"), "Number")],
      );
      const place = box(
        "frame",
        {
          ...{ pad: [3, 10, 3, 10], round: "badge" },
          ...{ fill: paint("accent", 0.12), stroke: paint("accent", 0.45) },
        },
        [label(words("3D Viewport", "Small"), "Place")],
      );
      const node = box(
        "component",
        {
          ...{
            row: false,
            pad: [12, 12, 12, 12],
            gap: 8,
            align: "MIN",
            width: 640,
          },
          ...{ round: "step", fill: paint("side", 0.35) },
          stroke: done === "Yes" ? paint("free", 0.55) : paint("border"),
        },
        [
          box("frame", { gap: 10 }, [
            tick,
            digit,
            label(
              words(
                "Turn the view with the middle mouse button.",
                "Body strong",
              ),
              "Action",
            ),
          ]),
          box("frame", { pad: [0, 0, 0, 61] }, [place]),
        ],
      );
      node.name = "Done=" + done;
      return node;
    }),
    { Action: ["Action", "Turn the view with the middle mouse button."] },
  );

  // Short video.
  const image = figma.createImage(figma.base64Decode(poster));
  const videos = [];
  for (const direction of ["Left to right", "Right to left"])
    for (const open of ["No", "Yes"]) {
      const rtl = direction === "Right to left";
      const cues = screens.cues[rtl ? "ar" : "en"];
      const head = box(
        "frame",
        { gap: 5 },
        order(rtl, [
          icons[
            open === "Yes" ? "open" : rtl ? "closed-rtl" : "closed"
          ].createInstance(),
          icons["lucide-circle-play"].createInstance(),
          label(
            words(
              screens[rtl ? "ar" : "en"].find((i) => i.kind.includes("tour"))
                .text,
              "Body strong",
            ),
          ),
        ]),
      );
      const inside = [head];
      if (open === "Yes") {
        const picture = figma.createRectangle();
        picture.name = "Video";
        picture.resize(420, 280);
        picture.cornerRadius = 8;
        picture.fills = [
          { type: "IMAGE", scaleMode: "FILL", imageHash: image.hash },
        ];
        picture.strokes = [paint("border")];
        const list = box(
          "frame",
          { row: false, gap: 8, align: rtl ? "MAX" : "MIN" },
          [
            words(cues.title, "Heading", "text", { width: 270, right: rtl }),
            ...cues.lines.map((l) =>
              words(l, "Body", "text", { width: 270, right: rtl }),
            ),
          ],
        );
        inside.push(
          box("frame", { gap: 18, align: "MIN" }, order(rtl, [picture, list])),
        );
      }
      const node = box(
        "component",
        {
          ...{ row: false, pad: [17, 17, 17, 17], gap: 14, width: 744 },
          ...{ align: rtl ? "MAX" : "MIN", round: "card" },
          ...{ fill: paint("card"), stroke: paint("border") },
        },
        inside,
      );
      node.strokesIncludedInLayout = false;
      node.name = `Open=${open}, Direction=${direction}`;
      videos.push(node);
    }
  const Video = set("Short video", videos);

  // Overview sections.
  const swatches = Object.entries(themes).map(([theme, { colours }]) =>
    group(
      theme[0].toUpperCase() + theme.slice(1),
      names.map((name) => {
        const chip = figma.createRectangle();
        chip.resize(56, 36);
        chip.cornerRadius = 8;
        chip.fills = [{ type: "SOLID", color: rgb(colours[name]) }];
        chip.strokes = [paint("muted", 0.4)];
        return box("frame", { gap: 12, width: 330 }, [
          chip,
          words(name, "Body strong"),
          words(colours[name], "Small", "muted"),
        ]);
      }),
    ),
  );
  section(
    "GameSprout design system",
    "Made from the running app. Every colour, size and state here was measured, not drawn by hand. The names are the names in src/styles.css.",
    [box("frame", { gap: 24, align: "MIN" }, swatches)],
  );
  section(
    "Text styles",
    `Titles use Poppins and everything else uses Inter. In Studio, titles use Inter too. Arabic uses ${arabic.family} here; in the app, the computer chooses the Arabic font.`,
    Object.entries(styles).map(([name, p]) =>
      box("frame", { gap: 32 }, [
        words(
          `${name} · ${p.size} / ${parseFloat(p.line)} · ${p.weight}`,
          "Small",
          "muted",
          { width: 300 },
        ),
        words("Make your first game", name),
        words("اصنع لعبتك الأولى", name),
      ]),
    ),
  );
  section(
    "Spacing and corners",
    "Distances between things, and the corner of each kind of thing.",
    [
      box(
        "frame",
        { gap: 28, align: "MAX" },
        [4, 6, 8, 10, 12, 14, 16].map((n) => {
          const bar = figma.createRectangle();
          bar.resize(n, 48);
          bar.fills = [paint("free")];
          return box("frame", { row: false, gap: 8 }, [
            bar,
            words(String(n), "Small", "muted"),
          ]);
        }),
      ),
      box(
        "frame",
        { gap: 20 },
        Object.entries(radius).map(([name, n]) =>
          box(
            "frame",
            {
              width: 170,
              height: 80,
              main: "CENTER",
              round: name,
              fill: paint("card"),
              stroke: paint("border"),
            },
            [words(`${name} · ${n}`, "Small")],
          ),
        ),
      ),
    ],
  );
  const iconRow = box("frame", { gap: 20 }, Object.values(icons));
  section(
    "Components",
    "Use these instead of drawing new ones. Direction = Right to left is for Arabic. Keyboard focus always has the ring.",
    [
      ["Button", Button],
      ["Chip", Chip],
      ["Badge", Badge],
      ["Field", Field],
      ["Card", Card],
      ["Menu item", MenuItem],
      ["Progress", Progress],
      ["Status message", Status],
      ["Lesson step", Step],
      ["Short video", Video],
      ["Icons", iconRow],
    ].map(([title, node]) => group(title, [node])),
  );

  // One real screen, in both languages, made only from the components above.
  const report = [];
  const write = (instance, layer, string) => {
    const node = instance.findOne((n) => n.type === "TEXT" && n.name === layer);
    const style = ARABIC.test(string) ? "Arabic" : "Latin";
    const base = Object.keys(styles).find((s) =>
      [text["Latin" + s].id, text["Arabic" + s].id].includes(node.textStyleId),
    );
    node.fontName = text[style + base].fontName;
    node.characters = string;
    node.textStyleId = text[style + base].id;
  };
  const variantOf = (componentSet, wanted) =>
    componentSet.children.find((child) =>
      Object.entries(wanted).every(
        ([k, v]) => child.variantProperties[k] === v,
      ),
    );
  const TOP = 44;
  const build = (language) => {
    const rtl = language === "ar";
    const Direction = rtl ? "Right to left" : "Left to right";
    const frame = figma.createFrame();
    frame.name = "AI Assistant · " + (rtl ? "Arabic" : "English");
    frame.resize(1440, 790);
    frame.fills = [paint("bg")];
    const side = figma.createRectangle();
    side.name = "Menu background";
    side.resize(188, 790);
    side.x = rtl ? 1252 : 0;
    side.fills = [paint("side")];
    frame.appendChild(side);
    const put = (node, [x, y, w, h], name, compare = true) => {
      frame.appendChild(node);
      const natural = [node.width, node.height];
      node.y = y - TOP;
      node.x = rtl ? x + w - node.width : x;
      if (compare) {
        const off = [natural[0] - w, natural[1] - h].map(
          (n) => Math.round(n * 10) / 10,
        );
        report.push({ language, name, off });
      }
      return node;
    };
    let waiting;
    for (const item of screens[language]) {
      const { kind, text: string, box: at } = item;
      if (!at[2]) continue;
      const short = string.split("\n")[0];
      if (kind.startsWith("a.")) {
        const node = variantOf(MenuItem, {
          Current: kind.includes("active") ? "Yes" : "No",
          Direction,
        }).createInstance();
        node.setProperties({ [swap]: icons[item.icon].id, [arrow]: item.more });
        write(node, "Label", short);
        put(node, at, "Menu: " + short);
      } else if (kind.startsWith("h1") || kind.startsWith("h2"))
        put(
          words(short, kind.startsWith("h1") ? "Title" : "Heading", "text", {
            width: at[2],
            right: rtl,
          }),
          at,
          "Title: " + short,
        );
      else if (kind.startsWith("p."))
        put(
          words(string, kind.includes("small") ? "Small" : "Body", "muted", {
            width: at[2],
            right: rtl,
          }),
          at,
          "Text: " + short.slice(0, 30),
        );
      else if (kind.includes("tour")) {
        const node = variantOf(Video, {
          Open: "No",
          Direction,
        }).createInstance();
        node.resize(at[2], node.height);
        put(node, at, "Short video");
      } else if (kind.includes("card")) {
        const node = variantOf(Card, { State: "Default" }).createInstance();
        node.resize(at[2], at[3]);
        put(node, at, "Card", false);
      } else if (kind.includes("chip")) {
        const node = variantOf(Chip, {
          Chosen: item.pressed ? "Yes" : "No",
          State: "Default",
        }).createInstance();
        write(node, "Label", short);
        put(node, at, "Chip: " + short);
      } else if (kind.startsWith("button")) {
        const node = variantOf(Button, {
          Type: kind.includes("primary") ? "Primary" : "Secondary",
          State: item.disabled ? "Disabled" : "Default",
        }).createInstance();
        write(node, "Label", short);
        put(node, at, "Button: " + short);
      } else if (kind.startsWith("label")) waiting = { short, at };
      else if (kind.startsWith("textarea") || kind.startsWith("select")) {
        const node = variantOf(Field, {
          Kind: kind.startsWith("select") ? "Select" : "Text area",
          State: "Default",
          Direction,
        }).createInstance();
        node.resize(waiting.at[2], node.height);
        write(node, "Label", waiting.short);
        write(node, "Value", string);
        put(node, waiting.at, "Field: " + waiting.short);
      }
    }
    return frame;
  };
  const examples = section(
    "Example screens",
    "The AI Assistant page in the Dark theme, placed where the app places it. The top bar is left out.",
    [build("en"), build("ar")],
  );

  // How close it is to the app.
  const far = report.filter(({ off }) => off.some((n) => Math.abs(n) > 1.5));
  const summary = `${report.length} pieces compared with the app. ${report.length - far.length} have the same size within 1.5 pixels.`;
  // Where a theme changes more than the colours above.
  const hex = (value) =>
    "#" +
    value
      .match(/\d+/g)
      .slice(0, 3)
      .map((n) => Number(n).toString(16).padStart(2, "0"))
      .join("");
  const changes = [];
  for (const [theme, { parts }] of Object.entries(themes))
    for (const [name, dark] of Object.entries(part)) {
      const now = parts[name];
      if (!now || theme === "dark" || /hover|focus|disabled/.test(name))
        continue;
      const list = [];
      if (now.font !== dark.font) list.push("font " + now.font);
      if (now.size !== dark.size) list.push("text " + now.size);
      if (now.radius !== dark.radius) list.push("corner " + now.radius);
      if (
        /item|badge|input|chip|primary/.test(name) &&
        now.height !== dark.height
      )
        list.push("height " + now.height);
      if (name.includes("badge") && now.background !== dark.background)
        list.push(`colour ${hex(now.background)}, text ${hex(now.colour)}`);
      if (list.length)
        changes.push(
          `${theme[0].toUpperCase() + theme.slice(1)} · ${name}: ${list.join(", ")}`,
        );
    }
  section(
    "Differences between themes",
    "The components show the Dark theme. These parts also change size, font or badge colour in another theme. Badges keep the Dark colours in Light and Midnight.",
    changes.length
      ? changes.map((l) => words(l, "Small", "muted"))
      : [words("None.", "Small", "muted")],
  );
  section("Compared with the real app", summary, [
    ...(far.length
      ? far.map(({ language, name, off }) =>
          words(
            `${language} · ${name}: width ${off[0]}, height ${off[1]}`,
            "Small",
            "muted",
          ),
        )
      : [words("No differences in size.", "Small", "muted")]),
    ...(modeNote ? [words(modeNote, "Small", "muted")] : []),
  ]);
  figma.viewport.scrollAndZoomIntoView([examples]);
  console.log(
    JSON.stringify({
      summary,
      far,
      modes: Object.keys(modes),
      arabic: arabic.family,
    }),
  );
  return summary;
}

main().then(
  (message) => figma.closePlugin(message),
  (error) => {
    console.error(error);
    figma.closePlugin("Stopped: " + error.message);
  },
);
