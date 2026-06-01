import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prompts = await prisma.writingPrompt.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ prompts });
}
