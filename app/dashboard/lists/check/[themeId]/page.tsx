// app/dashboard/lists/check/[themeId]/page.tsx
import { notFound } from "next/navigation";
import {
  ALL_THEME_CHECKS,
  getThemeCheck,
} from "@/app/lib/culturalThemeData";
import { ThemeCheckWorkspace } from "@/app/components/lists/ThemeCheckWorkspace";

export function generateStaticParams() {
  return ALL_THEME_CHECKS.map((check) => ({ themeId: check.id }));
}

export default async function ThemeCheckDetailPage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const check = getThemeCheck(themeId);
  if (!check) {
    notFound();
  }
  return <ThemeCheckWorkspace check={check} />;
}
