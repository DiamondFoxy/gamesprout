import { useState, type FormEvent } from "react";
import { planName } from "../pro/plans";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { language, locale, msg, tr, useLanguage } from "../../i18n";
import {
  Button,
  Card,
  Heading,
  PageLanguage,
  Slot,
  Status,
  inEnglish,
} from "../../components/ui";
import {
  localAction,
  type AdminEnrollmentStatus,
  type LocalUser,
} from "../account/provider";
import { authNotice, useSession } from "../account/session";
import { PlansEditor } from "./plans-editor";
import { localSettings } from "../account/settings-data";
import { SupportAdmin } from "../help/admin";
import { useLabCatalog } from "../lab/service";
import { localQuestions } from "../knowledge/service";
import { useCatalog } from "../learning/catalog";
import type { Role } from "../learning/model";
import { defaultRewards } from "../rewards/service";
import { FeatureSettings } from "./feature-settings";
import { auditLabel, fieldLabel, sectionLabel } from "./labels";
import { LearningEditor } from "./learning-editor";
import { InlinePhoto, useInlineEditor, type Target } from "./inline";
import { resizePhoto, saveExport, useContent, type Pack } from "./local-data";
import version from "../../../package.json";

const tabs = [
  msg("Dashboard"),
  msg("Users"),
  msg("Content"),
  msg("Glossary"),
  msg("Code Lab"),
  msg("Media Library"),
  msg("Rewards & Shop"),
  msg("Plans & Pricing"),
  msg("Appearance"),
  msg("Support"),
  msg("App Settings"),
] as const;
const roles = ["free", "plus", "pro", "admin"] as const;
type Tab = (typeof tabs)[number];
type RecordFields = Record<string, unknown>;
type Collections = Record<string, RecordFields[]>;
const flat: Record<string, RecordFields> = {
  branding: localSettings.branding,
  defaultTheme: { defaultTheme: localSettings.app.defaultTheme },
  app: localSettings.app,
  rewards: defaultRewards as unknown as RecordFields,
};
const defaults: Record<string, RecordFields> = {
  paths: {
    title: "",
    description: "",
    category: "Unity",
    difficulty: "Beginner",
    pro: false,
    position: 100,
    cover: "",
  },
  lessons: {
    title: "",
    path_id: "",
    description: "",
    pro: false,
    position: 100,
    duration: 12,
    video: "",
    steps: [],
    quiz: { question: "", choices: [], answer: 0 },
  },
  questions: {
    title: "",
    prompt: "",
    type: "multiple_choice",
    choices: [],
    answer: 0,
  },
  glossary: { term: "", category: "Core", definition: "", image: "" },
  exercises: {
    title: "",
    track: "web",
    language: "javascript",
    description: "",
    pro: false,
    starter: "",
    tests: [],
    hints: [],
    solution: "",
  },
};

