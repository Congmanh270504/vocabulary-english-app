"use server";

import { List } from "@/generated/prisma";
import prisma from "@/lib/prisma";
import { ListWithCard } from "@/types/flashcard";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function createFlashcardSet(flashcardSet: ListWithCard) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { status: 401, message: "Unauthorized" };
    }
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return { status: 404, message: "User not found" };
    }

    await prisma.list.create({
      data: {
        title: flashcardSet.title,
        userId: user.id,
        words: {
          create: flashcardSet.cards.map((card) => ({
            term: card.term,
            definition: card.definition,
          })),
        },
      },
    });
    return { status: 200, message: "Created flashcard set successfully" };
  } catch (error) {
    console.log("Error creating flashcard set:", error);
    throw error;
  }
}
