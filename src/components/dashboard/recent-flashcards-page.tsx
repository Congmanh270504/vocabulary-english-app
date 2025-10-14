"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Eye,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { List, User as PrismaUser } from "@/generated/prisma";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface ListWithAuthor extends List {
  user: PrismaUser;
  _count: {
    words: number;
  };
}

interface RecentFlashcardsPageProps {
  flashcards: ListWithAuthor[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

const formatDate = (date: Date | string | null) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export function RecentFlashcardsPage({
  flashcards,
  totalCount,
  currentPage,
  totalPages,
}: RecentFlashcardsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    router.push(`/flashcards?${params.toString()}`);
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push(-1); // Ellipsis
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push(-1); // Ellipsis
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push(-1); // Ellipsis
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push(-2); // Ellipsis
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (flashcards.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto h-16 w-16 text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No flashcards found
        </h3>
        <p className="text-gray-500">
          There are no public flashcard sets with 20+ words yet.
        </p>
        <Link href="/create-flash-cards">
          <Button className="mt-4">Create Your First Set</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with stats */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <div className="text-sm text-gray-600">
            Showing {(currentPage - 1) * 20 + 1}-
            {Math.min(currentPage * 20, totalCount)} of {totalCount} flashcard
            sets
          </div>
        </div>

        <div className="text-sm text-gray-500">
          Page {currentPage} of {totalPages}
        </div>
      </div>

      {/* Grid of flashcards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {flashcards.map((flashcard) => (
          <FlashcardItem key={flashcard.id} flashcard={flashcard} />
        ))}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 py-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {getPageNumbers().map((page, index) => {
            if (page === -1 || page === -2) {
              return (
                <span key={`ellipsis-${index}`} className="px-2 text-gray-400">
                  ...
                </span>
              );
            }

            return (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(page)}
                className="min-w-[40px]"
              >
                {page}
              </Button>
            );
          })}

          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Footer info */}
      <div className="text-center text-sm text-gray-500 py-4 border-t">
        Total: {totalCount} flashcard sets • Only showing sets with 20+ words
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
    <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-lg font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight">
            {flashcard.title}
          </CardTitle>
          <Badge
            variant={flashcard.isPublic ? "default" : "secondary"}
            className={`shrink-0 ${
              flashcard.isPublic ? "bg-green-100 text-green-700" : ""
            }`}
          >
            {flashcard.isPublic ? "Public" : "Private"}
          </Badge>
        </div>

        {flashcard.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mt-2">
            {flashcard.description}
          </p>
        )}
      </CardHeader>

      <CardContent className="p-5 pt-0">
        <div className="space-y-4">
          {/* Author Info */}
          <div className="flex items-center gap-3">
            <Avatar className="w-8 h-8 ring-2 ring-gray-100">
              <AvatarImage src={flashcard.user.img || undefined} />
              <AvatarFallback className="text-xs bg-blue-100 text-blue-700 font-medium">
                {getInitials(flashcard.user)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">
                {getDisplayName(flashcard.user)}
              </p>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(flashcard.createdAt)}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-sm text-gray-600 bg-gray-50 px-2 py-1 rounded-md">
              <BookOpen className="w-4 h-4" />
              <span className="font-semibold">{flashcard._count.words}</span>
              <span>words</span>
            </div>
          </div>

          {/* Action Button */}
          <Link href={`/list-vocabulary/${flashcard.id}`} className="block">
            <Button
              size="sm"
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md"
            >
              <Eye className="w-4 h-4 mr-2" />
              Study Now
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
