import { getRecentFlashcards } from "@/actions/flashcard-recent";
import { SignIn } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { RecentFlashcardsPage } from "@/components/dashboard/recent-flashcards-page";

interface PageProps {
  searchParams: Promise<{
    page?: string;
    limit?: string;
  }>;
}

export default async function FlashcardsPage({ searchParams }: PageProps) {
  const user = await currentUser();
  if (!user)
    return (
      <div className="items-center justify-center flex h-full ">
        <SignIn />
      </div>
    );

  const params = await searchParams;
  const page = parseInt(params.page || "1");
  const limit = parseInt(params.limit || "20");

  const flashcardsData = await getRecentFlashcards({
    page,
    limit,
    minWords: 20,
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 md:p-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            All Flashcards
          </h1>
          <p className="text-gray-600">
            Browse all public vocabulary sets with 20+ words
          </p>
        </div>

        <Suspense fallback={<Spinner />}>
          <RecentFlashcardsPage
            flashcards={flashcardsData.data}
            totalCount={flashcardsData.totalCount}
            currentPage={flashcardsData.currentPage}
            totalPages={flashcardsData.totalPages}
          />
        </Suspense>
      </div>
    </main>
  );
}

export const metadata = {
  title: "All Flashcards | Vocabulary App",
  description: "Browse all public vocabulary flashcard sets",
};
