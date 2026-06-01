import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { ExamPracticeClient } from "./exam-client";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SpeakSessionPage({ params }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;

  const topic = await prisma.speakTopic.findUnique({
    where: { id },
  });

  if (!topic || !topic.isActive) {
    notFound();
  }

  // Check remaining free sessions
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [dailyUsage, subscription] = await Promise.all([
    prisma.userDailyUsage.findFirst({
      where: {
        userId: session.user.id,
        date: today,
      },
    }),
    prisma.subscription.findUnique({
      where: { userId: session.user.id },
    }),
  ]);

  const isPro = subscription?.status === "active";
  const speakCount = dailyUsage?.speakCount ?? 0;
  const speakLimit = parseInt(process.env.FREE_DAILY_SPEAK_LIMIT || "8");
  const remaining = Math.max(0, speakLimit - speakCount);

  return (
    <div className="h-full flex flex-col">
      <ExamPracticeClient
        topic={{
          id: topic.id,
          title: topic.title,
          description: topic.description,
          category: topic.category,
          examType: topic.examType,
          examPart: topic.examPart,
          icon: topic.icon,
          difficulty: topic.difficulty,
          content: topic.content,
          prepTime: topic.prepTime,
          speakTime: topic.speakTime,
        }}
        userId={session.user.id}
        remaining={remaining}
        isPro={isPro}
      />
    </div>
  );
}
