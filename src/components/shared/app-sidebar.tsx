"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { useTranslation } from "@/hooks/use-translation";

const NAV_ITEMS = [
  { href: "/app", labelKey: "nav.dashboard", icon: "📊" },
  { href: "/app/speak", labelKey: "nav.speak", icon: "🎙️" },
  { href: "/app/write", labelKey: "nav.write", icon: "✍️" },
  { href: "/app/ielts", labelKey: "nav.ielts", icon: "🎯" },
  { href: "/app/history", labelKey: "nav.history", icon: "📖" },
  { href: "/app/settings", labelKey: "nav.settings", icon: "⚙️" },
];

interface User {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export function AppSidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const { t, lang } = useTranslation();
  const initials = (user.name || user.email || "U").charAt(0).toUpperCase();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="border-b px-6 py-4">
          <Link href="/app" className="font-bold text-xl">
            SpeakWrite
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                pathname === item.href
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span>{item.icon}</span>
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>

        {/* Language Switcher */}
        <div className="border-t px-3 py-2">
          <LanguageSwitcher />
        </div>

        {/* User */}
        <div className="border-t p-4">
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full">
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start text-sm">
                  <span className="font-medium">
                    {user.name || (lang === "zh" ? "用户" : "User")}
                  </span>
                  <span className="text-xs text-muted-foreground truncate max-w-[140px]">
                    {user.email}
                  </span>
                </div>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <Link href="/app/settings">
                <div className="px-2 py-1.5 text-sm rounded hover:bg-muted cursor-pointer">
                  {t("nav.settings")}
                </div>
              </Link>
              <Link href="/api/auth/signout">
                <div className="px-2 py-1.5 text-sm rounded hover:bg-muted cursor-pointer">
                  {t("logout")}
                </div>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </aside>
  );
}
