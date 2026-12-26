import { useRef } from "react";
import { FileUp } from "lucide-react";
import { Button } from "../../components/ui";
import { tr } from "../../i18n";
import { readScript } from "./project";

/** Chooses one script and hands over its name and text. */
export function ImportScript({
  accept,
  onText,
  onError,
}: {
  accept: readonly string[];
  onText: (text: string, name: string) => void;
  onError: (message: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept.join(",")}
        aria-label={tr("Script file")}
        onChange={(event) => {
          const file = event.target.files?.[0];
          // The same file can be chosen again after a change.
          event.target.value = "";
          if (file)
            void readScript(file).then(
              (text) => onText(text, file.name),
              (error: Error) => onError(error.message),
            );
        }}
      />
      <Button onClick={() => input.current?.click()}>
        <FileUp size={15} aria-hidden /> {tr("Import a script")}
      </Button>
    </>
  );
}
