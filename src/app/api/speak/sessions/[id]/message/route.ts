import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

// This route is for the old conversation-based mode.
// In exam mode, responses are submitted in a single shot via the end endpoint.
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;

  const speakSession = await prisma.speakSession.findFirst({
    where: { id, userId: session.user.id },
  });

  if (!speakSession) {
    return NextResponse.json({ error: "会话不存在" }, { status: 404 });
  }

  // Exam mode sessions use the end endpoint for single-response scoring
  return NextResponse.json(
    {
      error:
        "Exam mode does not support multi-turn conversation. Submit your full response via the session end endpoint.",
    },
    { status: 400 }
  );
}
