import { SpinnerCustom } from "@/components/ui/spinner";
import React, { Suspense } from "react";
import Menu from "./menu";
import FlashcardViewer from "@/components/flashcard-viewer";
import ListWords from "./list-words";
import LayoutListVocabulary from "./layout-list-vocabulary";
import prisma from "@/lib/prisma";
import { ListWithWordsAndStars } from "@/types/flashcard";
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

  const [, listWords] = await Promise.all([
    prisma.recent.upsert({
      where: {
        userId_listId: {
          userId: userData.id,
          listId: listId,
        },
      },
      create: {
        userId: userData.id,
        listId: listId,
      },
      update: {
        userId: userData.id,
        listId: listId,
      },
    }),

    prisma.list.findUnique({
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
    }),
  ]);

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
    <Suspense fallback={<SpinnerCustom />}>
      <main className="h-full bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <LayoutListVocabulary listWords={listWords}>
          <div className="mb-6">
            <Menu listId={listId} />
          </div>

          <div className="mb-6">
            <FlashcardViewer />
          </div>

          <div className="mb-6">
            <ListWords />
          </div>
        </LayoutListVocabulary>
      </main>
    </Suspense>
  );
};

export default Page;
