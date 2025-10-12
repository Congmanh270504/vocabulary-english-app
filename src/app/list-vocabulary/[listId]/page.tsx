import { SpinnerCustom } from "@/components/ui/spinner";
import React, { Suspense } from "react";
import Menu from "./menu";
import FlashcardViewer from "@/components/flashcard-viewer";
import ListWords from "./list-words";
interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { listId } = await params;

  return (
    <Suspense fallback={<SpinnerCustom />}>
      <main className="h-full bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div className="w-full">
          <div className="mb-6">
            <Menu />
          </div>

          <div className="mb-6">
            <FlashcardViewer />
          </div>

          <div className="mb-6">
            <ListWords />
          </div>
        </div>
      </main>
    </Suspense>
  );
};

export default Page;
