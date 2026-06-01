"use client";

import { siteConfig } from "@/config/site";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslation } from "@/hooks/use-translation";

const features = [
  {
    name: "Daily Speaking",
    free: (config: typeof siteConfig) => `Up to ${config.pricing.free.dailySpeak}x`,
    paid: "Unlimited",
  },
  {
    name: "Daily Writing",
    free: (config: typeof siteConfig) => `${config.pricing.free.dailyWrite}x`,
    paid: "Unlimited",
  },
  {
    name: "Pronunciation Score",
    freeKey: "pricing.basic",
    paidKey: "pricing.deep",
  },
  {
    name: "Grammar Correction",
    free: true,
    paid: true,
  },
  {
    name: "IELTS Mode",
    free: false,
    paid: true,
  },
  {
    name: "Learning Report",
    free: false,
    paidKey: "pricing.yearly.only",
  },
  {
    name: "Personalized Plan",
    free: false,
    paidKey: "pricing.yearly.only",
  },
];

const plans = [
  {
    id: "free" as const,
    labelKey: "pricing.free",
    price: siteConfig.pricing.free.price,
    priceNumeric: siteConfig.pricing.free.price,
    interval: null,
    popular: false,
    descriptionKey: "pricing.free.desc",
    descEn: "Get started with basic practice",
    descZh: "从基础练习开始",
  },
  {
    id: "monthly" as const,
    labelKey: "pricing.monthly",
    price: siteConfig.pricing.monthly.price,
    priceNumeric: siteConfig.pricing.monthly.price,
    interval: siteConfig.pricing.monthly.interval,
    popular: siteConfig.pricing.monthly.popular,
    descriptionKey: "pricing.monthly.desc",
    descEn: "Perfect for consistent learners",
    descZh: "适合持续学习的你",
  },
  {
    id: "quarterly" as const,
    labelKey: "pricing.quarterly",
    price: siteConfig.pricing.quarterly.price,
    priceNumeric: siteConfig.pricing.quarterly.price,
    interval: siteConfig.pricing.quarterly.interval,
    popular: false,
    descriptionKey: "pricing.quarterly.desc",
    descEn: "Best value for serious study",
    descZh: "认真备考的最佳选择",
  },
  {
    id: "yearly" as const,
    labelKey: "pricing.yearly",
    price: siteConfig.pricing.yearly.price,
    priceNumeric: siteConfig.pricing.yearly.price,
    interval: siteConfig.pricing.yearly.interval,
    popular: false,
    descriptionKey: "pricing.yearly.desc",
    descEn: "Save most with annual plan",
    descZh: "年付最省心",
  },
];

interface FeatureRow {
  name: string;
  free?: boolean | string | ((config: typeof siteConfig) => string);
  paid?: boolean | string;
  freeKey?: string;
  paidKey?: string;
}

function formatPriceNumeric(price: number) {
  if (price === 0) return "¥0";
  return `¥${price}`;
}

