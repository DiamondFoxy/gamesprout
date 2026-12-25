import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { Button, Card, inEnglish, Status } from "../../components/ui";
import { tr } from "../../i18n";
import { platform } from "../pro/platform";
import { software } from "./software";

type Found = { id: string; path: string };
export function CreativeSoftware() {
  const desktop = platform === "desktop";
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const found = useQuery({
    queryKey: ["software-detection"],
    enabled: desktop,
    networkMode: "always",
    queryFn: () => invoke<Found[]>("detect_software"),
  });
  const installed = new Map(found.data?.map((item) => [item.id, item.path]));
  const rows = [...software].sort(
    (a, b) => Number(installed.has(b.id)) - Number(installed.has(a.id)),
  );
  return (
    <Card className="dashboard-stats">
      <h2>{tr("Art, audio and coding software")}</h2>
      <p>
        {desktop
          ? tr(
              "The app can find and open this software. It does not control it or change your files.",
            )
          : tr(
              "The desktop app can find and open this software on your computer.",
            )}
      </p>
      {found.isError && (
        <Status error>{tr("The scan for software failed. Try again.")}</Status>
      )}
      {message && <Status error={failed}>{message}</Status>}
      {rows.map((tool) => (
        <div className="row list-item" key={tool.id}>
          <div>
            <h3 {...inEnglish}>{tool.name}</h3>
            <p className="small">{tr(tool.transfer)}</p>
          </div>
          {desktop &&
            (installed.has(tool.id) ? (
              <Button
                title={installed.get(tool.id)}
                onClick={() =>
                  void invoke("open_software", { id: tool.id }).then(
                    () => {
                      setFailed(false);
                      setMessage(tr("Opening {name}…", { name: tool.name }));
                    },
                    (error) => {
                      setFailed(true);
                      setMessage(tr(String(error)));
                    },
                  )
                }
              >
                {tr("Open {name}", { name: tool.name })}
              </Button>
            ) : (
              <span className="small muted">
                {found.isFetching ? tr("Checking…") : tr("Not found")}
              </span>
            ))}
        </div>
      ))}
    </Card>
  );
}
