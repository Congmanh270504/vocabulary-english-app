"use client";

import { useState, useEffect, useRef } from "react";
import { useFlashcardController } from "@/hooks/use-flashcard-controller";
import { Flashcard } from "@/components/flashcard/flashcard";
import { ControlBar } from "@/components/flashcard/control-bar";
import { SettingsModal } from "@/components/flashcard/settings-modal";

export default function FlashcardViewer() {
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
  } = useFlashcardController();

  // UI state
  const [trackProgress, setTrackProgress] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [studyStarredOnly, setStudyStarredOnly] = useState(false);
  const [frontLanguage, setFrontLanguage] = useState("English");
  const [textToSpeech, setTextToSpeech] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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
        flashcard={flashcards[currentIndex]}
        isFlipped={isFlipped}
        isPlaying={isPlaying}
        progress={progress}
        isCardChanging={isCardChanging}
        direction={direction}
        onFlip={handleFlip}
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
