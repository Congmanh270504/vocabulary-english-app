import prisma from "@/lib/prisma";
import React from "react";
import ExamClient from "./exam-client";
import { currentUser } from "@clerk/nextjs/server";
import { SignIn } from "@clerk/nextjs";

interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { listId } = await params;
  const user = await currentUser();
  if (!user)
    return (
      <div className="items-center justify-center flex h-full ">
        <SignIn />
      </div>
    );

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
    <div className="container mx-auto p-6">
      <ExamClient words={listWords.words} />
    </div>
  );
};

export default Page;
