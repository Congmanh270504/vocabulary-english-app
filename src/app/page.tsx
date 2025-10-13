import { RecentsSection } from "@/components/dashboard/recents-section";
import prisma from "@/lib/prisma";
import { SignIn } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";

export default async function Home() {
  const user = await currentUser();
  if (!user) return <SignIn />;
  const userData = await prisma.user.findUnique({
    where: { clerkId: user.id },
  });

  if (!userData) {
    return <div>No User Data Found</div>;
  }

  const listWords = await prisma.recent.findMany({
    where: {
      userId: userData.id,
    },
    include: {
      list: {
        include: {
          user: true,
          _count: {
            select: { words: true },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 6,
  });

  if (!listWords) return <div>No List Words Found</div>;
  return (
    <main className="min-h-screen bg-background p-6 md:p-12">
      <div className="mx-auto max-w-7xl">
        <RecentsSection listWords={listWords} />
      </div>
    </main>
  );
}
