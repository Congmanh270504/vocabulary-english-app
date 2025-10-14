"use client";

import FlashcardViewer from "@/components/flashcard-viewer";
import React from "react";

const Page = () => {
  return (
    <div className="h-full flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <FlashcardViewer />
      </div>
    </div>
  );
};

export default Page;
