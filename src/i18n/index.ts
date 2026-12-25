import { appConfig } from "../app.config";
import { usePreferences } from "../lib/preferences";
import ar from "./ar.json";

/**
 * Interface languages. English text is the key, so the code stays readable and
 * a missing translation shows the English text.
 */
export const languages = {
  en: { name: "English", dir: "ltr", locale: undefined, reviewed: true },
  // Western digits, to match versions, sizes and code.
  ar: {
    name: "العربية",
    dir: "rtl",
    locale: "ar-BH-u-nu-latn",
    reviewed: false,
  },
} as const;
export type Language = keyof typeof languages;
const texts: Record<Language, Record<string, string>> = { en: {}, ar };

export const isLanguage = (code: string): code is Language =>
  Object.hasOwn(languages, code);

export function language(): Language {
  const chosen = usePreferences.getState().preferences.language;
  return chosen === "ar" ? "ar" : "en";
}
/** For components that must change when the language does. */
export const useLanguage = (): Language =>
  usePreferences((state) =>
    state.preferences.language === "ar" ? "ar" : "en",
  );
export const rtl = () => languages[language()].dir === "rtl";
export const locale = () => languages[language()].locale;

/** Marks text in a list for translation; pass it to `tr` where it is shown. */
export const msg = <T extends string>(text: T): T => text;

/**
 * Translates text for the interface. `{name}` is replaced by `values.name`, and
 * `{app}` by the name of the app.
 */
export function tr(
  text: string,
  values?: Record<string, string | number | null | undefined>,
): string {
  const table = texts[language()];
  const found = Object.hasOwn(table, text) ? table[text] : text;
  return found.replace(/\{(\w+)\}/g, (whole, name: string) => {
    let value: string;
    if (values && Object.hasOwn(values, name))
      value = String(values[name] ?? "");
    else if (name === "app") value = appConfig.name;
    else return whole;
    // Keeps names, paths and code in their own order inside Arabic text.
    return rtl() && /[A-Za-z]/.test(value) ? `\u2068${value}\u2069` : value;
  });
}

/** Sets the page language, which also sets the reading direction. */
export function applyLanguage(code: Language) {
  document.documentElement.lang = code;
  document.documentElement.dir = languages[code].dir;
}
