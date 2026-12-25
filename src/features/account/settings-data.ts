import type { Feature } from "../admin/feature-settings";
import { appConfig } from "../../app.config";
import { useContent } from "../admin/local-data";
import { assistantRules } from "../ai/settings";
import { defaultPlans, planSettings } from "../pro/plans";
import guideCopy from "../help/guide.strings.json";
export function formatPrice(value: number, currency: string) {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "BHD";
  const digits = new Intl.NumberFormat("en", {
    style: "currency",
    currency: code,
  }).resolvedOptions().maximumFractionDigits;
  return (
    new Intl.NumberFormat("en", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value) +
    " " +
    code
  );
}
export const localSettings = {
  branding: {
    ...appConfig,
    guideImage: "",
    guideEn: guideCopy.en,
    guideAr: guideCopy.ar,
  },
  app: {
    maintenance: false,
    unlockProForEveryone: import.meta.env.VITE_UNLOCK_PRO_TESTING !== "false",
    guideTour: [] as [string, string, string][],
    announcement: "",
    navigation: [] as Feature[],
    minimumVersion: "",
    androidRelease: { version: "", url: "" },
    defaultTheme: "midnight-purple",
  },
  pricing: defaultPlans,
  assistant: assistantRules(),
};
export function useAppSettings() {
  const data = useContent();
  const content = data.data?.content;
  const app = { ...localSettings.app, ...content?.app };
  return {
    ...data,
    data: {
      branding: {
        ...localSettings.branding,
        ...content?.branding,
        name:
          typeof content?.branding?.name === "string" &&
          content.branding.name.trim() &&
          content.branding.name !== "[App Name]"
            ? content.branding.name
            : appConfig.name,
        logo:
          typeof content?.branding?.logo === "string" && content.branding.logo
            ? content.branding.logo
            : appConfig.logo,
        hero:
          typeof content?.branding?.hero === "string" && content.branding.hero
            ? content.branding.hero
            : appConfig.hero,
      },
      app: {
        ...app,
        navigation: Array.isArray(app.navigation)
          ? app.navigation.filter(
              (item) =>
                item &&
                typeof item.route === "string" &&
                typeof item.hidden === "boolean",
            )
          : [],
      },
      pricing: planSettings(content?.pricing),
      assistant: assistantRules(content?.assistant),
    },
  };
}
