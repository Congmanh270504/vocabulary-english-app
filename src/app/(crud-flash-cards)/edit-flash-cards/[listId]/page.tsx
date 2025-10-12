import React, { Suspense } from "react";
import EditWords from "./edit-words";
import { getFlashcardSet } from "@/actions/flashcard";
import { notFound } from "next/navigation";
import { SpinnerCustom } from "@/components/ui/spinner";

interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { listId } = await params;

  const result = await getFlashcardSet(listId);

  if (result.status !== 200 || !result.data) {
    notFound();
  }

  return (
    <Suspense fallback={<SpinnerCustom />}>
      <EditWords listId={listId} initialData={result.data} />
    </Suspense>
  );
};

export default Page;
