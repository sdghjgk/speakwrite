"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, Square, Clock, Loader2, CheckCircle, AlertCircle, Volume2, Play } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/use-translation";

type ExamState = "ready" | "reading" | "preparing" | "recording" | "submitted";

interface TopicData {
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
}

interface ExamPracticeClientProps {
  topic: TopicData;
  userId: string;
  remaining: number;
  isPro: boolean;
}

interface FeedbackData {
  overallScore: number;
  fluencyScore: number;
  lexicalScore: number;
  grammarScore: number;
  pronunciationScore: number;
  taskAchievement: number;
  strengths: string[];
  weaknesses: string[];
  corrections: { original: string; corrected: string; explanation: string }[];
  aiFeedback: string;
}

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
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function ExamPracticeClient({ topic, userId, remaining, isPro }: ExamPracticeClientProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const [examState, setExamState] = useState<ExamState>("ready");
  const [countdown, setCountdown] = useState(topic.prepTime);
  const [speakingCountdown, setSpeakingCountdown] = useState(topic.speakTime);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [hasRead, setHasRead] = useState(false);

  // Multi-question flow
  const questions = useMemo(() => {
    // Parse questions from content: split by bullet points (•)
    if (!topic.content) return [topic.title];
    const lines = topic.content.split('\n').map(l => l.trim()).filter(Boolean);
    const parsed: string[] = [];
    let intro = '';
    for (const line of lines) {
      if (line.startsWith('•') || line.startsWith('-')) {
        const q = line.replace(/^[•\-]\s*/, '').trim();
        if (q) parsed.push(q);
      } else if (parsed.length === 0) {
        intro = intro ? intro + ' ' + line : line;
      }
    }
    // Part 2 type questions (1 long topic with bullet tips) → keep as single
    if (parsed.length <= 1 && lines.length > 2) {
      return [topic.content];
    }
    // Prepend intro if exists and we have parsed questions
    if (intro && parsed.length > 0) {
      parsed[0] = intro + ' ' + parsed[0];
    }
    return parsed.length > 0 ? parsed : [topic.content || topic.title];
  }, [topic.content, topic.title]);

  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [allAnswers, setAllAnswers] = useState<string[]>([]);
  const totalQuestions = questions.length;
  const isLastQuestion = currentQIndex >= totalQuestions - 1;

  const countdownRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef("");
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownRef.current) clearTimeout(countdownRef.current);
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
      if (synthRef.current) window.speechSynthesis.cancel();
    };
  }, []);

  // AI reads the current question aloud using browser TTS
  const readCurrentQuestion = useCallback((questionIdx?: number) => {
    if (!window.speechSynthesis) {
      toast.error("Your browser doesn't support text-to-speech");
      goToNextStage();
      return;
    }

    window.speechSynthesis.cancel();
    setExamState("reading");
    setIsReading(true);

    const idx = questionIdx ?? currentQIndex;
    const textToRead = questions[idx] || topic.title;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      (v) => v.lang.startsWith("en") && v.name.includes("Female")
    ) || voices.find((v) => v.lang.startsWith("en"));
    if (englishVoice) utterance.voice = englishVoice;

    utterance.onend = () => {
      setIsReading(false);
      setHasRead(true);
      goToNextStage();
    };

    utterance.onerror = () => {
      setIsReading(false);
      setHasRead(true);
      goToNextStage();
    };

    synthRef.current = window.speechSynthesis;
    window.speechSynthesis.speak(utterance);
  }, [questions, currentQIndex, topic.title]);

  const goToNextStage = useCallback(() => {
    if (topic.prepTime > 0 && currentQIndex === 0) {
      // Only prepare before first question (IELTS Part 2 style)
      setExamState("preparing");
      setCountdown(topic.prepTime);
    } else {
      startRecording();
    }
  }, [topic.prepTime, currentQIndex]);

  const handleSpeakQuestion = () => {
    if (!isPro && remaining <= 0) {
      toast.error(t("exam.upgrade.hint"));
      return;
    }
    setCurrentQIndex(0);
    readCurrentQuestion(0);
  };

  const handlePlayAgain = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    readCurrentQuestion(currentQIndex);
  };

  const startPreparation = () => {
    if (!isPro && remaining <= 0) {
      toast.error(t("exam.upgrade.hint"));
      return;
    }
    setExamState("preparing");
    setCountdown(topic.prepTime);
  };

  const startRecording = useCallback(() => {
    setExamState("recording");
    setSpeakingCountdown(topic.speakTime);
    setTranscript("");
    setInterimTranscript("");
    finalTranscriptRef.current = "";

    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      toast.error("Speech recognition not supported. Please use Chrome.");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = finalTranscriptRef.current;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + " ";
        } else {
          interim += result[0].transcript;
        }
      }

      finalTranscriptRef.current = final;
      setTranscript(final);
      setInterimTranscript(interim);
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error !== "aborted" && event.error !== "no-speech") {
        toast.error("Speech recognition error. Please try again.");
      }
    };

    recognition.onend = () => {
      // Recognition ended but we might still be recording
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [topic.speakTime, t]);

  const handleStopRecording = async () => {
    // Stop recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    // Get the final transcript
    const finalTranscript = finalTranscriptRef.current.trim() || transcript.trim();

    if (!finalTranscript) {
      toast.error(t("exam.no.speech"));
      setExamState("ready");
      return;
    }

    // Save this answer
    const updatedAnswers = [...allAnswers, finalTranscript];
    setAllAnswers(updatedAnswers);
    setTranscript("");

    // If not the last question, move to next
    if (!isLastQuestion) {
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
      setExamState("ready");
      setHasRead(false);
      // Auto read next question after short delay
      setTimeout(() => readCurrentQuestion(nextIdx), 800);
      return;
    }

    // Last question → submit all answers for scoring
    setIsProcessing(true);

    try {
      // Create the speak session
      const sessionRes = await fetch("/api/speak/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: topic.id,
          title: topic.title,
          topicCategory: topic.category,
          examType: topic.examType,
          examPart: topic.examPart,
          mode: "exam",
        }),
      });

      if (sessionRes.status === 429) {
        toast.error(t("exam.upgrade.hint"));
        setIsProcessing(false);
        setExamState("ready");
        return;
      }

      if (!sessionRes.ok) {
        throw new Error("Failed to create session");
      }

      const sessionData = await sessionRes.json();
      const createdSessionId = sessionData.session.id;
      setSessionId(createdSessionId);

      // Submit all answers combined for scoring
      const fullTranscript = updatedAnswers.map((a, i) =>
        `Q${i + 1}: ${questions[i] || ""}\nA: ${a}`
      ).join("\n\n");

      const endRes = await fetch(`/api/speak/sessions/${createdSessionId}/end`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: finalTranscript }),
      });

      if (!endRes.ok) {
        throw new Error("Scoring failed");
      }

      const endData = await endRes.json();

      // Map the feedback to our interface
      const fb: FeedbackData = {
        overallScore: endData.feedback.overallScore,
        fluencyScore: endData.feedback.fluencyScore,
        lexicalScore: endData.feedback.lexicalScore,
        grammarScore: endData.feedback.grammarScore,
        pronunciationScore: endData.feedback.pronunciationScore,
        taskAchievement: endData.feedback.taskAchievement,
        strengths: endData.feedback.strengths ?? [],
        weaknesses: endData.feedback.weaknesses ?? [],
        corrections: endData.feedback.corrections ?? [],
        aiFeedback: endData.feedback.aiFeedback ?? "",
      };

      setFeedback(fb);
      setExamState("submitted");
      toast.success(`${t("feedback.title")}: ${fb.overallScore}/100`);
      router.refresh();
    } catch (error) {
      console.error("Failed to submit response:", error);
      toast.error(t("common.error"));
      setExamState("ready");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTryAgain = () => {
    setExamState("ready");
    setTranscript("");
    setInterimTranscript("");
    setFeedback(null);
    setSessionId(null);
    finalTranscriptRef.current = "";
  };

  const handleBackToList = () => {
    router.push("/app/speak");
  };

  const getPartLabel = () => {
    if (topic.examType === "ielts") {
      const labels: Record<string, string> = {
        part1: "Part 1 - Introduction & Interview",
        part2: "Part 2 - Long Turn",
        part3: "Part 3 - Discussion",
      };
      return labels[topic.examPart || ""] || topic.examPart || "";
    }
    if (topic.examType === "toefl") {
      return topic.examPart === "task1" ? "Task 1 - Independent Speaking" : topic.examPart || "";
    }
    return "";
  };

  // ==================== RENDER ====================

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto w-full">
      {/* Topic Header */}
      <Card className="mb-4 shrink-0">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            {topic.icon && <span className="text-xl">{topic.icon}</span>}
            <div>
              <CardTitle className="text-lg">{topic.title}</CardTitle>
              {topic.description && (
                <p className="text-sm text-muted-foreground">{topic.description}</p>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2">
              {topic.examType && (
                <Badge className={examTypeColors[topic.examType] || ""}>
                  {topic.examType.toUpperCase()}
                </Badge>
              )}
              <Badge className={difficultyColors[topic.difficulty] || ""}>
                {topic.difficulty}
              </Badge>
            </div>
          </div>
          {getPartLabel() && (
            <p className="text-xs text-muted-foreground mt-1">{getPartLabel()}</p>
          )}
        </CardHeader>
      </Card>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto mb-4">
        {/* READY STATE - shows current question */}
        {examState === "ready" && (
          <div className="space-y-4">
            {/* Progress bar for multi-question */}
            {totalQuestions > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground shrink-0">
                  {t("exam.question")} {currentQIndex + 1}/{totalQuestions}
                </span>
                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${((currentQIndex + 1) / totalQuestions) * 100}%` }}
                  />
                </div>
                {allAnswers.length > 0 && (
                  <span className="text-xs text-green-500">{allAnswers.length} ✓</span>
                )}
              </div>
            )}

            {/* Current Question */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                  {t("exam.current.question")}
                </h3>
                <div className="text-base leading-relaxed font-medium">
                  {questions[currentQIndex] || topic.content || topic.title}
                </div>
              </CardContent>
            </Card>

            {/* Timing Info */}
            <Card>
              <CardContent className="pt-4">
                <div className="flex items-center gap-6 text-sm">
                  {topic.prepTime > 0 && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {t("exam.prep.time")}: <strong>{topic.prepTime} {t("exam.speak.seconds").replace("{seconds}", "")}</strong>
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {t("exam.speak.time")}: <strong>{topic.speakTime} {t("exam.speak.seconds").replace("{seconds}", "")}</strong>
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Start Button */}
            <div className="flex justify-center gap-3 pt-2">
              <Button variant="outline" onClick={handleBackToList}>
                {t("exam.back.topics")}
              </Button>
              <Button size="lg" onClick={handleSpeakQuestion}>
                <Volume2 className="h-4 w-4 mr-2" />
                {t("exam.listen.question")}
              </Button>
            </div>

            {/* If already read, show quick start option */}
            {hasRead && (
              <div className="text-center pt-4 border-t mt-4">
                <p className="text-xs text-muted-foreground mb-2">{t("exam.quick.start.hint")}</p>
                <div className="flex justify-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handlePlayAgain}>
                    <Play className="h-3 w-3 mr-1" /> {t("exam.listen.again")}
                  </Button>
                  <Button size="sm" onClick={goToNextStage}>
                    {topic.prepTime > 0 ? t("exam.start.prep") : t("exam.start.record")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* READING STATE - AI reading question aloud */}
        {examState === "reading" && (
          <div className="space-y-4">
            <Card className="border-2 border-primary/50">
              <CardContent className="pt-8 text-center">
                <div className="mb-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto animate-pulse">
                    <Volume2 className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h2 className="text-xl font-bold mb-2">{t("exam.ai.reading")}</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  {t("exam.ai.reading.desc")}
                </p>
                <div className="flex justify-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                {topic.content && (
                  <div className="mt-6 text-left bg-muted/50 rounded-lg p-4 max-h-40 overflow-y-auto">
                    <p className="text-xs text-muted-foreground mb-1">{t("exam.current.question")}</p>
                    <p className="text-sm whitespace-pre-wrap">{topic.content}</p>
                  </div>
                )}
              </CardContent>
            </Card>
            <div className="flex justify-center">
              <Button variant="ghost" size="sm" onClick={handlePlayAgain}>
                <Play className="h-3 w-3 mr-1" /> {t("exam.listen.again")}
              </Button>
            </div>
          </div>
        )}

        {/* PREPARING STATE */}
        {examState === "preparing" && (
          <div className="space-y-4">
            <Card className="border-2 border-amber-200 dark:border-amber-800">
              <CardContent className="pt-6 text-center">
                <div className="mb-4">
                  <Clock className="h-12 w-12 mx-auto text-amber-500 animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold mb-1">{t("exam.prep.time")}</h2>
                <p className="text-5xl font-mono font-bold text-amber-500 my-4">
                  {formatTime(countdown)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("exam.prep.hint")}
                </p>
              </CardContent>
            </Card>

            {/* Show question during prep */}
            {topic.content && (
              <Card>
                <CardContent className="pt-4">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {topic.content}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePlayAgain}
              >
                <Play className="h-3 w-3 mr-1" /> {t("exam.listen.again")}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setExamState("ready");
                  setCountdown(topic.prepTime);
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  if (countdownRef.current) clearTimeout(countdownRef.current);
                  startRecording();
                }}
              >
                {t("exam.skip.start")}
              </Button>
            </div>
          </div>
        )}

        {/* RECORDING STATE */}
        {examState === "recording" && (
          <div className="space-y-4">
            {/* Recording Timer */}
            <Card className="border-2 border-red-200 dark:border-red-800">
              <CardContent className="pt-6 text-center">
                <div className="mb-2">
                  <div className="inline-flex items-center gap-2">
                    <span className="relative flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500" />
                    </span>
                    <span className="text-sm font-medium text-red-500">{t("exam.recording.status")}</span>
                  </div>
                </div>
                <p className="text-5xl font-mono font-bold text-red-500 my-3">
                  {formatTime(speakingCountdown)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("exam.recording.hint")}
                </p>
              </CardContent>
            </Card>

            {/* Question card for reference */}
            {topic.content && (
              <Card>
                <CardContent className="pt-4">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {topic.content}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Live Transcript */}
            <Card>
              <CardContent className="pt-4">
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {t("exam.transcript")}:
                </p>
                <div className="min-h-[80px] max-h-[200px] overflow-y-auto bg-muted/30 rounded-lg p-3">
                  {transcript && (
                    <p className="text-sm mb-1">{transcript}</p>
                  )}
                  {interimTranscript && (
                    <p className="text-sm text-muted-foreground italic">
                      {interimTranscript}
                    </p>
                  )}
                  {!transcript && !interimTranscript && (
                    <p className="text-sm text-muted-foreground italic">
                      {t("exam.transcript.placeholder")}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Stop Button */}
            <div className="flex justify-center pt-2">
              <Button
                variant="destructive"
                size="lg"
                onClick={handleStopRecording}
                disabled={isProcessing}
                className="gap-2"
              >
                {isProcessing ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Square className="h-5 w-5" />
                )}
                {isProcessing ? t("exam.submitting") : t("exam.stop")}
              </Button>
            </div>
          </div>
        )}

        {/* SUBMITTED STATE */}
        {examState === "submitted" && feedback && (
          <div className="space-y-4">
            {/* Overall Score */}
            <Card className="border-2 border-green-200 dark:border-green-800">
              <CardContent className="pt-6 text-center">
                <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-2" />
                <h2 className="text-2xl font-bold mb-1">{t("exam.scored")}</h2>
                <p className="text-6xl font-bold text-green-500 my-3">
                  {feedback.overallScore}
                </p>
                <p className="text-sm text-muted-foreground">{t("exam.out.of")}</p>
              </CardContent>
            </Card>

            {/* Score Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("feedback.breakdown")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <ScoreBar label={t("feedback.fluency.full")} score={feedback.fluencyScore} />
                  <ScoreBar label={t("feedback.lexical.full")} score={feedback.lexicalScore} />
                  <ScoreBar label={t("feedback.grammar.full")} score={feedback.grammarScore} />
                  <ScoreBar label={t("feedback.pronunciation.full")} score={feedback.pronunciationScore} />
                  <ScoreBar label={t("feedback.task.full")} score={feedback.taskAchievement} />
                </div>
              </CardContent>
            </Card>

            {/* Strengths & Weaknesses */}
            <div className="grid gap-4 md:grid-cols-2">
              {feedback.strengths.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm text-green-600 dark:text-green-400">
                      {t("feedback.strengths")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1">
                      {feedback.strengths.map((s, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">+</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {feedback.weaknesses.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm text-amber-600 dark:text-amber-400">
                      {t("feedback.areas.to.improve")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1">
                      {feedback.weaknesses.map((w, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <span className="text-amber-500 mt-0.5">-</span>
                          {w}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Corrections */}
            {feedback.corrections.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("feedback.corrections")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {feedback.corrections.map((correction, i) => (
                      <div key={i} className="text-sm border-l-2 border-primary pl-3">
                        <p className="text-muted-foreground line-through">{correction.original}</p>
                        <p className="text-green-600 dark:text-green-400">{correction.corrected}</p>
                        {correction.explanation && (
                          <p className="text-xs text-muted-foreground mt-1">{correction.explanation}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Feedback */}
            {feedback.aiFeedback && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("feedback.ai.feedback")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{feedback.aiFeedback}</p>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex justify-center gap-3 pt-2 pb-4">
              <Button variant="outline" onClick={handleBackToList}>
                {t("feedback.back.topics")}
              </Button>
              <Button onClick={handleTryAgain}>
                {t("feedback.try.again")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreBar({ label, score }: { label: string; score: number }) {
  const colorClass =
    score >= 80
      ? "bg-green-500"
      : score >= 60
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="font-medium">{Math.round(score)}</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${colorClass}`}
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
      </div>
    </div>
  );
}
