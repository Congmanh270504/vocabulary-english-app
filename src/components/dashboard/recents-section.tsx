import { ListWithCard, ListWithCardUser } from "@/types/flashcard";
import { FlashcardSetCard } from "@/components/dashboard/flashcard-set-card";
import { List, Word } from "@/generated/prisma";
import Link from "next/link";

export function RecentsSection({
  listWords,
}: {
  listWords: ListWithCardUser[];
}) {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold text-foreground">Recents</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {listWords.map((set) => (
          <Link key={set.id} href={`/list-vocabulary/${set.id}`}>
            <FlashcardSetCard
              termCount={set.words.length}
              author={set.user.username}
              key={set.id}
              userImage={set.user.img || ""}
              {...set}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
