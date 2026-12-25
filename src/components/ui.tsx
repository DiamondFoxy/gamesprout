import { msg, tr } from "../i18n";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Image, Lock } from "lucide-react";
import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { fallbackToWeb, localPicture } from "../lib/picture";
const button = cva("button", {
  variants: {
    variant: { primary: "primary", secondary: "secondary", quiet: "quiet" },
  },
  defaultVariants: { variant: "secondary" },
});
export function Button({
  variant,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet";
}) {
  return (
    <button className={twMerge(button({ variant }), className)} {...props} />
  );
}
export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={"card " + className}>{children}</section>;
}
/** Marks paid content. All of it opens with Student, Plus or Pro. */
export function Badge({ pro }: { pro: boolean }) {
  return (
    <span className={pro ? "badge pro" : "badge free"}>
      {pro ? tr("Plus") : tr("FREE")}
    </span>
  );
}
export function Slot({
  name,
  size,
  src,
  alt,
}: {
  name: string;
  size: string;
  src?: string;
  alt?: string;
}) {
  return src ? (
    <img
      className="slot image"
      loading={
        ["hero_banner", "logo", "user_avatar"].includes(name) ? "eager" : "lazy"
      }
      decoding="async"
      src={localPicture(src)}
      onError={fallbackToWeb(src)}
      alt={
        alt ??
        tr(
          {
            logo: msg("GameSprout logo"),
            hero_banner: msg(
              "A teal game character on platforms with gold coins",
            ),
            user_avatar: msg("Learner avatar"),
          }[name] ?? name.replaceAll("_", " "),
        )
      }
    />
  ) : (
    <div className="slot">
      <Image size={22} aria-hidden />
      <span>
        {name} · {size}
      </span>
    </div>
  );
}
/** Marks lesson content, which is in English, on a page in another language. */
export const inEnglish = { lang: "en", dir: "auto" } as const;

export function Heading({
  title,
  subtitle,
  content = false,
  children,
}: {
  title: string;
  subtitle?: string;
  /** The title, or all of the text, is lesson content in English. */
  content?: boolean | "title";
  children?: ReactNode;
}) {
  const own = content === true ? inEnglish : {};
  return (
    <header className="page-heading">
      <div>
        <h1 {...(content ? inEnglish : {})}>{title}</h1>
        {subtitle && <p {...own}>{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
export function Locked({
  children = tr("Plus or Pro"),
}: {
  children?: ReactNode;
}) {
  return (
    <>
      <Lock size={15} aria-hidden /> {children}
    </>
  );
}
export function Status({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p
      dir="auto"
      role={error ? "alert" : "status"}
      className={error ? "status error" : "status"}
    >
      {/* Messages from the account service arrive as English text. */}
      {typeof children === "string" ? tr(children) : children}
    </p>
  );
}
export function Progress({ value, label }: { value: number; label: string }) {
  return <progress value={Math.min(100, value)} max={100} aria-label={label} />;
}

/** Text without a translation keeps the English reading direction. */
export function PageLanguage({
  translated,
  children,
}: {
  translated: boolean;
  children: ReactNode;
}) {
  return (
    <>
      {!translated && (
        <p className="small muted">
          {tr("This page is in English. Only the main screens are translated.")}
        </p>
      )}
      <div
        className="page-language"
        lang={translated ? undefined : "en"}
        dir={translated ? undefined : "ltr"}
      >
        {children}
      </div>
    </>
  );
}
