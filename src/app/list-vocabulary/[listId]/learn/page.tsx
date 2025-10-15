import { QuizCard } from "@/components/quiz-card";
import prisma from "@/lib/prisma";
import { SignIn } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import React from "react";

interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}
const Page = async ({ params }: PageProps) => {
  const user = await currentUser();
  if (!user)
    return (
      <div className="items-center justify-center flex h-full ">
        <SignIn />
      </div>
    );

  const { listId } = await params;

  const userData = await prisma.user.findUnique({
    where: { clerkId: user.id },
  });

  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            No User Data Found
          </h1>
          <p className="text-gray-600">
            The current user data you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  const listWords = await prisma.list.findUnique({
    where: { id: listId },
    include: {
      words: true,
    },
  });

  if (!listWords) {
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

  if (listWords.userId !== userData.id && !listWords.isPublic) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Access Denied
          </h1>
          <p className="text-gray-600">
            You do not have permission to view this vocabulary list.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <QuizCard listWords={listWords.words} />
      </div>
    </div>
  );
};

export default Page;
