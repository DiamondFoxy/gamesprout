import { useState, type ComponentType } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Heading } from "../../components/ui";
import { tr } from "../../i18n";

export type LabTab = {
  id: string;
  name: string;
  subtitle: string;
  Part: ComponentType<{ shown: boolean }>;
};

/** A lab with more than one tool. The first one needs no `?tab=`. */
export function LabTabs({
  title,
  label,
  tabs,
}: {
  title: string;
  label: string;
  tabs: readonly LabTab[];
}) {
  const [params, setParams] = useSearchParams();
  const tab = tabs.find(({ id }) => id === params.get("tab")) ?? tabs[0];
  // A part that was opened stays, so changing the tab does not lose work.
  const [visited, setVisited] = useState<readonly string[]>([tab.id]);
  if (!visited.includes(tab.id)) setVisited([...visited, tab.id]);
  return (
    <>
      <Heading title={title} subtitle={tr(tab.subtitle)} />
      <div className="filters" role="group" aria-label={label}>
        {tabs.map(({ id, name }) => (
          <Button
            className="chip"
            key={id}
            aria-pressed={tab.id === id}
            onClick={() => setParams(id === tabs[0].id ? {} : { tab: id })}
          >
            {tr(name)}
          </Button>
        ))}
      </div>
      {tabs.map(
        ({ id, Part }) =>
          visited.includes(id) && (
            <div key={id} hidden={tab.id !== id}>
              <Part shown={tab.id === id} />
            </div>
          ),
      )}
    </>
  );
}
