"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2, Flag, ArrowRight } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Word } from "@/generated/prisma";
import FireAnimation from "./fire-animation";
import { QuizResults } from "./quiz-results";

interface QuizQuestion {
  term: string;
  correctAnswerId: number;
  answers: {
    id: number;
    text: string;
  }[];
}

// Function to generate quiz questions from word list
function generateQuizQuestions(words: Word[]): QuizQuestion[] {
  if (words.length < 4) {
    return [];
  }

  return words.map((currentWord, index) => {
    // Get 3 random wrong answers from other words
    const otherWords = words.filter((_, i) => i !== index);
    const shuffledOtherWords = [...otherWords].sort(() => Math.random() - 0.5);
    const wrongAnswers = shuffledOtherWords.slice(0, 3);

    // Create answers array with correct answer and 3 wrong answers
    const correctAnswerId = Math.floor(Math.random() * 4) + 1; // Random position 1-4
    const answers: { id: number; text: string }[] = [];

    let wrongAnswerCounter = 0;
    for (let i = 1; i <= 4; i++) {
      if (i === correctAnswerId) {
        answers.push({
          id: i,
          text: currentWord.definition,
        });
      } else {
        answers.push({
          id: i,
          text: wrongAnswers[wrongAnswerCounter]?.definition || "No definition",
        });
        wrongAnswerCounter++;
      }
    }

    return {
      term: currentWord.term,
      correctAnswerId,
      answers,
    };
  });
}

interface QuizCardProps {
  listWords: Word[];
}

