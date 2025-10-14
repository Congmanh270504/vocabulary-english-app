"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Plus, Edit, Trash2, BookOpen, Globe, Lock, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  getUserFlashcardSets,
  deleteFlashcardSet,
  toggleFlashcardSetVisibility,
} from "@/actions/flashcard";
import { ListWithCard } from "@/types/flashcard";
import FlashCardManage from "./flash-card";
import ToggleSetPublic from "./toggle-set-public";

// import { Metadata } from "next";

// export const metadata: Metadata = {
//   title: "Manage Flashcards - Vocabulary App",
//   description: "Create, edit, and manage your vocabulary flashcard sets",
// };

// Utility function
const formatDate = (date: Date | string | null) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("vi-VN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Badge component definition
const badgeVariants = {
  default: "border-transparent bg-blue-600 text-white hover:bg-blue-700",
  secondary: "border-transparent bg-gray-100 text-gray-900 hover:bg-gray-200",
  outline: "text-gray-700 border-gray-300",
};

function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: React.ReactNode;
  variant?: keyof typeof badgeVariants;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors ${badgeVariants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

interface FlashcardSetWithCount extends ListWithCard {
  _count: {
    words: number;
  };
}

export default function ManageFlashcards() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [flashcardSets, setFlashcardSets] = useState<FlashcardSetWithCount[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && user) {
      fetchFlashcardSets();
    }
  }, [isLoaded, user]);

  const fetchFlashcardSets = async () => {
    try {
      setLoading(true);
      const result = await getUserFlashcardSets();
      if (result.status === 200 && result.data) {
        setFlashcardSets(result.data);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to fetch flashcard sets");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (listId: string) => {
    try {
      setDeletingId(listId);
      const result = await deleteFlashcardSet(listId);
      if (result.status === 200) {
        toast.success(result.message);
        setFlashcardSets((prev) => prev.filter((set) => set.id !== listId));
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to delete flashcard set");
      console.error(error);
    } finally {
      setDeletingId(null);
    }
  };

  if (!isLoaded) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Authentication Required
          </h2>
          <p className="text-gray-600">
            Please sign in to manage your flashcards.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Manage Your Flashcards
              </h1>
              <p className="text-gray-600 mt-2">
                Create, edit, and organize your vocabulary flashcard sets
              </p>
            </div>
            <Button
              onClick={() => router.push("/create-flash-cards")}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <Plus className="w-4 h-4" />
              Create New Set
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sets</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{flashcardSets.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Words</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {flashcardSets.reduce(
                  (total, set) => total + set._count.words,
                  0
                )}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Public Sets</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {flashcardSets.filter((set) => set.isPublic).length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Flashcard Sets Grid */}
        {loading ? (
          <LoadingGrid />
        ) : flashcardSets.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flashcardSets.map((set) => (
              <FlashcardSetCard
                key={set.id}
                set={set}
                onDelete={handleDelete}
                isDeleting={deletingId === set.id}
                onUpdateSet={(setId, newIsPublic) => {
                  setFlashcardSets((prev) =>
                    prev.map((s) =>
                      s.id === setId ? { ...s, isPublic: newIsPublic } : s
                    )
                  );
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FlashcardSetCard({
  set,
  onDelete,
  isDeleting,
  onUpdateSet,
}: {
  set: FlashcardSetWithCount;
  onDelete: (id: string) => void;
  isDeleting: boolean;
  onUpdateSet: (setId: string, newIsPublic: boolean) => void;
}) {
  const router = useRouter();

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 border hover:border-blue-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="flex justify-between text-lg line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
              {set.title}
              <ToggleSetPublic
                setData={set}
                onToggle={(newIsPublic) => {
                  onUpdateSet(set.id, newIsPublic);
                }}
              />
            </CardTitle>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {set._count.words} {set._count.words === 1 ? "word" : "words"}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Updated {formatDate(set.updatedAt)}
                </Badge>
              </div>
            </div>
          </div>
        </div>
        {set.description && (
          <p className="text-sm text-gray-600 line-clamp-2 mt-2">
            {set.description}
          </p>
        )}
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center ">
          <div className="flex items-center gap-2 justify-between w-full">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/list-vocabulary/${set.id}`)}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Eye className="w-4 h-4 mr-1" />
              View
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/edit-flash-cards/${set.id}`)}
              className="text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <Edit className="w-4 h-4 mr-1" />
              Edit
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={isDeleting}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    the flashcard set "{set.title}" and all {set._count.words}{" "}
                    words in it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(set.id)}
                    className="bg-red-600 hover:bg-red-700"
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Deleting..." : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <LoadingGrid />
      </div>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <Card key={i}>
          <CardHeader>
            <Skeleton className="h-6 w-full mb-2" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center">
              <Skeleton className="h-3 w-24" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  const router = useRouter();

  return (
    <div className="text-center py-12">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <BookOpen className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        No flashcard sets yet
      </h3>
      <p className="text-gray-600 mb-6 max-w-md mx-auto">
        Create your first flashcard set to start building your vocabulary
        collection.
      </p>
      <Button
        onClick={() => router.push("/create-flash-cards")}
        className="bg-blue-600 hover:bg-blue-700 gap-2"
      >
        <Plus className="w-4 h-4" />
        Create Your First Set
      </Button>
    </div>
  );
}
