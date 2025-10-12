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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { DeleteSetDialog } from "./delete-set-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { List, Word } from "@/generated/prisma";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ListWithCard } from "@/types/flashcard";
import { KeyboardShortcut } from "@/components/flashcard/create/keyboard-shorcut";
import ImportFlashcardList from "@/components/flashcard/import-flashcard-list";
import { createFlashcardSet } from "@/actions/flashcard";
import { SignIn, useUser } from "@clerk/nextjs";
import { AddCardButton } from "@/components/flashcard/create/add-card-button";
import { FlashcardItem } from "@/components/flashcard/create/flashcard-item";

export default function CreateWords() {
  const user = useUser();

  if (!user) {
    return <SignIn fallbackRedirectUrl="/create-flash-cards" />;
  }
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();

  const [isPublic, setIsPublic] = useState(true);
  const [words, setWords] = useState<Word[]>([
    {
      id: "1",
      term: "",
      definition: "",
      isNew: null,
      listId: "",
      createdAt: null,
      updatedAt: null,
    },
  ]);
  const [isImport, setIsImport] = useState(false);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        addCard(words.length);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [words.length]);

  const addCard = (afterIndex: number) => {
    const newCard: Word = {
      id: Date.now().toString(),
      term: "",
      definition: "",
      isNew: true,
      listId: "",
      createdAt: null,
      updatedAt: null,
    };
    const newCards = [...words];
    newCards.splice(afterIndex + 1, 0, newCard);
    setWords(newCards);
    setTimeout(() => {
      setWords((prevCards) =>
        prevCards.map((card) =>
          card.id === newCard.id ? { ...card, isNew: false } : card
        )
      );
    }, 500);
  };

  const updateCard = (id: string, field: keyof Word, value: string) => {
    setWords(
      words.map((word) => (word.id === id ? { ...word, [field]: value } : word))
    );
  };

  const deleteCard = (id: string) => {
    if (words.length > 1) {
      setWords(words.filter((word) => word.id !== id));
    }
  };

  const onDeleteSet = () => {
    const newCard: Word = {
      id: Date.now().toString(),
      term: "",
      definition: "",
      isNew: true,
      listId: "",
      createdAt: null,
      updatedAt: null,
    };
    setWords([newCard]);
  };
  const handleCloseImport = () => setIsImport(!isImport);

  const handleCreateWordSet = async (redirect: boolean) => {
    try {
      const list: ListWithCard = {
        id: "",
        title,
        description,
        isPublic,
        userId: user.user?.id || "",
        createdAt: new Date(),
        updatedAt: new Date(),
        words: words,
      };
      const createWord = await createFlashcardSet(list);
      if (createWord.status === 200) {
        toast.success(createWord.message);
        if (redirect) {
          router.push(`/list-vocabulary/${createWord.listId}`);
        } else router.push(`/Words/practice/${createWord}`);
      } else {
        toast.error(createWord.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error creating Word set");
      return;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="sticky z-10 top-5 flex items-center justify-between mb-8 border rounded-lg bg-white px-6 py-4 shadow-md">
          <h1 className="text-3xl font-bold text-gray-900">
            Create a new Word set
          </h1>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              onClick={() => handleCreateWordSet(false)}
            >
              Create
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 shadow-md">
              Create and practice
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-8 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            <span className="font-medium">Public</span>
          </div>
          <span>•</span>
          <span>Saved just now</span>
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
              {words.map((word, index) => (
                <div key={word.id}>
                  <FlashcardItem
                    card={word}
                    index={index + 1}
                    onUpdate={updateCard}
                    onDelete={deleteCard}
                    isNew={word.isNew}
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
