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
import { Spinner } from "@/components/ui/spinner";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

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
  const [isLoading, setIsLoading] = useState(false);
  const [errorCards, setErrorCards] = useState<Set<string>>(new Set());
  const [titleError, setTitleError] = useState(false);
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
    return (
      <div className="items-center justify-center flex h-full ">
        <SignIn />
      </div>
    );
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

    // Clear error for this card if both fields are now filled
    if (errorCards.has(id)) {
      const updatedCard = cards.find((card) => card.id === id);
      if (updatedCard) {
        const termValue = field === "term" ? value : updatedCard.term;
        const definitionValue =
          field === "definition" ? value : updatedCard.definition;

        if (termValue.trim() && definitionValue.trim()) {
          const newErrorCards = new Set(errorCards);
          newErrorCards.delete(id);
          setErrorCards(newErrorCards);
        }
      }
    }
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

  const handleImportCards = (
    importedCards: { word: string; definition: string }[]
  ) => {
    // Convert imported cards to Word format
    const newWords: Word[] = importedCards.map((card, index) => ({
      id: (Date.now() + index).toString(),
      term: card.word,
      definition: card.definition,
      isNew: true,
      listId: listId,
      createdAt: null,
      updatedAt: null,
    }));

    // Add imported cards to existing cards
    setCards((prevCards) => [...prevCards, ...newWords]);

    // Mark cards as not new after animation
    setTimeout(() => {
      setCards((prevCards) =>
        prevCards.map((card) =>
          newWords.some((newCard) => newCard.id === card.id)
            ? { ...card, isNew: false }
            : card
        )
      );
    }, 500);
  };

  const validateForm = () => {
    console.log("validateForm called");
    // Clear previous errors
    setErrorCards(new Set());
    setTitleError(false);

    // Check if title is provided
    if (!title.trim()) {
      console.log("Title validation failed");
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
    const validCards = [];

    cards.forEach((card) => {
      const hasValidTerm = card.term.trim();
      const hasValidDefinition = card.definition.trim();

      if (hasValidTerm && hasValidDefinition) {
        validCards.push(card);
      } else if (hasValidTerm === "" || hasValidDefinition === "") {
        // Card has one field but missing the other - mark as error
        invalidCardIds.add(card.id);
      }
      // Cards with both fields empty are ignored (not counted as errors)
    });

    if (invalidCardIds.size > 0) {
      console.log("Card validation failed", invalidCardIds);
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

    if (validCards.length === 0) {
      console.log("No valid cards found");
      toast.error("Please add at least one card with both term and definition");
      return false;
    }

    console.log("Validation passed", { validCards: validCards.length });
    return true;
  };

  const handleUpdateWordSet = async (redirect: boolean) => {
    if (!validateForm()) {
      return;
    }

    // Filter out only valid cards for validation
    const validCards = cards.filter(
      (card) => card.term.trim() && card.definition.trim()
    );

    if (validCards.length < 4) {
      toast.error("Please add at least 4 words to create a quiz");
      return;
    }

    try {
      setIsLoading(true);

      // Filter out only valid cards for submission
      const validCards = cards.filter(
        (card) => card.term.trim() && card.definition.trim()
      );

      const updatedList: ListWithCard = {
        id: listId,
        title: title.trim(),
        description: description.trim(),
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
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* <div className="sticky z-10 top-5 flex items-center justify-between mb-8 border rounded-lg bg-white px-6 py-4 shadow-md">
          
        </div> */}
        <div className="flex items-center justify-between mb-8 border rounded-lg bg-white px-6 py-4 shadow-md">
          <h1 className="text-3xl font-bold text-gray-900">Edit Word set</h1>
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
          <span>
            Last updated{" "}
            {originalData.updatedAt
              ? new Date(originalData.updatedAt).toLocaleString()
              : "Unknown"}
          </span>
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
                  onClick={() => addCard(cards.length - 1)}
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
              {cards.map((card, index) => (
                <div key={card.id} data-card-id={card.id}>
                  <FlashcardItem
                    card={card}
                    index={index + 1}
                    onUpdate={updateCard}
                    onDelete={deleteCard}
                    isNew={card.isNew}
                    hasError={errorCards.has(card.id)}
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
                onClick={() => handleUpdateWordSet(true)}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700 shadow-md"
                disabled={isLoading}
                onClick={() => handleUpdateWordSet(false)}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2" />
                    Saving...
                  </>
                ) : (
                  "Save and practice"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
