"use client";

import { useState, useEffect } from "react";
import { FlashcardData } from "../components/flashcard/flashcard";

const initialFlashcards = [
  {
    id: 1,
    front: "criteria (a)",
    back: "a standard or principle by which something is judged or decided",
  },
  {
    id: 2,
    front: "hypothesis (n)",
    back: "a proposed explanation made on the basis of limited evidence",
  },
  {
    id: 3,
    front: "analyze (v)",
    back: "to examine methodically by separating into parts and studying their interrelations",
  },
  {
    id: 4,
    front: "methodology (n)",
    back: "a system of methods used in a particular area of study or activity",
  },
  {
    id: 5,
    front: "empirical (adj)",
    back: "based on observation or experience rather than theory or pure logic",
  },
  {
    id: 6,
    front: "paradigm (n)",
    back: "a typical example or pattern of something; a model",
  },
];

export function useFlashcardController() {
  const [flashcards, setFlashcards] =
    useState<FlashcardData[]>(initialFlashcards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCardChanging, setIsCardChanging] = useState(false);

  const totalCards = flashcards.length;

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
    setFlashcards(initialFlashcards);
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
        return prev + 2;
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
