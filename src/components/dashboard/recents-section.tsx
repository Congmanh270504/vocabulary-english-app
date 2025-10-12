import { ListWithCard, ListWithCardUser } from "@/types/flashcard";
import { FlashcardSetCard } from "@/components/dashboard/flashcard-set-card";
import { List, Word } from "@/generated/prisma";

// Mock data based on the schema
const recentSets = [
  {
    id: "1",
    title: "READING - VOCAB 2",
    termCount: 62,
    author: "Ms_Hann",
    isDraft: false,
    isOwner: false,
  },
  {
    id: "2",
    title: "Untitled flashcard set",
    termCount: 2,
    author: "you",
    isDraft: true,
    isOwner: true,
  },
  {
    id: "3",
    title: "READING - VOCAB 3",
    termCount: 54,
    author: "Ms_Hann",
    isDraft: false,
    isOwner: false,
  },
  {
    id: "4",
    title: "VOCAB SỬA BÀI TẬP UNIT 10 - PRONOUNS",
    termCount: 17,
    author: "Ms_Hann",
    isDraft: false,
    isOwner: false,
  },
  {
    id: "5",
    title: "[SÁCH] VOCAB UNIT 10 - PRONOUNS",
    termCount: 29,
    author: "Ms_Hann",
    isDraft: false,
    isOwner: false,
  },
  {
    id: "6",
    title: "VOCAB SỬA BÀI TẬP UNIT 9 (CONJUNCTIONS)",
    termCount: 21,
    author: "Ms_Hann",
    isDraft: false,
    isOwner: false,
  },
];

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
          <FlashcardSetCard
            termCount={set.words.length}
            author={set.user.username}
            key={set.id}
            userImage={set.user.img || ""}
            {...set}
          />
        ))}
      </div>
    </section>
  );
}
