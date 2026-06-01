import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [speakCount, writeCount, recentSpeak, recentWrite] =
    await Promise.all([
      prisma.speakSession.count({ where: { userId, status: "completed" } }),
      prisma.writeSession.count({ where: { userId, status: "submitted" } }),
      prisma.speakSession.findMany({
        where: { userId, status: "completed" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { feedback: true },
      }),
      prisma.writeSession.findMany({
        where: { userId, status: "submitted" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { feedback: true, prompt: true },
      }),
    ]);

  const avgSpeakScore =
    recentSpeak.length > 0
      ? Math.round(
          recentSpeak.reduce(
            (sum, s) => sum + (s.feedback?.overallScore.toNumber() ?? 0),
            0
          ) / recentSpeak.length
        )
      : 0;

  const avgWriteScore =
    recentWrite.length > 0
      ? Math.round(
          recentWrite.reduce(
            (sum, w) => sum + (w.feedback?.overallScore.toNumber() ?? 0),
            0
          ) / recentWrite.length
        )
      : 0;

  return NextResponse.json({
    speakCount,
    writeCount,
    avgSpeakScore,
    avgWriteScore,
    recentSpeak: recentSpeak.map((s) => ({
      id: s.id,
      title: s.title,
      score: s.feedback?.overallScore.toNumber() ?? null,
    })),
    recentWrite: recentWrite.map((w) => ({
      id: w.id,
      title: w.prompt?.title ?? null,
      score: w.feedback?.overallScore.toNumber() ?? null,
    })),
  });
}
