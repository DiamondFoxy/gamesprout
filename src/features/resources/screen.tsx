import type { MouseEvent, ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, Card, Heading } from "../../components/ui";
import { locale, tr } from "../../i18n";
import { SearchBox } from "../learning/screens";
import { openExternal, platform } from "../pro/platform";
import {
  credit,
  findResources,
  paid,
  resources,
  rules,
  types,
  type Resource,
} from "./list";
import "./resources.css";

function Site({
  to,
  className,
  label,
  children,
}: {
  to: string;
  className: string;
  label: string;
  children: ReactNode;
}) {
  const open = (event: MouseEvent) => {
    if (platform === "web") return;
    event.preventDefault();
    void openExternal(to);
  };
  return (
    <a
      className={className}
      href={to}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      onClick={open}
    >
      {children}
    </a>
  );
}

function ResourceCard({ item }: { item: Resource }) {
  const day = new Date(item.checked + "T00:00:00Z").toLocaleDateString(
    locale(),
    { dateStyle: "medium", timeZone: "UTC" },
  );
  const licence = tr(item.licence);
  return (
    <Card className="stack resource-card">
      <h3 dir="auto">{item.name}</h3>
      <div className="bar">
        {types
          .filter(([id]) => item.types.includes(id))
          .map(([id, name]) => (
            <span className="tag" key={id}>
              {tr(name)}
            </span>
          ))}
      </div>
      <p>{tr(item.about)}</p>
      <dl>
        <dt>{tr("Licence")}</dt>
        <dd>
          {/* Licence names without a translation keep their own direction. */}
          <span dir={licence === item.licence ? "auto" : undefined}>
            {licence}
          </span>
        </dd>
        <dt>{tr("Credit")}</dt>
        <dd>{tr(credit[item.credit])}</dd>
        <dt>{tr("Paid games")}</dt>
        <dd>{tr(paid[item.commercial])}</dd>
        <dt>{tr("Checked")}</dt>
        <dd>{day}</dd>
      </dl>
      {item.note && <p className="small">{tr(item.note)}</p>}
      <div className="actions">
        <Site
          to={item.url}
          className="button primary"
          label={tr("Open {name}", { name: item.name })}
        >
          {tr("Open website")}
        </Site>
        <Site
          to={item.licenceUrl}
          className="text-link"
          label={tr("Licence for {name}", { name: item.name })}
        >
          {tr("Read the licence")}
        </Site>
      </div>
    </Card>
  );
}

export default function FreeResources() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const type = params.get("type") ?? "all";
  const rule = params.get("licence") ?? "any";
  const set = (key: string, value: string) =>
    setParams(
      (old) => {
        const next = new URLSearchParams(old);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  const found = findResources(query, type, rule, tr);
  return (
    <>
      <Heading
        title={tr("Free Resources")}
        subtitle={tr(
          "Free art, sound, fonts and tools for your games, with the licence of each one.",
        )}
      />
      <p className="small">
        {tr(
          "Licences can change. Read the licence on the website before you use a file.",
        )}
      </p>
      <div className="resource-filters">
        <SearchBox
          value={query}
          onChange={(value) => set("q", value)}
          label={tr("Search free resources")}
        />
        <div className="bar filters">
          {[["all", "All"] as const, ...types].map(([id, name]) => (
            <Button
              className="chip"
              aria-pressed={type === id}
              key={id}
              onClick={() => set("type", id === "all" ? "" : id)}
            >
              {tr(name)}
            </Button>
          ))}
        </div>
        <label className="resource-rule">
          {tr("Licence")}
          <select
            value={rule}
            onChange={(event) =>
              set(
                "licence",
                event.target.value === "any" ? "" : event.target.value,
              )
            }
          >
            {rules.map(([id, name]) => (
              <option key={id} value={id}>
                {tr(name)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="small" role="status">
        {tr("Showing {n} of {total}", {
          n: found.length,
          total: resources.length,
        })}
      </p>
      {found.length ? (
        <div className="split">
          {found.map((item) => (
            <ResourceCard item={item} key={item.id} />
          ))}
        </div>
      ) : (
        <Card className="stack">
          <p>{tr("Nothing matches. Try another word or remove a filter.")}</p>
          <div className="actions">
            <Button onClick={() => setParams({}, { replace: true })}>
              {tr("Clear filters")}
            </Button>
          </div>
        </Card>
      )}
    </>
  );
}