export function QuizCard({ listWords }: QuizCardProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<QuizQuestion[]>(
    []
  );
  const [streak, setStreak] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState(0);
  const [showFireAnimation, setShowFireAnimation] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [answers, setAnswers] = useState<
    { question: string; answer: string; isCorrect: boolean }[]
  >([]);

  // Generate quiz questions from listWords on component mount
  useEffect(() => {
    if (listWords && listWords.length >= 4) {
      const questions = generateQuizQuestions(listWords);
      setGeneratedQuestions(questions);
    } else {
      // Not enough words for quiz
      setGeneratedQuestions([]);
    }
  }, [listWords]);

  const quizData = generatedQuestions[currentQuestion];
  const currentStep = currentQuestion + 1;
  const totalQuestions = generatedQuestions.length;

  // Calculate progress percentage for single progress bar
  const progressPercentage = ((currentQuestion + 1) / totalQuestions) * 100;

  const handleAnswerClick = useCallback(
    (answerId: number) => {
      setSelectedAnswer(answerId);
      setIsSubmitted(true);

      const isCorrect = answerId === quizData?.correctAnswerId;
      const selectedAnswerText =
        quizData?.answers.find((a) => a.id === answerId)?.text || "";

      // Store the answer
      setAnswers((prev) => [
        ...prev,
        {
          question: quizData?.term || "",
          answer: selectedAnswerText,
          isCorrect,
        },
      ]);

      if (isCorrect) {
        setCorrectAnswers((prev) => prev + 1);
        setStreak((prev) => {
          const newStreak = prev + 1;
          if (newStreak >= 6) {
            setShowFireAnimation(true); // Không tự động tắt
          }
          return newStreak;
        });
      } else {
        setWrongAnswers((prev) => prev + 1);
        setStreak(0); // Reset streak on wrong answer
        setShowFireAnimation(false); // Tắt animation khi trả lời sai
      }
    },
    [quizData]
  );

  useEffect(() => {
    if (
      isSubmitted &&
      quizData &&
      selectedAnswer === quizData.correctAnswerId
    ) {
      const timer = setTimeout(() => {
        goToNextQuestion();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isSubmitted, selectedAnswer, quizData?.correctAnswerId]);

  const goToNextQuestion = useCallback(() => {
    if (currentQuestion < generatedQuestions.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setIsSubmitted(false);
        setIsAnimating(false);
      }, 300);
    } else {
      // Quiz completed
      setQuizCompleted(true);
    }
  }, [currentQuestion, generatedQuestions.length]);

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setIsSubmitted(false);
    setStreak(0);
    setCorrectAnswers(0);
    setWrongAnswers(0);
    setShowFireAnimation(false);
    setQuizCompleted(false);
    setAnswers([]);
  };

  const isCorrect = isSubmitted && selectedAnswer === quizData?.correctAnswerId;
  const isWrong = isSubmitted && selectedAnswer !== quizData?.correctAnswerId;

  const handleAudio = useCallback((text: string) => {
    if ("speechSynthesis" in window) {
      // Cancel any ongoing speech first
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US"; // Mặc định English cho vocabulary app
      utterance.rate = 0.8;
      utterance.volume = 1;

      window.speechSynthesis.speak(utterance);
    } else {
      console.log("Speech synthesis not supported");
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Không trigger khi đang focus vào input/textarea hoặc khi quiz đã completed
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        quizCompleted ||
        !quizData
      ) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case "a": // A - Audio
          e.preventDefault();
          handleAudio(quizData.term);
          break;
        case "1":
        case "2":
        case "3":
        case "4":
          // Chọn đáp án bằng số 1-4
          if (!isSubmitted) {
            e.preventDefault();
            const answerId = parseInt(e.key);
            handleAnswerClick(answerId);
          }
          break;
        case " ": // Space - Next question (chỉ khi trả lời sai)
          if (isWrong) {
            e.preventDefault();
            goToNextQuestion();
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [
    quizData,
    isSubmitted,
    isWrong,
    quizCompleted,
    handleAudio,
    handleAnswerClick,
    goToNextQuestion,
  ]);

  // Show quiz results if completed
  if (quizCompleted) {
    return (
      <QuizResults
        correctAnswers={correctAnswers}
        wrongAnswers={wrongAnswers}
        answers={answers}
        onRestart={restartQuiz}
      />
    );
  }

  // Show loading or error message if questions are not available
  if (!listWords || listWords.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading vocabulary list...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (listWords.length < 4) {
    return (
      <div className="space-y-6">
        <Card className="p-8">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Not enough words for quiz
            </h2>
            <p className="text-gray-600">
              You need at least 4 words in your vocabulary list to create a
              quiz.
              <br />
              Current words: {listWords.length}/4
            </p>
          </div>
        </Card>
      </div>
    );
  }

  if (!quizData || generatedQuestions.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Generating quiz questions...</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Keyboard Shortcuts Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="flex items-center gap-6 text-sm text-blue-700">
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs font-mono">
              A
            </kbd>
            <span>Audio</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs font-mono">
              1-4
            </kbd>
            <span>Select answer</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="px-2 py-1 bg-white border border-blue-300 rounded text-xs font-mono">
              Space
            </kbd>
            <span>Next (when wrong)</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 h-2 bg-gray-300 rounded-full overflow-visible">
          {/* Progress fill */}
          <div
            className="h-full bg-teal-600 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />

          {/* Current step indicator with fire animation */}
          <div className="relative">
            <div
              className={`absolute -top-1  z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white transition-all duration-500 shadow-lg `}
              style={{
                left: `calc(${progressPercentage}% - 16px)`,
              }}
            >
              {currentStep}

              {/* Fire animation when streak >= 6 */}
              {streak >= 6 && (
                <div className="absolute -top-16 left-0 transform -translate-x-1/2 z-30 pointer-events-none">
                  <FireAnimation />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Total questions counter */}
        <div className="flex h-10 w-16 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700 ml-4">
          {totalQuestions}
        </div>
      </div>

      {/* Quiz Card */}
      <Card className="p-8 overflow-hidden">
        <div
          className={`transition-all duration-300 ${
            isAnimating
              ? "opacity-0 translate-x-8"
              : "opacity-100 translate-x-0"
          }`}
        >
          {/* Term Section */}
          <div className="mb-12">
            <div className="mb-6 flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">Term</span>
              <button
                className="text-gray-400 hover:text-gray-600 flex items-center gap-1"
                onClick={() => handleAudio(quizData.term)}
                title="Play audio (Press A)"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-3xl font-normal text-gray-900">
              {quizData.term}
            </h2>
          </div>

          {/* Answer Section */}
          <div className="space-y-6">
            <h3
              className={`text-sm font-medium ${
                isCorrect
                  ? "text-green-600"
                  : isWrong
                  ? "text-red-600"
                  : "text-gray-600"
              }`}
            >
              {isCorrect ? "Correct!" : isWrong ? "Wrong" : "Choose an answer"}
            </h3>

            {/* Answer Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              {quizData.answers.map((answer) => {
                const isSelected = selectedAnswer === answer.id;
                const isCorrectAnswer = answer.id === quizData.correctAnswerId;
                const showAsCorrect = isSubmitted && isCorrectAnswer;
                const showAsWrong =
                  isSubmitted && isSelected && !isCorrectAnswer;

                return (
                  <button
                    key={answer.id}
                    onClick={() => !isSubmitted && handleAnswerClick(answer.id)}
                    disabled={isSubmitted}
                    className={`flex items-start gap-3 rounded-lg border-2 p-4 text-left transition-colors ${
                      showAsCorrect
                        ? "border-green-600 border-dashed bg-green-50"
                        : showAsWrong
                        ? "border-red-600 border-dashed bg-red-50"
                        : isSelected
                        ? "border-teal-600 bg-teal-50"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    } ${isSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center text-sm font-medium text-gray-500 relative">
                      {answer.id}
                    </span>
                    <span className="text-base text-gray-900">
                      {answer.text}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Button
                variant="ghost"
                className="gap-2 text-blue-600 hover:text-blue-700"
                onClick={isWrong ? goToNextQuestion : undefined}
              >
                {isWrong ? (
                  <>
                    <ArrowRight className="h-4 w-4" />
                    Next question
                  </>
                ) : (
                  <>
                    <Flag className="h-4 w-4" />
                    {"Don't know?"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
