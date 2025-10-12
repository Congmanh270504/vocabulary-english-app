"use server";

import { List } from "@/generated/prisma";
import prisma from "@/lib/prisma";
import { ListWithCard } from "@/types/flashcard";
import { auth, currentUser } from "@clerk/nextjs/server";

export async function createFlashcardSet(flashcardSet: ListWithCard) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return null;
    }

    await prisma.list.create({
      data: {
        title: flashcardSet.title,
        userId: userId,
        words: {
          create: flashcardSet.cards.map((card) => ({
            term: card.term,
            definition: card.definition,
          })),
        },
      },
    });
    return "Created flashcard set successfully";
  } catch (error) {
    console.log("Error creating flashcard set:", error);
    throw error;
  }
}
