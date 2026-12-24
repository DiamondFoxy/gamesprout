import { msg, tr } from "../../i18n";
import { Link } from "react-router-dom";
import { Card, Heading, Progress } from "../../components/ui";
import { useRewards } from "./service";

export function useEarnedUnlocks() {
  const { state, config } = useRewards();
  const level = 1 + Math.floor(state.xp / (config.rules.level_xp || 100));
  return { level, extraProject: level >= 3, soundLibrary: level >= 5 };
}

export default function Unlocks() {
  const { level, extraProject, soundLibrary } = useEarnedUnlocks();
  return (
    <div className="stack">
      <Heading
        title={tr("Unlocks")}
        subtitle={tr(
          "Level {level} · Earn rewards by completing chapters and lessons.",
          { level },
        )}
      />
      <div className="split">
        {(
          [
            [msg("Extra project slot"), 3, extraProject],
            [msg("Full sound library"), 5, soundLibrary],
          ] as const
        ).map(([label, goal, earned]) => (
          <Card key={label} className="stack">
            <h2>{tr(label)}</h2>
            <p>
              {earned
                ? tr("Unlocked")
                : tr("Unlock at level {level}", { level: goal })}
            </p>
            <Progress
              value={Math.min(100, ((level - 1) * 100) / (goal - 1))}
              label={tr("{name} progress", { name: tr(label) })}
            />
            {earned && (
              <Link className="button" to="/create">
                {tr("Open Create")}
              </Link>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
