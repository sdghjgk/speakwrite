import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { openai, GRADING_MODEL } from "@/lib/ai/client";
import { WRITING_GRADING_SYSTEM_PROMPT } from "@/lib/ai/prompts";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const { content } = await req.json();

  if (!content || content.trim().length < 10) {
    return NextResponse.json({ error: "作文内容太少" }, { status: 400 });
  }

  try {
    const writeSession = await prisma.writeSession.findFirst({
      where: { id, userId: session.user.id },
      include: { prompt: true },
    });

    if (!writeSession) {
      return NextResponse.json({ error: "会话不存在" }, { status: 404 });
    }

    // 更新作文内容
    await prisma.writeSession.update({
      where: { id },
      data: {
        content,
        wordCount: content.trim().split(/\s+/).length,
        status: "submitted",
        submittedAt: new Date(),
      },
    });

    // AI 批改
    const promptText = writeSession.prompt?.content || "自由写作";
    const gradingResponse = await openai.chat.completions.create({
      model: GRADING_MODEL,
      messages: [
        { role: "system", content: WRITING_GRADING_SYSTEM_PROMPT },
        {
          role: "user",
          content: `作文题目：${promptText}\n\n用户作文：\n${content}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 2000,
    });

    const result = JSON.parse(
      gradingResponse.choices[0]?.message?.content || "{}"
    );

    // 保存批改结果
    const feedback = await prisma.writeFeedback.create({
      data: {
        sessionId: id,
        overallScore: result.overallScore ?? 0,
        grade: result.grade ?? "C",
        grammarScore: result.grammarScore ?? 0,
        vocabularyScore: result.vocabularyScore ?? 0,
        coherenceScore: result.coherenceScore ?? 0,
        taskAchievementScore: result.taskAchievementScore ?? 0,
        annotations: result.annotations ?? [],
        suggestions: result.suggestions ?? [],
        summary: result.summary || null,
        sampleEssay: result.sampleEssay || null,
      },
    });

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error("写作批改失败:", error);
    return NextResponse.json({ error: "批改失败" }, { status: 500 });
  }
}
