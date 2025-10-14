import { RecentList } from "@/types/flashcard";
import { FlashcardSetCard } from "@/components/dashboard/flashcard-set-card";
import Link from "next/link";

export function RecentsSection({ listWords }: { listWords: RecentList[] }) {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold text-foreground">Recents</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {listWords.map((set) => (
          <Link key={set.id} href={`/list-vocabulary/${set.list.id}`}>
            <FlashcardSetCard key={set.id} set={set.list} />
          </Link>
        ))}
      </div>
    </section>
  );
}
