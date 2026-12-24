import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button, Card, Heading } from "../../components/ui";
import { tr } from "../../i18n";
import { useRole, useSession } from "../account/session";
import { useAppSettings } from "../account/settings-data";
import { InlineText } from "../admin/inline";
import { recordStudyAction } from "../create/study-model";
import type { Role } from "../learning/model";
import {
  activateDemoPlan,
  endDemoPlan,
  useDemoPlan,
  type DemoPlan,
} from "./entitlement";
import {
  comparison,
  hasFeature,
  memberPlan,
  planPrice,
  yearlyPrice,
  type Plan,
} from "./plans";

const paidPlans = [
  ["student", "Student", "studentMonthly", "planStudent"],
  ["plus", "Plus", "plusMonthly", "planPlus"],
  ["pro", "Pro", "proMonthly", "planPro"],
] as const;
const rank: Record<Plan, number> = { free: 0, student: 1, plus: 1, pro: 2 };

export function Pricing({ role }: { role: Role }) {
  const proPrice = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = proPrice.current;
    if (!heading) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) recordStudyAction("pricing");
    });
    observer.observe(heading);
    return () => observer.disconnect();
  }, []);
  const owner = useSession((state) => state.user?.id);
  const { pricing, app } = useAppSettings().data;
  const [yearly, setYearly] = useState(false);
  const [student, setStudent] = useState(false);
  const demo = useDemoPlan();
  const current = memberPlan(role, useRole(), demo);

  function action(plan: DemoPlan, name: string): ReactNode {
    if (plan === current) return <Button disabled>{tr("Your plan")}</Button>;
    if (rank[plan] <= rank[current])
      return <Button disabled>{tr("Included in your plan")}</Button>;
    return (
      <Button
        variant={plan === "pro" ? "primary" : undefined}
        disabled={plan === "student" && !student}
        onClick={() => activateDemoPlan(plan, owner)}
      >
        {tr("Get {plan} · Demo", { plan: tr(name) })}
      </Button>
    );
  }
  return (
    <div className="pricing stack">
      <Heading
        title={tr("Plans and prices")}
        subtitle={tr(
          "Learn and build your first games for free. Choose a paid plan when you want more.",
        )}
      />
      <p className="small">
        {tr("This is a demo. No money is taken and you do not need a card.")}
      </p>
      <div className="bar pricing-toggle">
        <Button
          aria-pressed={!yearly}
          data-guide-target="monthly"
          onClick={() => setYearly(false)}
        >
          {tr("Monthly")}
        </Button>
        <Button aria-pressed={yearly} onClick={() => setYearly(true)}>
          {pricing.yearlyDiscount > 0
            ? tr("Yearly (save {percent}%)", {
                percent: pricing.yearlyDiscount,
              })
            : tr("Yearly")}
        </Button>
        <InlineText
          buttonOnly
          numeric
          target={{
            scope: "pricing",
            item: "pricing",
            field: "yearlyDiscount",
          }}
          value={String(pricing.yearlyDiscount)}
        />
      </div>
      <div className="plans">
        <Card className="plan">
          <h3>{tr("Free")}</h3>
          <h2>{planPrice(0, pricing.planCurrency)}</h2>
          <ul>
            {pricing.planFree.map((feature) => (
              <li key={feature}>{tr(feature)}</li>
            ))}
          </ul>
          {current === "free" ? (
            <Button disabled>{tr("Your plan")}</Button>
          ) : (
            <Button disabled>{tr("Included in your plan")}</Button>
          )}
        </Card>
        {paidPlans.map(([plan, name, field, list]) => {
          const monthly = pricing[field];
          const price = planPrice(
            yearly ? yearlyPrice(monthly, pricing) : monthly,
            pricing.planCurrency,
          );
          return (
            <Card className={`plan ${plan}-plan`} key={plan}>
              <h3>
                {tr(name)}{" "}
                <InlineText
                  buttonOnly
                  numeric
                  target={{ scope: "pricing", item: "pricing", field }}
                  value={String(monthly)}
                />
              </h3>
              <h2 ref={plan === "pro" ? proPrice : undefined}>
                {yearly
                  ? tr("{price} / year", { price })
                  : tr("{price} / month", { price })}
              </h2>
              <ul>
                {pricing[list].map((feature) => (
                  <li key={feature}>{tr(feature)}</li>
                ))}
              </ul>
              {plan === "student" && rank[current] < rank.student && (
                <label className="student-check">
                  <input
                    type="checkbox"
                    checked={student}
                    onChange={(event) => setStudent(event.target.checked)}
                  />{" "}
                  {tr("I am a student")}
                </label>
              )}
              {action(plan, name)}
              {plan === "pro" && app.unlockProForEveryone && (
                <p className="small muted">{tr("Free during testing")}</p>
              )}
            </Card>
          );
        })}
      </div>
      {demo && (
        <div className="actions">
          <Button onClick={() => endDemoPlan(owner)}>
            {tr("End the demo plan")}
          </Button>
          <span className="small">
            {tr("Your progress and projects stay on this device.")}
          </span>
        </div>
      )}
      <h2>{tr("Compare plans")}</h2>
      <Card className="admin-scroll">
        <table className="plan-comparison">
          <thead>
            <tr>
              <th scope="col">{tr("Feature")}</th>
              <th scope="col">{tr("Free")}</th>
              <th scope="col">{tr("Student and Plus")}</th>
              <th scope="col" className="gold">
                {tr("Pro")}
              </th>
            </tr>
          </thead>
          <tbody>
            {comparison.map(([name, feature]) => (
              <tr key={name}>
                <th scope="row">{tr(name)}</th>
                {(["free", "plus", "pro"] as const).map((column) => {
                  const included = !feature || hasFeature(column, feature);
                  return (
                    <td key={column} className={included ? "teal" : "muted"}>
                      {included ? tr("Included") : "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="small">
        {tr("Everything in the Free plan stays free.")}{" "}
        <Link to="/help">{tr("Help & Support")}</Link>
      </p>
    </div>
  );
}
