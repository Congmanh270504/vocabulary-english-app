import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { SignIn } from "@clerk/nextjs";
import LayoutListVocabulary from "./layout-list-vocabulary";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{
    listId: string;
  }>;
}

export default async function Layout({ children, params }: LayoutProps) {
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
      words: {
        include: {
          stars: {
            where: {
              userId: userData.id,
            },
          },
        },
      },
      user: true,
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
    <LayoutListVocabulary listWords={listWords}>
      {children}
    </LayoutListVocabulary>
  );
}
