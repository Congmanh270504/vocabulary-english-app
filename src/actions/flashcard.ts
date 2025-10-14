"use server";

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

    const data = await prisma.list.create({
      data: {
        title: flashcardSet.title,
        userId: user.id,
        words: {
          create: flashcardSet.words.map((word) => ({
            term: word.term,
            definition: word.definition,
          })),
        },
      },
    });
    return {
      status: 200,
      message: "Created flashcard set successfully",
      listId: data.id.toString(),
    };
  } catch (error) {
    console.log("Error creating flashcard set:", error);
    return { status: 500, message: "Internal server error" };
  }
}

export async function getFlashcardSet(listId: string) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { status: 401, message: "Unauthorized", data: null };
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return { status: 404, message: "User not found", data: null };
    }

    const list = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
      },
      include: {
        words: true,
      },
    });

    if (!list) {
      return { status: 404, message: "Flashcard set not found", data: null };
    }

    return { status: 200, message: "Success", data: list };
  } catch (error) {
    console.log("Error getting flashcard set:", error);
    return { status: 500, message: "Internal server error", data: null };
  }
}

export async function updateFlashcardSet(
  listId: string,
  flashcardSet: ListWithCard
) {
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

    // Check if the list belongs to the user
    const existingList = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
      },
    });

    if (!existingList) {
      return { status: 404, message: "Flashcard set not found" };
    }

    // Delete existing words and create new ones
    await prisma.word.deleteMany({
      where: { listId },
    });

    await prisma.list.update({
      where: { id: listId },
      data: {
        title: flashcardSet.title,
        description: flashcardSet.description,
        isPublic: flashcardSet.isPublic,
        words: {
          create: flashcardSet.words.map((word) => ({
            term: word.term,
            definition: word.definition,
          })),
        },
      },
    });

    return { status: 200, message: "Updated flashcard set successfully" };
  } catch (error) {
    console.log("Error updating flashcard set:", error);
    return { status: 500, message: "Internal server error" };
  }
}

export async function deleteFlashcardSet(listId: string) {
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

    // Check if the list belongs to the user
    const existingList = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
      },
    });

    if (!existingList) {
      return { status: 404, message: "Flashcard set not found" };
    }

    // Delete the list (cascade will delete words)
    await prisma.list.delete({
      where: { id: listId },
    });

    return { status: 200, message: "Deleted flashcard set successfully" };
  } catch (error) {
    console.log("Error deleting flashcard set:", error);
    return { status: 500, message: "Internal server error" };
  }
}

export async function getUserFlashcardSets() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return { status: 401, message: "Unauthorized", data: null };
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return { status: 404, message: "User not found", data: null };
    }

    const lists = await prisma.list.findMany({
      where: { userId: user.id },
      include: {
        words: true,
        _count: {
          select: { words: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return { status: 200, message: "Success", data: lists };
  } catch (error) {
    console.log("Error getting flashcard sets:", error);
    return { status: 500, message: "Internal server error", data: null };
  }
}

export async function toggleFlashcardSetVisibility(listId: string) {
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

    // Check if the list belongs to the user
    const existingList = await prisma.list.findFirst({
      where: {
        id: listId,
        userId: user.id,
      },
    });

    if (!existingList) {
      return { status: 404, message: "Flashcard set not found" };
    }

    // Toggle the isPublic status
    const updatedList = await prisma.list.update({
      where: { id: listId },
      data: {
        isPublic: !existingList.isPublic,
      },
    });

    return {
      status: 200,
      message: `Set ${
        updatedList.isPublic ? "public" : "private"
      } successfully`,
      isPublic: updatedList.isPublic,
    };
  } catch (error) {
    console.log("Error toggling flashcard set visibility:", error);
    return { status: 500, message: "Internal server error" };
  }
}
