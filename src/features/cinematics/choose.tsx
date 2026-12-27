import { Button } from "../../components/ui";
import { tr } from "../../i18n";

/** A row of buttons, of which one is chosen. */
export function Choose<T extends string>({
  name,
  list,
  value,
  change,
}: {
  name: string;
  list: readonly (readonly [T, string, string?])[];
  value: T;
  change: (value: T) => void;
}) {
  const about = list.find(([id]) => id === value)?.[2];
  return (
    <fieldset className="shot-choice">
      <legend>{name}</legend>
      <div className="actions">
        {list.map(([id, label]) => (
          <Button
            className="chip"
            key={id}
            aria-pressed={id === value}
            onClick={() => change(id)}
          >
            {tr(label)}
          </Button>
        ))}
      </div>
      {about && <p className="small">{tr(about)}</p>}
    </fieldset>
  );
}
