"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { QuizResults } from "@/components/quiz-results";
import { AlertCircle } from "lucide-react";

interface Word {
  id: string;
  term: string;
  definition: string;
}

interface Question {
  id: string;
  question: string;
  correctAnswer: string;
  options: string[];
  correctOptionIndex: number;
}

interface Answer {
  question: string;
  answer: string;
  isCorrect: boolean;
}

interface ExamClientProps {
  words: Word[];
}

const ExamClient: React.FC<ExamClientProps> = ({ words }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: string]: string;
  }>({});
  const [showResults, setShowResults] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [numberOfQuestions, setNumberOfQuestions] = useState<number>(
    Math.min(10, words.length)
  );
  const questionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Generate questions from word list
  useEffect(() => {
    const generateQuestions = () => {
      const shuffledWords = [...words].sort(() => Math.random() - 0.5);
      const generatedQuestions: Question[] = [];

      shuffledWords.forEach((word, index) => {
        if (index < numberOfQuestions) {
          // Generate 3 random wrong answers
          const wrongOptions = words
            .filter((w) => w.id !== word.id)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3)
            .map((w) => w.definition);

          // Create options array with correct answer and 3 wrong answers (total 4 options)
          const allOptions = [word.definition, ...wrongOptions];
          const shuffledOptions = allOptions.sort(() => Math.random() - 0.5);
          const correctIndex = shuffledOptions.indexOf(word.definition);

          generatedQuestions.push({
            id: word.id,
            question: word.term,
            correctAnswer: word.definition,
            options: shuffledOptions,
            correctOptionIndex: correctIndex,
          });
        }
      });

      setQuestions(generatedQuestions);
    };

    if (words.length >= 4) {
      generateQuestions();
    }
  }, [words, numberOfQuestions]);

  const handleAnswerSelect = (questionId: string, value: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));

    // Remove validation error for this question if exists
    setValidationErrors((prev) => prev.filter((id) => id !== questionId));
  };

  const handleSubmitExam = () => {
    // Check which questions haven't been answered
    const unansweredQuestions = questions.filter((q) => !selectedAnswers[q.id]);

    if (unansweredQuestions.length > 0) {
      // Set validation errors
      setValidationErrors(unansweredQuestions.map((q) => q.id));

      // Scroll to first unanswered question
      const firstUnanswered = unansweredQuestions[0];
      const element = questionRefs.current[firstUnanswered.id];
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }

    // Create results list
    const results: Answer[] = questions.map((question) => {
      const userAnswer = selectedAnswers[question.id];
      const isCorrect = userAnswer === question.correctAnswer;

      return {
        question: question.question,
        answer: userAnswer,
        isCorrect: isCorrect,
      };
    });

    // Show results
    setShowResults(true);
  };

  const handleRestartExam = () => {
    setSelectedAnswers({});
    setShowResults(false);
    setValidationErrors([]);
    setNumberOfQuestions(Math.min(10, words.length));

    // Generate new questions with new order
    const shuffledWords = [...words].sort(() => Math.random() - 0.5);
    const generatedQuestions: Question[] = [];

    shuffledWords.forEach((word, index) => {
      if (index < numberOfQuestions) {
        const wrongOptions = words
          .filter((w) => w.id !== word.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((w) => w.definition);

        const allOptions = [word.definition, ...wrongOptions];
        const shuffledOptions = allOptions.sort(() => Math.random() - 0.5);
        const correctIndex = shuffledOptions.indexOf(word.definition);

        generatedQuestions.push({
          id: word.id,
          question: word.term,
          correctAnswer: word.definition,
          options: shuffledOptions,
          correctOptionIndex: correctIndex,
        });
      }
    });

    setQuestions(generatedQuestions);
  };

  if (questions.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Generating questions...</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    const results: Answer[] = questions.map((question) => {
      const userAnswer = selectedAnswers[question.id];
      const isCorrect = userAnswer === question.correctAnswer;

      return {
        question: question.question,
        answer: userAnswer,
        isCorrect: isCorrect,
      };
    });

    const correctAnswers = results.filter((answer) => answer.isCorrect).length;
    const wrongAnswers = results.filter((answer) => !answer.isCorrect).length;

    return (
      <QuizResults
        correctAnswers={correctAnswers}
        wrongAnswers={wrongAnswers}
        answers={results}
        onRestart={handleRestartExam}
      />
    );
  }

  const answeredCount = Object.keys(selectedAnswers).length;
  const progress =
    questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header with progress information */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <div className="flex justify-between items-start mb-4">
            <CardTitle className="text-2xl text-blue-700">
              📝 Vocabulary Test
            </CardTitle>

            {/* Question count input in top right corner */}
            <div className="flex items-center gap-2">
              <Label
                htmlFor="questionCount"
                className="text-sm font-medium text-blue-600 whitespace-nowrap"
              >
                Questions:
              </Label>
              <Input
                id="questionCount"
                type="number"
                min="1"
                max={words.length}
                value={numberOfQuestions}
                onChange={(e) => {
                  const value = parseInt(e.target.value) || 1;
                  const clampedValue = Math.max(
                    1,
                    Math.min(words.length, value)
                  );
                  setNumberOfQuestions(clampedValue);
                  // Reset answers when changing quantity
                  setSelectedAnswers({});
                  setValidationErrors([]);
                }}
                className="w-20 h-8 text-center"
                disabled={showResults}
              />
              <div>
                <span className="text-sm text-gray-500">
                  (max {words.length} words)
                </span>
              </div>
            </div>
          </div>

          <div className="text-center space-y-2">
            <p className="text-blue-600">
              Completed: {answeredCount} / {questions.length} questions
            </p>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* List of all questions */}
      <div className="flex flex-col gap-4">
        {questions.map((question, questionIndex) => (
          <Card
            key={question.id}
            ref={(el) => {
              questionRefs.current[question.id] = el;
            }}
            className={`transition-all duration-200 ${
              validationErrors.includes(question.id)
                ? "border-red-500 bg-red-50"
                : selectedAnswers[question.id]
                ? "border-green-500 bg-green-50"
                : "border-gray-200"
            }`}
          >
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-sm font-semibold">
                  {questionIndex + 1}
                </span>
                What does "{question.question}" mean?
                {validationErrors.includes(question.id) && (
                  <AlertCircle className="h-5 w-5 text-red-500" />
                )}
              </CardTitle>
              {validationErrors.includes(question.id) && (
                <p className="text-red-600 text-sm flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  Please select an answer for this question
                </p>
              )}
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={selectedAnswers[question.id] || ""}
                onValueChange={(value) =>
                  handleAnswerSelect(question.id, value)
                }
                className="space-y-3"
              >
                {question.options.map((option, index) => (
                  <div
                    key={index}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-colors ${
                      selectedAnswers[question.id] === option
                        ? "border-blue-500 bg-blue-100"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <RadioGroupItem
                      value={option}
                      id={`${question.id}-option-${index}`}
                    />
                    <Label
                      htmlFor={`${question.id}-option-${index}`}
                      className="flex-1 cursor-pointer text-base"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Submit button */}
      <Card className=" bg-white border-2 border-blue-200">
        <CardContent className="pt-6">
          <Button
            onClick={handleSubmitExam}
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            {answeredCount === questions.length
              ? `🎯 Submit Test (${answeredCount}/${questions.length} questions)`
              : `📝 Submit Test (${answeredCount}/${
                  questions.length
                } questions - ${questions.length - answeredCount} unanswered)`}
          </Button>
          {answeredCount < questions.length && (
            <p className="text-center text-gray-600 text-sm mt-2">
              ⚠️ You haven't answered all questions yet
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ExamClient;
