// app/dashboard/phrases/[groupId]/page.tsx
// Server Component exporting generateStaticParams() for static HTML export (`output: "export"`).

import Link from "next/link";
import { getPhraseGroup, PHRASE_GROUPS } from "@/app/data/phrases";
import { PhraseGroupWorkspace } from "@/app/components/phrases/PhraseGroupWorkspace";

export function generateStaticParams() {
  return PHRASE_GROUPS.map((group) => ({ groupId: group.id }));
}

export default async function PhraseGroupPage({
  params,
}: {
  params: Promise<{ groupId: string }>;
}) {
  const { groupId } = await params;
  const group = getPhraseGroup(groupId);

  if (!group) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="font-serif font-normal text-3xl text-ink">
          This phrase topic could not be found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-light">
          Return to the phrase library to choose a topic.
        </p>
        <Link
          href="/dashboard/phrases"
          className="mt-6 inline-flex min-h-11 items-center rounded-full bg-brand hover:bg-brand-dark px-6 text-sm font-bold text-ink transition-colors"
        >
          Open phrase library
        </Link>
      </div>
    );
  }

  return <PhraseGroupWorkspace group={group} />;
}
