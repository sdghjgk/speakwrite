"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Clock, FileText, Send, Timer, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import type { WritingPrompt, WriteFeedback } from "@/types";
import { useTranslation } from "@/hooks/use-translation";

interface WriteEditorClientProps {
  prompt: WritingPrompt | null;
  userId: string;
  mode: string;
}

export function WriteEditorClient({
  prompt,
  userId,
  mode,
}: WriteEditorClientProps) {
  const router = useRouter();
  const { t, lang } = useTranslation();
  const [content, setContent] = useState("");
  const [timeLeft, setTimeLeft] = useState(prompt?.timeLimit ?? 40);
  const [isTimed, setIsTimed] = useState(mode === "timed");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<WriteFeedback | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const wordCount = content
    ? content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  // Timer
  useEffect(() => {
    if (!isTimed || timeLeft <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 60000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimed, timeLeft]);

  // Prevent paste
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    toast.error(t("write.no.paste"));
  };

  const formatTime = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  // Create writing session
  const createSession = async () => {
    const res = await fetch("/api/write/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        promptId: prompt?.id || null,
        mode: isTimed ? "timed" : "free",
      }),
    });

    if (res.status === 429) {
      toast.error(t("write.limit.warning"));
      return null;
    }

    const data = await res.json();
    return data.session.id;
  };

  // Submit essay
  const handleSubmit = useCallback(async () => {
    if (!content.trim() || isSubmitting) return;
    if (wordCount < 10) {
      toast.error(t("write.too.short"));
      return;
    }

    setIsSubmitting(true);

    try {
      let sid = sessionId;
      if (!sid) {
        sid = await createSession();
        if (!sid) {
          setIsSubmitting(false);
          return;
        }
        setSessionId(sid);
      }

      const res = await fetch(`/api/write/sessions/${sid}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error(t("write.submit.fail"));

      const data = await res.json();
      setFeedback(data.feedback);
      toast.success(t("write.complete"));
      router.refresh();
    } catch {
      toast.error(t("write.submit.fail"));
    } finally {
      setIsSubmitting(false);
    }
  }, [content, isSubmitting, sessionId, wordCount, router, t]);

  // Show feedback
  if (feedback) {
    const scoreLabels = [
      { key: "write.grammar.accuracy", score: feedback.grammarScore },
      { key: "write.vocabulary.richness", score: feedback.vocabularyScore },
      { key: "write.coherence", score: feedback.coherenceScore },
      { key: "write.task.achievement", score: feedback.taskAchievementScore },
    ];

    return (
      <div className="max-w-5xl mx-auto w-full space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              {t("write.score.title").replace("{score}", String(feedback.overallScore))}
              <Badge className="ml-2" variant={
                feedback.grade === "A" ? "default" :
                feedback.grade === "B" ? "secondary" :
                feedback.grade === "C" ? "outline" : "destructive"
              }>
                {feedback.grade}{t("write.score.level")}
              </Badge>
            </CardTitle>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {scoreLabels.map((d) => (
            <Card key={d.key}>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold">{d.score}</p>
                <p className="text-xs text-muted-foreground">{t(d.key)}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {feedback.summary && (
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-2">{t("write.summary")}</h3>
              <p className="text-sm text-muted-foreground">{feedback.summary}</p>
            </CardContent>
          </Card>
        )}

        {feedback.annotations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("write.sentence.corrections")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {feedback.annotations.map((a, i) => (
                <div key={i} className="text-sm border-l-2 pl-3 border-primary">
                  <p className="text-muted-foreground line-through">{a.sentence}</p>
                  <p className="text-green-600 dark:text-green-400">{a.correction}</p>
                  <p className="text-xs text-muted-foreground mt-1">{a.explanation}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {feedback.suggestions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("feedback.suggestions")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                {feedback.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {feedback.sampleEssay && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t("write.sample.essay")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted rounded-lg p-4 text-sm whitespace-pre-wrap">
                {feedback.sampleEssay}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={() => { setFeedback(null); setContent(""); setSessionId(null); }}>
            {t("write.again")}
          </Button>
          <Button onClick={() => router.push("/app/history")}>
            {t("write.view.history")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-5xl mx-auto w-full">
      {/* Prompt Info */}
      {prompt ? (
        <Card className="mb-4 shrink-0">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{prompt.title}</CardTitle>
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline">{prompt.category}</Badge>
                  <Badge>{prompt.difficulty}</Badge>
                  {prompt.tags?.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  {t("write.word.limit")}: {prompt.wordLimit}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {prompt.timeLimit}{t("write.time.minutes")}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="bg-muted rounded-lg p-4 text-sm">
              {prompt.content}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-4 shrink-0">
          <CardHeader>
            <CardTitle className="text-lg">{t("write.free.title")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">
              {t("write.free.desc")}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Editor */}
      <div className="flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {prompt && (
              <Button
                variant={isTimed ? "default" : "outline"}
                size="sm"
                onClick={() => setIsTimed(!isTimed)}
                className="text-xs"
              >
                <Timer className="h-3 w-3 mr-1" />
                {isTimed
                  ? t("write.timed.label").replace("{time}", formatTime(timeLeft))
                  : t("write.untimed")}
              </Button>
            )}
            {isTimed && timeLeft === 0 && (
              <span className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3 w-3" />
                {t("write.time.up")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{t("write.word.count").replace("{count}", String(wordCount))}</span>
            {prompt && <span>{t("write.word.target").replace("{limit}", String(prompt.wordLimit))}</span>}
          </div>
        </div>

        <div className="flex-1 border rounded-lg bg-background">
          <textarea
            className="w-full h-full resize-none bg-transparent outline-none p-4 text-sm leading-relaxed"
            placeholder={
              prompt
                ? t("write.free.placeholder.prompt")
                : t("write.free.placeholder.free")
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onPaste={handlePaste}
            disabled={isTimed && timeLeft === 0}
          />
        </div>

        <div className="flex justify-between items-center mt-4">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <AlertCircle className="h-3 w-3" />
            {t("write.manual.only")}
          </p>
          <Button
            onClick={handleSubmit}
            disabled={!content.trim() || isSubmitting || (isTimed && timeLeft === 0)}
            size="lg"
          >
            <Send className="h-4 w-4 mr-2" />
            {isSubmitting ? t("write.grading") : t("write.submit")}
          </Button>
        </div>
      </div>
    </div>
  );
}
