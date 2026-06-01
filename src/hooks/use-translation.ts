import { useLanguage } from "@/components/shared/language-provider";
import { t as translate, type Language } from "@/config/i18n";

export function useTranslation() {
  const { lang } = useLanguage();
  return {
    t: (key: string) => translate(key, lang),
    lang,
  };
}

// For use in server components (falls back to Chinese)
export function t(lang: Language, key: string) {
  return translate(key, lang);
}

export type { Language };
