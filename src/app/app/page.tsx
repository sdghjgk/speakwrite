"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";

interface RecentSpeak {
  id: string;
  title: string;
  score: number | null;
}

interface RecentWrite {
  id: string;
  title: string | null;
  score: number | null;
}

interface DashboardData {
  speakCount: number;
  writeCount: number;
  avgSpeakScore: number;
  avgWriteScore: number;
  recentSpeak: RecentSpeak[];
  recentWrite: RecentWrite[];
}

export default function DashboardPage() {
  const { t, lang } = useTranslation();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/user/dashboard");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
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

  const speakCount = data?.speakCount ?? 0;
  const writeCount = data?.writeCount ?? 0;
  const avgSpeakScore = data?.avgSpeakScore ?? 0;
  const avgWriteScore = data?.avgWriteScore ?? 0;
  const recentSpeak = data?.recentSpeak ?? [];
  const recentWrite = data?.recentWrite ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("dashboard.title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("dashboard.total.practices").replace("{count}", String(speakCount + writeCount))}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("dashboard.speak.count")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{speakCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("dashboard.write.count")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{writeCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("dashboard.speak.avg")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{avgSpeakScore || "—"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">{t("dashboard.write.avg")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{avgWriteScore || "—"}</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/app/speak">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <span className="text-4xl">🎙️</span>
              <div>
                <h3 className="font-semibold text-lg">{t("dashboard.start.speak")}</h3>
                <p className="text-sm text-muted-foreground">{t("dashboard.start.speak.desc")}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/app/write">
          <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
            <CardContent className="p-6 flex items-center gap-4">
              <span className="text-4xl">✍️</span>
              <div>
                <h3 className="font-semibold text-lg">{t("dashboard.start.write")}</h3>
                <p className="text-sm text-muted-foreground">{t("dashboard.start.write.desc")}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("dashboard.recent.speak")}</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSpeak.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>{t("dashboard.no.speak")}</p>
                <Link href="/app/speak">
                  <Button variant="outline" className="mt-2">{t("dashboard.first.speak")}</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentSpeak.map((s) => (
                  <div key={s.id} className="flex justify-between items-center text-sm">
                    <span className="truncate">{s.title}</span>
                    <span className="text-muted-foreground">
                      {s.score != null ? `${s.score}${lang === "zh" ? "分" : ""}` : t("dashboard.pending.score")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("dashboard.recent.write")}</CardTitle>
          </CardHeader>
          <CardContent>
            {recentWrite.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>{t("dashboard.no.write")}</p>
                <Link href="/app/write">
                  <Button variant="outline" className="mt-2">{t("dashboard.first.write")}</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentWrite.map((w) => (
                  <div key={w.id} className="flex justify-between items-center text-sm">
                    <span className="truncate">{w.title ?? t("dashboard.free.writing")}</span>
                    <span className="text-muted-foreground">
                      {w.score != null ? `${w.score}${lang === "zh" ? "分" : ""}` : t("dashboard.pending.review")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
