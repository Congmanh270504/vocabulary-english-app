import prisma from "@/lib/prisma";
import React from "react";
import ExamClient from "./exam-client";

interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { listId } = await params;
  const listWords = await prisma.word.findMany({
    where: { listId: listId },
    select: {
      id: true,
      term: true,
      definition: true,
    },
  });

  if (listWords.length < 4) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Not enough words for test</h1>
          <p className="text-gray-600">
            Need at least 4 words in the list to create a test with 4 answer
            choices.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <ExamClient words={listWords} />
    </div>
  );
};

export default Page;
