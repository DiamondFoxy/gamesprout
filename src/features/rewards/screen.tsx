import { tr } from "../../i18n";
import { SignInLink } from "../account/signin";
import { useAppSettings } from "../account/settings-data";
import { useDraftValue } from "../admin/inline";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { motion } from "framer-motion";
import { Flame, Gem, Gift, Trophy } from "lucide-react";
import {
  Button,
  Card,
  Heading,
  Progress,
  Slot,
  Status,
  inEnglish,
} from "../../components/ui";
import { usePreferences } from "../../lib/preferences";
import { useSession } from "../account/session";
import { bonusLesson, useRewards } from "./service";
import { boundaries, countdown, dateKey, type ShopItem } from "./model";
import {
  earnLabel,
  earnProgress,
  isBuyable,
  kindLabels as kinds,
  shopSections,
} from "./collection";
import { useOwnedRewards } from "./earned";
import { CourseBadgeIcon, RewardPreview } from "./visuals";
import { appearanceDefaults, presets } from "../settings/themes";
const equippable = [
  "course",
  "theme",
  "icon",
  "frame",
  "banner",
  "badge",
  "lesson",
];
/** Courses keep their English name, as in Tutorials. */
const nameOf = (item: ShopItem) =>
  item.kind === "course" ? item.title : tr(item.title);
