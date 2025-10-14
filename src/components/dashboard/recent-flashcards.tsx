"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Eye, BookOpen, Calendar } from "lucide-react";
import { List, User as PrismaUser } from "@/generated/prisma";
import Link from "next/link";

interface ListWithAuthor extends List {
  user: PrismaUser;
  _count: {
    words: number;
  };
}

interface RecentFlashcardsProps {
  flashcards: ListWithAuthor[];
  totalCount: number;
}

const formatDate = (date: Date | string | null) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export function RecentFlashcards({
  flashcards,
  totalCount,
}: RecentFlashcardsProps) {
  const carouselItems = flashcards.slice(0, 6);

  if (flashcards.length === 0) {
    return (
      <div className="text-center py-8">
        <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500">No flashcard sets found with 20+ words</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Recent Flashcards
          </h2>
          <p className="text-gray-600">
            Latest vocabulary sets with 20+ words ({totalCount} total)
          </p>
        </div>
        <Link href="/flashcards">
          <Button
            variant="outline"
            className="hover:bg-blue-50 hover:border-blue-200"
          >
            Show All ({totalCount})
          </Button>
        </Link>
      </div>

      {/* Carousel View - 6 items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {carouselItems.map((flashcard) => (
          <FlashcardItem key={flashcard.id} flashcard={flashcard} />
        ))}
      </div>
    </div>
  );
}

interface FlashcardItemProps {
  flashcard: ListWithAuthor;
}

function FlashcardItem({ flashcard }: FlashcardItemProps) {
  const getInitials = (user: PrismaUser) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    if (user.username) {
      return user.username.slice(0, 2).toUpperCase();
    }
    return "U";
  };

  const getDisplayName = (user: PrismaUser) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.username || "Anonymous";
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <CardHeader className="p-6 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
              {flashcard.title}
            </CardTitle>
            {flashcard.description && (
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {flashcard.description}
              </p>
            )}
          </div>
          <Badge
            variant={flashcard.isPublic ? "default" : "secondary"}
            className="shrink-0"
          >
            {flashcard.isPublic ? "Public" : "Private"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 pt-2">
        <div className="space-y-3">
          {/* Author Info */}
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={flashcard.user.img || undefined} />
              <AvatarFallback className="text-xs bg-blue-100 text-blue-700">
                {getInitials(flashcard.user)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">
                {getDisplayName(flashcard.user)}
              </p>
              <p className="text-xs text-gray-500">
                {formatDate(flashcard.createdAt)}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              <span className="font-medium">{flashcard._count.words}</span>
              <span>words</span>
            </div>
          </div>

          {/* Action Button */}
          <Link href={`/list-vocabulary/${flashcard.id}`}>
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              <Eye className="w-4 h-4 mr-2" />
              Study Now
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
