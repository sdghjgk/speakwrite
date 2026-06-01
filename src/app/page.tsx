"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";
import { useTranslation } from "@/hooks/use-translation";

const FEATURES = [
  {
    icon: "🎙️",
    titleKey: "features.ai.speaking",
    titleZh: "AI 口语对话",
    titleEn: "AI Speaking Conversations",
    descZh: "和 AI 进行自然英语对话，20+ 话题覆盖日常、雅思、职场场景",
    descEn: "Natural English conversations with AI, 20+ topics covering daily life, IELTS, and workplace",
  },
  {
    icon: "📊",
    titleKey: "features.pronunciation",
    titleZh: "发音评分",
    titleEn: "Pronunciation Scoring",
    descZh: "多维度发音评估（准确度/流利度/完整度/节奏感），精准定位薄弱点",
    descEn: "Multi-dimensional pronunciation assessment (accuracy/fluency/completeness/rhythm)",
  },
  {
    icon: "✅",
    titleKey: "features.grammar",
    titleZh: "语法纠正",
    titleEn: "Grammar Correction",
    descZh: "对话结束后自动纠正语法错误，并提供更地道的表达推荐",
    descEn: "Auto grammar correction after conversations with natural expression suggestions",
  },
  {
    icon: "✍️",
    titleKey: "features.writing",
    titleZh: "AI 写作批改",
    titleEn: "AI Writing Review",
    descZh: "四维度评分 + 逐句批注 + 改进建议 + 高分范文",
    descEn: "4-dimension scoring + sentence annotations + suggestions + sample essays",
  },
  {
    icon: "⏱️",
    titleKey: "features.timed",
    titleZh: "限时模考",
    titleEn: "Timed Mock Tests",
    descZh: "模拟真实考试环境，雅思写作/口语都支持限时练习",
    descEn: "Simulate real exam conditions with timed practice for IELTS writing & speaking",
  },
  {
    icon: "📈",
    titleKey: "features.tracking",
    titleZh: "学习追踪",
    titleEn: "Learning Tracking",
    descZh: "练习历史 + 评分趋势，看得见的进步",
    descEn: "Practice history + score trends, track your visible progress",
  },
];

export default function HomePage() {
  const { t, lang } = useTranslation();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span>SpeakWrite</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/pricing" className="text-sm text-muted-foreground hover:text-foreground">
              {t("nav.pricing")}
            </Link>
            <Link href="/login">
              <Button variant="ghost" size="sm">{t("nav.login")}</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">{t("nav.register")}</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1">
        <div className="container mx-auto px-4 py-20 text-center">
          <Badge className="mb-4" variant="secondary">
            {lang === "zh" ? "AI 驱动的英语学习平台" : "AI-Powered English Learning Platform"}
          </Badge>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-6">
            {t("hero.title")}
            <br />
            <span className="text-primary">{t("hero.subtitle")}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            {t("hero.desc")}
            <br />
            {lang === "zh"
              ? `无需下载，浏览器打开即用。每天 ${siteConfig.pricing.free.dailySpeak} 次口语 + ${siteConfig.pricing.free.dailyWrite} 篇作文免费练习`
              : `No download needed. ${siteConfig.pricing.free.dailySpeak} speaking + ${siteConfig.pricing.free.dailyWrite} writing free daily`}
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="text-lg px-8">
                {t("hero.free.start")}
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="outline" className="text-lg px-8">
                {t("hero.view.pricing")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            {t("features.title")}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <Card key={f.titleKey} className="border-0 shadow-sm">
                <CardContent className="pt-6">
                  <div className="text-3xl mb-4">{f.icon}</div>
                  <h3 className="font-semibold text-lg mb-2">
                    {lang === "zh" ? f.titleZh : f.titleEn}
                  </h3>
                  <p className="text-muted-foreground">
                    {lang === "zh" ? f.descZh : f.descEn}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="border-t py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-4">
            {t("pricing.title.section")}
          </h2>
          <p className="text-muted-foreground text-center mb-12">
            {t("pricing.subtitle")}
          </p>
          <div className="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6 text-center">
                <h3 className="font-semibold mb-2">{t("pricing.free")}</h3>
                <p className="text-3xl font-bold mb-2">¥0</p>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === "zh"
                    ? `每日 ${siteConfig.pricing.free.dailySpeak} 次口语 + ${siteConfig.pricing.free.dailyWrite} 篇作文`
                    : `${siteConfig.pricing.free.dailySpeak} speaking + ${siteConfig.pricing.free.dailyWrite} writing daily`}
                </p>
                <Link href="/register">
                  <Button variant="outline" className="w-full">{t("pricing.get.started")}</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm ring-2 ring-primary">
              <CardContent className="p-6 text-center">
                <Badge className="mb-2">{t("pricing.most.popular")}</Badge>
                <h3 className="font-semibold mb-2">{t("pricing.monthly")}</h3>
                <p className="text-3xl font-bold mb-1">¥15</p>
                <p className="text-sm text-muted-foreground mb-4">{t("pricing.unlimited")}</p>
                <Link href="/register">
                  <Button className="w-full">{t("pricing.subscribe")}</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6 text-center">
                <h3 className="font-semibold mb-2">{t("pricing.quarterly")}</h3>
                <p className="text-3xl font-bold mb-1">¥40</p>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === "zh" ? "¥13.3/月" : "¥13.3/month"}
                </p>
                <Link href="/register">
                  <Button variant="outline" className="w-full">{t("pricing.subscribe")}</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6 text-center">
                <h3 className="font-semibold mb-2">{t("pricing.yearly")}</h3>
                <p className="text-3xl font-bold mb-1">¥100</p>
                <p className="text-sm text-muted-foreground mb-4">
                  {lang === "zh" ? "¥8.3/月" : "¥8.3/month"}
                </p>
                <Link href="/register">
                  <Button variant="outline" className="w-full">{t("pricing.subscribe")}</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>SpeakWrite — {t("footer.tagline")}</p>
        </div>
      </footer>
    </div>
  );
}
