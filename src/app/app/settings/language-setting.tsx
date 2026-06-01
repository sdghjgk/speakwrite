"use client";

import { useLanguage } from "@/components/shared/language-provider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LanguageSetting() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-muted-foreground">
          {lang === "zh" ? "语言" : "Language"}
        </p>
        <p className="text-sm font-medium">
          {lang === "zh" ? "界面语言" : "Interface Language"}
        </p>
      </div>
      <Select value={lang} onValueChange={(v) => setLang(v as "zh" | "en")}>
        <SelectTrigger className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="zh">中文</SelectItem>
          <SelectItem value="en">English</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
