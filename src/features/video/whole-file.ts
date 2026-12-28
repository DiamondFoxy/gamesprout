import { isTauri } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";

export type Source = { src: string; type?: string };

/**
 * The installed app can only hand over a file as a whole, not a part of it. A video that
 * is played from there starts again after each jump. So it is loaded completely first,
 * which takes a moment, because it lies on the same device.
 */
export function useWholeFile(sources: Source[]): Source[] {
  const native = isTauri();
  const [loaded, setLoaded] = useState<Source>();
  const { src, type } =
    sources.find(
      ({ type }) =>
        !type || document.createElement("video").canPlayType(type) !== "",
    ) ?? sources[0];
  useEffect(() => {
    if (!native) return;
    const stop = new AbortController();
    let made = "";
    void fetch(src, { signal: stop.signal })
      .then(async (answer) => {
        if (!answer.ok) throw Error("No video");
        const file = await answer.blob();
        if (stop.signal.aborted) return;
        made = URL.createObjectURL(new Blob([file], { type }));
        setLoaded({ src: made, type });
      })
      .catch(() => {
        if (!stop.signal.aborted) setLoaded({ src, type });
      });
    return () => {
      stop.abort();
      if (made) URL.revokeObjectURL(made);
    };
  }, [native, src, type]);
  if (!native) return sources;
  return loaded ? [loaded] : [];
}
