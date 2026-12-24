import { useState, type FormEvent } from "react";
import { Button, Card, Status } from "../../components/ui";
import { authNotice } from "../account/session";
import { planPrice, planSettings, yearlyPrice } from "../pro/plans";
import { useInlineEditor } from "./inline";

const prices = [
  ["studentMonthly", "Student price a month"],
  ["plusMonthly", "Plus price a month"],
  ["proMonthly", "Pro price a month"],
  ["yearlyDiscount", "Yearly discount (%)"],
] as const;
const lists = [
  ["planFree", "Free: what is included"],
  ["planStudent", "Student: what is included"],
  ["planPlus", "Plus: what is included"],
  ["planPro", "Pro: what is included"],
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
      return setProblem("Use a three-letter currency code, such as USD.");
    next.planCurrency = currency;
    for (const [key, label] of prices) {
      const text = fields[key] ?? String(plans[key]);
      const value = Number(text);
      const most = key === "yearlyDiscount" ? 90 : 100_000;
      if (!text.trim() || !(value >= 0 && value <= most))
        return setProblem(`${label}: enter a number from 0 to ${most}.`);
      next[key] = value;
    }
    for (const [key, label] of lists) {
      const lines = (fields[key] ?? plans[key].join("\n"))
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      if (!lines.length) return setProblem(`${label}: add at least one line.`);
      next[key] = [...new Set(lines)];
    }
    setProblem("");
    void editor
      .replace({ ...editor.content, pricing: { ...saved, ...next } })
      .then(() => {
        setFields({});
        authNotice("Draft saved. Use Save Changes to publish.");
      })
      .catch((error) => setProblem(error.message));
  }
  return (
    <Card className="stack">
      <h2>Plans & Pricing</h2>
      <p>
        These prices are for display. Payments are a demo, so nobody is charged.
        This page changes the text and prices, not what each plan opens.
      </p>
      <form className="stack" onSubmit={save} noValidate>
        <label className="field">
          Currency
          <input
            value={fields.planCurrency ?? plans.planCurrency}
            maxLength={3}
            onChange={(event) => change("planCurrency", event.target.value)}
          />
        </label>
        {prices.map(([key, label]) => (
          <label className="field" key={key}>
            {label}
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
          Saved yearly prices:{" "}
          {(["studentMonthly", "plusMonthly", "proMonthly"] as const)
            .map((key) =>
              planPrice(yearlyPrice(plans[key], plans), plans.planCurrency),
            )
            .join(", ")}
        </p>
        {lists.map(([key, label]) => (
          <label className="field" key={key}>
            {label} (one per line)
            <textarea
              rows={5}
              value={fields[key] ?? plans[key].join("\n")}
              onChange={(event) => change(key, event.target.value)}
            />
          </label>
        ))}
        {problem && <Status error>{problem}</Status>}
        <div className="actions">
          <Button variant="primary">Save draft</Button>
        </div>
      </form>
    </Card>
  );
}
