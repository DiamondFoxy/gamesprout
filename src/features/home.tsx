import { tr } from "../i18n";
import { useRewards } from "./rewards/service";
import { useCourseLock } from "./rewards/earned";
import { SignInLink } from "./account/signin";
import { EditorPhoto } from "./admin/editor-fields";
import { Link } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Flame, Gem, X } from "lucide-react";
import { Badge, Button, Card, Progress, Slot } from "../components/ui";
import { useCatalog } from "./learning/catalog";
import { useGuest, useProgress } from "./learning/progress";
import { PathCard } from "./learning/screens";
import { GlossaryText } from "./learning/terms";
import { canRead, type Role } from "./learning/model";
import { InstructionLines } from "./create/instructions";
const HomeDemo = lazy(() => import("./create/home-demo"));
export function HomeScreen({
  name,
  tagline,
  role = "guest",
  gems = 0,
  streak = 0,
  hero = "",
  avatar = "",
  widgets = [],
}: {
  name: string;
  tagline: string;
  role?: Role;
  gems?: number;
  streak?: number;
  hero?: string;
  avatar?: string;
  widgets?: string[];
}) {
  const quests = useRewards().quests.filter(
    (quest) => quest.period === "daily",
  );
  const { dismissed, dismiss } = useGuest();
  const { activities, last } = useProgress();
  const { data } = useCatalog();
  const locked = useCourseLock();
  const available =
    data?.paths.flatMap((p) =>
      locked(p) ? [] : p.lessons.filter((l) => canRead(role, p.pro || l.pro)),
    ) ?? [];
  const completed = available.filter(
    (l) => activities[l.id + ":complete:0"],
  ).length;
  const percent = available.length
    ? Math.round((100 * completed) / available.length)
    : 0;
  const resume =
    available.find((l) => l.id === last) ??
    available.find((l) => !activities[l.id + ":complete:0"]) ??
    available[0];
  return (
    <>
      <header className="page-heading home-heading">
        <div className="bar">
          <div className="avatar">
            <Slot
              name="user_avatar"
              size="128×128"
              src={avatar || import.meta.env.BASE_URL + "gdl-avatar.svg"}
            />
          </div>
          <div>
            <h1>{tr("Welcome to {name}", { name })}</h1>
            <p>{tr("Build your first game without writing code.")}</p>
            <p>{tagline}</p>
          </div>
        </div>
        <Link className="button primary" to="/paths">
          {tr("Browse Tutorials")}
        </Link>
      </header>

      <Card className="stack mvp-home-demo">
        <h2>{tr("Try it now")}</h2>
        <InstructionLines
          instruction={{
            what: tr(
              "Change the jump height, then make the character jump to see the difference.",
            ),
            where: tr(
              "Home → Try it now. Adjust Try it: change the jump height and press Test jump.",
            ),
            target: "home-demo",
          }}
        />
        <div data-guide-target="home-demo" tabIndex={-1}>
          <Suspense fallback={null}>
            <HomeDemo />
          </Suspense>
        </div>
        <Link className="button primary" to="/create">
          {tr("Create a game")}
        </Link>
        <p>
          <GlossaryText
            text={tr(
              "Connect a Node in the visual editor. Give your Sprite a Collider so the game detects when it touches the ground.",
            )}
            terms={[
              {
                id: "visual-node",
                term: "Node",
                category: tr("Visual scripting"),
                definition: tr(
                  "A block that starts an event, checks a condition, or changes the game. Wires connect nodes in the order they run.",
                ),
                image: "",
              },
              ...data.glossary.map((term) => {
                const diagram = { sprite: "sprite", collider: "collider" }[
                  term.id
                ];
                return diagram && !term.image
                  ? {
                      ...term,
                      image: import.meta.env.BASE_URL + diagram + ".svg",
                    }
                  : term;
              }),
            ]}
          />
        </p>
        <div>
          <Link className="button primary" to="/lesson/unity-2d-starter-path-1">
            {tr("Start this lesson free →")}
          </Link>
        </div>
      </Card>
      <div className="home-hero">
        <EditorPhoto
          target={{ scope: "branding", item: "branding", field: "hero" }}
          name="hero_banner"
          size="1200×600"
          src={hero}
        />
      </div>
      {!widgets.includes("progress") && (
        <div className="dashboard-stats home-stats">
          <Card className="stat">
            <div className="row">
              <h3>{tr("Overall Learning Progress")}</h3>
              <span className="teal">{percent}%</span>
            </div>
            <Progress value={percent} label={tr("Overall learning progress")} />
            <p className="small">
              {tr(
                "Complete lesson steps to earn gems and unlock certificates.",
              )}
            </p>
          </Card>
          <Card className="stat">
            <h2 className="bar">
              <Flame className="red" size={20} />
              {tr("{streak} Day Streak", { streak })}
            </h2>
            <p className="small">
              {tr("Claim daily rewards to keep your streak alive.")}
            </p>
          </Card>
          <Card className="stat">
            <h2 className="bar">
              <Gem className="gold" size={20} />
              {tr("{gems} Gems", { gems })}
            </h2>
            <p className="small">{tr("Spend gems in the Rewards Shop.")}</p>
          </Card>
        </div>
      )}
      {!widgets.includes("continue") && (
        <Card className="resume row">
          <div>
            <div className="bar">
              <span className="tag">{tr("CONTINUE LEARNING")}</span>
              {resume && <Badge pro={resume.pro} />}
            </div>
            <h2 dir="auto">
              {resume
                ? resume.position + ". " + resume.title
                : tr("Choose a learning path")}
            </h2>
            <p dir="auto">
              {data?.paths.find((p) => p.id === resume?.path_id)?.description}
            </p>
          </div>
          <Link
            className="button primary"
            to={resume ? "/lesson/" + resume.id : "/paths"}
          >
            {tr("Resume Lesson")}
          </Link>
        </Card>
      )}
      {!widgets.includes("featured") && (
        <>
          <div className="section-title">
            <h2>{tr("Featured Tutorials")}</h2>
            <Link className="text-link" to="/paths">
              {tr("View all paths")}
            </Link>
          </div>
          <div className="grid">
            {data?.paths.slice(0, 3).map((path) => (
              <PathCard key={path.id} path={path} role={role} featured />
            ))}
          </div>
        </>
      )}
      {role === "guest" && !dismissed && (
        <section className="notice card row">
          <div>
            {tr("Create a free account to save progress on this device.")}{" "}
            <SignInLink className="text-link">
              {tr("Create account")}
            </SignInLink>
          </div>
          <Button
            variant="quiet"
            aria-label={tr("Dismiss account banner")}
            onClick={dismiss}
          >
            <X size={17} />
          </Button>
        </section>
      )}
      {!widgets.includes("quests") && (
        <Card className="dashboard-stats">
          <div className="row">
            <h2>{tr("Today's quests")}</h2>
            <Link className="text-link" to="/rewards">
              {tr("View rewards")}
            </Link>
          </div>
          {quests.length ? (
            quests.map((q) => (
              <div key={q.title}>
                <p>
                  {tr(q.title)} ({q.progress}/{q.target})
                </p>
                <Progress
                  value={(100 * q.progress) / q.target}
                  label={tr(q.title)}
                />
              </div>
            ))
          ) : (
            <p>
              {tr("Complete lessons and knowledge checks to make progress.")}
            </p>
          )}
        </Card>
      )}
    </>
  );
}
