// app/dashboard/stories/[slug]/page.tsx
import { notFound } from "next/navigation";
import { STORIES, getStory } from "@/app/data/stories";
import { StoryWorkspace } from "@/app/components/stories/StoryWorkspace";

export function generateStaticParams() {
  return STORIES.map((s) => ({ slug: s.slug }));
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) {
    notFound();
  }
  return <StoryWorkspace story={story} />;
}
