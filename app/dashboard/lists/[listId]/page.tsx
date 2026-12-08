// app/dashboard/lists/[listId]/page.tsx
import { notFound } from "next/navigation";
import { CULTURAL_LISTS, getCulturalList } from "@/app/data/culturalLists";
import { CulturalListWorkspace } from "@/app/components/lists/CulturalListWorkspace";

export function generateStaticParams() {
  return CULTURAL_LISTS.map((list) => ({ listId: list.id }));
}

export default async function CulturalListDetailPage({
  params,
}: {
  params: Promise<{ listId: string }>;
}) {
  const { listId } = await params;
  const list = getCulturalList(listId);
  if (!list) {
    notFound();
  }
  return <CulturalListWorkspace list={list} />;
}
