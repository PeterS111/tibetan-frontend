// app/dashboard/DashboardShell.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UserButton, useUser, useAuth, useClerk } from "@clerk/clerk-react";

import { useEffect, useState, Suspense } from "react";
import {
  LayoutDashboard,
  Settings,
  Menu,
  X,
  LogOut,
  Heart,
  HelpCircle,
  MessageSquarePlus,
  Home,
  BookOpen,
  MessagesSquare,
  BookOpenText,
  ListOrdered,
  Dumbbell,
  BarChart2,
  User,
  Sparkles,
  Receipt,
  Award,
  ShoppingBag,
  ArrowLeftRight,
} from "lucide-react";

import { usePlatform } from "@/hooks/usePlatform";
import { useTimeTracker } from "@/hooks/useTimeTracker";
import { DevBypassProvider, useDevBypass } from "@/hooks/useDevBypass";

function ShellSearchModeSync({ onMode }: { onMode: (m: string) => void }) {
  const searchParams = useSearchParams();
  const modeParam = searchParams.get("mode") || "";
  useEffect(() => {
    onMode(modeParam);
  }, [modeParam, onMode]);
  return null;
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const { signOut } = useClerk();
  const { isDevUnlocked, isPaymentsOwner } = useDevBypass();

  const [profile, setProfile] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [aiModeParam, setAiModeParam] = useState<string>("");

  const { isNative, isCapacitor, isReady } = usePlatform();
  useTimeTracker();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace("/");
      return;
    }

    let isMounted = true;
    const fetchData = async () => {
      if (isLoaded && user) {
        try {
          const token = await getToken();
          if (!token) return;

          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/progress?user_id=${user.id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const data = await res.json();

          if (isMounted && data.profile) {
            setProfile(data.profile);

            // Auto-sync missing email / full_name from Clerk to Supabase user_profiles
            const clerkEmail =
              user.primaryEmailAddress?.emailAddress?.trim() || "";
            const clerkName = (
              user.fullName ||
              [user.firstName, user.lastName].filter(Boolean).join(" ")
            ).trim();
            const needsEmailSync = Boolean(
              clerkEmail && data.profile.email !== clerkEmail
            );
            const needsNameSync = Boolean(
              clerkName && data.profile.full_name !== clerkName
            );

            if (needsEmailSync || needsNameSync) {
              fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sync-profile`, {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  email: clerkEmail,
                  full_name: clerkName,
                }),
              }).catch(() => {});
            }

            if (
              !data.profile.learning_goals &&
              window.location.pathname !== "/onboarding"
            ) {
              router.replace("/onboarding");
            }
          }
        } catch {}
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [user, isLoaded, isSignedIn, getToken, router]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {}
    if (typeof window !== "undefined") {
      localStorage.clear();
      sessionStorage.clear();
    }
    router.replace("/");
  };

  const libraryItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Lessons", href: "/dashboard/lessons", icon: BookOpen },
    { name: "Phrases", href: "/dashboard/phrases", icon: MessagesSquare },
    { name: "Stories", href: "/dashboard/stories", icon: BookOpenText },
    { name: "Treasury of Lists", href: "/dashboard/lists", icon: ListOrdered },
    { name: "Progress", href: "/dashboard/progress", icon: BarChart2 },
  ];
  const ownerItems = isPaymentsOwner
    ? [{ name: "Payments & Orders", href: "/dashboard/payments", icon: Receipt }]
    : [];
  const devItems = isDevUnlocked
    ? [
        {
          name: "AI Translator",
          href: "/dashboard/ai-tutor?mode=translate",
          icon: ArrowLeftRight,
        },
        { name: "AI Tutor", href: "/dashboard/ai-tutor?mode=tutor", icon: Sparkles },
      ]
    : [];

  const moreItems = [
    { name: "Settings", href: "/dashboard/profile", icon: Settings },
    { name: "Support", href: "/support", icon: HelpCircle },
    { name: "Feedback", href: "/dashboard/feedback", icon: MessageSquarePlus },
    // Hide external Stripe shop & donation links inside native Capacitor app (Google Play / Apple Billing compliance)
    ...(!isCapacitor
      ? [
          { name: "Shop", href: "/shop", icon: ShoppingBag },
          { name: "Donate", href: "/donate", icon: Heart },
        ]
      : []),
  ];

  const isNavItemActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/dashboard/progress") {
      return (
        pathname === "/dashboard/progress" ||
        pathname.startsWith("/dashboard/progress/") ||
        pathname === "/dashboard/certificates" ||
        pathname.startsWith("/dashboard/certificates/") ||
        pathname === "/dashboard/certificate" ||
        pathname.startsWith("/dashboard/certificate/")
      );
    }
    if (href.startsWith("/dashboard/ai-tutor")) {
      if (!pathname?.startsWith("/dashboard/ai-tutor")) return false;
      return href.includes("mode=translate")
        ? aiModeParam === "translate"
        : aiModeParam !== "translate";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const currentPageName =
    [...libraryItems, ...ownerItems, ...devItems, ...moreItems].find((i) =>
      isNavItemActive(i.href)
    )?.name || "Dashboard";

  const isBeginner2Lesson = /^\/dashboard\/lessons\/([89]|\d{2,})/.test(
    pathname || ""
  );
  const isAiTutorPage = Boolean(pathname?.startsWith("/dashboard/ai-tutor"));

  if (!isReady) {
    return <div className="min-h-[100dvh] bg-paper" />;
  }

  if (isNative) {
    const mobileTabs = [
      { name: "Home", href: "/dashboard", icon: Home },
      { name: "Lessons", href: "/dashboard/lessons", icon: BookOpen },
      { name: "Practice", href: "/dashboard/practice", icon: Dumbbell },
      { name: "Progress", href: "/dashboard/progress", icon: BarChart2 },
      { name: "Profile", href: "/dashboard/profile", icon: User },
    ];

    return (
      <div className="flex flex-col h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-paper text-ink font-sans">
        <Suspense fallback={null}>
          <ShellSearchModeSync onMode={setAiModeParam} />
        </Suspense>
        <main
          className={`flex-1 w-full max-w-[100vw] bg-paper ${
            isAiTutorPage
              ? "overflow-hidden pb-[env(safe-area-inset-bottom)]"
              : "overflow-y-auto overflow-x-hidden pb-28"
          }`}
        >
          {children}
        </main>

        {!isAiTutorPage && (
          <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-border-subtle pb-safe pt-3 px-4 flex justify-between shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-50 rounded-t-3xl">
            {mobileTabs.map((tab) => {
              const isActive = isNavItemActive(tab.href);
              return (
                <Link
                  key={tab.name}
                  href={tab.href}
                  className="flex flex-col items-center justify-center gap-1.5 w-16 h-14 relative group mb-1"
                >
                  {isActive && (
                    <div className="absolute inset-0 bg-brand/10 rounded-2xl -z-10 scale-110" />
                  )}
                  <tab.icon
                    size={24}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={`transition-colors ${
                      isActive ? "text-brand-dark" : "text-ink-muted"
                    }`}
                  />
                  <span
                    className={`text-[10px] font-bold tracking-wide transition-colors ${
                      isActive ? "text-brand-dark" : "text-ink-muted"
                    }`}
                  >
                    {tab.name}
                  </span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden flex bg-paper text-ink font-sans">
      <aside className="w-64 h-screen sticky top-0 border-r border-border-subtle bg-paper hidden md:flex flex-col shrink-0 z-30 select-none">
        <Link
          href="/"
          className="flex items-center gap-3 px-6 py-8 hover:opacity-80 transition-opacity shrink-0"
        >
          <img
            src="/icon.png"
            alt="Learn Tibetan Logo"
            className="w-11 h-11 object-contain mix-blend-multiply opacity-90"
          />
          <div>
            <div className="font-serif font-medium text-lg leading-none text-ink">
              Learn Tibetan
            </div>
            <div className="text-[9px] font-bold tracking-[0.2em] text-ink-muted mt-1.5 uppercase">
              Scholar&apos;s Edition
            </div>
          </div>
        </Link>

        <div className="flex-1 overflow-y-auto custom-scrollbar pt-2 pb-6">
          <div className="text-eyebrow mb-3 px-6">Library</div>
          <nav className="space-y-0.5 mb-8">
            {libraryItems.map((item) => {
              const isActive = isNavItemActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-6 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-brand/5 text-ink font-medium"
                      : "text-ink-light hover:bg-surface-muted font-normal"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      size={16}
                      strokeWidth={isActive ? 2 : 1.5}
                      className={isActive ? "text-brand-dark" : "text-ink-muted"}
                    />
                    {item.name}
                  </div>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                  )}
                </Link>
              );
            })}
          </nav>

          {ownerItems.length > 0 && (
            <>
              <div className="text-eyebrow mb-3 px-6 flex items-center justify-between">
                <span>Accounts</span>
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-brand-light text-brand-dark border border-brand/30">
                  OWNER
                </span>
              </div>
              <nav className="space-y-0.5 mb-8">
                {ownerItems.map((item) => {
                  const isActive = isNavItemActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center justify-between px-6 py-2.5 text-sm transition-colors ${
                        isActive
                          ? "bg-brand/10 text-ink font-medium"
                          : "text-ink-light hover:bg-surface-muted font-normal"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon
                          size={16}
                          strokeWidth={isActive ? 2 : 1.5}
                          className={
                            isActive ? "text-brand-dark" : "text-ink-muted"
                          }
                        />
                        {item.name}
                      </div>
                      {isActive && (
                        <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </>
          )}

          {devItems.length > 0 && (
            <>
              <div className="text-eyebrow mb-3 px-6 flex items-center justify-between">
                <span>Developer Lab</span>
                <span className="text-[8px] px-1.5 py-0.5 rounded-full bg-brand-light text-brand-dark border border-brand/30">
                  DEV
                </span>
              </div>
              <nav className="space-y-0.5 mb-8">
                {devItems.map((item) => {
                  const isActive = isNavItemActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center justify-between px-6 py-2.5 text-sm transition-colors ${
                        isActive
                          ? "bg-brand/10 text-ink font-medium"
                          : "text-ink-light hover:bg-surface-muted font-normal"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon
                          size={16}
                          strokeWidth={isActive ? 2 : 1.5}
                          className={
                            isActive ? "text-brand-dark" : "text-ink-muted"
                          }
                        />
                        {item.name}
                      </div>
                      {isActive && (
                        <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </>
          )}

          <div className="text-eyebrow mb-3 px-6">More</div>
          <nav className="space-y-0.5">
            {moreItems.map((item) => {
              const isActive = isNavItemActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center justify-between px-6 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-brand/5 text-ink font-medium"
                      : "text-ink-light hover:bg-surface-muted font-normal"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon
                      size={16}
                      strokeWidth={isActive ? 2 : 1.5}
                      className={isActive ? "text-brand-dark" : "text-ink-muted"}
                    />
                    {item.name}
                  </div>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-brand" />
                  )}
                </Link>
              );
            })}
            <div className="pt-4 mt-4 px-6 border-t border-border-subtle mx-4">
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 py-2 text-sm text-ink-light hover:text-ink transition-colors w-full text-left"
              >
                <LogOut
                  size={16}
                  strokeWidth={1.5}
                  className="text-ink-muted"
                />
                Sign Out
              </button>
            </div>
          </nav>
        </div>

        <div className="p-6 border-t border-border-subtle bg-paper flex items-center gap-4 shrink-0">
          <div className="w-8 h-8 rounded-full bg-brand overflow-hidden flex items-center justify-center shrink-0">
            <UserButton
              appearance={{
                elements: { userButtonAvatarBox: "w-8 h-8 rounded-full" },
              }}
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <p className="text-sm font-medium text-ink truncate">
              {user?.firstName || "Student"} {user?.lastName || ""}
            </p>
            <div className="text-[10px] font-bold text-ink-muted tracking-wider uppercase mt-0.5">
              {profile?.is_dev_unlocked || isDevUnlocked
                ? "Developer"
                : "Scholar"}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border-subtle bg-surface-muted flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-ink-muted uppercase tracking-wider font-bold shrink-0">
          <Link href="/about" className="hover:text-ink transition-colors">
            About
          </Link>
          <Link href="/privacy" className="hover:text-ink transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-ink transition-colors">
            Terms
          </Link>
        </div>
      </aside>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-64 bg-paper h-full shadow-2xl flex flex-col animate-in slide-in-from-left-8 duration-300">
            <div className="p-4 flex items-center justify-between border-b border-border-subtle">
              <Link
                href="/"
                className="font-serif text-lg text-ink hover:text-brand-dark transition-colors"
              >
                Learn Tibetan
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-ink-light"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pt-4">
              {[...libraryItems, ...ownerItems, ...devItems, ...moreItems].map(
                (item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-6 py-3 text-sm text-ink-light hover:bg-surface-muted transition-colors"
                  >
                    <item.icon size={16} className="text-ink-muted" />
                    {item.name}
                  </Link>
                )
              )}
              <div className="px-6 py-3 mt-4 border-t border-border-subtle">
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 text-sm text-ink-light w-full text-left"
                >
                  <LogOut size={16} className="text-ink-muted" /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col h-screen min-h-0 overflow-hidden relative">
        {!isAiTutorPage && (
          <header className="h-24 border-b border-border-subtle bg-paper flex items-center justify-between px-8 md:px-12 shrink-0">
            <div>
              <div className="text-eyebrow text-ink-muted mb-2">
                Welcome back, {user?.firstName?.toUpperCase() || "STUDENT"}
              </div>
              <h2 className="text-2xl font-serif italic text-ink">
                {currentPageName}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end gap-2">
                <div className="text-eyebrow flex items-center gap-2">
                  Weekly Goal
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1 bg-border-subtle rounded-none">
                    <div className="h-full bg-brand w-[60%]" />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-brand shadow-sm" />
                </div>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden p-2 text-ink"
              >
                <Menu size={20} />
              </button>
            </div>
          </header>
        )}
        <div
          className={`flex-1 ${
            isAiTutorPage
              ? "overflow-hidden p-0 pt-3"
              : `overflow-y-auto overflow-x-hidden custom-scrollbar ${
                  isBeginner2Lesson
                    ? "p-4 md:p-6 xl:px-8 xl:py-6"
                    : "p-6 md:p-12"
                }`
          }`}
        >
          <Suspense fallback={null}>
            <ShellSearchModeSync onMode={setAiModeParam} />
          </Suspense>
          {children}
        </div>
      </main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DevBypassProvider>
      <DashboardShell>{children}</DashboardShell>
    </DevBypassProvider>
  );
}