export function LocalAdmin({
  role,
  configured,
}: {
  role: Role;
  configured: typeof localSettings.app.navigation;
}) {
  const user = useSession((state) => state.user);
  const english = useLanguage() === "en";
  const editor = useInlineEditor();
  const [params, setParams] = useSearchParams();
  const tab =
    tabs.find((name) => name === params.get("section")) ?? "Dashboard";
  if (role !== "admin")
    return (
      <>
        <Heading
          title={tr("Admin")}
          subtitle={tr("Administrator access required.")}
        />
        <Link
          className="button"
          to={
            user?.role === "admin"
              ? "/signin?returnTo=%2Fadmin&adminMode=1"
              : "/signin?tab=admin" + (user ? "&switch=1" : "")
          }
        >
          {tr("Sign in as Admin")}
        </Link>
      </>
    );
  return (
    <div className="admin-workspace">
      <Heading
        title={tr("Admin Panel")}
        subtitle={tr(
          "Manage learning content, accounts, and appearance on this device.",
        )}
      >
        <div className="actions">
          <a className="button" href="#/admin/user-testing">
            {tr("User Testing")}
          </a>
          <Button
            aria-pressed={editor?.preview}
            disabled={!editor?.dirty}
            onClick={editor?.togglePreview}
          >
            {tr("Preview")}
          </Button>
          <Button
            variant="primary"
            disabled={!editor?.dirty}
            onClick={() => void editor?.publish()}
          >
            {tr("Save Changes")}
          </Button>
        </div>
      </Heading>
      <div className="admin-layout">
        <nav className="admin-tabs" aria-label={tr("Admin sections")}>
          {tabs.map((name) => (
            <Button
              key={name}
              aria-pressed={tab === name}
              onClick={() => setParams({ section: name })}
            >
              {tr(name)}
            </Button>
          ))}
        </nav>
        <div className="stack admin-content">
          {tab === "Dashboard" ? (
            <Dashboard />
          ) : tab === "Users" ? (
            <Users />
          ) : tab === "Support" || tab === "Plans & Pricing" ? (
            // These sections are still in English.
            <PageLanguage translated={english}>
              <div className="stack">
                {tab === "Support" ? <SupportAdmin /> : <PlansEditor />}
              </div>
            </PageLanguage>
          ) : (
            <WorkspaceTab key={tab} tab={tab} configured={configured} />
          )}
        </div>
      </div>
    </div>
  );
}
function useCollections(): Collections {
  const catalog = useCatalog().data;
  const exercises = useLabCatalog().data;
  return {
    questions: localQuestions.map((row) => ({ ...row })),
    paths: catalog.paths.map((path) => ({
      id: path.id,
      title: path.title,
      description: path.description,
      category: path.category,
      difficulty: path.difficulty,
      pro: path.pro,
      position: path.position,
      cover: path.cover,
    })),
    lessons: catalog.lessons.map((row) => ({ ...row })),
    glossary: catalog.glossary.map((row) => ({ ...row })),
    exercises: exercises.map((row) => ({ ...row })),
  };
}
function WorkspaceTab({
  tab,
  configured,
}: {
  tab: Tab;
  configured: typeof localSettings.app.navigation;
}) {
  const collections = useCollections();
  const published = useContent(true).data?.content ?? {};
  const editor = useInlineEditor();
  if (!editor) return null;
  const options: Partial<Record<Tab, string[]>> = {
    Content: ["paths", "lessons", "questions"],
    Glossary: ["glossary"],
    "Code Lab": ["exercises"],
    "Rewards & Shop": ["rewards"],
    Appearance: ["branding", "defaultTheme"],
    "App Settings": ["app"],
  };
  return (
    <>
      {tab === "Media Library" ? (
        <Media collections={collections} />
      ) : (
        <DraftEditor sections={options[tab] ?? []} collections={collections} />
      )}
      {tab === "Content" && <LearningEditor kinds={["tutorial", "chapter"]} />}
      {tab === "Glossary" && <LearningEditor kinds={["glossary"]} />}
      {tab === "App Settings" && (
        <>
          <AdminSelfRegistration />
          <FeatureSettings configured={configured} />
          <Card className="stack">
            <h2>{tr("Version and backups")}</h2>
            <p>{tr("App version {version}", { version: version.version })}</p>
            <div className="actions">
              <Link className="button" to="/settings?tab=Account">
                {tr("Account backup and restore")}
              </Link>
              <Button
                onClick={() =>
                  void saveExport(
                    "content",
                    JSON.stringify({ version: 1, content: published }, null, 2),
                  )
                    .then((saved) => {
                      if (saved) authNotice(msg("Content pack exported."));
                    })
                    .catch((error) => authNotice(error.message))
                }
              >
                {tr("Export content pack")}
              </Button>
              <label className="button">
                {tr("Import content pack")}
                <input
                  type="file"
                  accept=".json,application/json"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    void (async () => {
                      if (file.size > 16000000)
                        throw Error(
                          msg("Choose a content pack smaller than 16 MB."),
                        );
                      const pack = JSON.parse(await file.text());
                      if (pack.version !== 1)
                        throw Error(msg("Unsupported content pack."));
                      await editor.replace(pack.content);
                    })().catch((error) => authNotice(error.message));
                  }}
                />
              </label>
            </div>
          </Card>
          <Audit />
        </>
      )}
    </>
  );
}
function AdminSelfRegistration() {
  const cache = useQueryClient();
  const key = ["admin-enrollment"];
  const policy = useQuery({
    queryKey: key,
    networkMode: "always",
    queryFn: () => localAction<AdminEnrollmentStatus>("adminEnrollmentStatus"),
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function change(enabled: boolean) {
    setBusy(true);
    setMessage("");
    try {
      const saved = await localAction<AdminEnrollmentStatus>(
        "adminSelfRegistration",
        { enabled },
      );
      cache.setQueryData(key, saved);
      void cache.invalidateQueries({ queryKey: ["admin-audit"] });
      authNotice(
        saved.enabled
          ? msg("Admin self-registration enabled.")
          : msg("Admin self-registration turned off."),
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="stack">
      <h2>{tr("Admin self-registration")}</h2>
      <label className="bar">
        <input
          type="checkbox"
          role="switch"
          checked={policy.data?.enabled ?? false}
          disabled={busy || !policy.data}
          onChange={(event) => void change(event.target.checked)}
          aria-describedby="admin-enrollment-help"
        />
        {tr("Allow anyone to become admin")}
      </label>
      <p className="muted" id="admin-enrollment-help">
        {policy.data?.enabled
          ? tr(
              "Anyone using this installation can create an admin account or promote their own account.",
            )
          : tr("Only existing admins can add or promote admins.")}
      </p>
      {(message || policy.error) && (
        <Status error>{message || policy.error?.message}</Status>
      )}
    </Card>
  );
}
function DraftEditor({
  sections,
  collections,
}: {
  sections: string[];
  collections: Collections;
}) {
  const editor = useInlineEditor()!;
  const [section, setSection] = useState(sections[0]);
  const [selected, setSelected] = useState("");
  const [fields, setFields] = useState<RecordFields>({});
  const [dragging, setDragging] = useState("");
  const grouped = section in defaults;
  const scope =
    editor.content[section === "defaultTheme" ? "app" : section] ?? {};
  const base = collections[section] ?? [];
  const items = Array.from(
    new Set([...base.map((row) => String(row.id)), ...Object.keys(scope)]),
  ).filter((id) => !(scope[id] as RecordFields | undefined)?._remove);
  const rowFor = (id: string) => ({
    ...defaults[section],
    ...base.find((row) => row.id === id),
    ...(scope[id] as RecordFields),
  });
  items.sort(
    (a, b) =>
      Number(rowFor(a).position ?? 0) - Number(rowFor(b).position ?? 0) ||
      a.localeCompare(b),
  );
  const current = grouped
    ? rowFor(selected)
    : section === "defaultTheme"
      ? { defaultTheme: scope.defaultTheme ?? localSettings.app.defaultTheme }
      : { ...flat[section], ...scope };
  const renderFields = Object.entries(current).filter(
    ([key]) => key !== "id" && key !== "_remove",
  );
  const commit = (pack: Pack) =>
    void editor
      .replace(pack)
      .then(() => authNotice(msg("Draft saved. Use Save Changes to publish.")))
      .catch((error) => authNotice(error.message));
  function save(event: FormEvent) {
    event.preventDefault();
    try {
      if (grouped && !/^[a-z0-9-]{1,140}$/.test(selected))
        throw Error(
          msg(
            "Enter a lowercase record ID using letters, numbers and hyphens.",
          ),
        );
      const values = { ...current };
      for (const [key, input] of Object.entries(fields)) {
        if (typeof current[key] === "number") {
          if (!Number.isFinite(Number(input)) || Number(input) < 0)
            throw Error(
              tr("Enter a valid number for {name}.", { name: fieldLabel(key) }),
            );
          values[key] = Number(input);
        } else if (typeof current[key] === "object")
          values[key] = JSON.parse(String(input));
        else values[key] = input;
      }
      commit({
        ...editor.content,
        [section === "defaultTheme" ? "app" : section]: grouped
          ? { ...scope, [selected]: values }
          : section === "defaultTheme"
            ? { ...scope, ...values }
            : values,
      });
      setFields({});
    } catch (error) {
      authNotice(error instanceof Error ? error.message : String(error));
    }
  }
  function drop(target: string) {
    if (!dragging || dragging === target) return;
    const moved = items.filter((id) => id !== dragging);
    moved.splice(moved.indexOf(target), 0, dragging);
    commit({
      ...editor.content,
      [section]: {
        ...scope,
        ...Object.fromEntries(
          moved.map((id, position) => [
            id,
            { ...rowFor(id), position: position + 1 },
          ]),
        ),
      },
    });
    setDragging("");
  }
  const photoKeys: Record<string, string> = {
    cover: "600×340",
    image: "320×180",
    logo: "240×60",
    icon: "256×256",
    hero: "1200×600",
  };
  return (
    <Card className="stack">
      <h2>
        {sections.length > 1
          ? sections.includes("branding")
            ? tr("Appearance")
            : tr("Learning content")
          : sectionLabel(section)}
      </h2>
      {sections.length > 1 && (
        <div className="actions">
          {sections.map((key) => (
            <Button
              key={key}
              aria-pressed={section === key}
              onClick={() => {
                setSection(key);
                setSelected("");
                setFields({});
              }}
            >
              {sectionLabel(key)}
            </Button>
          ))}
        </div>
      )}
      {grouped && (
        <div className="admin-records" aria-label={tr("Saved items")}>
          {items.map((id) => (
            <Button
              className="quiet"
              key={id}
              aria-pressed={id === selected}
              draggable={section === "paths" || section === "lessons"}
              onDragStart={() => setDragging(id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => drop(id)}
              onClick={() => {
                setSelected(id);
                setFields({});
              }}
            >
              <span {...inEnglish}>
                {String(
                  (rowFor(id) as RecordFields).title ??
                    (rowFor(id) as RecordFields).term ??
                    id,
                ) || id}
              </span>
            </Button>
          ))}
        </div>
      )}
      <form key={section + selected} className="stack" onSubmit={save}>
        {grouped && (
          <label className="field">
            {tr("Record ID")}
            <input
              value={selected}
              pattern="[a-z0-9-]{1,140}"
              required
              onChange={(event) => {
                setSelected(event.target.value);
                setFields({});
              }}
            />
          </label>
        )}
        {renderFields.map(([key, value]) => {
          const fieldName = fieldLabel(key);
          const onChange = (value: unknown) =>
            setFields((old) => ({ ...old, [key]: value }));
          if (photoKeys[key] && (!grouped || selected))
            return (
              <div key={key} className="row">
                <span>{fieldName}</span>
                <InlinePhoto
                  target={{
                    scope: section,
                    item: grouped ? selected : section,
                    field: key,
                  }}
                  size={photoKeys[key]}
                />
              </div>
            );
          if (typeof value === "boolean")
            return (
              <label key={key} className="bar">
                <input
                  type="checkbox"
                  checked={Boolean(fields[key] ?? value)}
                  onChange={(event) => onChange(event.target.checked)}
                />{" "}
                {key === "pro"
                  ? tr("Paid only (Plus and Pro)")
                  : key === "unlockProForEveryone"
                    ? tr("Unlock Pro for everyone (testing)")
                    : fieldName}
              </label>
            );
          const multiline =
            typeof value === "object" ||
            [
              "description",
              "definition",
              "starter",
              "solution",
              "text",
            ].includes(key);
          const text = String(
            fields[key] ??
              (typeof value === "object"
                ? JSON.stringify(value, null, 2)
                : (value ?? "")),
          );
          return (
            <label key={key} className="field">
              {fieldName}
              {multiline ? (
                <textarea
                  rows={typeof value === "object" ? 5 : 3}
                  dir={
                    typeof value === "object" ||
                    ["starter", "solution"].includes(key)
                      ? "ltr"
                      : undefined
                  }
                  value={text}
                  onChange={(event) => onChange(event.target.value)}
                />
              ) : (
                <input
                  type={typeof value === "number" ? "number" : "text"}
                  value={text}
                  onChange={(event) => onChange(event.target.value)}
                />
              )}
            </label>
          );
        })}
        <div className="actions">
          <Button variant="primary">{tr("Save draft")}</Button>
          {grouped && items.includes(selected) && (
            <Button
              type="button"
              onClick={() => {
                if (window.confirm(tr("Remove this record when published?"))) {
                  commit({
                    ...editor.content,
                    [section]: { ...scope, [selected]: { _remove: true } },
                  });
                  setSelected("");
                  setFields({});
                }
              }}
            >
              {tr("Remove")}
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
function Media({ collections }: { collections: Collections }) {
  const editor = useInlineEditor()!;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const rewards = { ...defaultRewards, ...editor.content.rewards };
  const slots: {
    target: Target;
    size: string;
    label: string;
    source: string;
  }[] = [
    ...["logo", "icon", "hero"].map((field, index) => ({
      target: { scope: "branding", item: "branding", field },
      size: ["240×60", "256×256", "1200×600"][index],
      label: sectionLabel("branding") + " · " + fieldLabel(field),
      source: String(
        editor.content.branding?.[field] ?? flat.branding[field] ?? "",
      ),
    })),
    ...["paths", "glossary", "lessons"].flatMap((scope) =>
      collections[scope].flatMap((row) => {
        const item = String(row.id);
        const label = String(row.title ?? row.term);
        const patch = editor.content[scope]?.[item] as RecordFields | undefined;
        if (scope === "lessons")
          return (row.steps as { image: string; title: string }[]).map(
            (step, index) => ({
              target: { scope, item, field: "steps/" + index + "/image" },
              size: "720×405",
              label: label + " · " + step.title,
              source: String(
                patch?.["steps/" + index + "/image"] ?? step.image,
              ),
            }),
          );
        const field = scope === "paths" ? "cover" : "image";
        return [
          {
            target: { scope, item, field },
            size: scope === "paths" ? "600×340" : "320×180",
            label,
            source: String(patch?.[field] ?? row[field] ?? ""),
          },
        ];
      }),
    ),
  ];
  const filtered = slots.filter((slot) =>
    slot.label.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <Card className="stack">
      <h2>{tr("Media Library")}</h2>
      <label className="field">
        {tr("Search image slots")}
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
        />
      </label>
      {filtered.length === 0 && (
        <Status>{tr("No matching image slots.")}</Status>
      )}
      <div className="grid">
        {filtered
          .slice(page * 12, page * 12 + 12)
          .map(({ target, size, label, source }) => (
            <Card key={JSON.stringify(target)} className="stack">
              <Slot name={target.field} size={size} src={source} />
              <h3
                dir="auto"
                lang={target.scope === "branding" ? undefined : "en"}
              >
                {label}
              </h3>
              <span className="muted small">
                <bdi dir="ltr">{size}</bdi>
              </span>
              <div className="actions">
                <InlinePhoto target={target} size={size} />
                <Button
                  disabled={!source}
                  onClick={() =>
                    void editor
                      .save(target, "")
                      .catch((error) => authNotice(error.message))
                  }
                >
                  {tr("Delete image")}
                </Button>
              </div>
            </Card>
          ))}
      </div>
      <div className="actions">
        <Button disabled={page === 0} onClick={() => setPage(page - 1)}>
          {tr("Previous")}
        </Button>
        <span>{tr("{count} image slots", { count: filtered.length })}</span>
        <Button
          disabled={(page + 1) * 12 >= filtered.length}
          onClick={() => setPage(page + 1)}
        >
          {tr("Next")}
        </Button>
      </div>
      <h3>{tr("Rewards Shop images")}</h3>
      <div className="grid">
        {(Array.isArray(rewards.shop) ? rewards.shop : [])
          .filter((item) =>
            item.title.toLowerCase().includes(search.toLowerCase()),
          )
          .map((item) => {
            const update = (image: string) =>
              editor.replace({
                ...editor.content,
                rewards: {
                  ...rewards,
                  shop: rewards.shop.map((row) =>
                    row.id === item.id ? { ...row, image } : row,
                  ),
                },
              });
            return (
              <Card className="stack" key={item.id}>
                <Slot
                  name={"shop_" + item.id}
                  size="320×180"
                  src={item.image}
                />
                <h3 {...inEnglish}>{item.title}</h3>
                <label className="button">
                  {tr("Replace image")}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      if (file)
                        void resizePhoto(file, "320×180")
                          .then(update)
                          .catch((error) => authNotice(error.message));
                    }}
                  />
                </label>
                <Button
                  disabled={!item.image}
                  onClick={() =>
                    void update("").catch((error) => authNotice(error.message))
                  }
                >
                  {tr("Delete image")}
                </Button>
              </Card>
            );
          })}
      </div>
    </Card>
  );
}
type AdminUser = LocalUser & {
  progress: number;
  last_login: number | null;
  locked: boolean;
};
function Users() {
  const owner = useSession((state) => state.user?.id);
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-local-users", owner],
    queryFn: () => localAction<AdminUser[]>("adminUsers"),
    networkMode: "always",
  });
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [selected, setSelected] = useState<AdminUser | null>();
  const [credentials, setCredentials] = useState<{
    temporary?: string;
    recoveryCode?: string;
  }>();
  const [busy, setBusy] = useState(false);
  const users = (query.data ?? []).filter(
    (user) =>
      (!role || user.role === role) &&
      (user.name + " " + user.email)
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  async function run(action: string, data: RecordFields) {
    setBusy(true);
    setCredentials(undefined);
    try {
      const result = await localAction<typeof credentials>(action, data);
      setCredentials(result?.recoveryCode ? result : undefined);
      setSelected(undefined);
      await cache.invalidateQueries({ queryKey: ["admin-local-users"] });
      void cache.invalidateQueries({ queryKey: ["admin-stats"] });
      authNotice(msg("Account change saved."));
    } catch (error) {
      authNotice(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="stack">
      <div className="row">
        <h2>{tr("Users")}</h2>
        <Button variant="primary" onClick={() => setSelected(null)}>
          {tr("Add user")}
        </Button>
      </div>
      <div className="actions">
        <input
          type="search"
          aria-label={tr("Search users")}
          placeholder={tr("Name or email")}
          dir={search ? "auto" : undefined}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          aria-label={tr("Filter by role")}
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="">{tr("All roles")}</option>
          {roles.map((value) => (
            <option key={value} value={value}>
              {tr(planName(value))}
            </option>
          ))}
        </select>
      </div>
      {selected !== undefined && (
        <form
          className="stack"
          key={selected?.id ?? "new"}
          onSubmit={(event) => {
            event.preventDefault();
            void run(selected ? "adminEdit" : "adminCreate", {
              ...Object.fromEntries(new FormData(event.currentTarget)),
              id: selected?.id,
            });
          }}
        >
          <h3>{selected ? tr("Edit user") : tr("Add user")}</h3>
          <label className="field">
            {tr("Name")}
            <input
              name="name"
              dir="auto"
              required
              maxLength={100}
              defaultValue={selected?.name}
            />
          </label>
          <label className="field">
            {tr("Email or username")}
            <input
              name="email"
              dir="auto"
              required
              maxLength={254}
              defaultValue={selected?.email}
            />
          </label>
          {!selected && (
            <label className="field">
              {tr("Password")}
              <input
                name="password"
                type="password"
                minLength={8}
                maxLength={1024}
                autoComplete="new-password"
                required
              />
            </label>
          )}
          {!selected && (
            <label className="field">
              {tr("Role")}
              <select name="role">
                {roles.map((value) => (
                  <option key={value} value={value}>
                    {tr(planName(value))}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="actions">
            <Button disabled={busy} variant="primary">
              {tr("Save user")}
            </Button>
            <Button type="button" onClick={() => setSelected(undefined)}>
              {tr("Cancel")}
            </Button>
          </div>
        </form>
      )}
      {credentials && (
        <Status>
          {credentials.temporary && (
            <>
              {tr("Temporary password")}{" "}
              <code className="selectable">{credentials.temporary}</code> ·{" "}
            </>
          )}
          {tr("Recovery code")}{" "}
          <code className="selectable">{credentials.recoveryCode}</code>
        </Status>
      )}
      {query.error && <Status error>{query.error.message}</Status>}
      <div className="admin-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              {[
                tr("User"),
                tr("Email"),
                tr("Role"),
                tr("Plan"),
                tr("Last sign-in"),
                tr("Lessons completed"),
                tr("Actions"),
              ].map((title) => (
                <th scope="col" key={title}>
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  {user.avatar && (
                    <img
                      src={user.avatar}
                      alt=""
                      loading="lazy"
                      className="local-avatar"
                    />
                  )}
                  <bdi dir="auto">{user.name}</bdi>
                  {user.locked && " (" + tr("Locked") + ")"}
                </td>
                <td>
                  <bdi dir="auto">{user.email}</bdi>
                </td>
                <td>
                  <select
                    value={user.role}
                    aria-label={tr("Role for {name}", { name: user.email })}
                    disabled={busy || owner === user.id}
                    onChange={(event) =>
                      void run("adminRole", {
                        id: user.id,
                        role: event.target.value,
                      })
                    }
                  >
                    {roles.map((value) => (
                      <option key={value} value={value}>
                        {tr(planName(value))}
                      </option>
                    ))}
                  </select>
                </td>
                <td>{tr(planName(user.role))}</td>
                <td>
                  {user.last_login
                    ? new Date(user.last_login * 1000).toLocaleString(locale())
                    : tr("Never")}
                </td>
                <td>{user.progress}</td>
                <td>
                  <div className="actions">
                    <Button disabled={busy} onClick={() => setSelected(user)}>
                      {tr("Edit")}
                    </Button>
                    <Button
                      disabled={busy || user.id === owner}
                      onClick={() => {
                        if (
                          window.confirm(
                            tr("Issue a temporary password for {name}?", {
                              name: user.name,
                            }),
                          )
                        )
                          void run("adminReset", { id: user.id });
                      }}
                    >
                      {tr("Reset password")}
                    </Button>
                    <Button
                      disabled={busy || user.id === owner}
                      onClick={() =>
                        void run("adminLock", {
                          id: user.id,
                          locked: !user.locked,
                        })
                      }
                    >
                      {user.locked ? tr("Unlock user") : tr("Lock user")}
                    </Button>
                    <Button
                      disabled={busy || user.id === owner}
                      onClick={() => {
                        if (
                          window.confirm(
                            tr("Delete {name} and their local progress?", {
                              name: user.name,
                            }),
                          )
                        )
                          void run("adminDelete", { id: user.id });
                      }}
                    >
                      {tr("Delete")}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!query.isPending && !users.length && (
        <Status>{tr("No users match.")}</Status>
      )}
    </Card>
  );
}
function Dashboard() {
  const query = useQuery({
    queryKey: ["admin-stats"],
    networkMode: "always",
    queryFn: () =>
      localAction<{
        users: number;
        pro: number;
        today: number;
        gems: number;
        days: Record<string, number>;
        lessons: Record<string, number>;
      }>("adminStats"),
  });
  const catalog = useCatalog().data;
  if (query.error) return <Status error>{query.error.message}</Status>;
  if (!query.data) return <Status>{tr("Loading dashboard…")}</Status>;
  const { users, pro, today, gems, days, lessons } = query.data;
  const totals = catalog.paths.map(
    (path) =>
      [
        path.title,
        path.lessons.reduce(
          (total, lesson) => total + (lessons[lesson.id] ?? 0),
          0,
        ),
      ] as const,
  );
  return (
    <>
      <div className="admin-stats">
        {[
          [tr("Users"), users] as const,
          [tr("Pro users"), pro] as const,
          [tr("Lessons completed today"), today] as const,
          [tr("Gems earned"), gems] as const,
        ].map(([label, value]) => (
          <Card key={label}>
            <h3>{label}</h3>
            <strong>{value.toLocaleString(locale())}</strong>
          </Card>
        ))}
      </div>
      <div className="split">
        <Chart
          title={tr("Daily activity")}
          data={Object.entries(days)
            .slice(-14)
            .map(([day, count]) => [dayName(day), count] as const)}
        />
        <Chart title={tr("Completions per path")} data={totals} english />
      </div>
    </>
  );
}
/** English keeps the short form, such as 2026-12-25. */
function dayName(day: string) {
  if (day === "Unknown") return tr("Unknown");
  if (language() === "en") return day;
  return new Date(day + "T00:00:00Z").toLocaleDateString(locale(), {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}
function Chart({
  title,
  data,
  english = false,
}: {
  title: string;
  english?: boolean;
  data: ReadonlyArray<readonly [string, number]>;
}) {
  const max = Math.max(1, ...data.map(([, value]) => value));
  return (
    <Card className="stack">
      <h2>{title}</h2>
      {!data.length && (
        <p className="muted">{tr("No completions recorded yet.")}</p>
      )}
      {data.map(([label, value]) => (
        <div key={label} className="admin-chart-line">
          <span {...(english ? inEnglish : {})}>{label}</span>
          <meter min={0} max={max} value={value} aria-label={label} />
          <strong>{value}</strong>
        </div>
      ))}
    </Card>
  );
}
function Audit() {
  const query = useQuery({
    queryKey: ["admin-audit"],
    queryFn: () =>
      localAction<
        {
          id: number;
          actor: string;
          action: string;
          subject: string;
          at: number;
        }[]
      >("adminAudit"),
    networkMode: "always",
    staleTime: 0,
  });
  return (
    <Card className="stack">
      <h2>{tr("Admin audit log")}</h2>
      {query.error && <Status error>{query.error.message}</Status>}
      <div className="admin-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{tr("When")}</th>
              <th>{tr("Who")}</th>
              <th>{tr("Action")}</th>
              <th>{tr("Subject")}</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.map((row) => (
              <tr key={row.id}>
                <td>{new Date(row.at * 1000).toLocaleString(locale())}</td>
                <td>
                  <bdi dir="auto">{row.actor}</bdi>
                </td>
                <td>{auditLabel(row.action)}</td>
                <td>
                  <bdi dir="auto">{auditLabel(row.subject)}</bdi>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
