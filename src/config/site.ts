export const siteConfig = {
  name: "SpeakWrite",
  description: "和 AI 练口语、写作文，让英语学习更高效",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  slogan: "每日一刻钟，口语写作都练通",

  pricing: {
    free: {
      label: "免费版",
      price: 0,
      dailySpeak: parseInt(process.env.FREE_DAILY_SPEAK_LIMIT || "8"),
      dailyWrite: parseInt(process.env.FREE_DAILY_WRITE_LIMIT || "1"),
    },
    monthly: {
      label: "月卡",
      price: 15,
      interval: "month" as const,
      popular: true,
    },
    quarterly: {
      label: "季卡",
      price: 40,
      interval: "quarter" as const,
    },
    yearly: {
      label: "年卡",
      price: 100,
      interval: "year" as const,
    },
  },
};

export type PlanType = "free" | "monthly" | "quarterly" | "yearly";
