-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "hashedPassword" TEXT,
    "image" TEXT,
    "emailVerified" TIMESTAMP(3),
    "provider" TEXT NOT NULL DEFAULT 'email',
    "providerId" TEXT,
    "preferredAccent" TEXT NOT NULL DEFAULT 'us',
    "preferredSpeed" TEXT NOT NULL DEFAULT 'normal',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Account" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token" TEXT,
    "access_token" TEXT,
    "expires_at" INTEGER,
    "token_type" TEXT,
    "scope" TEXT,
    "id_token" TEXT,
    "session_state" TEXT,

    CONSTRAINT "Account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "SpeakSession" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "topic" TEXT NOT NULL,
    "topicCategory" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'free',
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "totalRounds" INTEGER NOT NULL DEFAULT 0,
    "duration" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "SpeakSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpeakMessage" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "audioUrl" TEXT,
    "roundNumber" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpeakMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpeakFeedback" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "overallScore" DECIMAL(5,2) NOT NULL,
    "accuracyScore" DECIMAL(5,2) NOT NULL,
    "fluencyScore" DECIMAL(5,2) NOT NULL,
    "completenessScore" DECIMAL(5,2) NOT NULL,
    "rhythmScore" DECIMAL(5,2) NOT NULL,
    "corrections" JSONB NOT NULL DEFAULT '[]',
    "expressionTips" JSONB NOT NULL DEFAULT '[]',
    "problemWords" JSONB NOT NULL DEFAULT '[]',
    "aiFeedback" TEXT,
    "suggestedTopics" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpeakFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WritingPrompt" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL DEFAULT 'medium',
    "wordLimit" INTEGER NOT NULL DEFAULT 250,
    "timeLimit" INTEGER NOT NULL DEFAULT 40,
    "tags" TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WritingPrompt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WriteSession" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "promptId" UUID,
    "mode" TEXT NOT NULL DEFAULT 'free',
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "content" TEXT NOT NULL DEFAULT '',
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "timeSpent" INTEGER NOT NULL DEFAULT 0,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WriteSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WriteFeedback" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "overallScore" DECIMAL(5,2) NOT NULL,
    "grade" TEXT NOT NULL,
    "grammarScore" DECIMAL(5,2) NOT NULL,
    "vocabularyScore" DECIMAL(5,2) NOT NULL,
    "coherenceScore" DECIMAL(5,2) NOT NULL,
    "taskAchievementScore" DECIMAL(5,2) NOT NULL,
    "annotations" JSONB NOT NULL DEFAULT '[]',
    "suggestions" TEXT[],
    "summary" TEXT,
    "sampleEssay" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WriteFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "plan" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "currentPeriodStart" TIMESTAMP(3) NOT NULL,
    "currentPeriodEnd" TIMESTAMP(3) NOT NULL,
    "canceledAt" TIMESTAMP(3),
    "paymentProvider" TEXT NOT NULL DEFAULT 'lemonsqueezy',
    "paymentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserDailyUsage" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "speakCount" INTEGER NOT NULL DEFAULT 0,
    "writeCount" INTEGER NOT NULL DEFAULT 0,
    "speakDuration" INTEGER NOT NULL DEFAULT 0,
    "writeDuration" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserDailyUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpeakTopic" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "icon" TEXT,
    "difficulty" TEXT NOT NULL DEFAULT 'medium',
    "prompts" JSONB NOT NULL DEFAULT '[]',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SpeakTopic_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON "Account"("provider", "providerAccountId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_sessionToken_key" ON "Session"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_token_key" ON "VerificationToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON "VerificationToken"("identifier", "token");

-- CreateIndex
CREATE INDEX "SpeakSession_userId_idx" ON "SpeakSession"("userId");

-- CreateIndex
CREATE INDEX "SpeakSession_createdAt_idx" ON "SpeakSession"("createdAt");

-- CreateIndex
CREATE INDEX "SpeakMessage_sessionId_idx" ON "SpeakMessage"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "SpeakFeedback_sessionId_key" ON "SpeakFeedback"("sessionId");

-- CreateIndex
CREATE INDEX "WritingPrompt_category_idx" ON "WritingPrompt"("category");

-- CreateIndex
CREATE INDEX "WritingPrompt_difficulty_idx" ON "WritingPrompt"("difficulty");

-- CreateIndex
CREATE INDEX "WriteSession_userId_idx" ON "WriteSession"("userId");

-- CreateIndex
CREATE INDEX "WriteSession_status_idx" ON "WriteSession"("status");

-- CreateIndex
CREATE UNIQUE INDEX "WriteFeedback_sessionId_key" ON "WriteFeedback"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_userId_key" ON "Subscription"("userId");

-- CreateIndex
CREATE INDEX "Subscription_userId_idx" ON "Subscription"("userId");

-- CreateIndex
CREATE INDEX "Subscription_status_idx" ON "Subscription"("status");

-- CreateIndex
CREATE INDEX "UserDailyUsage_userId_idx" ON "UserDailyUsage"("userId");

-- CreateIndex
CREATE INDEX "UserDailyUsage_date_idx" ON "UserDailyUsage"("date");

-- CreateIndex
CREATE UNIQUE INDEX "UserDailyUsage_userId_date_key" ON "UserDailyUsage"("userId", "date");

-- CreateIndex
CREATE INDEX "SpeakTopic_category_idx" ON "SpeakTopic"("category");

-- AddForeignKey
ALTER TABLE "Account" ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpeakSession" ADD CONSTRAINT "SpeakSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpeakMessage" ADD CONSTRAINT "SpeakMessage_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "SpeakSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpeakFeedback" ADD CONSTRAINT "SpeakFeedback_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "SpeakSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WriteSession" ADD CONSTRAINT "WriteSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WriteSession" ADD CONSTRAINT "WriteSession_promptId_fkey" FOREIGN KEY ("promptId") REFERENCES "WritingPrompt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WriteFeedback" ADD CONSTRAINT "WriteFeedback_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "WriteSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDailyUsage" ADD CONSTRAINT "UserDailyUsage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
