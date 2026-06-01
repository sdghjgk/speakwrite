"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";

const examGroupLabels: Record<string, { labelKey: string; icon: string }> = {
  ielts: { labelKey: "exam.ielts", icon: "🎓" },
  toefl: { labelKey: "exam.toefl", icon: "🌎" },
};

const partLabels: Record<string, string> = {
  part1: "Part 1 - Introduction & Interview",
  part2: "Part 2 - Long Turn",
  part3: "Part 3 - Discussion",
  task1: "Task 1 - Independent Speaking",
};

const difficultyColors: Record<string, string> = {
  easy: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  hard: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const examTypeColors: Record<string, string> = {
  ielts: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  toefl: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
};

function formatTime(seconds: number): string {
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}min`;
  }
  return `${seconds}s`;
}

interface Topic {
  id: string;
  title: string;
  description: string | null;
  category: string;
  examType: string | null;
  examPart: string | null;
  icon: string | null;
  difficulty: string;
  content: string | null;
  prepTime: number;
  speakTime: number;
  [key: string]: unknown;
}

export default function SpeakPage() {
  const { t, lang } = useTranslation();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [remaining, setRemaining] = useState(0);
  const [speakLimit, setSpeakLimit] = useState(8);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [topicsRes, usageRes] = await Promise.all([
          fetch("/api/speak/topics"),
          fetch("/api/user/usage"),
        ]);
        const topicsData = await topicsRes.json();
        const usageData = await usageRes.json();

        if (topicsData.topics) setTopics(topicsData.topics);
        if (usageData.usage) {
          setRemaining(usageData.usage.speakCount ?? 0);
          setSpeakLimit(usageData.usage.speakLimit ?? 8);
        }
      } catch (err) {
        console.error("Failed to load topics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const remainingFree = Math.max(0, speakLimit - remaining);

  // Group by exam type then part
  const grouped = topics.reduce<
    Record<string, { label: string; icon: string; parts: Record<string, Topic[]> }>
  >((acc, topic) => {
    const examType = topic.examType || "general";
    const examPart = topic.examPart || "general";
    if (!acc[examType]) {
      const groupLabel = examGroupLabels[examType];
      acc[examType] = {
        label: groupLabel ? t(groupLabel.labelKey) : (lang === "zh" ? "日常练习" : "General Practice"),
        icon: groupLabel?.icon || "🗣️",
        parts: {},
      };
    }
    if (!acc[examType].parts[examPart]) {
      acc[examType].parts[examPart] = [];
    }
    acc[examType].parts[examPart].push(topic);
    return acc;
  }, {});

  const examTypes = Object.keys(grouped);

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
          <h1 className="text-2xl font-bold">{t("speak.page.title")}</h1>
          <p className="text-muted-foreground">
            {t("speak.page.desc")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">
            {t("speak.remaining")}
          </p>
          <p className="text-lg font-semibold">
            {remainingFree} / {speakLimit}
          </p>
        </div>
      </div>

      {/* No remaining warning */}
      {remainingFree === 0 && (
        <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4 text-sm text-amber-800 dark:text-amber-200">
          {t("speak.limit.warning")}{" "}
          <Link href="/pricing" className="underline font-medium">
            {t("speak.upgrade")}
          </Link>
          .
        </div>
      )}

      {/* Topics by Exam Type */}
      {examTypes.map((examType) => (
        <section key={examType}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">{grouped[examType].icon}</span>
            <h2 className="text-xl font-semibold">
              {grouped[examType].label}
            </h2>
            <Badge
              className={`${
                examTypeColors[examType] || "bg-gray-100 text-gray-800"
              } ml-2`}
            >
              {examType.toUpperCase()}
            </Badge>
          </div>

          {Object.entries(grouped[examType].parts).map(([examPart, partTopics]) => (
            <div key={examPart} className="mb-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-3 ml-1">
                {partLabels[examPart] || examPart}
              </h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {partTopics.map((topic) => (
                  <Link key={topic.id} href={`/app/speak/${topic.id}`}>
                    <Card
                      className={`h-full hover:shadow-md transition-shadow cursor-pointer ${
                        remainingFree === 0 ? "opacity-50 pointer-events-none" : ""
                      }`}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-base">
                            {topic.icon && <span className="mr-2">{topic.icon}</span>}
                            {topic.title}
                          </CardTitle>
                          <Badge
                            className={`${
                              difficultyColors[topic.difficulty] ||
                              "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {topic.difficulty}
                          </Badge>
                        </div>
                        {topic.description && (
                          <CardDescription className="text-sm">
                            {topic.description}
                          </CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {topic.prepTime > 0 && (
                            <span className="flex items-center gap-1">
                              <span>⏱️</span> {t("speak.prep")}{formatTime(topic.prepTime)}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <span>🎤</span> {t("speak.speak")}{formatTime(topic.speakTime)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}

      {examTypes.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">{t("speak.no.topics")}</p>
        </div>
      )}
    </div>
  );
}
