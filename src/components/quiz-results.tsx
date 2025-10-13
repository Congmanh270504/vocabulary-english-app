"use client";

import { TrendingUp, Trophy, RotateCcw } from "lucide-react";
import { LabelList, Pie, PieChart } from "recharts";
import confetti from "canvas-confetti";
import { useEffect } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button";

const chartConfig = {
  correct: {
    label: "Correct",
    color: "hsl(142, 76%, 36%)",
  },
  wrong: {
    label: "Wrong",
    color: "hsl(0, 84%, 60%)",
  },
} satisfies ChartConfig;

interface QuizResultsProps {
  correctAnswers: number;
  wrongAnswers: number;
  answers: { question: string; answer: string; isCorrect: boolean }[];
  onRestart: () => void;
}

export function QuizResults({
  correctAnswers,
  wrongAnswers,
  answers,
  onRestart,
}: QuizResultsProps) {
  const totalAnswers = correctAnswers + wrongAnswers;
  const accuracy =
    totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0;

  const chartData = [
    {
      category: "correct",
      count: correctAnswers,
      fill: chartConfig.correct.color,
      percentage:
        totalAnswers > 0
          ? Math.round((correctAnswers / totalAnswers) * 100)
          : 0,
    },
    {
      category: "wrong",
      count: wrongAnswers,
      fill: chartConfig.wrong.color,
      percentage:
        totalAnswers > 0 ? Math.round((wrongAnswers / totalAnswers) * 100) : 0,
    },
  ];

  // Trigger confetti animation on component mount
  useEffect(() => {
    const triggerConfetti = () => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    };

    // Multiple bursts for celebration effect
    triggerConfetti();
    setTimeout(triggerConfetti, 300);
    setTimeout(triggerConfetti, 600);
  }, []);

  return (
    <div className="space-y-6">
      {/* Congratulations Header */}
      <Card className="text-center bg-gradient-to-r from-teal-50 to-blue-50 border-teal-200">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Trophy className="h-16 w-16 text-yellow-500 animate-bounce" />
          </div>
          <CardTitle className="text-3xl text-teal-700">
            🎉 Quiz Completed! 🎉
          </CardTitle>
          <CardDescription className="text-lg text-teal-600">
            Great job! Here are your results
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Results Chart */}
      <Card className="flex flex-col">
        <CardHeader className="items-center pb-0">
          <CardTitle>Quiz Results</CardTitle>
          <CardDescription>Your performance breakdown</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <ChartContainer
            config={chartConfig}
            className="[&_.recharts-text]:fill-background mx-auto aspect-square max-h-[300px]"
          >
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent nameKey="count" hideLabel />}
              />
              <Pie data={chartData} dataKey="count" nameKey="category">
                <LabelList
                  dataKey="category"
                  className="fill-background"
                  stroke="none"
                  fontSize={14}
                  formatter={(value: keyof typeof chartConfig) =>
                    `${chartConfig[value]?.label}: ${
                      chartData.find((d) => d.category === value)?.count || 0
                    }`
                  }
                />
              </Pie>
            </PieChart>
          </ChartContainer>
        </CardContent>
        <CardFooter className="flex-col gap-2 text-sm">
          <div className="flex items-center gap-2 leading-none font-medium">
            Accuracy: {accuracy}% <TrendingUp className="h-4 w-4" />
          </div>
          <div className="text-muted-foreground leading-none">
            {correctAnswers} correct out of {totalAnswers} questions
          </div>
        </CardFooter>
      </Card>

      {/* Detailed Answers */}
      <Card>
        <CardHeader>
          <CardTitle>Answer Details</CardTitle>
          <CardDescription>Review your answers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {answers.map((answer, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-l-4 ${
                answer.isCorrect
                  ? "bg-green-50 border-l-green-500"
                  : "bg-red-50 border-l-red-500"
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-lg">{answer.question}</h4>
                <span
                  className={`px-2 py-1 rounded text-sm font-medium ${
                    answer.isCorrect
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {answer.isCorrect ? "✓ Correct" : "✗ Wrong"}
                </span>
              </div>
              <p className="text-gray-700">
                <span className="font-medium">Your answer:</span>{" "}
                {answer.answer}
              </p>
            </div>
          ))}
        </CardContent>
        <CardFooter>
          <Button onClick={onRestart} className="w-full gap-2">
            <RotateCcw className="h-4 w-4" />
            Take Quiz Again
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
