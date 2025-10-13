"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Lightbulb, Volume2, Star } from "lucide-react";

interface FlashcardData {
  id: number;
  front: string;
  back: string;
  wordId?: string; // ID từ database để handle star
  isStarred?: boolean; // Trạng thái star
}

interface FlashcardProps {
  flashcard: FlashcardData;
  isFlipped: boolean;
  isPlaying: boolean;
  progress: number;
  isCardChanging: boolean;
  direction: "left" | "right";
  onFlip: () => void;
  onStar?: (wordId: string, isStarred: boolean) => void; // Callback để handle star
  onAudio?: () => void; // Callback để handle audio
}

export function Flashcard({
  flashcard,
  isFlipped,
  isPlaying,
  progress,
  isCardChanging,
  direction,
  onFlip,
  onStar,
  onAudio,
}: FlashcardProps) {
  const handleStar = () => {
    if (flashcard.wordId && onStar) {
      onStar(flashcard.wordId, flashcard.isStarred || false);
    }
  };

  const handleAudio = () => {
    if (onAudio) {
      onAudio();
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Không trigger khi đang focus vào input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case " ": // Space - Flip
          e.preventDefault();
          onFlip();
          break;
        case "s": // S - Star
          e.preventDefault();
          handleStar();
          break;
        case "a": // A - Audio
          e.preventDefault();
          handleAudio();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [flashcard, onFlip, onStar, onAudio]);
  return (
    <div
      className="mb-6 cursor-pointer"
      style={{
        perspective: "1000px",
      }}
      onClick={onFlip}
    >
      <div
        className="bg-white rounded-3xl shadow-lg p-8 min-h-[400px] relative transition-all duration-500"
        style={{
          boxShadow: isPlaying
            ? `0 0 0 4px hsl(${progress * 1.2}, 70%, 50%)`
            : undefined,
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateX(180deg)" : "rotateX(0deg)",
        }}
      >
        {/* Front of card */}
        <div
          className="absolute inset-0 w-full h-full bg-white rounded-3xl p-8"
          style={{
            backfaceVisibility: "hidden",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <button
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <Lightbulb className="w-5 h-5" />
              <span className="font-medium">Get a hint</span>
            </button>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-gray-100"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAudio();
                }}
              >
                <Volume2 className="w-5 h-5 text-gray-600" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={`hover:bg-gray-100 transition-colors ${
                  flashcard.isStarred ? "text-yellow-400" : "text-gray-400"
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStar();
                }}
              >
                <Star
                  className={`w-5 h-5 transition-colors ${
                    flashcard.isStarred
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-400 hover:text-yellow-300"
                  }`}
                />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-center min-h-[200px]">
            <div
              className="text-4xl font-light text-gray-800 text-center transition-all duration-300 ease-in-out"
              style={{
                transform: isCardChanging
                  ? direction === "right"
                    ? "translateX(20px)"
                    : "translateX(-20px)"
                  : "translateX(0px)",
                opacity: isCardChanging ? 0.3 : 1,
              }}
            >
              {flashcard.front}
            </div>
          </div>
        </div>

        {/* Back of card */}
        <div
          className="absolute inset-0 w-full h-full bg-white rounded-3xl p-8"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateX(180deg)",
          }}
        >
          {/* Header for back side */}
          <div className="flex items-center justify-between mb-8">
            <button
              className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <Lightbulb className="w-5 h-5" />
              <span className="font-medium">Get a hint</span>
            </button>
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className={`hover:bg-gray-100 transition-colors ${
                  flashcard.isStarred ? "text-yellow-400" : "text-gray-400"
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleStar();
                }}
              >
                <Star
                  className={`w-5 h-5 transition-colors ${
                    flashcard.isStarred
                      ? "text-yellow-400 fill-yellow-400"
                      : "text-gray-400 hover:text-yellow-300"
                  }`}
                />
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-center min-h-[200px]">
            <div
              className="text-2xl font-light text-gray-700 text-center px-8 transition-all duration-300 ease-in-out"
              style={{
                transform: isCardChanging
                  ? direction === "right"
                    ? "translateX(20px)"
                    : "translateX(-20px)"
                  : "translateX(0px)",
                opacity: isCardChanging ? 0.3 : 1,
              }}
            >
              {flashcard.back}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export type { FlashcardData };
