"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";

const speakingParts = [
  {
    part: "Part 1",
    title: "Introduction & Interview",
    description: "Answer general questions about yourself, your home, work, studies, and interests.",
    duration: "4-5 minutes",
    icon: "🎤",
    difficulty: "easy",
  },
  {
    part: "Part 2",
    title: "Individual Long Turn",
    description: "Speak for 1-2 minutes on a given topic with notes.",
    duration: "3-4 minutes",
    icon: "📝",
    difficulty: "medium",
  },
  {
    part: "Part 3",
    title: "Two-Way Discussion",
    description: "Discuss abstract ideas and issues related to Part 2 topic.",
    duration: "4-5 minutes",
    icon: "💬",
    difficulty: "hard",
  },
];

const writingTasks = [
  {
    task: "Task 1",
    title: "Report Writing",
    description: "Describe visual information (charts, graphs, maps, or processes) in your own words.",
    duration: "20 minutes",
    wordCount: 150,
    icon: "📊",
    difficulty: "medium",
    href: "/app/write",
  },
  {
    task: "Task 2",
    title: "Essay Writing",
    description: "Write a discursive essay responding to a point of view, argument, or problem.",
    duration: "40 minutes",
    wordCount: 250,
    icon: "📝",
    difficulty: "hard",
    href: "/app/write",
  },
];

export default function IeltsPage() {
  const { t, lang } = useTranslation();

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">🎓</span>
          <h1 className="text-3xl font-bold">{t("ielts.title")}</h1>
        </div>
        <p className="text-muted-foreground">
          {t("ielts.comprehensive.desc")}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              {t("ielts.speak.sessions")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">&mdash;</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              {t("ielts.write.submissions")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">&mdash;</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              {t("ielts.target.band")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">7.0+</p>
          </CardContent>
        </Card>
      </div>

      {/* Speaking Section */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">🎙️</span>
          <h2 className="text-2xl font-semibold">{t("ielts.speaking")}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {speakingParts.map((part) => (
            <Link key={part.part} href="/app/speak">
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{part.part}</CardTitle>
                      <CardDescription className="text-xs">
                        {part.duration}
                      </CardDescription>
                    </div>
                    <span className="text-2xl">{part.icon}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <h3 className="font-medium mb-1">{part.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {part.description}
                  </p>
                  <Badge
                    className={
                      part.difficulty === "easy"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : part.difficulty === "medium"
                          ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                          : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                    }
                  >
                    {part.difficulty}
                  </Badge>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Writing Section */}
      <section>
        <div className="flex items-center gap-2 mb-6">
          <span className="text-2xl">✍️</span>
          <h2 className="text-2xl font-semibold">{t("ielts.writing")}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Link href="/app/write">
            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">Task 1</CardTitle>
                    <CardDescription className="text-xs">
                      {writingTasks[0].duration} | {writingTasks[0].wordCount} words
                    </CardDescription>
                  </div>
                  <span className="text-2xl">{writingTasks[0].icon}</span>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-medium mb-1">{writingTasks[0].title}</h3>
                <p className="text-sm text-muted-foreground">
                  {writingTasks[0].description}
                </p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/app/write">
            <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">Task 2</CardTitle>
                    <CardDescription className="text-xs">
                      {writingTasks[1].duration} | {writingTasks[1].wordCount} words
                    </CardDescription>
                  </div>
                  <span className="text-2xl">{writingTasks[1].icon}</span>
                </div>
              </CardHeader>
              <CardContent>
                <h3 className="font-medium mb-1">{writingTasks[1].title}</h3>
                <p className="text-sm text-muted-foreground">
                  {writingTasks[1].description}
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      {/* Tips Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800">
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg mb-2">{t("ielts.tips")}</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">&#8226;</span>
              <span>
                <strong>Speaking:</strong> Speak naturally and fluently. Its
                okay to pause and think before answering.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">&#8226;</span>
              <span>
                <strong>Writing Task 1:</strong> Focus on key trends and
                comparisons. Dont describe every single data point.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">&#8226;</span>
              <span>
                <strong>Writing Task 2:</strong> Structure your essay clearly
                with introduction, body paragraphs, and conclusion.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 mt-0.5">&#8226;</span>
              <span>
                Practice regularly and review AI feedback to track your
                progress.
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
