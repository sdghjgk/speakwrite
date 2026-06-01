import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [usage, subscription] = await Promise.all([
    prisma.userDailyUsage.findUnique({
      where: { userId_date: { userId: session.user.id, date: today } },
    }),
    prisma.subscription.findUnique({
      where: { userId: session.user.id },
    }),
  ]);

  const isPro = subscription?.status === "active";
  const speakLimit = parseInt(process.env.FREE_DAILY_SPEAK_LIMIT || "8");
  const writeLimit = parseInt(process.env.FREE_DAILY_WRITE_LIMIT || "1");

  return NextResponse.json({
    usage: {
      speakCount: usage?.speakCount ?? 0,
      writeCount: usage?.writeCount ?? 0,
      speakLimit: isPro ? Infinity : speakLimit,
      writeLimit: isPro ? Infinity : writeLimit,
      isPro,
    },
    subscription: subscription
      ? {
          plan: subscription.plan,
          status: subscription.status,
          currentPeriodEnd: subscription.currentPeriodEnd,
        }
      : null,
  });
}
