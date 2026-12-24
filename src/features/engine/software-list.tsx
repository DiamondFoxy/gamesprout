import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { Button, Card, Status } from "../../components/ui";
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
      <h2>Art, audio and coding software</h2>
      <p>
        {desktop
          ? "The app can find and open this software. It does not control it or change your files."
          : "The desktop app can find and open this software on your computer."}
      </p>
      {found.isError && (
        <Status error>The scan for software failed. Try again.</Status>
      )}
      {message && <Status error={failed}>{message}</Status>}
      {rows.map((tool) => (
        <div className="row list-item" key={tool.id}>
          <div>
            <h3>{tool.name}</h3>
            <p className="small">{tool.transfer}</p>
          </div>
          {desktop &&
            (installed.has(tool.id) ? (
              <Button
                title={installed.get(tool.id)}
                onClick={() =>
                  void invoke("open_software", { id: tool.id }).then(
                    () => {
                      setFailed(false);
                      setMessage("Opening " + tool.name + "…");
                    },
                    (error) => {
                      setFailed(true);
                      setMessage(String(error));
                    },
                  )
                }
              >
                Open {tool.name}
              </Button>
            ) : (
              <span className="small muted">
                {found.isFetching ? "Checking…" : "Not found"}
              </span>
            ))}
        </div>
      ))}
    </Card>
  );
}
