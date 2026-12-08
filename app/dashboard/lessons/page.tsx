// app/dashboard/lessons/page.tsx
"use client";

import { useUser, useAuth } from "@clerk/clerk-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { usePlatform } from "@/hooks/usePlatform";
import { MobileLessons } from "@/app/components/dashboard/MobileLessons";
import { WebLessonsHub } from "@/app/components/dashboard/WebLessonsHub";
import { FALLBACK_MODULES, mergeWithFallbackModules } from "@/app/data/syllabus";

type HubParam = "beginner-1" | "beginner-2" | null;

function parseHubParam(raw: string | null): HubParam {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "beginner-1" || normalized === "beginner1") {
    return "beginner-1";
  }
  if (normalized === "beginner-2" || normalized === "beginner2") {
    return "beginner-2";
  }
  return null;
}

function LessonsPageRouterInner() {
  const { user, isLoaded } = useUser();
  const { getToken } = useAuth();
  const { isNative, isReady } = usePlatform();
  const searchParams = useSearchParams();
  const initialHub = parseHubParam(searchParams.get("hub"));

  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const safetyTimer = setTimeout(() => {
      if (isMounted) {
        setModules(FALLBACK_MODULES);
        setLoading(false);
      }
    }, 5000);

    const fetchData = async () => {
      if (!isLoaded) return;
      if (isLoaded && !user) {
        if (isMounted) {
          setModules(FALLBACK_MODULES);
          setLoading(false);
        }
        clearTimeout(safetyTimer);
        return;
      }
      try {
        const token = await getToken();
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/progress?user_id=${user.id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await res.json();
        if (isMounted) {
          if (data.modules && data.modules.length > 0) {
            setModules(mergeWithFallbackModules(data.modules));
          } else {
            setModules(FALLBACK_MODULES);
          }
        }
      } catch {
        if (isMounted) setModules(FALLBACK_MODULES);
      } finally {
        if (isMounted) setLoading(false);
        clearTimeout(safetyTimer);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [user, isLoaded, getToken]);

  if (loading || !isReady) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 size={40} className="animate-spin text-brand" />
      </div>
    );
  }

  if (isNative) {
    return <MobileLessons modules={modules} initialHub={initialHub} />;
  }

  const sorted = [...modules].sort(
    (a, b) => Number(a.module_id) - Number(b.module_id)
  );
  const nextModule =
    sorted.find(
      (m) => m.status !== "completed" && m.progress < m.lesson_count
    ) ||
    sorted[0] ||
    FALLBACK_MODULES[0];
  const mod1 = sorted.find((m) => Number(m.module_id) === 1);
  const isBrandNew =
    Boolean(mod1) &&
    Number(mod1.progress || 0) === 0 &&
    mod1.status !== "completed";

  return (
    <WebLessonsHub
      modules={sorted}
      nextModule={nextModule}
      isBrandNew={isBrandNew}
      initialHub={initialHub}
    />
  );
}

export default function LessonsPageRouter() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 size={40} className="animate-spin text-brand" />
        </div>
      }
    >
      <LessonsPageRouterInner />
    </Suspense>
  );
}
