import { tr } from "../../i18n";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Gem } from "lucide-react";
import { Button, Card, Progress, Status } from "../../components/ui";
import { courseItemId } from "./collection";
import { useRewards } from "./service";

/** Lets the learner unlock a gem-only course where they meet it. */
export function CourseUnlock({
  path,
}: {
  path: { id: string; title: string };
}) {
  const { state, config, action, loading } = useRewards();
  const item = config.shop.find((row) => row.id === courseItemId(path.id));
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!item) return null;
  const short = Math.max(0, item.price - state.gems);
  return (
    <Card className="stack course-unlock">
      <div className="row">
        <h2>{tr("Gem course")}</h2>
        <span className="badge pro">
          <Gem size={14} /> {tr("{gems} Gems", { gems: item.price })}
        </span>
      </div>
      <p>
        {tr(
          "{title} is a reward course. Unlock it with gems you earn from lessons, quests and daily check-ins. It's yours to keep on every plan.",
          { title: path.title },
        )}
      </p>
      <Progress
        value={Math.min(100, (100 * state.gems) / item.price)}
        label={tr("Gems toward this course")}
      />
      <p className="small">
        {short
          ? tr("You have {gems} gems · {short} more to go", {
              gems: state.gems,
              short,
            })
          : tr("You have {gems} gems · enough to unlock", { gems: state.gems })}
      </p>
      <div className="actions">
        <Button
          variant="primary"
          disabled={busy || loading || short > 0}
          onClick={() => {
            setBusy(true);
            setFailed(false);
            void action("buy", item.id)
              .then(() => setMessage(tr("Course unlocked.")))
              .catch((error: Error) => {
                setFailed(true);
                setMessage(error.message);
              })
              .finally(() => setBusy(false));
          }}
        >
          {tr("Unlock with {gems} Gems", { gems: item.price })}
        </Button>
        <Link className="button" to="/rewards#quests">
          {tr("Earn gems")}
        </Link>
      </div>
      {message && <Status error={failed}>{message}</Status>}
    </Card>
  );
}
