"use server";
import prisma from "@/lib/prisma";

export async function setStarWord(
  wordId: string,
  star: boolean,
  clerkId: string
) {
  try {
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });
    
    if (!user) {
      return { status: 404, message: "User not found" };
    }

    if (star) {
      // Add star
      await prisma.star.create({
        data: {
          wordId,
          userId: user.id,
        },
      });
    } else {
      // Remove star
      await prisma.star.deleteMany({
        where: {
          wordId,
          userId: user.id,
        },
      });
    }
    return { status: 200, message: "Success" };
  } catch (error) {
    console.log("Error setting star word:", error);
    return { status: 500, message: "Internal server error" };
  }
}