export default function PricingPage() {
  const { t, lang } = useTranslation();

  const getFeatureValue = (feature: FeatureRow, type: "free" | "paid") => {
    const key = type === "free" ? "freeKey" : "paidKey";
    const prop = type === "free" ? "free" : "paid";

    if (feature[key]) {
      return t(feature[key]!);
    }
    const value = feature[prop];
    if (typeof value === "function") {
      return value(siteConfig);
    }
    if (typeof value === "boolean") {
      return value;
    }
    return value;
  };

  return (
    <div className="container mx-auto py-12 px-4 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">{t("pricing.title")}</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          {lang === "zh"
            ? `${siteConfig.slogan}。升级可解锁无限练习和高级功能。`
            : `${siteConfig.slogan}. Upgrade to unlock unlimited practice and advanced features.`}
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="grid gap-6 md:grid-cols-4 mb-16">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`relative flex flex-col ${
              plan.popular ? "border-primary shadow-lg" : ""
            }`}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                {t("pricing.most.popular")}
              </Badge>
            )}
            <CardHeader>
              <CardTitle className="text-xl">{t(plan.labelKey)}</CardTitle>
              <CardDescription>
                {lang === "zh" ? plan.descZh : plan.descEn}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="mb-4">
                <span className="text-3xl font-bold">{formatPriceNumeric(plan.priceNumeric)}</span>
                {plan.interval && (
                  <span className="text-muted-foreground ml-1">
                    /{plan.interval}
                  </span>
                )}
              </div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500 shrink-0" />
                  <span>
                    {lang === "zh" ? "每日口语: " : "Daily Speak: "}
                    {plan.id === "free"
                      ? `${siteConfig.pricing.free.dailySpeak}x`
                      : t("pricing.unlimited")}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500 shrink-0" />
                  <span>
                    {lang === "zh" ? "每日写作: " : "Daily Write: "}
                    {plan.id === "free"
                      ? `${siteConfig.pricing.free.dailyWrite}x`
                      : t("pricing.unlimited")}
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500 shrink-0" />
                  <span>
                    {lang === "zh" ? "语法纠正" : "Grammar Correction"}
                  </span>
                </li>
                {plan.id !== "free" && (
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500 shrink-0" />
                    <span>
                      {lang === "zh" ? "雅思模式" : "IELTS Mode"}
                    </span>
                  </li>
                )}
                {plan.id === "yearly" && (
                  <>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500 shrink-0" />
                      <span>
                        {lang === "zh" ? "学习报告" : "Learning Report"}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500 shrink-0" />
                      <span>
                        {lang === "zh" ? "个性化计划" : "Personalized Plan"}
                      </span>
                    </li>
                  </>
                )}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                variant={plan.popular ? "default" : "outline"}
              >
                {plan.price === 0 ? t("pricing.get.started") : t("pricing.subscribe")}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Features Comparison Table */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-center mb-8">
          {t("pricing.compare")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium">{t("pricing.feature")}</th>
                <th className="text-center py-3 px-4 font-medium">{t("pricing.free")}</th>
                <th className="text-center py-3 px-4 font-medium">{t("pricing.monthly")}</th>
                <th className="text-center py-3 px-4 font-medium">{t("pricing.quarterly")}</th>
                <th className="text-center py-3 px-4 font-medium">{t("pricing.yearly")}</th>
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => (
                <tr key={feature.name} className="border-b last:border-0">
                  <td className="py-3 px-4">{feature.name}</td>
                  {(["free", "paid", "paid", "paid"] as const).map(
                    (type, i) => {
                      const value = getFeatureValue(feature, type);
                      return (
                        <td key={i} className="text-center py-3 px-4">
                          {typeof value === "boolean" ? (
                            value ? (
                              <Check className="h-5 w-5 text-green-500 inline" />
                            ) : (
                              <X className="h-5 w-5 text-red-400 inline" />
                            )
                          ) : (
                            <span className="text-sm">{value}</span>
                          )}
                        </td>
                      );
                    }
                  )}
                </tr>
              ))}
              <tr className="border-b last:border-0">
                <td className="py-3 px-4">IELTS Mode</td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <Check className="h-5 w-5 text-green-500 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <Check className="h-5 w-5 text-green-500 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <Check className="h-5 w-5 text-green-500 inline" />
                </td>
              </tr>
              <tr className="border-b last:border-0">
                <td className="py-3 px-4">
                  {lang === "zh" ? "学习报告" : "Learning Report"}
                </td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <Check className="h-5 w-5 text-green-500 inline" />
                </td>
              </tr>
              <tr className="border-b last:border-0">
                <td className="py-3 px-4">
                  {lang === "zh" ? "个性化计划" : "Personalized Plan"}
                </td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <X className="h-5 w-5 text-red-400 inline" />
                </td>
                <td className="text-center py-3 px-4">
                  <Check className="h-5 w-5 text-green-500 inline" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
