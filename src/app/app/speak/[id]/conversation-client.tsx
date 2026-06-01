"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Send, StopCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Topic {
  id: string;
  title: string;
  description: string | null;
  category: string;
  icon: string | null;
  difficulty: string;
  prompts: string[];
}

interface ConversationClientProps {
  topic: Topic;
  userId: string;
}

export function ConversationClient({ topic }: ConversationClientProps) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // 创建会话
  const startSession = useCallback(async () => {
    try {
      const res = await fetch("/api/speak/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.title,
          topicCategory: topic.category,
          mode: topic.category === "ielts" ? "ielts_part1" : "free",
        }),
      });

      if (res.status === 429) {
        toast.error("今日免费口语次数已用完，升级会员可无限练习");
        return;
      }

      const data = await res.json();
      setSessionId(data.session.id);

      // AI 开场白
      const intro = await fetch(
        `/api/speak/sessions/${data.session.id}/message`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "你好" }),
        }
      );
      const introData = await intro.json();
      setMessages([{ role: "assistant", content: introData.message.content }]);
    } catch {
      toast.error("创建会话失败");
    }
  }, [topic]);

  // 发送消息
  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;
    if (!sessionId) {
      await startSession();
      return;
    }

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsProcessing(true);

    try {
      const res = await fetch(
        `/api/speak/sessions/${sessionId}/message`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: userMessage }),
        }
      );

      if (!res.ok) throw new Error("AI 回复失败");

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.message.content },
      ]);
    } catch {
      toast.error("AI 回复失败，请重试");
    } finally {
      setIsProcessing(false);
    }
  };

  // 语音识别
  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      toast.error("当前浏览器不支持语音识别，请使用 Chrome");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((r: any) => r[0].transcript)
        .join("");
      setInput((prev) => prev + transcript);
    };

    recognition.onerror = () => {
      toast.error("语音识别失败，请重试");
      setIsRecording(false);
    };

    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  // 结束对话
  const handleEnd = async () => {
    if (!sessionId) return;
    setIsEnding(true);

    try {
      const res = await fetch(`/api/speak/sessions/${sessionId}/end`, {
        method: "POST",
      });

      if (!res.ok) throw new Error("评分失败");

      const data = await res.json();

      // 跳转到反馈页面（简化版：显示结果在当前页）
      const lastAssistantMsg = messages
        .filter((m) => m.role === "assistant")
        .pop();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `📊 对话结束！评分：${data.feedback.overallScore}分\n${data.feedback.aiFeedback || ""}`,
        },
      ]);

      toast.success(`口语评分：${data.feedback.overallScore} 分`);
      router.refresh();
    } catch {
      toast.error("评分失败");
    } finally {
      setIsEnding(false);
    }
  };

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
                <p className="text-sm text-muted-foreground">
                  {topic.description}
                </p>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Badge variant="outline">{topic.category}</Badge>
              <Badge>{topic.difficulty}</Badge>
            </div>
          </div>
        </CardHeader>
        {topic.prompts.length > 0 && !sessionId && (
          <CardContent className="pt-0">
            <p className="text-xs text-muted-foreground mb-1">示例问题：</p>
            <div className="flex flex-wrap gap-2">
              {topic.prompts.map((prompt, i) => (
                <Button
                  key={i}
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => {
                    setInput(prompt);
                    if (!sessionId) startSession();
                  }}
                >
                  {prompt.length > 30 ? prompt.slice(0, 30) + "..." : prompt}
                </Button>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 px-1">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <p className="text-lg mb-2">准备好开始练习了吗？</p>
              <p className="text-sm">在下方输入或点击麦克风开始口语对话</p>
              <Button className="mt-4" onClick={startSession}>
                开始对话
              </Button>
            </div>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-lg px-4 py-2 ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border rounded-lg p-4 bg-background shrink-0">
        <div className="flex gap-2 items-end">
          <Button
            variant={isRecording ? "destructive" : "outline"}
            size="icon"
            onClick={toggleRecording}
            className="shrink-0"
            title={isRecording ? "停止录音" : "开始录音"}
          >
            {isRecording ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
          </Button>
          <div className="flex-1">
            <textarea
              className="w-full resize-none bg-transparent outline-none text-sm min-h-[40px] max-h-[120px] py-2"
              placeholder="输入你的回答... 或点击麦克风用语音输入"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
            />
          </div>
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            className="shrink-0"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        {sessionId && messages.length > 2 && (
          <div className="mt-3 flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEnd}
              disabled={isEnding}
              className="text-muted-foreground"
            >
              {isEnding ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <StopCircle className="h-4 w-4 mr-1" />
              )}
              结束对话并评分
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
