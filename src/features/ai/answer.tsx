import { tr } from "../../i18n";
import { Fragment, useState, type ReactNode } from "react";
import { Button } from "../../components/ui";
import { isArabic } from "./arabic";

/** `code` and **bold** inside a line. Everything else stays plain text. */
function inline(text: string): ReactNode[] {
  return text
    .split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g)
    .map((part, index) =>
      part.startsWith("`") && part.length > 2 ? (
        <code key={index}>{part.slice(1, -1)}</code>
      ) : part.startsWith("**") && part.length > 4 ? (
        <strong key={index}>{part.slice(2, -2)}</strong>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    );
}
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState("");
  return (
    <div className="ai-code">
      <div className="row">
        <small>{label || tr("code")}</small>
        <Button
          variant="quiet"
          onClick={() =>
            void navigator.clipboard.writeText(code).then(
              () => setCopied(tr("Copied")),
              () => setCopied(tr("Select the code to copy it")),
            )
          }
        >
          {copied || tr("Copy code")}
        </Button>
      </div>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
/** Shows model text without ever treating it as HTML. */
export function AnswerText({ text }: { text: string }) {
  return (
    // English lessons read from left to right on an Arabic page, and back.
    <div className="ai-text" dir={isArabic(text) ? "rtl" : "ltr"}>
      {text.split(/(```[\s\S]*?(?:```|$))/g).map((part, index) => {
        if (part.startsWith("```")) {
          const [, label, code] =
            /^```([^\n]*)\n?([\s\S]*?)(?:```)?$/.exec(part) ?? [];
          return (
            <CodeBlock key={index} label={label?.trim()} code={code ?? ""} />
          );
        }
        return part.split("\n").map((line, row) => {
          const key = index + "-" + row;
          if (!line.trim()) return null;
          const heading = /^#{1,6}\s+(.*)/.exec(line);
          if (heading)
            return (
              <p key={key}>
                <strong>{inline(heading[1].replace(/\*\*/g, ""))}</strong>
              </p>
            );
          const item = /^(\s*)([-*•]|\d+[.)])\s+(.*)/.exec(line);
          if (item)
            return (
              <p
                key={key}
                className={"ai-item" + (item[1].length > 1 ? " ai-nested" : "")}
              >
                <span aria-hidden={/[-*•]/.test(item[2])}>
                  {/[-*•]/.test(item[2]) ? "•" : item[2]}
                </span>
                <span>{inline(item[3])}</span>
              </p>
            );
          return <p key={key}>{inline(line)}</p>;
        });
      })}
    </div>
  );
}
