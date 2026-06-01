"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LanguageSetting } from "./language-setting";
import { useTranslation } from "@/hooks/use-translation";

const accentOptions: Record<string, string> = {
  us: "American",
  uk: "British",
  au: "Australian",
  ca: "Canadian",
  in: "Indian",
};

const speedOptions: Record<string, string> = {
  slow: "Slow",
  normal: "Normal",
  fast: "Fast",
};

const planColors: Record<string, string> = {
  free: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  monthly: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  quarterly: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  yearly: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
};

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  provider: string;
  preferredAccent: string;
  preferredSpeed: string;
  createdAt: string;
}

interface Subscription {
  plan: string;
  status: string;
  currentPeriodEnd: string;
}

export default function SettingsPage() {
  const { t, lang } = useTranslation();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/user/profile");
        const data = await res.json();
        if (data.user) setUser(data.user);
        if (data.subscription) setSubscription(data.subscription);
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-muted-foreground">{t("common.error")}</p>
      </div>
    );
  }

  const currentPlan = subscription?.plan ?? "free";

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("settings.title")}</h1>
        <p className="text-muted-foreground">
          {t("settings.desc")}
        </p>
      </div>

      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("settings.profile.title")}</CardTitle>
          <CardDescription>
            {t("settings.profile.desc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-2xl font-semibold text-muted-foreground">
              {(user.name ?? user.email ?? "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-lg">{user.name ?? t("settings.unnamed")}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <Separator />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">{t("settings.member.since")}</p>
              <p className="font-medium">
                {new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("settings.account.type")}</p>
              <p className="font-medium capitalize">{user.provider}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("settings.subscription.title")}</CardTitle>
          <CardDescription>
            {t("settings.subscription.desc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{t("settings.current.plan")}</p>
            </div>
            <Badge className={planColors[currentPlan]}>
              {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)}
            </Badge>
          </div>

          {subscription ? (
            <>
              <Separator />
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">{t("settings.status")}</p>
                  <Badge
                    variant={
                      subscription.status === "active"
                        ? "default"
                        : "secondary"
                    }
                    className="mt-1"
                  >
                    {subscription.status === "active" ? t("settings.active") : t("settings.inactive")}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t("settings.period.ends")}</p>
                  <p className="font-medium">
                    {new Date(subscription.currentPeriodEnd).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-muted rounded-lg p-4 text-sm">
              <p className="text-muted-foreground">
                {t("settings.free.plan.hint")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("settings.preferences.title")}</CardTitle>
          <CardDescription>
            {t("settings.preferences.desc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">{t("settings.accent")}</p>
              <p className="font-medium">
                {accentOptions[user.preferredAccent] ?? user.preferredAccent}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("settings.speed")}</p>
              <p className="font-medium">
                {speedOptions[user.preferredSpeed] ?? user.preferredSpeed}
              </p>
            </div>
          </div>
          <Separator />
          <LanguageSetting />
          <Separator />
          <div className="bg-muted rounded-lg p-4 text-sm text-muted-foreground">
            <p>
              {t("settings.preferences.hint")}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
