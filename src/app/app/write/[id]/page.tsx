import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { WriteEditorClient } from "./write-editor-client";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string }>;
}

export default async function WriteSessionPage({
  params,
  searchParams,
}: PageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;
  const { mode } = await searchParams;

  // Handle free writing (no prompt)
  if (id === "free") {
    return (
      <div className="h-full flex flex-col">
        <WriteEditorClient
          prompt={null}
          userId={session.user.id}
          mode={mode || "free"}
        />
      </div>
    );
  }

  const prompt = await prisma.writingPrompt.findUnique({
    where: { id },
  });

  if (!prompt || !prompt.isActive) {
    notFound();
  }

  return (
    <div className="h-full flex flex-col">
      <WriteEditorClient
        prompt={{
          id: prompt.id,
          title: prompt.title,
          content: prompt.content,
          category: prompt.category,
          difficulty: prompt.difficulty,
          wordLimit: prompt.wordLimit,
          timeLimit: prompt.timeLimit,
          tags: prompt.tags,
        }}
        userId={session.user.id}
        mode={mode || "free"}
      />
    </div>
  );
}