export function Rewards() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const flags = useAppSettings().data?.app.navigation;
  const navigation = useDraftValue(
    { scope: "app", item: "app", field: "navigation" },
    flags,
  );
  const showShop = !navigation?.some(
    (item) => item.route === "/rewards#shop" && item.hidden,
  );
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() =>
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ block: "start" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [hash]);
  const { state, config, quests, events, action, error, loading } =
    useRewards();
  const id = useSession((s) => s.user?.id);
  const { preferences, set } = usePreferences();
  const { owned, stats, badges } = useOwnedRewards();
  const [time, setTime] = useState(() => new Date());
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [celebration, setCelebration] = useState(0);
  const [bonus, setBonus] = useState<{ title: string; text: string }>();
  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const ratio = config.rules.level_xp || 100;
  const checked = state.last_checkin === dateKey(time);
  const lastClaimed = (id: string) => {
    const key = state.claims
      .filter((claim) => claim.startsWith("quest:" + id + ":"))
      .at(-1);
    return key
      ? (state.claimed_at?.[key] ?? tr("Previous period"))
      : tr("Never");
  };
  const run = async (fn: () => Promise<void | "queued">, success: string) => {
    setBusy(true);
    setFailed(false);
    setMessage("");
    try {
      const result = await fn();
      if (result === "queued") {
        setMessage(
          tr(
            "Reward request saved on this device. Your balance updates after sync.",
          ),
        );
        return;
      }
      setMessage(success);
      setCelebration((n) => n + 1);
    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error ? tr(error.message) : tr("The action failed."),
      );
    } finally {
      setBusy(false);
    }
  };
  async function equip(item: ShopItem) {
    const preset = presets.find((theme) => theme.reward === item.id);
    if (item.kind === "theme" && preset)
      set({
        appearance: {
          ...appearanceDefaults,
          ...preferences.appearance,
          selected: preset.id,
          scheme: "preset",
        },
      });
    else if (item.kind === "theme")
      set({
        theme: "midnight",
        accent: item.id === "retro" ? "#fdcb6e" : "#00cec9",
      });
    if (item.kind === "course")
      navigate("/paths/" + item.id.replace(/^course-/, ""));
    if (item.kind === "icon") set({ profileIcon: item.id });
    if (item.kind === "banner") set({ banner: item.id });
    if (item.kind === "frame") set({ frame: item.id });
    if (item.kind === "badge") set({ badge: item.title });
    if (item.kind === "lesson")
      setBonus({
        title: tr(item.title),
        text: await bonusLesson(item.id, config),
      });
  }
  return (
    <>
      <Heading
        title={tr("Rewards & Gem Shop")}
        subtitle={tr("Keep your streak alive and unlock extras with gems.")}
      >
        <div className="bar">
          <span className="button">
            <Gem size={16} className="gold" />
            {tr("{gems} Gems", { gems: state.gems })}
          </span>
          <span className="button">
            <Flame size={16} className="teal" />
            {tr("{streak} Day Streak", { streak: state.streak })}
          </span>
        </div>
      </Heading>
      {error && <Status error>{tr("Could not load all rewards.")}</Status>}
      {message && (
        <Status error={failed}>
          {!failed && (
            <motion.span
              className="celebration"
              key={celebration}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
            >
              <Gift size={16} />
            </motion.span>
          )}{" "}
          {message}
        </Status>
      )}
      <div className="grid">
        <Card className="reward-card">
          <div className="row">
            <h3 id="daily">{tr("Daily Check-In")}</h3>
            <span className="badge pro">
              {tr("+{gems} Gems", {
                gems: config.rules.check_in[
                  (checked
                    ? Math.max(0, state.streak - 1)
                    : state.last_checkin === dateKey(new Date(+time - 86400000))
                      ? state.streak
                      : 0) % 7
                ],
              })}
            </span>
          </div>
          <p>
            {tr(
              "Claim every day to grow your streak counter and earn bonus gems.",
            )}
          </p>
          <p className="small">
            {tr("Last claimed · {date} · Next reset in {time}", {
              date: state.last_checkin ?? tr("Never"),
              time: countdown(boundaries("daily", time).end, time),
            })}
          </p>
          <Button
            variant="primary"
            disabled={busy || checked || loading}
            onClick={() =>
              void run(() => action("checkin"), tr("Daily reward claimed."))
            }
          >
            {checked ? tr("Claimed ✓") : tr("Claim Daily Reward")}
          </Button>
        </Card>
        {quests
          .filter((q) => q.period !== "daily")
          .map((q) => (
            <Card className="reward-card" key={q.id}>
              <div className="row">
                <h3>{tr(q.title)}</h3>
                <span className="badge pro">
                  {tr("+{gems} Gems", { gems: q.gems })}
                </span>
              </div>
              <p>
                {q.period === "weekly"
                  ? tr(
                      "Complete at least {count} lesson steps this week to collect your chest.",
                      { count: q.target },
                    )
                  : tr(
                      "Finish {count} lessons this month to earn your gem drop.",
                      { count: q.target },
                    )}
              </p>
              <p className="small">
                {tr("Last claimed · {date} · Next reset in {time}", {
                  date: lastClaimed(q.id),
                  time: countdown(q.end, time),
                })}
              </p>
              <Button
                variant="primary"
                disabled={
                  busy || state.claims.includes(q.key) || q.progress < q.target
                }
                onClick={() =>
                  void run(
                    () => action("quest", q.id),
                    tr("Quest reward claimed."),
                  )
                }
              >
                {state.claims.includes(q.key)
                  ? tr("Claimed ✓")
                  : q.period === "weekly"
                    ? tr("Claim Weekly Reward")
                    : tr("Claim Monthly Reward")}
              </Button>
            </Card>
          ))}
      </div>
      {showShop && (
        <>
          <div className="section-title">
            <h2 id="shop">{tr("Rewards Shop")}</h2>
          </div>
          <p className="muted">
            {tr(
              "Earn rewards by learning, or unlock them with gems. Items marked Earn only can't be bought.",
            )}
          </p>
          {shopSections.map(([kind, heading]) => {
            const items = config.shop.filter((item) => item.kind === kind);
            if (!items.length) return null;
            return (
              <section key={kind} className="stack" aria-label={tr(heading)}>
                <h3 className="shop-heading">{tr(heading)}</h3>
                <div className="grid">
                  {items.map((item) => {
                    const have = owned[item.id] ?? 0;
                    const canEquip = equippable.includes(item.kind);
                    const goal = earnProgress(item, stats);
                    const fresh =
                      state.claimed_at?.["earned:" + item.id] &&
                      Date.now() -
                        Date.parse(state.claimed_at["earned:" + item.id]) <
                        7 * 86400000;
                    const equipped =
                      (item.kind === "icon" &&
                        preferences.profileIcon === item.id) ||
                      (item.kind === "banner" &&
                        preferences.banner === item.id) ||
                      (item.kind === "frame" && preferences.frame === item.id);
                    return (
                      <Card
                        key={item.id}
                        className={
                          "reward-card lift" + (have ? " owned" : " locked")
                        }
                      >
                        {item.image ? (
                          <Slot
                            name={"shop_" + item.kind + "_" + item.id}
                            size="320×180"
                            src={item.image}
                          />
                        ) : (
                          (RewardPreview({ item }) ?? (
                            <Slot
                              name={"shop_" + item.kind + "_" + item.id}
                              size="320×180"
                              src=""
                            />
                          ))
                        )}
                        <div className="row path-meta">
                          <span className="tag">{tr(kinds[item.kind])}</span>
                          {fresh ? (
                            <span className="badge free">{tr("New")}</span>
                          ) : isBuyable(item) ? (
                            <span className="badge pro">
                              {tr("{gems} Gems", { gems: item.price })}
                            </span>
                          ) : (
                            <span className="badge">{tr("Earn only")}</span>
                          )}
                        </div>
                        <h3 {...(item.kind === "course" ? inEnglish : {})}>
                          {nameOf(item)}
                        </h3>
                        <p className="small">{tr(item.description)}</p>
                        {item.earn && !have && goal && (
                          <>
                            <p className="small">
                              {earnLabel(item.earn)} ·{" "}
                              {tr("{count} of {total}", {
                                count: goal.value,
                                total: goal.target,
                              })}
                            </p>
                            <Progress
                              value={goal.percent}
                              label={tr("{name} progress", {
                                name: nameOf(item),
                              })}
                            />
                          </>
                        )}
                        {item.kind === "trial" && !id ? (
                          <SignInLink className="button">
                            {tr("Sign in for a trial")}
                          </SignInLink>
                        ) : have && item.kind === "asset" ? (
                          <span className="small">
                            {tr("In your Create studio library ✓")}
                          </span>
                        ) : (
                          <Button
                            disabled={
                              busy ||
                              loading ||
                              equipped ||
                              (!(have && canEquip) &&
                                (!isBuyable(item) || state.gems < item.price))
                            }
                            onClick={() =>
                              void run(
                                () =>
                                  have && canEquip
                                    ? equip(item)
                                    : action("buy", item.id),
                                have && canEquip
                                  ? item.kind === "lesson" ||
                                    item.kind === "course"
                                    ? tr("Opened.")
                                    : tr("{name} equipped.", {
                                        name: nameOf(item),
                                      })
                                  : tr("Reward unlocked."),
                              )
                            }
                          >
                            {equipped
                              ? tr("Equipped ✓")
                              : have && canEquip
                                ? item.kind === "lesson"
                                  ? tr("Open lesson")
                                  : item.kind === "course"
                                    ? tr("Open course")
                                    : tr("Equip")
                                : item.kind === "freeze"
                                  ? tr("Buy freeze · {count} owned", {
                                      count: have,
                                    })
                                  : isBuyable(item)
                                    ? tr("Unlock with {gems} Gems", {
                                        gems: item.price,
                                      })
                                    : tr("Locked · {goal}", {
                                        goal: earnLabel(item.earn!),
                                      })}
                          </Button>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <section className="stack" aria-label={tr("Course badges")}>
            <h3 className="shop-heading" id="course-badges">
              {tr("Course badges")}
            </h3>
            <p className="muted small">
              {tr(
                "Finish every lesson in a course to earn its badge. Badges show on your profile and on the course card.",
              )}
            </p>
            <div className="badge-shelf">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={"badge-tile" + (badge.done ? "" : " locked")}
                >
                  <CourseBadgeIcon badge={badge} />
                  <span className="small" {...inEnglish}>
                    {badge.title}
                  </span>
                  <span className="muted small">
                    {badge.done
                      ? tr("Earned")
                      : tr("{count} of {total}", {
                          count: badge.finished,
                          total: badge.total,
                        })}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
      <Card className="dashboard-stats">
        <h2>{tr("7-day check-in calendar")}</h2>{" "}
        <div className="reward-days">
          {config.rules.check_in.map((amount, i) => (
            <span
              className={checked && (state.streak - 1) % 7 === i ? "today" : ""}
              key={i}
              title={
                i === 6
                  ? tr("Day {day} mystery chest", { day: i + 1 })
                  : tr("Day {day}", { day: i + 1 })
              }
            >
              <small>{i + 1}</small>
              {i === 6 ? <Gift size={14} /> : amount}
            </span>
          ))}
        </div>
      </Card>
      {bonus && (
        <Card className="dashboard-stats">
          <div className="row">
            <h2>{bonus.title}</h2>
            <Button onClick={() => setBonus(undefined)}>{tr("Close")}</Button>
          </div>
          <p {...inEnglish}>{bonus.text}</p>
        </Card>
      )}
      <div className="section-title">
        <h2 id="quests">{tr("Daily Quests")}</h2>
        <span className="muted small">
          {tr("Resets in {time}", {
            time: countdown(boundaries("daily", time).end, time),
          })}
        </span>
      </div>
      <div className="grid">
        {quests
          .filter((q) => q.period === "daily")
          .map((q) => (
            <Card className="reward-card" key={q.id}>
              <h3>{tr(q.title)}</h3>
              <p>
                {tr("{count} of {total}", {
                  count: q.progress,
                  total: q.target,
                })}
              </p>
              <Progress
                value={(100 * q.progress) / q.target}
                label={tr(q.title)}
              />
              <Button
                disabled={
                  busy || q.progress < q.target || state.claims.includes(q.key)
                }
                onClick={() =>
                  void run(
                    () => action("quest", q.id),
                    tr("Quest reward claimed."),
                  )
                }
              >
                {state.claims.includes(q.key)
                  ? tr("Claimed")
                  : tr("Claim {gems} Gems", { gems: q.gems })}
              </Button>
            </Card>
          ))}
      </div>
      <div className="section-title">
        <h2 id="achievements">{tr("Achievements")}</h2>
        <span className="tag">
          {tr("Level {level} · {xp} XP", {
            level: 1 + Math.floor(state.xp / ratio),
            xp: state.xp,
          })}
        </span>
      </div>
      <Progress
        label={tr("Progress to next level")}
        value={(100 * (state.xp % ratio)) / ratio}
      />
      <div className="grid dashboard-stats">
        {config.achievements.map((a) => {
          const achieved =
            events.filter((e) => e.kind === a.kind).length >= a.target;
          return (
            <Card key={a.id}>
              <Trophy className={achieved ? "gold" : "muted"} size={20} />
              <h3>{tr(a.title)}</h3>
              <p>{achieved ? tr("Unlocked") : tr("Locked")}</p>
            </Card>
          );
        })}
      </div>
    </>
  );
}
