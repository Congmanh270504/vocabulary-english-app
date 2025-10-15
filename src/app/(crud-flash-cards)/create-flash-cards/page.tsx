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
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function CreateWords() {
  const user = useUser();

  if (!user) {
    return (
      <div className="items-center justify-center flex h-full ">
        <SignIn />
      </div>
    );
  }
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [isPublic, setIsPublic] = useState(true);
  const [words, setWords] = useState<Word[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isImport, setIsImport] = useState(false);
  const [errorCards, setErrorCards] = useState<Set<string>>(new Set());
  const [titleError, setTitleError] = useState(false);

  // ID generator để tránh hydration mismatch
  const generateId = () => {
    return `word_${Math.random().toString(36).substr(2, 9)}_${Date.now()}`;
  };

  // Initialize words chỉ trên client side để tránh hydration mismatch
  useEffect(() => {
    if (!isInitialized) {
      setWords([
        {
          id: generateId(),
          term: "",
          definition: "",
          isNew: true,
          listId: "",
          createdAt: null,
          updatedAt: null,
        },
      ]);
      setIsInitialized(true);
    }
  }, [isInitialized]);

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
      id: generateId(),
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

    // Clear error for this card if both fields are now filled
    if (errorCards.has(id)) {
      const updatedWord = words.find((word) => word.id === id);
      if (updatedWord) {
        const termValue = field === "term" ? value : updatedWord.term;
        const definitionValue =
          field === "definition" ? value : updatedWord.definition;

        if (termValue.trim() && definitionValue.trim()) {
          const newErrorCards = new Set(errorCards);
          newErrorCards.delete(id);
          setErrorCards(newErrorCards);
        }
      }
    }
  };

  const deleteCard = (id: string) => {
    if (words.length > 1) {
      setWords(words.filter((word) => word.id !== id));
    }
  };

  const onDeleteSet = () => {
    const newCard: Word = {
      id: generateId(),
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

  const handleImportCards = (
    importedCards: { word: string; definition: string }[]
  ) => {
    // Convert imported cards to Word format
    const newWords: Word[] = importedCards.map((card, index) => ({
      id: generateId(),
      term: card.word,
      definition: card.definition,
      isNew: true,
      listId: "",
      createdAt: null,
      updatedAt: null,
    }));

    // Add imported cards to existing words (replace empty cards or append)
    if (
      words.length === 1 &&
      words[0].term === "" &&
      words[0].definition === ""
    ) {
      // Replace the single empty card
      setWords(newWords);
    } else {
      // Append to existing cards
      setWords((prevWords) => [...prevWords, ...newWords]);
    }

    // Mark cards as not new after animation
    setTimeout(() => {
      setWords((prevWords) =>
        prevWords.map((word) =>
          newWords.some((newWord) => newWord.id === word.id)
            ? { ...word, isNew: false }
            : word
        )
      );
    }, 500);
  };

  const validateForm = () => {
    // Clear previous errors
    setErrorCards(new Set());
    setTitleError(false);

    // Check if title is provided
    if (!title.trim()) {
      setTitleError(true);
      // Scroll to title input
      const titleElement = document.querySelector(
        '[data-element="title-input"]'
      );
      if (titleElement) {
        titleElement.scrollIntoView({ behavior: "smooth", block: "center" });
        // Focus the title input after scrolling
        setTimeout(() => {
          const titleInput = titleElement as HTMLInputElement;
          titleInput.focus();
        }, 300);
      }
      toast.error("Please enter a title");
      return false;
    }

    // Find invalid cards (missing term or definition)
    const invalidCardIds = new Set<string>();
    const validWords = [];

    words.forEach((word) => {
      const hasValidTerm = word.term.trim();
      const hasValidDefinition = word.definition.trim();

      if (hasValidTerm && hasValidDefinition) {
        validWords.push(word);
      } else if (hasValidTerm === "" || hasValidDefinition === "") {
        // Card has one field but missing the other - mark as error
        invalidCardIds.add(word.id);
      }
      // Cards with both fields empty are ignored (not counted as errors)
    });

    if (invalidCardIds.size > 0) {
      setErrorCards(invalidCardIds);

      // Scroll to first error card
      const firstErrorId = Array.from(invalidCardIds)[0];
      const errorElement = document.querySelector(
        `[data-card-id="${firstErrorId}"]`
      );
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      toast.error(
        `Please complete ${invalidCardIds.size} card(s) with missing information`
      );
      return false;
    }

    if (validWords.length === 0) {
      toast.error("Please add at least one card with both term and definition");
      return false;
    }

    return true;
  };

  const handleCreateWordSet = async (redirect: boolean) => {
    if (!validateForm()) {
      return;
    }

    if (words.length < 4) {
      toast.error("Please add at least 4 words to create a quiz");
      return;
    }

    try {
      setIsLoading(true);

      // Filter out only valid words for submission
      const validWords = words.filter(
        (word) => word.term.trim() && word.definition.trim()
      );

      const list: ListWithCard = {
        id: "",
        title: title.trim(),
        description: description.trim(),
        isPublic,
        userId: user.user?.id || "",
        createdAt: new Date(),
        updatedAt: new Date(),
        words: validWords,
      };

      const createWord = await createFlashcardSet(list);
      if (createWord.status === 200) {
        toast.success(createWord.message);
        if (redirect) {
          router.push(`/list-vocabulary/${createWord.listId}`);
        } else {
          router.push(`/list-vocabulary/${createWord.listId}/learn`);
        }
      } else {
        toast.error(createWord.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error creating Word set");
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading spinner while initializing to prevent hydration mismatch
  if (!isInitialized) {
    return (
      <div className="h-full bg-gray-50 flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8 border rounded-lg bg-white px-6 py-4 shadow-md">
          <h1 className="text-3xl font-bold text-gray-900">
            Create a new Word set
          </h1>
        </div>
        <div className="flex items-center gap-3 mb-8 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 transition-opacity ${
                isPublic ? "opacity-100" : "opacity-50"
              }`}
            >
              <Label
                htmlFor={"switch-isPublic"}
                className={`text-xs font-medium cursor-pointer flex items-center gap-1 transition-colors ${
                  isPublic ? "text-blue-700" : "text-gray-600"
                }`}
              >
                {isPublic ? (
                  <>
                    <Globe className="w-3 h-3" />
                    Public
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3" />
                    Private
                  </>
                )}
              </Label>
              <Switch
                id={"switch-isPublic"}
                checked={isPublic}
                onCheckedChange={() => setIsPublic(!isPublic)}
                aria-label={"Toggle visibility for this set"}
                className="data-[state=checked]:bg-blue-600 scale-75"
              />
            </div>
          </div>
          <span>•</span>
          <span>Saved just now</span>
        </div>

        <div className="space-y-6 mb-8">
          <Input
            data-element="title-input"
            placeholder="Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError && e.target.value.trim()) {
                setTitleError(false);
              }
            }}
            className={`text-lg font-medium bg-white transition-all focus-visible:ring-2 ${
              titleError
                ? "border-red-500 focus-visible:ring-red-500"
                : "border-gray-200 focus-visible:ring-blue-500"
            }`}
          />

          <Textarea
            placeholder="Add a description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px] bg-white border-gray-200 focus-visible:ring-2 focus-visible:ring-blue-500 transition-all resize-none"
          />
        </div>

        {isImport ? (
          <ImportFlashcardList
            handleCloseImport={handleCloseImport}
            onImport={handleImportCards}
          />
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
                <Button
                  className="gap-2 hover:bg-gray-100 transition-colors"
                  variant="outline"
                  onClick={() => addCard(words.length - 1)}
                >
                  <Plus className="w-4 h-4" />
                  Add Card
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <KeyboardShortcut />
                <DeleteSetDialog onDeleteSet={onDeleteSet} />
              </div>
            </div>

            <div className="space-y-0">
              {words.map((word, index) => (
                <div key={word.id} data-card-id={word.id}>
                  <FlashcardItem
                    card={word}
                    index={index + 1}
                    onUpdate={updateCard}
                    onDelete={deleteCard}
                    isNew={word.isNew}
                    hasError={errorCards.has(word.id)}
                  />
                  <AddCardButton onAdd={() => addCard(index)} />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 justify-end mt-3">
              <Button
                variant="ghost"
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                disabled={isLoading}
                onClick={() => handleCreateWordSet(true)}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2" />
                    Creating...
                  </>
                ) : (
                  "Create"
                )}
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 shadow-md"
                disabled={isLoading}
                onClick={() => handleCreateWordSet(false)}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2" />
                    Creating...
                  </>
                ) : (
                  "Create and practice"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
