"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const m = months[date.getMonth()];
  const d = date.getDate();
  const y = date.getFullYear();
  const h = date.getHours().toString().padStart(2, "0");
  const min = date.getMinutes().toString().padStart(2, "0");
  return `${m} ${d}, ${y} ${h}:${min}`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (minutes === 0) return `${secs}s`;
  return `${minutes}m ${secs}s`;
}

function ScoreBadge({ score }: { score: number | null | undefined }) {
  if (score == null) return <Badge variant="outline">Pending</Badge>;
  const numScore = Number(score);
  let color = "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
  if (numScore < 60) color = "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  else if (numScore < 80) color = "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
  return <Badge className={color}>{numScore.toFixed(1)}</Badge>;
}

interface SpeakSession {
  id: string;
  title: string;
  createdAt: string;
  status: string;
  topicCategory: string;
  mode: string;
  totalRounds: number;
  duration: number;
  feedback: {
    overallScore: number;
    lexicalScore: number;
    fluencyScore: number;
    grammarScore: number;
    taskAchievement: number;
  } | null;
}

interface WriteSession {
  id: string;
  status: string;
  mode: string;
  wordCount: number;
  timeSpent: number;
  createdAt: string;
  prompt: { title: string } | null;
  feedback: {
    overallScore: number;
    grade: string;
    grammarScore: number;
    vocabularyScore: number;
    coherenceScore: number;
    taskAchievementScore: number;
  } | null;
}

export default function HistoryPage() {
  const { t, lang } = useTranslation();
  const [speakSessions, setSpeakSessions] = useState<SpeakSession[]>([]);
  const [writeSessions, setWriteSessions] = useState<WriteSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [speakRes, writeRes] = await Promise.all([
          fetch("/api/speak/sessions"),
          fetch("/api/write/sessions"),
        ]);
        const speakData = await speakRes.json();
        const writeData = await writeRes.json();

        if (speakData.sessions) setSpeakSessions(speakData.sessions);
        if (writeData.sessions) setWriteSessions(writeData.sessions);
      } catch (err) {
        console.error("Failed to load history:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("history.title")}</h1>
        <p className="text-muted-foreground">
          {lang === "zh" ? "回顾你的口语和写作练习记录" : "Review your past speaking and writing practice sessions."}
        </p>
      </div>

      <Tabs defaultValue="speaking">
        <TabsList>
          <TabsTrigger value="speaking">{t("history.speaking")}</TabsTrigger>
          <TabsTrigger value="writing">{t("history.writing")}</TabsTrigger>
        </TabsList>

        {/* Speaking History */}
        <TabsContent value="speaking">
          <div className="space-y-4">
            {speakSessions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <p className="text-lg mb-2">{t("history.no.speak")}</p>
                  <Link href="/app/speak">
                    <Button variant="outline">{t("history.start.speak")}</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              speakSessions.map((session) => (
                <Card key={session.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">
                          {session.title}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(session.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            session.status === "completed"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {session.status === "completed"
                            ? (lang === "zh" ? "已完成" : "Completed")
                            : (lang === "zh" ? "进行中" : "In Progress")}
                        </Badge>
                        <ScoreBadge
                          score={
                            session.feedback?.overallScore
                              ? Number(session.feedback.overallScore)
                              : null
                          }
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>{lang === "zh" ? "分类: " : "Category: "}{session.topicCategory}</span>
                      <span>{lang === "zh" ? "模式: " : "Mode: "}{session.mode}</span>
                      <span>{lang === "zh" ? "轮次: " : "Rounds: "}{session.totalRounds}</span>
                      <span>{lang === "zh" ? "时长: " : "Duration: "}{formatDuration(session.duration)}</span>
                    </div>
                    {session.feedback && (
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        <span>
                          {t("feedback.lexical")}: {Number(session.feedback.lexicalScore).toFixed(1)}
                        </span>
                        <span>
                          {t("feedback.fluency")}: {Number(session.feedback.fluencyScore).toFixed(1)}
                        </span>
                        <span>
                          {t("feedback.grammar")}: {Number(session.feedback.grammarScore).toFixed(1)}
                        </span>
                        <span>
                          {t("feedback.task")}: {Number(session.feedback.taskAchievement).toFixed(1)}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Writing History */}
        <TabsContent value="writing">
          <div className="space-y-4">
            {writeSessions.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <p className="text-lg mb-2">{t("history.no.write")}</p>
                  <Link href="/app/write">
                    <Button variant="outline">{t("history.start.write")}</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              writeSessions.map((session) => (
                <Card key={session.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">
                          {session.prompt?.title ?? (lang === "zh" ? "自由写作" : "Free Writing")}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(session.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            session.status === "submitted"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {session.status === "submitted"
                            ? (lang === "zh" ? "已提交" : "Submitted")
                            : (lang === "zh" ? "进行中" : "In Progress")}
                        </Badge>
                        <ScoreBadge
                          score={
                            session.feedback?.overallScore
                              ? Number(session.feedback.overallScore)
                              : null
                          }
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>{lang === "zh" ? "模式: " : "Mode: "}{session.mode}</span>
                      <span>{lang === "zh" ? "字数: " : "Words: "}{session.wordCount}</span>
                      <span>
                        {lang === "zh" ? "用时: " : "Time: "}{formatDuration(session.timeSpent)}
                      </span>
                    </div>
                    {session.feedback && (
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        <span>
                          {lang === "zh" ? "等级: " : "Grade: "}<strong>{session.feedback.grade}</strong>
                        </span>
                        <span>
                          {t("feedback.grammar")}: {Number(session.feedback.grammarScore).toFixed(1)}
                        </span>
                        <span>
                          {t("feedback.lexical")}: {Number(session.feedback.vocabularyScore).toFixed(1)}
                        </span>
                        <span>
                          {lang === "zh" ? "连贯性" : "Coherence"}: {Number(session.feedback.coherenceScore).toFixed(1)}
                        </span>
                        <span>
                          {t("feedback.task")}: {Number(session.feedback.taskAchievementScore).toFixed(1)}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
