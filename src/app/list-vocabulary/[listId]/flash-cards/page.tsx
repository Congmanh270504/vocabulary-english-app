import FlashcardViewer from "@/components/flashcard-viewer";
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
  const { listId } = await params;
  const user = await currentUser();
  if (!user) return <SignIn />;

  const userData = await prisma.user.findUnique({
    where: { clerkId: user.id },
  });

  if (!userData) {
    return <div>No User Data Found</div>;
  }

  const listWords = await prisma.list.findUnique({
    where: { id: listId },
    include: {
      words: {
        include: {
          stars: {
            where: {
              userId: userData.id, // Chỉ lấy stars của current user
            },
          },
        },
      },
      user: true, // User tạo ra list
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
  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <FlashcardViewer listWords={listWords} />
      </div>
    </div>
  );
};

export default Page;
