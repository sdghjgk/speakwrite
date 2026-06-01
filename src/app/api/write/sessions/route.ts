import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

// 创建写作会话
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  try {
    const { promptId, mode, content } = await req.json();

    // 检查免费额度
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const usage = await prisma.userDailyUsage.findUnique({
      where: { userId_date: { userId: session.user.id, date: today } },
    });

    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    });

    const isPro = subscription?.status === "active";
    const dailyLimit = parseInt(process.env.FREE_DAILY_WRITE_LIMIT || "1");

    if (!isPro && (usage?.writeCount ?? 0) >= dailyLimit) {
      return NextResponse.json(
        { error: "今日免费写作次数已用完", code: "RATE_LIMIT" },
        { status: 429 }
      );
    }

    const writeSession = await prisma.writeSession.create({
      data: {
        userId: session.user.id,
        promptId: promptId || null,
        mode: mode || "free",
        content: content || "",
        status: content ? "submitted" : "in_progress",
        wordCount: content ? content.trim().split(/\s+/).length : 0,
      },
    });

    // 更新用量
    await prisma.userDailyUsage.upsert({
      where: { userId_date: { userId: session.user.id, date: today } },
      update: { writeCount: { increment: 1 } },
      create: {
        userId: session.user.id,
        date: today,
        writeCount: 1,
      },
    });

    return NextResponse.json({ session: writeSession });
  } catch (error) {
    console.error("创建写作会话失败:", error);
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}

// 获取写作会话列表
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const sessions = await prisma.writeSession.findMany({
    where: { userId: session.user.id, status: "submitted" },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { feedback: true, prompt: true },
  });

  return NextResponse.json({ sessions });
}
