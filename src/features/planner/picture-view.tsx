import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { svgAddress, toSvg } from "./picture";
import type { Diagram } from "./model";
import { openDiagram } from "./store";

export function Picture({ diagram, alt }: { diagram: Diagram; alt: string }) {
  const address = useMemo(() => svgAddress(toSvg(diagram)), [diagram]);
  return (
    <img className="plan-picture" src={address} alt={alt} loading="lazy" />
  );
}
/** Shows the editor with this diagram. */
export function useOpen() {
  const [, setParams] = useSearchParams();
  return (diagram: Diagram, starter?: string) => {
    openDiagram(diagram, "new", starter);
    setParams({ tab: "editor" });
    window.scrollTo({ top: 0 });
  };
}
