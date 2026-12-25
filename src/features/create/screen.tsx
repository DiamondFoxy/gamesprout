import { useEffect, useRef, useState } from "react";
import { Background, Controls, ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { strToU8, zipSync } from "fflate";
import { Link } from "react-router-dom";
import { useSession } from "../account/session";
import {
  blocks,
  currentScene,
  events,
  logic,
  makeGame,
  runGame,
  selectScene,
  templates,
  validWire,
} from "./game";
import type { Block, Game } from "./game";
import { studioAssets, studioSounds, synthesize } from "./assets";
import { diagnose, generateSprite, nodeHelp } from "./companion";
import { recordStudyAction } from "./study-model";
import { formatPrice, useAppSettings } from "../account/settings-data";
import { useEarnedUnlocks } from "../rewards/unlocks";
import { useOwnedRewards } from "../rewards/earned";
import { rewardPackAssets } from "./assets";
import { language, msg, tr, useLanguage } from "../../i18n";
import "./studio.css";

/** Scenes keep the name the learner gave them; only the first has a default. */
const sceneLabel = (name: string) => (name === "Main" ? tr("Main") : name);
const assetLabel = (name: string) =>
  language() === "en" ? name.toLowerCase() : tr(name);
const gameTexts = [
  msg("Score:"),
  msg("Action"),
  msg("Click to score"),
  msg("Arrow keys to move"),
  msg("Event fired"),
  msg("Game over"),
];

function download(name: string, file: Blob) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function GamePreview({
  game,
  playing,
}: {
  game: Game;
  playing: boolean;
}) {
  const language = useLanguage();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return runGame(
      canvas,
      playing ? game : { ...game, wires: [] },
      undefined,
      tr,
    );
  }, [game, playing, language]);
  const sendKey = (type: string, key: string) =>
    ref.current?.dispatchEvent(new KeyboardEvent(type, { key }));
  return (
    <>
      <canvas
        ref={ref}
        width={400}
        height={220}
        tabIndex={0}
        aria-label={tr("Game scene")}
        data-guide-target="scene"
      />
      {playing && game.template !== "Clicker" && (
        // The arrows keep their places on screen in every language.
        <div className="studio-tools" dir="ltr">
          {(game.template === "Platformer"
            ? [
                [msg("Left"), "ArrowLeft"],
                [msg("Right"), "ArrowRight"],
                [msg("Jump"), " "],
              ]
            : [
                [msg("Left"), "ArrowLeft"],
                [msg("Right"), "ArrowRight"],
                [msg("Up"), "ArrowUp"],
                [msg("Down"), "ArrowDown"],
              ]
          ).map(([label, key]) => (
            <button
              className="button"
              key={key}
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                sendKey("keydown", key);
              }}
              onLostPointerCapture={() => sendKey("keyup", key)}
            >
              {tr(label)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function CreateScreen({ paid }: { paid: boolean }) {
  const owner = useSession((state) => state.user?.id);
  return (
    <ProjectStudio
      key={owner ?? "guest"}
      storageKey={"studio-projects:" + (owner ?? "guest")}
      paid={paid}
    />
  );
}

export function CommunityStore() {
  const [message, setMessage] = useState("");
  const listings = [
    {
      name: msg("Forest tiles"),
      price: 1.25,
      description: msg("Ground colors for a woodland level."),
    },
    {
      name: msg("Treasure icons"),
      price: 0.75,
      description: msg("Coins and gems for pickups and rewards."),
    },
    {
      name: msg("Arcade gems"),
      price: 1.5,
      description: msg("Bright pickups for a score challenge."),
    },
  ];
  return (
    <div className="stack">
      <header className="page-heading">
        <div>
          <h1>{tr("Community store")}</h1>
          <p>{tr("Demo marketplace · purchases are simulated.")}</p>
        </div>
      </header>
      <p>{tr("Creators earn 85%, platform fee 15%.")}</p>
      <div className="studio-tools">
        {listings.map((listing) => (
          <article className="card stack" key={listing.name}>
            <h2>{tr(listing.name)}</h2>
            <p>{tr(listing.description)}</p>
            <button
              className="button"
              onClick={() =>
                setMessage(
                  tr("Demo purchase completed for {name}.", {
                    name: tr(listing.name),
                  }),
                )
              }
            >
              {tr("Demo purchase (no payment taken)")} ·{" "}
              {formatPrice(listing.price, "BHD")}
            </button>
          </article>
        ))}
      </div>
      <p role="status">{message}</p>
      <Link to="/create">{tr("Back to Create")}</Link>
    </div>
  );
}

function ProjectStudio({
  storageKey,
  paid,
}: {
  storageKey: string;
  paid: boolean;
}) {
  const assistantOn = useAppSettings().data.assistant.enabled;
  const [projects, setProjects] = useState<Game[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    } catch {
      return [];
    }
  });
  const [active, setActive] = useState("");
  const [sceneName, setSceneName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [selection, setSelection] = useState("");
  const [assetTab, setAssetTab] = useState<"Visuals" | "Sounds">("Visuals");
  const [soundQuery, setSoundQuery] = useState("");
  const [soundCategory, setSoundCategory] = useState("All categories");
  const previewAudio = useRef<AudioContext>();
  useEffect(
    () => () => {
      void previewAudio.current?.close().catch(() => undefined);
    },
    [],
  );
  const [wireSource, setWireSource] = useState("");
  const [wireTarget, setWireTarget] = useState("");
  const [block, setBlock] = useState<Block>("On Collision");
  const [message, setMessage] = useState("");
  const [past, setPast] = useState<Game[]>([]);
  const [future, setFuture] = useState<Game[]>([]);
  const game = projects.find((project) => project.id === active);
  const selected = game?.nodes.find((node) => node.id === selection);
  const unlocks = useEarnedUnlocks();
  const { owned, config: rewardConfig } = useOwnedRewards();
  const rewardAssets = rewardPackAssets(rewardConfig.shop, owned);
  const atLimit = !paid && projects.length >= (unlocks.extraProject ? 3 : 2);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(projects));
    } catch {
      setMessage(tr("Your browser could not save these projects."));
    }
  }, [projects, storageKey]);

  const open = (id: string) => {
    setSceneName("");
    setActive(id);
    setSelection("");
    setWireSource("");
    setWireTarget("");
    setPlaying(false);
    setPast([]);
    setFuture([]);
    setMessage("");
  };
  const replace = (next: Game) =>
    setProjects((list) =>
      list.map((item) => (item.id === next.id ? next : item)),
    );
  const edit = (next: Game) => {
    if (!game) return;
    setPast((history) => [...history.slice(-49), game]);
    setFuture([]);
    replace(next);
  };
  const add = (project: Game) => {
    setProjects((list) => [...list, project]);
    open(project.id);
  };

  if (!game)
    return (
      <div className="stack">
        <header className="page-heading">
          <div>
            <h1>{tr("Create")}</h1>
            <p>{tr("Build your first game without writing code.")}</p>
          </div>
        </header>
        <h2>{tr("New project")}</h2>
        <Link to="/create/tutorials">{tr("Visual scripting tutorials")}</Link>
        <Link to="/create/store">{tr("Community store")}</Link>
        <div className="studio-tools">
          {templates.map((template) => (
            <button
              className="button primary"
              key={template}
              data-guide-target={
                template === "Platformer"
                  ? "platformer"
                  : template === "Clicker"
                    ? "clicker"
                    : "collector"
              }
              disabled={atLimit}
              onClick={() => {
                const project = { ...makeGame(template), name: tr(template) };
                add(project);
                if (template === "Platformer")
                  recordStudyAction("create", project.id);
              }}
            >
              {tr(template)}
            </button>
          ))}
        </div>
        {atLimit && (
          <p>
            {unlocks.extraProject
              ? tr("You’ve unlocked a third project slot.")
              : tr("Free includes two projects.")}{" "}
            <Link to="/pro">{tr("See the Pro plan")}</Link>{" "}
            {tr("for unlimited projects.")}
          </p>
        )}
        <label className="studio-import">
          {tr("Import project")}{" "}
          <input
            type="file"
            accept=".gdproj"
            disabled={atLimit}
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              try {
                if (file.size > 1_000_000) throw Error();
                const data = JSON.parse(await file.text());
                if (!validProject(data)) throw Error();
                add({ ...data, id: crypto.randomUUID() });
              } catch {
                setMessage(tr("Choose a valid .gdproj file under 1 MB."));
              }
            }}
          />
        </label>
        <h2>{tr("Your projects")}</h2>
        <div className="studio-tools">
          {projects.map((project) => (
            <button
              className="button"
              dir="auto"
              key={project.id}
              onClick={() => open(project.id)}
            >
              {project.name}
            </button>
          ))}
        </div>
        <p role="status">{message}</p>
      </div>
    );

  const library = [
    ...(paid ? studioAssets : studioAssets.slice(0, 10)),
    ...rewardAssets,
  ];
  const scene = currentScene(game);
  const sceneOptions = [scene, ...(game.scenes ?? [])];
  const switchTo = (id: string) => {
    const next = sceneOptions.find((option) => option.id === id);
    if (!next || next.id === scene.id) return;
    setSelection("");
    setWireSource("");
    setWireTarget("");
    setSceneName("");
    setPlaying(false);
    edit(selectScene(game, next));
  };
  const changeSceneName = (addScene: boolean) => {
    const name = sceneName.trim();
    if (
      !name ||
      sceneOptions.some(
        (option) =>
          (addScene || option.id !== scene.id) &&
          option.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      setMessage(tr("Enter a unique scene name."));
      return;
    }
    if (addScene) {
      setSelection("");
      setWireSource("");
      setWireTarget("");
      setPlaying(false);
      edit(
        selectScene(game, {
          id: crypto.randomUUID(),
          name,
          nodes: [],
          wires: [],
          coins: [],
        }),
      );
    } else edit({ ...game, sceneName: name });
    setSceneName("");
    setMessage("");
  };
  const sounds =
    paid || unlocks.soundLibrary ? studioSounds : studioSounds.slice(0, 5);
  const assignSound = (id: string, name: string) => {
    const sound = sounds.find((entry) => entry[0] === name);
    if (
      !sound ||
      !game.nodes.some((node) => node.id === id && node.block === "Play Sound")
    )
      return;
    edit({
      ...game,
      nodes: game.nodes.map((node) =>
        node.id === id
          ? { ...node, sound: [...sound[2]], text: sound[0] }
          : node,
      ),
    });
    setMessage(tr("{name} assigned to Play Sound.", { name: tr(sound[0]) }));
  };
  const placeAsset = (
    asset: { kind: "Coin" | "Gem" | "Tile"; color: string },
    x: number,
    y: number,
  ) => {
    edit({
      ...game,
      coins: [...game.coins, { x, y, color: asset.color, kind: asset.kind }],
    });
    if (asset.kind === "Coin") recordStudyAction("coin", game.id);
  };
  const connect = (wire: { source: string; target: string }) => {
    if (!validWire(game, wire)) {
      setMessage(
        tr(
          "Connect a node output to a logic or action input. Duplicate links and loops are invalid.",
        ),
      );
      return;
    }
    edit({ ...game, wires: [...game.wires, wire] });
    setMessage("");
    if (
      game.nodes.find((node) => node.id === wire.source)?.block ===
        "On Collision" &&
      game.nodes.find((node) => node.id === wire.target)?.block === "Add Score"
    )
      recordStudyAction("wire", game.id);
  };
  return (
    <div className="stack">
      <header className="page-heading">
        <div>
          <h1 dir="auto">{game.name}</h1>
          <p>
            {tr("Connect an event to an action to change how your game plays.")}
          </p>
        </div>
      </header>
      <div className="studio-tools">
        <label>
          {tr("Active scene")}{" "}
          <select
            aria-label={tr("Active scene")}
            value={scene.id}
            onChange={(event) => switchTo(event.target.value)}
          >
            {sceneOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {sceneLabel(option.name)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {tr("Scene name")}{" "}
          <input
            value={sceneName}
            maxLength={50}
            onChange={(event) => setSceneName(event.target.value)}
          />
        </label>
        <button className="button" onClick={() => changeSceneName(true)}>
          {tr("Add scene")}
        </button>
        <button className="button" onClick={() => changeSceneName(false)}>
          {tr("Rename scene")}
        </button>
        <button
          className="button"
          disabled={!game.scenes?.length}
          onClick={() => {
            const remaining = game.scenes ?? [];
            if (!remaining.length) return;
            setSelection("");
            setWireSource("");
            setWireTarget("");
            setPlaying(false);
            edit(selectScene(game, remaining[0], remaining));
          }}
        >
          {tr("Delete scene")}
        </button>
      </div>
      <div className="studio-tools">
        <button className="button" onClick={() => open("")}>
          {tr("Projects")}
        </button>
        <button
          className="button primary"
          onClick={() => {
            if (!playing && game.template === "Platformer")
              recordStudyAction("play", game.id);
            setPlaying(!playing);
          }}
          data-guide-target="play"
        >
          {playing ? tr("Stop") : tr("Play")}
        </button>
        <button
          className="button"
          disabled={!past.length}
          onClick={() => {
            replace(past[past.length - 1]);
            setPast(past.slice(0, -1));
            setFuture([game, ...future]);
          }}
        >
          {tr("Undo")}
        </button>
        <button
          className="button"
          disabled={!future.length}
          onClick={() => {
            replace(future[0]);
            setFuture(future.slice(1));
            setPast([...past, game]);
          }}
        >
          {tr("Redo")}
        </button>
        <button
          className="button"
          onClick={() =>
            download("game.gdproj", new Blob([JSON.stringify(game)]))
          }
        >
          {tr("Export project")}
        </button>
        <button
          className="button"
          onClick={() => {
            const data = JSON.stringify(game).replaceAll("<", "\\u003c");
            const html =
              '<!doctype html><html lang="' +
              language() +
              '"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' +
              tr("My game") +
              '</title><canvas width="400" height="220" tabindex="0" style="max-width:100%" aria-label="' +
              tr("Game scene") +
              '"></canvas><script>(' +
              runGame.toString() +
              ')(document.querySelector("canvas"),' +
              data +
              ",(" +
              synthesize.toString() +
              "),(text)=>(" +
              JSON.stringify(
                Object.fromEntries(gameTexts.map((text) => [text, tr(text)])),
              ) +
              ")[text]??text);</script>";
            const bytes = zipSync({ "index.html": strToU8(html) });
            download(
              "game-web.zip",
              new Blob([new Uint8Array(bytes)], { type: "application/zip" }),
            );
            recordStudyAction("export", game.id);
          }}
          data-guide-target="export"
        >
          {tr("Export to Web")}
        </button>
        {paid ? (
          <button
            className="button"
            onClick={() =>
              setMessage(
                tr(
                  "Desktop and mobile export preview: export to Web, extract the ZIP, and package the HTML with a platform wrapper.",
                ),
              )
            }
          >
            {tr("PC / Mobile export · Preview: available in Pro")}
          </button>
        ) : (
          <Link className="button" to="/pro">
            {tr("PC / Mobile export · Preview: available in Pro")}
          </Link>
        )}
      </div>
      <div className="studio-workspace">
        <aside className="card stack">
          <h2>{tr("Assets")}</h2>
          <div className="studio-tools">
            {([msg("Visuals"), msg("Sounds")] as const).map((tab) => (
              <button
                className="button"
                key={tab}
                aria-pressed={assetTab === tab}
                onClick={() => setAssetTab(tab)}
              >
                {tr(tab)}
              </button>
            ))}
          </div>
          <small>{tr("Royalty-free for your games")}</small>
          {assetTab === "Sounds" ? (
            <>
              <label>
                {tr("Search sounds")}{" "}
                <input
                  value={soundQuery}
                  onChange={(event) => setSoundQuery(event.target.value)}
                />
              </label>
              <label>
                {tr("Sound category")}{" "}
                <select
                  aria-label={tr("Sound category")}
                  value={soundCategory}
                  onChange={(event) => setSoundCategory(event.target.value)}
                >
                  {[
                    "All categories",
                    ...new Set(sounds.map((entry) => entry[1])),
                  ].map((category) => (
                    <option key={category} value={category}>
                      {tr(category)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="studio-asset-list">
                {sounds
                  .filter(
                    ([name, category]) =>
                      [name, tr(name)].some((text) =>
                        text.toLowerCase().includes(soundQuery.toLowerCase()),
                      ) &&
                      (soundCategory === "All categories" ||
                        category === soundCategory),
                  )
                  .map(([name, category, notes]) => (
                    <div
                      className="stack"
                      key={name}
                      draggable
                      onDragStart={(event) =>
                        event.dataTransfer.setData(
                          "application/x-gamedev-sound",
                          name,
                        )
                      }
                    >
                      <small>
                        {tr(name)} · {tr(category)}
                      </small>
                      <button
                        className="button"
                        onClick={() => {
                          try {
                            previewAudio.current ??= new AudioContext();
                            void synthesize(previewAudio.current, notes).catch(
                              () =>
                                setMessage(tr("Audio preview is unavailable.")),
                            );
                          } catch {
                            setMessage(tr("Audio preview is unavailable."));
                          }
                        }}
                      >
                        {tr("Preview {name}", { name: tr(name) })}
                      </button>
                      {selected?.block === "Play Sound" && (
                        <button
                          className="button"
                          onClick={() => assignSound(selected.id, name)}
                        >
                          {tr("Assign {name}", { name: tr(name) })}
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <div className="studio-asset-list">
              {library.map((asset) => (
                <button
                  className="button"
                  key={asset.id}
                  data-guide-target={asset.name === "Coin" ? "coin" : undefined}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "copy";
                    event.dataTransfer.setData(
                      "application/x-gamedev-asset",
                      asset.id,
                    );
                  }}
                  onClick={() =>
                    placeAsset(
                      asset,
                      90 + ((game.coins.length * 32) % 290),
                      186,
                    )
                  }
                >
                  <span aria-hidden="true" style={{ color: asset.color }}>
                    ◆{" "}
                  </span>
                  {tr("Add {name}", { name: assetLabel(asset.name) })}
                  {"reward" in asset && (
                    <span className="badge free" title={tr(asset.reward)}>
                      {tr("Reward")}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </aside>
        <section
          aria-label={tr("Scene preview")}
          className="studio-preview"
          onDragOver={(event) => {
            if (
              event.dataTransfer.types.includes("application/x-gamedev-asset")
            )
              event.preventDefault();
          }}
          onDrop={(event) => {
            const asset = library.find(
              (entry) =>
                entry.id ===
                event.dataTransfer.getData("application/x-gamedev-asset"),
            );
            const canvas = event.currentTarget.querySelector("canvas");
            if (!asset || !canvas) return;
            event.preventDefault();
            const area = canvas.getBoundingClientRect();
            const x = ((event.clientX - area.left) / area.width) * 400;
            const y = ((event.clientY - area.top) / area.height) * 220;
            if (x >= 0 && x <= 400 && y >= 0 && y <= 220)
              placeAsset(asset, x, y);
          }}
        >
          <GamePreview game={game} playing={playing} />
        </section>
        <aside className="card stack">
          <h2>{tr("Inspector")}</h2>
          <label>
            {tr("Project name")}{" "}
            <input
              value={game.name}
              maxLength={80}
              onChange={(event) => edit({ ...game, name: event.target.value })}
            />
          </label>
          {selected && (
            <label>
              {selected.block === "Jump"
                ? tr("Jump height")
                : tr("{name} value", { name: tr(selected.block) })}
              <input
                type="number"
                value={selected.value}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (selected.block === "Jump" && value > selected.value)
                    recordStudyAction("jump", game.id);
                  edit({
                    ...game,
                    nodes: game.nodes.map((node) =>
                      node.id === selected.id ? { ...node, value } : node,
                    ),
                  });
                }}
              />
            </label>
          )}
          <h2>{tr("Offline assistant")}</h2>
          {assistantOn && (
            <p className="muted">
              {tr("For more help, ask the")}{" "}
              <Link to="/assistant">{tr("AI Assistant")}</Link>.
            </p>
          )}
          {selected?.block === "Change Scene" && (
            <label>
              {tr("Destination scene")}
              <select
                aria-label={tr("Destination scene")}
                value={selected.text ?? ""}
                onChange={(event) =>
                  edit({
                    ...game,
                    nodes: game.nodes.map((node) =>
                      node.id === selected.id
                        ? { ...node, text: event.target.value }
                        : node,
                    ),
                  })
                }
              >
                <option value="">{tr("Choose a scene")}</option>
                {sceneOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {sceneLabel(option.name)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {selected &&
            [
              "Show Text",
              "Game Over Screen",
              "Get Variable",
              "Set Variable",
              "And / Or",
            ].includes(selected.block) && (
              <label>
                {tr("Node text or name")}{" "}
                <input
                  value={selected.text ?? ""}
                  maxLength={60}
                  onChange={(event) =>
                    edit({
                      ...game,
                      nodes: game.nodes.map((node) =>
                        node.id === selected.id
                          ? { ...node, text: event.target.value }
                          : node,
                      ),
                    })
                  }
                />
              </label>
            )}
          <button
            className="button"
            disabled={!selected}
            onClick={() => selected && setMessage(tr(nodeHelp[selected.block]))}
          >
            {tr("Explain this node")}
          </button>
          <button
            className="button"
            onClick={() => {
              setMessage(diagnose(game));
              recordStudyAction("diagnosis", game.id);
            }}
            data-guide-target="diagnose"
          >
            {tr("Why doesn't my game work?")}
          </button>
          <button
            className="button"
            onClick={() => {
              edit({ ...game, sprite: generateSprite() });
              setMessage(
                tr("Generated a new pixel-art player sprite for this project."),
              );
            }}
          >
            {tr("Generate placeholder sprite")}
          </button>
          <button
            className="button"
            onClick={() =>
              setMessage(
                game.template === "Clicker"
                  ? tr(
                      "Shopkeeper: “Keep trying. Every click brings us closer to opening the shop.”",
                    )
                  : tr(
                      "Guide: “A few coins fell near the path. Collect them and check whether your score changes.”",
                    ),
              )
            }
          >
            {tr("Write NPC dialogue")}
          </button>
        </aside>
      </div>
      <div className="studio-tools">
        <label>
          {tr("Node")}{" "}
          <select
            aria-label={tr("Node")}
            value={block}
            onChange={(event) => setBlock(event.target.value as Block)}
          >
            {blocks.map((name) => (
              <option key={name} value={name}>
                {tr(name)}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button"
          onClick={() => {
            const id = crypto.randomUUID();
            edit({
              ...game,
              nodes: [
                ...game.nodes,
                {
                  id,
                  x: events.includes(block) ? 0 : 230,
                  y: game.nodes.length * 50,
                  block,
                  value: block === "Jump" ? 310 : 1,
                },
              ],
            });
            setSelection(id);
          }}
        >
          {tr("Add node")}
        </button>
        <button
          className="button"
          disabled={!selected}
          onClick={() =>
            edit({
              ...game,
              nodes: game.nodes.filter((node) => node.id !== selection),
              wires: game.wires.filter(
                (wire) =>
                  wire.source !== selection && wire.target !== selection,
              ),
            })
          }
        >
          {tr("Remove selected node")}
        </button>
      </div>
      <div className="studio-tools">
        <label>
          {tr("From node")}{" "}
          <select
            aria-label={tr("From node")}
            data-guide-target="wire"
            value={wireSource}
            onChange={(event) => setWireSource(event.target.value)}
          >
            <option value="">{tr("Choose output")}</option>
            {game.nodes
              .filter(
                (node) =>
                  events.includes(node.block) ||
                  logic.includes(node.block) ||
                  node.block === "Button",
              )
              .map((node, index) => (
                <option value={node.id} key={node.id}>
                  {tr("{name} (output {n})", {
                    name: tr(node.block),
                    n: index + 1,
                  })}
                </option>
              ))}
          </select>
        </label>
        <label>
          {tr("To node")}{" "}
          <select
            aria-label={tr("To node")}
            value={wireTarget}
            onChange={(event) => setWireTarget(event.target.value)}
          >
            <option value="">{tr("Choose input")}</option>
            {game.nodes
              .filter((node) => !events.includes(node.block))
              .map((node, index) => (
                <option value={node.id} key={node.id}>
                  {tr("{name} (input {n})", {
                    name: tr(node.block),
                    n: index + 1,
                  })}
                </option>
              ))}
          </select>
        </label>
        <button
          className="button"
          disabled={!wireSource || !wireTarget}
          onClick={() => connect({ source: wireSource, target: wireTarget })}
        >
          {tr("Connect nodes")}
        </button>
      </div>
      <p role="status">{message}</p>
      <div className="studio-graph" dir="ltr" aria-label={tr("Node graph")}>
        <ReactFlow
          key={game.id + ":" + scene.id}
          colorMode="dark"
          ariaLabelConfig={{
            "node.a11yDescription.default": tr(
              "Press Enter or Space to select a node. Press Delete to remove it and Escape to cancel.",
            ),
            "node.a11yDescription.keyboardDisabled": tr(
              "Press Enter or Space to select a node. You can then use the arrow keys to move the node around. Press Delete to remove it and Escape to cancel.",
            ),
            "node.a11yDescription.ariaLiveMessage": ({ direction, x, y }) =>
              tr("Moved the selected node {way}. New position: {x}, {y}", {
                way: tr(direction),
                x,
                y,
              }),
            "edge.a11yDescription.default": tr(
              "Press Enter or Space to select a wire. Press Delete to remove it or Escape to cancel.",
            ),
            "controls.ariaLabel": tr("Graph controls"),
            "controls.zoomIn.ariaLabel": tr("Zoom in"),
            "controls.zoomOut.ariaLabel": tr("Zoom out"),
            "controls.fitView.ariaLabel": tr("Fit view"),
            "controls.interactive.ariaLabel": tr("Lock or unlock the graph"),
          }}
          nodes={game.nodes.map((node) => ({
            id: node.id,
            type: events.includes(node.block)
              ? "input"
              : logic.includes(node.block) || node.block === "Button"
                ? "default"
                : "output",
            position: { x: node.x, y: node.y },
            data: {
              label: (
                <span
                  className="studio-node-help"
                  data-guide-target={
                    node.block === "Jump"
                      ? "jump"
                      : node.block === "Add Score"
                        ? "score"
                        : undefined
                  }
                  tabIndex={0}
                  onDragOver={(event) => {
                    if (
                      node.block === "Play Sound" &&
                      event.dataTransfer.types.includes(
                        "application/x-gamedev-sound",
                      )
                    )
                      event.preventDefault();
                  }}
                  onDrop={(event) => {
                    if (node.block === "Play Sound") {
                      event.preventDefault();
                      assignSound(
                        node.id,
                        event.dataTransfer.getData(
                          "application/x-gamedev-sound",
                        ),
                      );
                    }
                  }}
                >
                  {tr(node.block)}
                  <span role="tooltip" dir="auto">
                    {node.block === "On Collision" && (
                      <img
                        alt={tr("Collider diagram")}
                        src={import.meta.env.BASE_URL + "collider.svg"}
                      />
                    )}
                    {tr(nodeHelp[node.block])}
                  </span>
                </span>
              ),
            },
            selected: node.id === selection,
          }))}
          edges={game.wires.map((wire) => ({
            ...wire,
            id: wire.source + ":" + wire.target,
          }))}
          onNodeClick={(_, node) => setSelection(node.id)}
          onNodeDragStop={(_, moved) =>
            edit({
              ...game,
              nodes: game.nodes.map((node) =>
                node.id === moved.id ? { ...node, ...moved.position } : node,
              ),
            })
          }
          isValidConnection={(wire) => validWire(game, wire)}
          onConnect={({ source, target }) => connect({ source, target })}
          onConnectEnd={(_, state) => {
            if (state.toHandle && !state.isValid)
              setMessage(
                tr(
                  "Connect a node output to a logic or action input. Duplicate links and loops are invalid.",
                ),
              );
          }}
          onEdgesDelete={(edges) =>
            edit({
              ...game,
              wires: game.wires.filter(
                (wire) =>
                  !edges.some(
                    (edge) =>
                      edge.source === wire.source &&
                      edge.target === wire.target,
                  ),
              ),
            })
          }
          nodesConnectable
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}

function validProject(value: unknown): value is Game {
  if (!value || typeof value !== "object") return false;
  const game = value as Game;
  const point = (entry: { x: number; y: number }) =>
    entry && Number.isFinite(entry.x) && Number.isFinite(entry.y);
  return (
    typeof game.name === "string" &&
    game.name.length <= 80 &&
    templates.includes(game.template) &&
    (game.sceneId === undefined || typeof game.sceneId === "string") &&
    (game.sceneName === undefined ||
      (typeof game.sceneName === "string" && game.sceneName.length <= 50)) &&
    (game.scenes === undefined ||
      (Array.isArray(game.scenes) &&
        game.scenes.length <= 50 &&
        new Set([
          game.sceneId ?? "main",
          ...game.scenes.map((entry) => entry?.id),
        ]).size ===
          game.scenes.length + 1 &&
        game.scenes.every(
          (entry) =>
            entry &&
            typeof entry.id === "string" &&
            validProject({
              ...entry,
              template: game.template,
              scenes: undefined,
            }),
        ))) &&
    Array.isArray(game.nodes) &&
    game.nodes.every(
      (node) =>
        point(node) &&
        typeof node.id === "string" &&
        Number.isFinite(node.value) &&
        blocks.includes(node.block) &&
        (node.sound === undefined ||
          (Array.isArray(node.sound) &&
            node.sound.length <= 16 &&
            node.sound.every((note) => Number.isFinite(note)))) &&
        (node.text === undefined ||
          (typeof node.text === "string" && node.text.length <= 60)),
    ) &&
    new Set(game.nodes.map((node) => node.id)).size === game.nodes.length &&
    Array.isArray(game.coins) &&
    game.coins.every(point) &&
    (game.sprite === undefined ||
      (Array.isArray(game.sprite) &&
        game.sprite.length === 64 &&
        game.sprite.every(
          (pixel) =>
            typeof pixel === "string" && /^(?:#[\da-f]{6})?$/i.test(pixel),
        ))) &&
    Array.isArray(game.wires) &&
    game.wires.every(
      (wire, index) =>
        wire && validWire({ ...game, wires: game.wires.slice(0, index) }, wire),
    )
  );
}
