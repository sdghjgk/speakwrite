"use client";

import { useLanguage } from "@/components/shared/language-provider";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  const toggleLang = () => {
    setLang(lang === "zh" ? "en" : "zh");
  };

  return (
    <button
      type="button"
      onClick={toggleLang}
      className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground cursor-pointer"
    >
      <Globe className="h-4 w-4 shrink-0" />
      <span className="flex-1 text-left">{lang === "zh" ? "语言" : "Language"}</span>
      <span className="text-xs font-semibold tracking-wide text-sidebar-ring bg-sidebar-accent/50 px-1.5 py-0.5 rounded">
        {lang === "zh" ? "中" : "EN"}
      </span>
    </button>
  );
}
