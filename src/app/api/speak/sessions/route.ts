import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

// 创建口语会话
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  try {
    const { topicId, title, topicCategory, examType, examPart, mode } = await req.json();

    // 检查免费额度
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const usage = await prisma.userDailyUsage.findUnique({
      where: {
        userId_date: {
          userId: session.user.id,
          date: today,
        },
      },
    });

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    const isPro = subscription?.status === "active";
    const dailyLimit = parseInt(process.env.FREE_DAILY_SPEAK_LIMIT || "8");

    if (!isPro && (usage?.speakCount ?? 0) >= dailyLimit) {
      return NextResponse.json(
        { error: "今日免费口语次数已用完", code: "RATE_LIMIT" },
        { status: 429 }
      );
    }

    const speakSession = await prisma.speakSession.create({
      data: {
        userId: session.user.id,
        topicId: topicId || null,
        title: title || "",
        topicCategory: topicCategory || "general",
        examType: examType || null,
        examPart: examPart || null,
        mode: mode || "exam",
        status: "in_progress",
      },
    });

    // 更新用量
    await prisma.userDailyUsage.upsert({
      where: { userId_date: { userId: session.user.id, date: today } },
      update: { speakCount: { increment: 1 } },
      create: {
        userId: session.user.id,
        date: today,
        speakCount: 1,
      },
    });

    return NextResponse.json({ session: speakSession });
  } catch (error) {
    console.error("创建口语会话失败:", error);
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}

// 获取口语会话列表
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const sessions = await prisma.speakSession.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      feedback: true,
      topic: {
        select: {
          id: true,
          title: true,
          examType: true,
          examPart: true,
          icon: true,
        },
      },
    },
  });

  return NextResponse.json({ sessions });
}
