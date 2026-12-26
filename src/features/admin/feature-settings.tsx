import { useState } from "react";
import { msg, tr } from "../../i18n";
import { Button, Card, Status } from "../../components/ui";
import { useInlineEditor } from "./inline";
export type Feature = { route: string; hidden: boolean };
export const editorRoutes = [
  ["/paths", msg("Tutorials")],
  ["/glossary", msg("Glossary")],
  ["/engine", msg("Engine Connect")],
  ["/rewards", msg("Rewards")],
  ["/rewards#shop", msg("Gem Shop")],
  ["/pro", msg("Plans")],
  ["/code-lab", msg("Code Lab")],
  ["/vscode", msg("VS Code")],
  ["/assistant", msg("AI Assistant")],
  ["/physics", msg("Physics Lab")],
  ["/animation", msg("Animation Lab")],
  ["/cinematics", msg("Cinematics Lab")],
  ["/planner", msg("Game Planner")],
  ["/resources", msg("Free Resources")],
] as const;
export function FeatureSettings({
  configured = [],
}: {
  configured?: Feature[];
}) {
  const editor = useInlineEditor();
  const draft = editor?.drafts.find(
    (item) => item.scope === "app" && item.item === "app",
  )?.patch.navigation as Feature[] | undefined;
  const navigation = draft ?? configured;
  const routes = [
    ...navigation,
    ...editorRoutes
      .filter(([route]) => !navigation.some((item) => item.route === route))
      .map(([route]) => ({ route, hidden: false })),
  ];
  const [message, setMessage] = useState("");
  function save(next: Feature[]) {
    void editor
      ?.save({ scope: "app", item: "app", field: "navigation" }, next)
      .catch((error) => setMessage(error.message));
  }
  if (!editor || editor.preview) return null;
  return (
    <Card className="stack">
      <h2>{tr("Feature visibility and order")}</h2>
      {routes.map((item, i) => (
        <div className="bar" key={item.route}>
          <label>
            <input
              type="checkbox"
              checked={!item.hidden}
              onChange={() =>
                save(
                  routes.map((row) =>
                    row === item ? { ...row, hidden: !row.hidden } : row,
                  ),
                )
              }
            />{" "}
            {tr(
              editorRoutes.find(([route]) => route === item.route)?.[1] ??
                item.route,
            )}
          </label>
          <Button
            disabled={!i}
            onClick={() => {
              const reordered = [...routes];
              [reordered[i - 1], reordered[i]] = [
                reordered[i],
                reordered[i - 1],
              ];
              save(reordered);
            }}
          >
            {tr("Move up")}
          </Button>
        </div>
      ))}
      {message && <Status error>{message}</Status>}
    </Card>
  );
}
