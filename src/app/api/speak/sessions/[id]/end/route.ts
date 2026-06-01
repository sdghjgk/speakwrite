import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { openai, CHAT_MODEL } from "@/lib/ai/client";
import { EXAM_SCORING_PROMPT } from "@/lib/ai/prompts";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { transcript } = await req.json();

    if (!transcript || transcript.trim().length === 0) {
      return NextResponse.json({ error: "请提供回答内容" }, { status: 400 });
    }

    const speakSession = await prisma.speakSession.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!speakSession) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }

    // Save the transcript as a SpeakMessage
    await prisma.speakMessage.create({
      data: {
        sessionId: id,
        role: "user",
        content: transcript,
        roundNumber: 1,
      },
    });

    // Get the question title for context
    const questionTitle = speakSession.title || "";

    // Call AI to score the single response
    const scoringResponse = await openai.chat.completions.create({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: EXAM_SCORING_PROMPT },
        {
          role: "user",
          content: `Question: ${questionTitle}\n\nUser's response:\n${transcript}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const scores = JSON.parse(
      scoringResponse.choices[0]?.message?.content || "{}"
    );

    // Save the SpeakFeedback
    const feedback = await prisma.speakFeedback.create({
      data: {
        sessionId: id,
        overallScore: scores.overallScore ?? 0,
        fluencyScore: scores.fluencyScore ?? 0,
        lexicalScore: scores.lexicalScore ?? 0,
        grammarScore: scores.grammarScore ?? 0,
        pronunciationScore: scores.pronunciationScore ?? 0,
        taskAchievement: scores.taskAchievement ?? 0,
        corrections: scores.corrections ?? [],
        strengths: scores.strengths ?? [],
        weaknesses: scores.weaknesses ?? [],
        aiFeedback: scores.aiFeedback || null,
      },
    });

    // Mark session as completed
    await prisma.speakSession.update({
      where: { id },
      data: {
        status: "completed",
        completedAt: new Date(),
        duration: speakSession.duration || 0,
      },
    });

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error("评分失败:", error);
    return NextResponse.json({ error: "评分失败" }, { status: 500 });
  }
}
