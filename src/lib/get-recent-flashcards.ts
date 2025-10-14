import prisma from "@/lib/prisma";

export async function getRecentFlashcards() {
  try {
    const flashcards = await prisma.list.findMany({
      where: {
        isPublic: true,
        words: {
          some: {}, // Ensure the list has at least one word
        },
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            email: true,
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
    });

    // Filter lists that have at least 20 words
    const filteredFlashcards = flashcards.filter(
      (flashcard) => flashcard._count.words >= 20
    );

    // Transform the data to match component interface
    return filteredFlashcards.map((flashcard) => ({
      id: flashcard.id,
      title: flashcard.title,
      description: flashcard.description,
      isPublic: flashcard.isPublic,
      createdAt: flashcard.createdAt || new Date(),
      updatedAt: flashcard.updatedAt || new Date(),
      wordCount: flashcard._count.words,
      user: {
        id: flashcard.user.id,
        name:
          flashcard.user.firstName && flashcard.user.lastName
            ? `${flashcard.user.firstName} ${flashcard.user.lastName}`.trim()
            : flashcard.user.username || flashcard.user.email.split("@")[0],
        email: flashcard.user.email,
      },
    }));
  } catch (error) {
    console.error("Error fetching recent flashcards:", error);
    return [];
  }
}
