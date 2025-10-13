import { QuizCard } from "@/components/quiz-card";
import prisma from "@/lib/prisma";
import React from "react";

interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}
const Page = async ({ params }: PageProps) => {
  const { listId } = await params;

  const listWords = await prisma.word.findMany({
    where: { listId: listId },
  });

  if (!listWords || listWords.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            List not found
          </h1>
          <p className="text-gray-600">
            The vocabulary list you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <QuizCard listWords={listWords} />
      </div>
    </div>
  );
};

export default Page;
