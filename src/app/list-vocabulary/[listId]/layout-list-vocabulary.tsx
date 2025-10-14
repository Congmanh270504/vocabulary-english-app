"use client";

import React, { useState, useMemo, createContext, useContext } from "react";
import { ListWithWordsAndStars } from "@/types/flashcard";

// Context để quản lý star state và data giữa các components
interface StarContextType {
  starStates: Record<string, boolean>;
  updateStarState: (wordId: string, isStarred: boolean) => void;
  listWords: ListWithWordsAndStars;
}

const StarContext = createContext<StarContextType | null>(null);

// Hook để sử dụng StarContext
export const useStarContext = () => {
  const context = useContext(StarContext);
  if (!context) {
    throw new Error("useStarContext must be used within StarProvider");
  }
  return context;
};

interface LayoutListVocabularyProps {
  listWords: ListWithWordsAndStars;
  children: React.ReactNode;
}

const LayoutListVocabulary = ({
  listWords,
  children,
}: LayoutListVocabularyProps) => {
  // Initialize star states từ database data
  const initialStarStates = useMemo(() => {
    const states: Record<string, boolean> = {};
    listWords.words.forEach((word) => {
      states[word.id] = word.stars.length > 0;
    });
    return states;
  }, [listWords]);

  const [starStates, setStarStates] = useState(initialStarStates);

  const updateStarState = (wordId: string, isStarred: boolean) => {
    setStarStates((prev) => ({
      ...prev,
      [wordId]: isStarred,
    }));
  };

  const contextValue: StarContextType = {
    starStates,
    updateStarState,
    listWords,
  };

  return (
    <StarContext.Provider value={contextValue}>
      <div className="w-full">{children}</div>
    </StarContext.Provider>
  );
};

export default LayoutListVocabulary;
