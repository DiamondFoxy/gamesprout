import { useEffect, useMemo, useState } from "react";

type Match = typeof import("./arabic-match").arabicMatch;
let loaded: Match | undefined;

/** Matches Arabic searches. The word list loads when Arabic is first typed. */
export function useArabicSearch(query: string) {
  const arabic = /\p{Script=Arabic}/u.test(query);
  const [make, setMake] = useState(() => loaded);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!arabic || make || failed) return;
    let current = true;
    import("./arabic-match")
      .then((module) => {
        loaded = module.arabicMatch;
        if (current) setMake(() => module.arabicMatch);
      })
      // The search still finds text exactly as it was typed.
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [arabic, make, failed]);
  const match = useMemo(
    () => (arabic && make ? make(query) : undefined),
    [arabic, make, query],
  );
  return { match, loading: arabic && !make && !failed };
}
