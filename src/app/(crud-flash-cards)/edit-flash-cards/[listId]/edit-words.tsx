"use client";

import { useState, useEffect } from "react";
import {
  Globe,
  Plus,
  Upload,
  Lock,
  Grid3x3,
  Trash2,
  Import,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { DeleteSetDialog } from "../../create-flash-cards/delete-set-dialog";
import { List, Word } from "@/generated/prisma";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { ListWithCard } from "@/types/flashcard";
import { KeyboardShortcut } from "@/components/flashcard/create/keyboard-shorcut";
import ImportFlashcardList from "@/components/flashcard/import-flashcard-list";
import { updateFlashcardSet } from "@/actions/flashcard";
import { SignIn, useUser } from "@clerk/nextjs";
import { AddCardButton } from "@/components/flashcard/create/add-card-button";
import { FlashcardItem } from "@/components/flashcard/create/flashcard-item";

interface EditWordsProps {
  listId: string;
  initialData: ListWithCard;
}

export default function EditWords({ listId, initialData }: EditWordsProps) {
  const user = useUser();
  const router = useRouter();

  const [title, setTitle] = useState(initialData.title);
  const [description, setDescription] = useState(initialData.description || "");
  const [isPublic, setIsPublic] = useState(initialData.isPublic);

  const wordsWithClientIds = initialData.words.map((word) => ({
    ...word,
    id: word.id || Date.now().toString() + Math.random(),
  }));
  const [cards, setCards] = useState<Word[]>(wordsWithClientIds);
  const [isImport, setIsImport] = useState(false);
  const [originalData] = useState<ListWithCard>({
    ...initialData,
    words: wordsWithClientIds,
  });
  
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        addCard(cards.length - 1);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [cards.length]);

  if (!user.isLoaded) {
    return <div>Loading...</div>;
  }

  if (!user.isSignedIn) {
    return <SignIn fallbackRedirectUrl={`/edit-flash-cards/${listId}`} />;
  }

  if (!listId) {
    // router.push("/create-flash-cards");
    return <div>No list ID provided</div>;
  }

  const addCard = (afterIndex: number) => {
    const newCard: Word = {
      id: Date.now().toString() + Math.random(),
      term: "",
      definition: "",
      isNew: true,
      listId: listId,
      createdAt: null,
      updatedAt: null,
    };
    const newCards = [...cards];
    newCards.splice(afterIndex + 1, 0, newCard);
    setCards(newCards);
    setTimeout(() => {
      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === newCard.id ? { ...card, isNew: false } : card
        )
      );
    }, 500);
  };

  const updateCard = (id: string, field: keyof Word, value: string) => {
    setCards(
      cards.map((card) => (card.id === id ? { ...card, [field]: value } : card))
    );
  };

  const deleteCard = (id: string) => {
    if (cards.length > 1) {
      setCards(cards.filter((card) => card.id !== id));
    }
  };

  const onDeleteSet = () => {
    const newCard: Word = {
      id: Date.now().toString(),
      term: "",
      definition: "",
      isNew: true,
      listId: listId,
      createdAt: null,
      updatedAt: null,
    };
    setCards([newCard]);
  };

  const handleCloseImport = () => setIsImport(!isImport);

  const handleUpdateWordSet = async (redirect: boolean) => {
    try {
      // Filter out empty cards
      const validCards = cards.filter(
        (card) => card.term.trim() || card.definition.trim()
      );

      if (validCards.length === 0) {
        toast.error("Please add at least one card with content");
        return;
      }

      if (!title.trim()) {
        toast.error("Please enter a title");
        return;
      }

      const updatedList: ListWithCard = {
        id: listId,
        title,
        description,
        isPublic,
        userId: user.user?.id || "",
        createdAt: originalData?.createdAt || new Date(),
        updatedAt: new Date(),
        words: validCards,
      };

      const result = await updateFlashcardSet(listId, updatedList);
      if (result.status === 200) {
        toast.success(result.message);
        if (redirect) {
          router.push(`/list-vocabulary/${listId}`);
        } else {
          router.push(`/list-vocabulary/${listId}/learn`);
        }
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating Word set");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="sticky z-10 top-5 flex items-center justify-between mb-8 border rounded-lg bg-white px-6 py-4 shadow-md">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Edit Word set</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => handleUpdateWordSet(true)}
            >
              Save
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700 shadow-md"
              onClick={() => handleUpdateWordSet(false)}
            >
              Save and practice
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-8 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            {isPublic ? (
              <>
                <Globe className="w-4 h-4" />
                <span className="font-medium">Public</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span className="font-medium">Private</span>
              </>
            )}
          </div>
          <span>•</span>
          <span>
            Last updated{" "}
            {originalData.updatedAt
              ? new Date(originalData.updatedAt).toLocaleString()
              : "Unknown"}
          </span>
        </div>

        <div className="space-y-6 mb-8">
          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-medium bg-white border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500 transition-all"
          />

          <Textarea
            placeholder="Add a description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px] bg-white border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500 transition-all resize-none"
          />
        </div>

        {isImport ? (
          <ImportFlashcardList handleCloseImport={handleCloseImport} />
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  className="gap-2 hover:bg-gray-100 transition-colors"
                  onClick={() => handleCloseImport()}
                >
                  <Plus className="w-4 h-4" />
                  Import
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <KeyboardShortcut />
                <DeleteSetDialog onDeleteSet={onDeleteSet} />
              </div>
            </div>

            <div className="space-y-0">
              {cards.map((card, index) => (
                <div key={card.id}>
                  <FlashcardItem
                    card={card}
                    index={index + 1}
                    onUpdate={updateCard}
                    onDelete={deleteCard}
                    isNew={card.isNew}
                  />
                  <AddCardButton onAdd={() => addCard(index)} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
