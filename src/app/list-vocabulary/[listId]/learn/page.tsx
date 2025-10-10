import { QuizCard } from "@/components/quiz-card";
import React from "react";

interface PageProps {
  params: Promise<{
    listId: string;
  }>;
}
const Page = () => {
  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <QuizCard />
      </div>
    </div>
  );
};

export default Page;
