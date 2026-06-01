"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";

const categoryLabels: Record<string, string> = {
  ielts_task1: "IELTS Task 1",
  ielts_task2: "IELTS Task 2",
  cet: "CET",
  daily: "Daily Writing",
};

const difficultyColors: Record<string, string> = {
  easy: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  hard: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

interface Prompt {
  id: string;
  title: string;
  content: string;
  category: string;
  difficulty: string;
  wordLimit: number;
  timeLimit: number;
  tags: string[];
  [key: string]: unknown;
}

export default function WritePage() {
  const { t, lang } = useTranslation();
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [writeCount, setWriteCount] = useState(0);
  const [writeLimit, setWriteLimit] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [promptsRes, usageRes] = await Promise.all([
          fetch("/api/write/prompts"),
          fetch("/api/user/usage"),
        ]);
        const promptsData = await promptsRes.json();
        const usageData = await usageRes.json();

        if (promptsData.prompts) setPrompts(promptsData.prompts);
        if (usageData.usage) {
          setWriteCount(usageData.usage.writeCount ?? 0);
          setWriteLimit(usageData.usage.writeLimit ?? 1);
        }
      } catch (err) {
        console.error("Failed to load prompts:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const remaining = Math.max(0, writeLimit - writeCount);

  const grouped = prompts.reduce<Record<string, Prompt[]>>((acc, prompt) => {
    if (!acc[prompt.category]) acc[prompt.category] = [];
    acc[prompt.category].push(prompt);
    return acc;
  }, {});

  const categories = Object.keys(grouped).sort();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("write.page.title")}</h1>
          <p className="text-muted-foreground">
            {t("write.page.desc")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">{t("speak.remaining")}</p>
          <p className="text-lg font-semibold">
            {remaining} / {writeLimit === Infinity ? "∞" : writeLimit}
          </p>
        </div>
      </div>

      {/* Free writing card */}
      <Link href="/app/write/free">
        <Card className="hover:shadow-md transition-shadow cursor-pointer border-dashed border-2">
          <CardContent className="p-6 flex items-center gap-4">
            <span className="text-3xl">✍️</span>
            <div>
              <h3 className="font-semibold text-lg">{t("write.free")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("write.free.desc")}
              </p>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* No remaining warning */}
      {remaining === 0 && (
        <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4 text-sm text-amber-800 dark:text-amber-200">
          {t("write.limit.warning")}{" "}
          <Link href="/pricing" className="underline font-medium">
            {t("speak.upgrade")}
          </Link>
          .
        </div>
      )}

      {/* Prompts by Category */}
      {categories.map((category) => (
        <section key={category}>
          <h2 className="text-xl font-semibold mb-4">
            {categoryLabels[category] || category}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {grouped[category].map((prompt) => (
              <Link key={prompt.id} href={`/app/write/${prompt.id}`}>
                <Card
                  className={`h-full hover:shadow-md transition-shadow cursor-pointer ${
                    remaining === 0 ? "opacity-50 pointer-events-none" : ""
                  }`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-base">{prompt.title}</CardTitle>
                      <Badge
                        className={`${
                          difficultyColors[prompt.difficulty] ||
                          "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {prompt.difficulty}
                      </Badge>
                    </div>
                    {prompt.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {prompt.tags.map((tag: string) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm line-clamp-2 mb-2">
                      {prompt.content}
                    </CardDescription>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                      <span>{t("write.word.limit")}: {prompt.wordLimit} {t("write.time.minutes").trim()}</span>
                      <span>{t("write.timed")}: {prompt.timeLimit} {t("write.time.minutes").trim()}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {categories.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">{t("write.no.prompts")}</p>
        </div>
      )}
    </div>
  );
}
