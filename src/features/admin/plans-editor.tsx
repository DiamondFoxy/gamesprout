import { useState, type FormEvent } from "react";
import { msg, tr } from "../../i18n";
import { Button, Card, Status } from "../../components/ui";
import { authNotice } from "../account/session";
import { planPrice, planSettings, yearlyPrice } from "../pro/plans";
import { useInlineEditor } from "./inline";

const prices = [
  ["studentMonthly", msg("Student price a month")],
  ["plusMonthly", msg("Plus price a month")],
  ["proMonthly", msg("Pro price a month")],
  ["yearlyDiscount", msg("Yearly discount (%)")],
] as const;
const lists = [
  ["planFree", msg("Free: what is included")],
  ["planStudent", msg("Student: what is included")],
  ["planPlus", msg("Plus: what is included")],
  ["planPro", msg("Pro: what is included")],
] as const;

export function PlansEditor() {
  const editor = useInlineEditor()!;
  const saved = editor.content.pricing ?? {};
  const plans = planSettings(saved);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const change = (key: string, value: string) =>
    setFields((old) => ({ ...old, [key]: value }));

  function save(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, unknown> = { ...plans };
    const currency = (fields.planCurrency ?? plans.planCurrency)
      .trim()
      .toUpperCase();
    if (!/^[A-Z]{3}$/.test(currency))
      return setProblem(msg("Use a three-letter currency code, such as USD."));
    next.planCurrency = currency;
    for (const [key, label] of prices) {
      const text = fields[key] ?? String(plans[key]);
      const value = Number(text);
      const most = key === "yearlyDiscount" ? 90 : 100_000;
      if (!text.trim() || !(value >= 0 && value <= most))
        return setProblem(
          tr("{name}: enter a number from 0 to {most}.", {
            name: tr(label),
            most,
          }),
        );
      next[key] = value;
    }
    for (const [key, label] of lists) {
      const lines = (fields[key] ?? plans[key].join("\n"))
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (!lines.length)
        return setProblem(
          tr("{name}: add at least one line.", { name: tr(label) }),
        );
      next[key] = [...new Set(lines)];
    }
    setProblem("");
    void editor
      .replace({ ...editor.content, pricing: { ...saved, ...next } })
      .then(() => {
        setFields({});
        authNotice(msg("Draft saved. Use Save Changes to publish."));
      })
      .catch((error) => setProblem(error.message));
  }
  return (
    <Card className="stack">
      <h2>{tr("Plans & Pricing")}</h2>
      <p>
        {tr(
          "These prices are for display. Payments are a demo, so nobody is charged. This page changes the text and prices, not what each plan opens.",
        )}
      </p>
      <form className="stack" onSubmit={save} noValidate>
        <label className="field">
          {tr("Currency")}
          <input
            value={fields.planCurrency ?? plans.planCurrency}
            maxLength={3}
            onChange={(event) => change("planCurrency", event.target.value)}
          />
        </label>
        {prices.map(([key, label]) => (
          <label className="field" key={key}>
            {tr(label)}
            <input
              type="number"
              min={0}
              step="any"
              value={fields[key] ?? String(plans[key])}
              onChange={(event) => change(key, event.target.value)}
            />
          </label>
        ))}
        <p className="small">
          {tr("Saved yearly prices:")}{" "}
          <bdi dir="ltr">
            {(["studentMonthly", "plusMonthly", "proMonthly"] as const)
              .map((key) =>
                planPrice(yearlyPrice(plans[key], plans), plans.planCurrency),
              )
              .join(", ")}
          </bdi>
        </p>
        {lists.map(([key, label]) => (
          <label className="field" key={key}>
            {tr("{name} (one per line)", { name: tr(label) })}
            <textarea
              rows={5}
              value={fields[key] ?? plans[key].join("\n")}
              onChange={(event) => change(key, event.target.value)}
            />
          </label>
        ))}
        {problem && <Status error>{problem}</Status>}
        <div className="actions">
          <Button variant="primary">{tr("Save draft")}</Button>
        </div>
      </form>
    </Card>
  );
}
