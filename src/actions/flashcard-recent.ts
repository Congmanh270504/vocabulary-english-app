"use server";

import prisma from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";

interface GetRecentFlashcardsOptions {
  page?: number;
  limit?: number;
  minWords?: number;
}

export async function getRecentFlashcards({
  page = 1,
  limit = 20,
  minWords = 20,
}: GetRecentFlashcardsOptions = {}) {
  try {
    const user = await currentUser();
    if (!user) {
      throw new Error("User not authenticated");
    }

    const skip = (page - 1) * limit;

    // First, get all list IDs that have at least minWords words
    const listsWithEnoughWords = await prisma.list.findMany({
      where: {
        isPublic: true,
      },
      select: {
        id: true,
        _count: {
          select: {
            words: true,
          },
        },
      },
    });

    // Filter lists that have at least minWords words
    const validListIds = listsWithEnoughWords
      .filter((list) => list._count.words >= minWords)
      .map((list) => list.id);

    // Get flashcards with full data for valid lists
    const [flashcards, totalCount] = await Promise.all([
      prisma.list.findMany({
        where: {
          id: {
            in: validListIds,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              img: true,
              email: true,
              clerkId: true,
              createdAt: true,
              updatedAt: true,
            },
          },
          _count: {
            select: {
              words: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),

      // Total count
      validListIds.length,
    ]);

    return {
      status: 200,
      data: flashcards,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    };
  } catch (error) {
    console.error("Error fetching recent flashcards:", error);
    return {
      status: 500,
      message: "Failed to fetch recent flashcards",
      data: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 0,
    };
  }
}

// Function to get carousel data (first 6 items)
export async function getRecentFlashcardsCarousel() {
  return await getRecentFlashcards({ limit: 6 });
}
