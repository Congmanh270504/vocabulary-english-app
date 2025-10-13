"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useFlashcardController } from "@/hooks/use-flashcard-controller";
import { Flashcard } from "@/components/flashcard/flashcard";
import { ControlBar } from "@/components/flashcard/control-bar";
import { SettingsModal } from "@/components/flashcard/settings-modal";
import { setStarWord } from "@/actions/star";
import { useAuth } from "@clerk/nextjs";
import { useStarContext } from "@/app/list-vocabulary/[listId]/layout-list-vocabulary";
import { ListWithWordsAndStars } from "@/types/flashcard";

interface FlashcardViewerProps {
  listWords: ListWithWordsAndStars;
}

export default function FlashcardViewer({ listWords }: FlashcardViewerProps) {
  const { userId } = useAuth();
  const { starStates, updateStarState } = useStarContext();

  // Convert database data to flashcard format - KHÔNG include starStates để tránh restart
  const initialData = useMemo(() => {
    return listWords?.words?.map((word, index) => ({
      id: index + 1, // Use index-based id for compatibility
      front: word.term,
      back: word.definition,
      wordId: word.id, // Include wordId for star functionality
      isStarred: word.stars.length > 0, // Sử dụng initial star state từ database
    }));
  }, [listWords]); // Chỉ depend on listWords, KHÔNG depend on starStates

  // Use the custom hook for flashcard logic
  const {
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
  } = useFlashcardController(initialData);

  // Use flashcards with shared star states - cập nhật star state từ context
  const flashcardsWithSharedStars = useMemo(() => {
    return flashcards.map((card) => ({
      ...card,
      isStarred:
        starStates[card.wordId || ""] !== undefined
          ? starStates[card.wordId || ""]
          : card.isStarred, // Fallback to original state nếu chưa có trong context
    }));
  }, [flashcards, starStates]);

  // UI state
  const [trackProgress, setTrackProgress] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [studyStarredOnly, setStudyStarredOnly] = useState(false);
  const [frontLanguage, setFrontLanguage] = useState("English");
  const [textToSpeech, setTextToSpeech] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Star functionality handler
  const handleStar = async (wordId: string, currentStarredState: boolean) => {
    if (!userId) return;

    // Optimistic update - cập nhật UI ngay lập tức
    const newStarState = !currentStarredState;
    updateStarState(wordId, newStarState);

    try {
      await setStarWord(wordId, newStarState, userId);
      // Thành công - state đã được update
    } catch (error) {
      console.error("Error toggling star:", error);
      // Nếu fail thì revert lại state cũ
      updateStarState(wordId, currentStarredState);
    }
  };

  // Audio functionality handler
  const handleAudio = () => {
    console.log("handleAudio called", { currentIndex });

    const currentCard = flashcardsWithSharedStars[currentIndex];
    if (!currentCard) {
      console.log("No current card found");
      return;
    }

    const textToSpeak = isFlipped ? currentCard.back : currentCard.front;
    console.log("Text to speak:", textToSpeak);

    if ("speechSynthesis" in window) {
      // Cancel any ongoing speech first
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = "en-US"; // Mặc định English cho vocabulary app
      utterance.rate = 0.8;
      utterance.volume = 1;

      console.log("Speaking:", textToSpeak, "Language:", utterance.lang);
      window.speechSynthesis.speak(utterance);

      // Debug: check if utterance is being processed
      utterance.onstart = () => console.log("Speech started");
      utterance.onend = () => console.log("Speech ended");
      utterance.onerror = (e) => console.log("Speech error:", e);
    } else {
      console.log("Speech synthesis not supported");
    }
  };

  // Handlers for UI components
  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        // Request fullscreen on the flashcard container only
        if (containerRef.current) {
          await containerRef.current.requestFullscreen();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  const handleRestartWithCloseModal = () => {
    handleRestart();
    setShowSettings(false);
  };

  const toggleKeyboardShortcuts = () => {
    setShowKeyboardShortcuts(!showKeyboardShortcuts);
  };

  // Keyboard event handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "n") {
        goToNext();
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "p") {
        goToPrevious();
      } else if (e.key === " ") {
        e.preventDefault();
        handleFlip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, isFlipped, goToNext, goToPrevious, handleFlip]);

  // Fullscreen event handling
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full transition-all duration-300 ${
        isFullscreen
          ? "h-screen flex flex-col justify-center p-8 bg-gray-100"
          : ""
      }`}
    >
      {/* Flashcard Component */}
      <Flashcard
        flashcard={flashcardsWithSharedStars[currentIndex]}
        isFlipped={isFlipped}
        isPlaying={isPlaying}
        progress={progress}
        isCardChanging={isCardChanging}
        direction={direction}
        onFlip={handleFlip}
        onStar={handleStar}
        onAudio={handleAudio}
      />

      {/* Control Bar Component */}
      <ControlBar
        trackProgress={trackProgress}
        onTrackProgressChange={setTrackProgress}
        currentIndex={currentIndex}
        totalCards={totalCards}
        onPrevious={goToPrevious}
        onNext={goToNext}
        isPlaying={isPlaying}
        onPlayToggle={togglePlay}
        onShuffle={handleShuffle}
        onSettings={() => setShowSettings(true)}
        onFullscreen={handleFullscreen}
      />

      {/* Settings Modal Component */}
      <SettingsModal
        open={showSettings}
        onOpenChange={setShowSettings}
        trackProgress={trackProgress}
        onTrackProgressChange={setTrackProgress}
        studyStarredOnly={studyStarredOnly}
        onStudyStarredOnlyChange={setStudyStarredOnly}
        frontLanguage={frontLanguage}
        onFrontLanguageChange={setFrontLanguage}
        textToSpeech={textToSpeech}
        onTextToSpeechChange={setTextToSpeech}
        showKeyboardShortcuts={showKeyboardShortcuts}
        onToggleKeyboardShortcuts={toggleKeyboardShortcuts}
        onRestart={handleRestartWithCloseModal}
      />
    </div>
  );
}
