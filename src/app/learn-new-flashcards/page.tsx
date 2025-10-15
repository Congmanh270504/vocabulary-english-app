"use server";
import { getRecentFlashcardsCarousel } from "@/actions/flashcard-recent";
import { RecentFlashcards } from "@/components/dashboard/recent-flashcards";
import React from "react";

const Page = async () => {
  const recentFlashcards = await getRecentFlashcardsCarousel();

  return (
    <main className="min-h-screen bg-background p-6 md:p-12">
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Recent Flashcards Section */}
        {recentFlashcards.status === 200 && (
          <RecentFlashcards
            flashcards={recentFlashcards.data}
            totalCount={recentFlashcards.totalCount}
          />
        )}
      </div>
    </main>
  );
};

export default Page;
