"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Volume2, Flag, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";

const quizQuestions = [
  {
    term: "inspect (v)",
    correctAnswerId: 2,
    answers: [
      { id: 1, text: "phân tích" },
      { id: 2, text: "kiểm tra / thanh tra = check" },
      { id: 3, text: "chỉ định, bổ nhiệm" },
      { id: 4, text: "sở hữu => possession (n)" },
    ],
  },
  {
    term: "analyze (v)",
    correctAnswerId: 1,
    answers: [
      { id: 1, text: "phân tích" },
      { id: 2, text: "kiểm tra" },
      { id: 3, text: "đánh giá" },
      { id: 4, text: "so sánh" },
    ],
  },
  {
    term: "possess (v)",
    correctAnswerId: 4,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "chỉ định" },
      { id: 4, text: "sở hữu" },
    ],
  },
  {
    term: "evaluate (v)",
    correctAnswerId: 3,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "đánh giá" },
      { id: 4, text: "sở hữu" },
    ],
  },
  {
    term: "compare (v)",
    correctAnswerId: 4,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "đánh giá" },
      { id: 4, text: "so sánh" },
    ],
  },
  {
    term: "assign (v)",
    correctAnswerId: 3,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "chỉ định, bổ nhiệm" },
      { id: 4, text: "sở hữu" },
    ],
  },
  {
    term: "determine (v)",
    correctAnswerId: 1,
    answers: [
      { id: 1, text: "xác định" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "đánh giá" },
      { id: 4, text: "so sánh" },
    ],
  },
  {
    term: "establish (v)",
    correctAnswerId: 2,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "thiết lập" },
      { id: 3, text: "đánh giá" },
      { id: 4, text: "sở hữu" },
    ],
  },
  {
    term: "maintain (v)",
    correctAnswerId: 3,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "duy trì" },
      { id: 4, text: "sở hữu" },
    ],
  },
  {
    term: "implement (v)",
    correctAnswerId: 4,
    answers: [
      { id: 1, text: "kiểm tra" },
      { id: 2, text: "phân tích" },
      { id: 3, text: "đánh giá" },
      { id: 4, text: "thực hiện" },
    ],
  },
];

export function QuizCard() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const quizData = quizQuestions[currentQuestion];
  const currentStep = currentQuestion + 1;
  const totalQuestions = 124;

  const totalQuestionsInQuiz = quizQuestions.length; // 10 questions
  const segments = 3;
  const questionsPerSegment = Math.ceil(totalQuestionsInQuiz / segments);

  // Determine which segment the current question belongs to (0, 1, or 2)
  const currentSegment = Math.floor(currentQuestion / questionsPerSegment);

  // Position within the current segment (0 to questionsPerSegment-1)
  const positionInSegment = currentQuestion % questionsPerSegment;

  // Calculate percentage position within the segment for the circle badge
  const percentageInSegment = (positionInSegment / questionsPerSegment) * 100;

  const handleAnswerClick = (answerId: number) => {
    setSelectedAnswer(answerId);
    setIsSubmitted(true);
  };

  useEffect(() => {
    if (isSubmitted && selectedAnswer === quizData.correctAnswerId) {
      const timer = setTimeout(() => {
        goToNextQuestion();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSubmitted, selectedAnswer, quizData.correctAnswerId]);

  const goToNextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setIsSubmitted(false);
        setIsAnimating(false);
      }, 300);
    }
  };

  const isCorrect = isSubmitted && selectedAnswer === quizData.correctAnswerId;
  const isWrong = isSubmitted && selectedAnswer !== quizData.correctAnswerId;

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="flex items-center gap-3">
        <div className="flex flex-1 items-center gap-2">
          {Array.from({ length: segments }).map((_, segmentIndex) => {
            const isActiveSegment = segmentIndex === currentSegment;
            const isCompletedSegment = segmentIndex < currentSegment;
            return (
              <div
                key={segmentIndex}
                className={`relative h-2 z-0 rounded-full transition-all duration-500 overflow-visible ${
                  segmentIndex === 0 ? "w-20" : "flex-1"
                } ${
                  isCompletedSegment
                    ? "bg-teal-600"
                    : isActiveSegment
                    ? "bg-teal-600"
                    : "bg-gray-300"
                }`}
              >
                {isActiveSegment && (
                  <div
                    key={currentStep}
                    className="absolute top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white transition-all duration-500 animate-fade-up"
                    style={{
                      left: `${percentageInSegment}%`,
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-teal-600 text-sm font-semibold text-white shadow-lg ">
                      {currentStep}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Total questions counter */}
        <div className="flex h-10 w-16 items-center justify-center rounded-full bg-gray-200 text-sm font-semibold text-gray-700">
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
              <button className="text-gray-400 hover:text-gray-600">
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
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center text-sm font-medium text-gray-500">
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
