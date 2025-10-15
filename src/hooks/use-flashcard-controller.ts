"use client";

import { useState, useEffect, useRef } from "react";
interface FlashcardData {
  id: number;
  front: string;
  back: string;
  wordId?: string;
  isStarred?: boolean;
}

export function useFlashcardController(customFlashcards: FlashcardData[]) {
  const [flashcards, setFlashcards] =
    useState<FlashcardData[]>(customFlashcards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCardChanging, setIsCardChanging] = useState(false);
  const prevCustomFlashcards = useRef<FlashcardData[] | undefined>(undefined);

  const totalCards = flashcards.length;

  // Update flashcards when customFlashcards prop changes (with deep comparison)
  useEffect(() => {
    if (customFlashcards && customFlashcards.length > 0) {
      // Only update if data actually changed
      const hasChanged =
        !prevCustomFlashcards.current ||
        customFlashcards.length !== prevCustomFlashcards.current.length ||
        customFlashcards.some(
          (card, index) =>
            !prevCustomFlashcards.current?.[index] ||
            card.id !== prevCustomFlashcards.current[index].id ||
            card.front !== prevCustomFlashcards.current[index].front ||
            card.back !== prevCustomFlashcards.current[index].back ||
            card.wordId !== prevCustomFlashcards.current[index].wordId ||
            card.isStarred !== prevCustomFlashcards.current[index].isStarred
        );

      if (hasChanged) {
        setFlashcards(customFlashcards);
        setCurrentIndex(0);
        setProgress(0);
        setIsFlipped(false);
        setIsPlaying(false);
        prevCustomFlashcards.current = customFlashcards;
      }
    }
  }, [customFlashcards]);

  const goToNext = () => {
    if (currentIndex < totalCards - 1) {
      setDirection("right");
      setIsCardChanging(true);
      setTimeout(() => {
        setCurrentIndex(currentIndex + 1);
        setProgress(0);
        setIsFlipped(false);
        setTimeout(() => setIsCardChanging(false), 100);
      }, 150);
    } else {
      setIsPlaying(false);
      setProgress(0);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setDirection("left");
      setIsCardChanging(true);
      setTimeout(() => {
        setCurrentIndex(currentIndex - 1);
        setProgress(0);
        setIsFlipped(false);
        setTimeout(() => setIsCardChanging(false), 100);
      }, 150);
    }
  };

  const handleShuffle = () => {
    const shuffled = [...flashcards].sort(() => Math.random() - 0.5);
    setDirection("right");
    setIsCardChanging(true);
    setTimeout(() => {
      setFlashcards(shuffled);
      setCurrentIndex(0);
      setProgress(0);
      setIsPlaying(false);
      setIsFlipped(false);
      setTimeout(() => setIsCardChanging(false), 100);
    }, 150);
  };

  const handleRestart = () => {
    setFlashcards(customFlashcards);
    setCurrentIndex(0);
    setDirection("right");
    setProgress(0);
    setIsPlaying(false);
    setIsFlipped(false);
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Auto-play effect
  useEffect(() => {
    if (!isPlaying) {
      setProgress(0);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNext();
          return 0;
        }
        return prev + 4;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isPlaying, currentIndex]);

  return {
    flashcards,
    currentIndex,
    direction,
    isPlaying,
    progress,
    isFlipped,
    isCardChanging,
    totalCards,
    goToNext,
    goToPrevious,
    handleShuffle,
    handleRestart,
    handleFlip,
    togglePlay,
  };
}
